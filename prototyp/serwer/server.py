# -*- coding: utf-8 -*-
"""Serwer prototypu: pliki statyczne z ../mockup + API agenta, rozpoznawania mowy i syntezy mowy.
Uruchomienie: python3 server.py [port]   (domyślnie 8790)"""
import json, os, sys, time, uuid, threading, urllib.request, urllib.error, traceback
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from urllib.parse import parse_qsl, urlencode, urlparse
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import ochrona
ochrona.wczytaj_env(os.path.join(HERE, '.env'))   # opcjonalny plik z kluczami (w .gitignore); przed importem agenta, który czyta zmienne
import agent, persony, tlumacz, wiedza

ROOT = os.environ.get('MOCKUP') or os.path.join(os.path.dirname(HERE), 'mockup')
LOG = os.environ.get('AGENT_LOG') or os.path.join(HERE, 'agent.log')
_lock = threading.Lock()
KEYS = {}
TTS_CACHE = {}
BLOKADA = os.path.join(HERE, 'BLOKADA')
ODDAJ = 'Oddaj klucz'
def zablokowane(): return os.path.exists(BLOKADA)
def k(name):
    if name == 'zgodny':
        if zablokowane() or not agent.ZGODNY_MODEL: return None
        return os.environ.get('MODEL_API_KEY') or (k('openai') if ochrona.ten_sam_host(agent.ZGODNY_BAZA, agent.OPENAI_BAZA_DOMYSLNA) else None) or 'bez-klucza'
    if zablokowane():
        KEYS.clear(); return None
    if name not in KEYS or (not KEYS[name] and time.time() - KEYS.get(name + '@t', 0) > 60):   # brak klucza sprawdzamy raz na minutę
        KEYS[name + '@t'] = time.time()
        KEYS[name] = agent.klucz({'anthropic': 'anthropic_api_key', 'openai': 'openai_api_key', 'elevenlabs': 'elevenlabs_api_key'}[name], {'anthropic': 'ANTHROPIC_API_KEY', 'openai': 'OPENAI_API_KEY', 'elevenlabs': 'ELEVENLABS_API_KEY'}[name])
    return KEYS[name]

def log(x):
    x = ochrona.do_logu(dict(x, ts=time.strftime('%Y-%m-%d %H:%M:%S')))   # bez treści rozmowy i danych osobowych (AGENT_LOG_TRESC=1: z treścią, zamaskowaną)
    with _lock:
        ochrona.rotuj(LOG)
        with open(LOG, 'a', encoding='utf-8') as f: f.write(json.dumps(x, ensure_ascii=False) + '\n')

# --- znak mObywatela: każde urządzenie pokazuje zmieniający się żeton; kto go zeskanuje, przekazuje dane jego właścicielowi ---
ZN = {'devs': {}, 'skrz': {}, 'skan': {}, 'nonce': {}}
def zn_clean():
    t = time.time()
    for d in [d for d, v in ZN['devs'].items() if t - v['t'] > 120]:
        ZN['devs'].pop(d, None); ZN['skrz'].pop(d, None); ZN['skan'].pop(d, None)
    for n in [n for n, v in ZN['nonce'].items() if t - v['t'] > 120]: ZN['nonce'].pop(n, None)
def zn_urzadzenie(dev, klucz):
    """Urządzenie znaku z poprawnym kluczem (128 bitów, wydanym przy pierwszym beat), inaczej None."""
    v = ZN['devs'].get(dev)
    return v if v and isinstance(klucz, str) and ochrona.hmac.compare_digest(klucz, v['klucz']) else None
def zn_kto(tok, dev):
    now = time.time()
    for d, v in ZN['devs'].items():
        if d == dev or now - v['t'] > 15: continue
        if v['token'] == tok or (v.get('prev') == tok and now - v['tt'] < 60): return d, v
    return None, None

STT_MODEL = os.environ.get('STT_MODEL', 'gpt-4o-mini-transcribe')
TTS_MODEL = os.environ.get('TTS_MODEL', 'gpt-4o-mini-tts')
TTS_VOICE = os.environ.get('TTS_VOICE', 'coral')
TTS_INSTR = ('Mów po polsku, z naturalną polską wymową i akcentem, bez obcego akcentu. Ton: spokojna, życzliwa urzędniczka, '
             'która konkretnie pomaga. Tempo umiarkowane, wyraźnie wymawiaj liczby, daty i numery.')
STT_PROMPT = 'Rozmowa z asystentem mObywatel. Słownictwo: mObywatel, mDowód, PESEL, KDR, Karta Dużej Rodziny, OC, CEPiK, e-Doręczenia, ZUS, 800 plus, mStłuczka, PCC, Face ID, Toyota, Warta, Skoda, Transporter, Fiat Panda, Golf, legitymacja, mandat, VAT, JPK.'

# ElevenLabs: głos i rozpoznawanie mowy; bez klucza, bez głosu albo po błędzie (np. skończone kredyty) wracamy do OpenAI
EL_VOICE = os.environ.get('EL_VOICE', 'H3IcxEgdFxIEJAqMc0Bc')   # Joanna (Voice Library, polski); wymaga doładowanego konta
EL_TTS_MODEL = os.environ.get('EL_TTS_MODEL', 'eleven_flash_v2_5')   # Flash: najtańszy i najszybszy; jakość: eleven_multilingual_v2
EL_STT_MODEL = os.environ.get('EL_STT_MODEL', 'scribe_v2')
EL_KEYTERMS = ['mObywatel', 'mDowód', 'PESEL', 'Karta Dużej Rodziny', 'CEPiK', 'e-Doręczenia', 'ZUS', '800 plus', 'mStłuczka', 'Face ID']
EL_PRZERWA = 900   # po błędzie ElevenLabs tyle sekund idziemy prosto do OpenAI
EL_STOP = {}
def el_ok(co): return bool(k('elevenlabs')) and time.time() > EL_STOP.get(co, 0) and (co != 'tts' or EL_VOICE)
def el_pobierz(req):
    for i in range(2):   # połączenie z ElevenLabs potrafi się zerwać przy nawiązywaniu, wtedy jedna ponowna próba
        try:
            with urllib.request.urlopen(req, timeout=30) as r: return r.read()
        except urllib.error.HTTPError: raise
        except (urllib.error.URLError, ConnectionError, OSError):
            if i: raise
def el_blad(co, e):
    EL_STOP[co] = time.time() + EL_PRZERWA
    msg = e.read().decode('utf-8', 'replace')[:300] if isinstance(e, urllib.error.HTTPError) else str(e)
    log(dict(t='el_err', co=co, code=getattr(e, 'code', None), msg=msg))

def multipart(fields, files):
    b = uuid.uuid4().hex
    out = b''
    for n, v in fields.items():
        for v in (v if isinstance(v, list) else [v]):
            out += ('--%s\r\nContent-Disposition: form-data; name="%s"\r\n\r\n%s\r\n' % (b, n, v)).encode()
    for n, (fn, ct, data) in files.items():
        out += ('--%s\r\nContent-Disposition: form-data; name="%s"; filename="%s"\r\nContent-Type: %s\r\n\r\n' % (b, n, fn, ct)).encode() + data + b'\r\n'
    out += ('--%s--\r\n' % b).encode()
    return out, 'multipart/form-data; boundary=' + b

def stt(data, ctype, lang='pl'):
    """Zwraca (tekst, dostawca)."""
    c = ctype.lower()
    ext = next((e for k_, e in [('webm', 'webm'), ('mp4', 'mp4'), ('m4a', 'm4a'), ('aac', 'm4a'), ('ogg', 'ogg'), ('mpeg', 'mp3'), ('mp3', 'mp3'), ('wav', 'wav')] if k_ in c), 'webm')
    kod = (tlumacz.JEZYKI.get(lang) or tlumacz.JEZYKI['pl'])[2]
    plik = {'file': ('nagranie.' + ext, ctype.split(';')[0] or 'audio/webm', data)}
    if el_ok('stt'):
        pola = {'model_id': EL_STT_MODEL, 'tag_audio_events': 'false', 'keyterms': EL_KEYTERMS}
        if kod: pola['language_code'] = kod
        body, ct = multipart(pola, plik)
        req = urllib.request.Request('https://api.elevenlabs.io/v1/speech-to-text', data=body, headers={'xi-api-key': k('elevenlabs'), 'Content-Type': ct})
        try:
            return json.loads(el_pobierz(req)).get('text', '').strip(), 'elevenlabs'
        except Exception as e: el_blad('stt', e)
    pola = {'model': STT_MODEL, 'prompt': STT_PROMPT if lang == 'pl' else 'mObywatel, mDowód, PESEL, ZUS, CEPiK, Face ID', 'response_format': 'json'}
    if kod: pola['language'] = kod
    body, ct = multipart(pola, plik)
    req = urllib.request.Request('https://api.openai.com/v1/audio/transcriptions', data=body, headers={'Authorization': 'Bearer ' + k('openai'), 'Content-Type': ct})
    with urllib.request.urlopen(req, timeout=60) as r:
        return json.loads(r.read()).get('text', '').strip(), 'openai'

def tts(text, lang='pl'):
    """Zwraca (mp3, dostawca)."""
    if el_ok('tts'):
        d = dict(text=text[:3500], model_id=EL_TTS_MODEL, apply_text_normalization='on')
        if 'multilingual_v2' not in EL_TTS_MODEL: d['language_code'] = lang
        req = urllib.request.Request('https://api.elevenlabs.io/v1/text-to-speech/%s?output_format=mp3_44100_64' % EL_VOICE, data=json.dumps(d).encode(),
                                     headers={'xi-api-key': k('elevenlabs'), 'Content-Type': 'application/json'})
        try:
            return el_pobierz(req), 'elevenlabs'
        except Exception as e: el_blad('tts', e)
    ins = TTS_INSTR if lang == 'pl' or lang not in tlumacz.JEZYKI else ('Speak %s with natural native pronunciation and accent. Tone: calm, friendly public-service clerk who helps concretely. Moderate pace; pronounce numbers, dates and codes clearly. Polish names and addresses: pronounce them the Polish way.' % tlumacz.JEZYKI[lang][0])
    body = json.dumps(dict(model=TTS_MODEL, voice=TTS_VOICE, input=text[:3500], instructions=ins, response_format='mp3')).encode()
    req = urllib.request.Request('https://api.openai.com/v1/audio/speech', data=body, headers={'Authorization': 'Bearer ' + k('openai'), 'Content-Type': 'application/json'})
    with urllib.request.urlopen(req, timeout=60) as r: return r.read(), 'openai'

class H(SimpleHTTPRequestHandler):
    def __init__(self, *a, **kw): super().__init__(*a, directory=ROOT, **kw)
    def log_message(self, *a): pass
    def end_headers(self):
        if not self.path.startswith('/api/'): self.send_header('Cache-Control', 'no-cache')
        for n, v in ochrona.naglowki_bezpieczenstwa(ROOT): self.send_header(n, v)
        super().end_headers()
    def list_directory(self, path):   # bez listingu katalogów
        self.send_error(404, 'Nie ma takiego adresu'); return None
    def js(self, obj, code=200):
        b = json.dumps(obj, ensure_ascii=False).encode()
        self.send_response(code); self.send_header('Content-Type', 'application/json; charset=utf-8'); self.send_header('Content-Length', str(len(b))); self.send_header('Cache-Control', 'no-store'); self.end_headers(); self.wfile.write(b)

    def ndjson_start(self, code=200):
        self.close_connection = True
        self.send_response(code)
        self.send_header('Content-Type', 'application/x-ndjson; charset=utf-8')
        self.send_header('Cache-Control', 'no-store')
        self.send_header('Connection', 'close')
        self.end_headers()

    def ndjson(self, event):
        self.wfile.write((json.dumps(event, ensure_ascii=False) + '\n').encode('utf-8'))
        self.wfile.flush()

    def odpowiedz_agenta(self, req):
        strumien = req.get('stream') is True
        conv = req.get('conv')
        key = None if zablokowane() else k(agent.PROVIDER)
        status = 200 if zablokowane() or key else 503
        if key: ochrona.przygotuj_zadanie(req)   # walidacja historii i podpisów wyników, prefiksy [głos]/[zdjęcie]; błąd: JSON 4xx przed strumieniem
        if strumien: self.ndjson_start(status)
        try:
            if zablokowane():
                msgs = req.get('messages', []) + [{'role': 'assistant', 'content': [{'type': 'text', 'text': ODDAJ}]}]
                log(dict(t='blokada', path='/api/agent'))
                wynik = dict(messages=msgs, stan=req.get('stan'), events=[dict(t='text', html=ODDAJ, plain=ODDAJ)], czeka=None)
            elif not key:
                wynik = dict(error='Asystent jest teraz niedostępny. Możesz spróbować za chwilę lub przejść do pokazu.', kod='model_niedostepny')
            else:
                t0 = time.monotonic()
                ostatnia = (req.get('messages') or [{}])[-1]
                log(dict(t='req', osoba=req.get('osoba'), conv=conv, stream=strumien, confirm=bool(req.get('confirm')),
                         user=ostatnia.get('content') if ostatnia.get('role') == 'user' and isinstance(ostatnia.get('content'), str) else None))   # do_logu: tylko długość
                keys = {agent.PROVIDER: key, 'openai': key if agent.PROVIDER == 'openai' else k('openai')}
                confirm = req.get('confirm')   # podpis z najwyższego poziomu przenosi do confirm przygotuj_zadanie
                msgs, stan, events, czeka = agent.run(
                    req.get('messages', []), req.get('stan'), confirm, keys,
                    lambda x: log(dict(x, conv=conv)), osoba=req.get('osoba'), jezyk=req.get('lang') or 'pl',
                    emit=(lambda e: self.ndjson(ochrona.zabezpiecz(e))) if strumien else None, conv=conv)
                wynik = dict(messages=msgs, stan=stan, events=events, czeka=czeka)
                log(dict(t='resp', conv=conv, ms=int((time.monotonic() - t0) * 1000),
                         events=[e['t'] for e in events], czeka=czeka))
        except (BrokenPipeError, ConnectionResetError):
            if strumien: return
            raise
        except (agent.BladAPI, OSError, ValueError, KeyError, TypeError) as e:
            timeout = isinstance(e, TimeoutError) or isinstance(getattr(e, 'reason', None), TimeoutError)
            status = 504 if timeout else 502
            eid = ochrona.id_zdarzenia()
            log(dict(t='agent_err', id=eid, conv=conv, typ=type(e).__name__, status=status, msg=str(e)[:300]))
            wynik = dict(error=('Asystent potrzebował za dużo czasu. Wyślij pytanie jeszcze raz.' if timeout
                                 else 'Asystent jest teraz niedostępny. Możesz spróbować za chwilę lub przejść do pokazu.'),
                         kod='limit_czasu' if timeout else 'model_niedostepny', zdarzenie=eid)
        if strumien:
            try:
                for e in wynik.get('events', []): self.ndjson(e)
                self.ndjson(dict(t='wynik', **wynik))
            except (BrokenPipeError, ConnectionResetError):
                pass
            return
        return self.js(wynik, status)
    def body(self):
        try: n = int(self.headers.get('Content-Length') or 0)
        except ValueError: raise ochrona.BladZadania(400, 'Nieprawidłowa długość treści.')
        if n < 0: raise ochrona.BladZadania(400, 'Nieprawidłowa długość treści.')
        if n > ochrona.LIMITY_TRESCI.get(urlparse(self.path).path, 64 * 1024): raise ochrona.BladZadania(413, 'Za dużo danych w jednym zapytaniu.')
        return self.rfile.read(n) if n else b''
    def json_body(self, raw=None):
        try: return json.loads((self.body() if raw is None else raw) or b'{}')
        except ValueError: raise ochrona.BladZadania(400, 'Nieprawidłowy format danych (oczekiwano JSON).')
    def ip(self):
        ip = self.client_address[0]
        if ip in ('127.0.0.1', '::1') and self.headers.get('X-Forwarded-For'):   # za lokalnym odwrotnym proxy
            ip = self.headers['X-Forwarded-For'].split(',')[0].strip()
        return ip
    def wstepna_kontrola(self, p):
        """Ta sama strona, właściwy Content-Type (prośba z obcej strony nie przejdzie bez preflight CORS) i limit zapytań na IP."""
        if not ochrona.to_samo_zrodlo(self.headers): return self.js(dict(error='Zapytanie z innej strony jest zablokowane.'), 403) or True
        ct = (self.headers.get('Content-Type') or '').split(';')[0].strip().lower()
        if p == '/api/stt':
            if ct in ('text/plain', 'application/x-www-form-urlencoded', 'multipart/form-data'): return self.js(dict(error='Nieprawidłowy rodzaj danych (oczekiwano nagrania).'), 415) or True
        elif ct != 'application/json': return self.js(dict(error='Nieprawidłowy rodzaj danych (oczekiwano application/json).'), 415) or True
        czekaj = ochrona.limit(self.ip(), p)
        if czekaj:
            b = json.dumps(dict(error=ochrona.TEKST_429), ensure_ascii=False).encode()
            self.send_response(429); self.send_header('Content-Type', 'application/json; charset=utf-8'); self.send_header('Retry-After', str(czekaj))
            self.send_header('Content-Length', str(len(b))); self.send_header('Cache-Control', 'no-store'); self.end_headers(); self.wfile.write(b)
            return True
        return False
    def do_GET(self):
        url = urlparse(self.path)
        p = url.path
        lang, _, alias = p[1:].partition('/')
        cel, query = None, url.query
        if p in ('/aplikacja', '/aplikacja/'):
            cel = '/'
        elif lang in tlumacz.JEZYKI:
            cel = {'': '/', 'aplikacja': '/', 'aplikacja/': '/', 'komputer': '/komputer'}.get(alias)
            if cel:
                q = [('lang', lang)]
                q.extend((k, v) for k, v in parse_qsl(query, keep_blank_values=True) if k != 'lang')
                query = urlencode(q)
        if cel:
            self.send_response(302)
            self.send_header('Location', cel + ('?' + query if query else ''))
            self.end_headers()
            return
        if p == '/api/health':
            if zablokowane(): return self.js(dict(agent=True, stt=True, tts=False, provider='brak', model='brak', blokada=True, wiedza=wiedza.gotowosc()))
            prov = agent.PROVIDER
            glos = bool(k('openai') or k('elevenlabs'))
            model = agent.OPENAI_MODEL if prov == 'openai' else agent.ZGODNY_MODEL if prov == 'zgodny' else (agent._model_ok or agent.MODELE[0])
            # model_pl, wiedza_model_pl: aplikacja pokazuje „Odpowiada: Bielik / PLLuM”; anonimizacja: dane osobowe zamieniane na znaczniki przed modelem
            return self.js(dict(agent=bool(k(prov)), stt=glos, tts=bool(k('openai') or el_ok('tts')), provider=prov,
                                glos=dict(stt='elevenlabs' if el_ok('stt') else 'openai', tts='elevenlabs' if el_ok('tts') else 'openai'), model=model,
                                model_pl=agent.model_pl(model), wiedza_model=agent.WIEDZA_MODEL or None, wiedza_model_pl=agent.model_pl(agent.WIEDZA_MODEL),
                                anonimizacja=bool(agent.ANONIMIZUJ), dziennik_tresc=ochrona.LOG_TRESC, wiedza=wiedza.gotowosc(),
                                zgodny=agent.gotowosc_zgodnego() if prov == 'zgodny' else None,
                                osoby=list(persony.PERSONY)))
        if p in ('/api/i18n', '/api/i18n.js'):
            from urllib.parse import parse_qs
            lang = (parse_qs(urlparse(self.path).query).get('lang') or ['pl'])[0]
            d = tlumacz.slownik(lang) if lang in tlumacz.JEZYKI and lang != 'pl' else {}
            if p == '/api/i18n': return self.js(dict(lang=lang, t=d))
            b = ('window.I18N=%s;window.__i18nStart&&window.__i18nStart();' % json.dumps(d, ensure_ascii=False)).encode()
            self.send_response(200); self.send_header('Content-Type', 'application/javascript; charset=utf-8'); self.send_header('Cache-Control', 'no-cache')
            self.send_header('Content-Length', str(len(b))); self.end_headers(); self.wfile.write(b); return
        if p == '/v2' or p.startswith('/v2/'):
            self.send_response(301); self.send_header('Location', '/'); self.end_headers(); return
        if p == '/komputer':
            self.path = '/komputer.html'
        return super().do_GET()
    def do_POST(self):
        p = urlparse(self.path).path
        try:
            if self.wstepna_kontrola(p): return
            if p == '/api/agent':
                req = self.json_body()
                return self.odpowiedz_agenta(req)
            if p == '/api/i18n/brak':
                raw = self.body()
                if len(raw) > 60000: return self.js(dict(error='za duzo'), 413)
                req = self.json_body(raw); lang = req.get('lang')
                if lang not in tlumacz.JEZYKI or lang == 'pl': return self.js(dict(t={}))
                teksty = [str(x)[:700] for x in (req.get('teksty') or [])][:150]
                d = tlumacz.przetlumacz(lang, teksty)   # tylko słownik; braki trafiają do rejestru, bez tłumaczenia maszynowego
                log(dict(t='i18n', lang=lang, n=len(teksty), brak=len(teksty) - len(d)))
                return self.js(dict(t=d))
            if p == '/api/znak/beat':
                req = self.json_body(); dev = str(req.get('dev', ''))[:40]
                try: tok = int(req.get('token')) & 0xffff
                except (TypeError, ValueError): return self.js(dict(error='zly zeton'), 400)
                if not dev: return self.js(dict(error='brak urzadzenia'), 400)
                with _lock:
                    zn_clean(); now = time.time(); v = ZN['devs'].get(dev)
                    if v is not None and not zn_urzadzenie(dev, req.get('klucz')): return self.js(dict(error='zly klucz urzadzenia'), 403)
                    zajety = any(d != dev and now - w['t'] < 15 and tok in (w['token'], w.get('prev')) for d, w in ZN['devs'].items())
                    if v is None: v = ZN['devs'][dev] = dict(token=tok, prev=None, tt=now, klucz=ochrona.nowy_klucz_urzadzenia())
                    elif v['token'] != tok: v['prev'], v['token'], v['tt'] = v['token'], tok, now
                    v.update(t=now, kind='web' if req.get('kind') == 'web' else 'telefon', kto=str(req.get('kto') or '')[:80], cel=req.get('cel'), zakres=req.get('zakres'))
                    otrz = ZN['skrz'].pop(dev, [])
                    skanuje = now - ZN['skan'].get(dev, 0) < 45
                    if otrz: ZN['skan'].pop(dev, None)
                return self.js(dict(otrzymane=otrz, skanuje=skanuje and not otrz, zmien=zajety, klucz=v['klucz']))
            if p == '/api/znak/kto':   # skaner pyta, czyj to kod; dostaje jednorazowy nonce do przekazania danych właśnie temu odbiorcy
                req = self.json_body()
                try: tok = int(req.get('t'))
                except (TypeError, ValueError): tok = -1
                dev = str(req.get('dev') or '')[:40]
                with _lock:
                    if not zn_urzadzenie(dev, req.get('klucz')): return self.js(dict(error='nieznane urzadzenie'), 403)
                    d, v = zn_kto(tok, dev)
                    nonce = None
                    if d:
                        ZN['skan'][d] = time.time(); nonce = ochrona.nowy_nonce()
                        ZN['nonce'][nonce] = dict(od=dev, do=d, t=time.time())
                log(dict(t='znak_kto', ok=bool(d), kind=v and v['kind'], cel=v and v.get('cel')))
                if not d: return self.js(dict(dev=None))
                return self.js(dict(dev=d, kind=v['kind'], kto=v.get('kto'), cel=v.get('cel'), zakres=v.get('zakres'), nonce=nonce))
            if p == '/api/znak/przekaz':
                raw = self.body()
                if len(raw) > 20000: return self.js(dict(error='za duzo danych'), 413)
                req = self.json_body(raw); to = req.get('to'); od = str(req.get('from') or '')[:40]
                with _lock:
                    if not zn_urzadzenie(od, req.get('klucz')): return self.js(dict(ok=False, error='nieznane urzadzenie'), 403)
                    n = ZN['nonce'].get(str(req.get('nonce') or ''))
                    if not n or n['od'] != od or n['do'] != to or time.time() - n['t'] > 120:
                        return self.js(dict(ok=False, error='kod wygasl, zeskanuj znak ponownie'), 403)
                    if to not in ZN['devs']: return self.js(dict(ok=False, error='odbiorca niedostepny'), 404)
                    ZN['nonce'].pop(req['nonce'], None)   # jednorazowy
                    ok, dane, t = bool(req.get('ok')), req.get('dane') if req.get('ok') else None, int(time.time())
                    ZN['skrz'].setdefault(to, []).append(dict(ok=ok, dane=dane, t=t, od=od, podpis=ochrona.podpis_znaku(od, to, ok, dane, t)))
                log(dict(t='znak_przekaz', ok=bool(req.get('ok')), kind=ZN['devs'][to]['kind']))
                return self.js(dict(ok=True))
            if p == '/api/znak/weryfikuj':   # odbiorca sprawdza podpis serwera, zanim pokaże „Zweryfikowane przez serwer”
                req = self.json_body(); x = req.get('item') if isinstance(req.get('item'), dict) else {}
                t = x.get('t') if isinstance(x.get('t'), int) else 0
                ok = bool(x.get('ok')) and time.time() - t < 900 and ochrona.zgodny_podpis(x.get('podpis'), 'znak', x.get('od'), req.get('do'), True, x.get('dane'), t)
                return self.js(dict(ok=ok))
            if p == '/api/glos':   # diagnostyka nagrań porzuconych w przeglądarce (cisza, brak mikrofonu)
                raw = self.body()[:2000]
                try: d = json.loads(raw or b'{}')
                except ValueError: d = {}
                log(dict(t='glos_diag', **{k_: d[k_] for k_ in list(d)[:12] if isinstance(k_, str)}))
                return self.js(dict(ok=True))
            if p == '/api/opinia':   # ocena odpowiedzi asystenta (ocena.js): zapisujemy tylko ocenę i powód, nigdy treść rozmowy
                try: d = json.loads(self.body()[:500] or b'{}')
                except ValueError: d = {}
                ocena = d.get('ocena') if d.get('ocena') in ('tak', 'nie') else None
                powod = d.get('powod') if d.get('powod') in ('nie-o-to', 'bledna', 'niezrozumiala', 'czlowiek') else None
                if not ocena: return self.js(dict(error='zla ocena'), 400)
                log(dict(t='opinia', ocena=ocena, powod=powod))
                return self.js(dict(ok=True))
            if p == '/api/stt':
                data = self.body()
                if zablokowane(): return self.js(dict(text='🎤 nagranie'))
                if not (k('openai') or el_ok('stt')): return self.js(dict(error='brak klucza do rozpoznawania mowy'), 503)
                from urllib.parse import parse_qs
                lang = (parse_qs(urlparse(self.path).query).get('lang') or ['pl'])[0]
                t0 = time.time(); txt, kto = stt(data, self.headers.get('Content-Type') or 'audio/webm', lang if lang in tlumacz.JEZYKI else 'pl')
                try: diag = json.loads(self.headers.get('X-Glos') or '{}')
                except ValueError: diag = None
                log(dict(t='stt', ms=int((time.time() - t0) * 1000), bytes=len(data), text=txt, kto=kto, ctype=self.headers.get('Content-Type'), diag=diag))
                return self.js(dict(text=txt))
            if p == '/api/tts':
                req = self.json_body()
                if zablokowane(): return self.js(dict(error='blokada'), 503)
                if not (k('openai') or el_ok('tts')): return self.js(dict(error='brak klucza do syntezy mowy'), 503)
                t0 = time.time(); txt = str(req.get('text') or '').strip()[:3500]
                lang = req.get('lang') if req.get('lang') in tlumacz.JEZYKI else 'pl'
                data, kto = TTS_CACHE.get((lang, txt)), 'cache'
                if data is None:
                    data, kto = tts(txt, lang)
                    if len(TTS_CACHE) > 300: TTS_CACHE.clear()
                    TTS_CACHE[(lang, txt)] = data
                self.send_response(200); self.send_header('Content-Type', 'audio/mpeg'); self.send_header('Cache-Control', 'no-store')
                self.send_header('Content-Length', str(len(data))); self.end_headers(); self.wfile.write(data)
                log(dict(t='tts', ms=int((time.time() - t0) * 1000), chars=len(req.get('text', '')), bytes=len(data), kto=kto))
                return
            self.js(dict(error='nie ma takiego adresu'), 404)
        except ochrona.BladZadania as e:
            log(dict(t='odrzucone', path=p, code=e.kod, msg=e.tekst)); self.js(dict(error=e.tekst), e.kod)
        except urllib.error.HTTPError as e:
            eid = ochrona.id_zdarzenia(); msg = e.read().decode('utf-8', 'replace')[:400]
            log(dict(t='err', id=eid, path=p, code=e.code, msg=msg)); self.js(dict(error=ochrona.komunikat_bledu(e, eid, e.code)), 502)
        except Exception as e:
            eid = ochrona.id_zdarzenia()
            log(dict(t='err', id=eid, path=p, msg=str(e), tb=traceback.format_exc()[-800:])); self.js(dict(error=ochrona.komunikat_bledu(e, eid)), 500)

if __name__ == '__main__':
    port = int(sys.argv[1]) if len(sys.argv) > 1 else int(os.environ.get('PORT') or 8790)
    host = os.environ.get('HOST') or '127.0.0.1'
    try:
        threading.Thread(target=wiedza._wczytaj, daemon=True).start()
    except Exception as e: print('wiedza:', e)
    srv = ThreadingHTTPServer((host, port), H)
    if agent.PROVIDER == 'zgodny' and k('zgodny'):
        threading.Thread(target=agent.sprawdz_zgodnego, args=(k('zgodny'),), daemon=True).start()
    print('mObywatel: http://%s:%d  (pliki: %s)' % ('127.0.0.1' if host in ('0.0.0.0', '::') else host, port, ROOT), flush=True)
    srv.serve_forever()
