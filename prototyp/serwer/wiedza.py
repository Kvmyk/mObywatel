"""Baza wiedzy z kart usług gov.pl i biznes.gov.pl (zescrapowane w projekcie govpl-kb).
Wyszukiwanie BM25 po fragmentach kart (sekcja karty = fragment), bez zależności zewnętrznych.
Użycie: szukaj('wniosek o dowód osobisty', n=5) -> lista kart z najlepiej pasującymi sekcjami."""
import json, math, os, re, threading, unicodedata
from collections import Counter, defaultdict

KAT = os.environ.get('WIEDZA_KAT', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'wiedza'))
_lock = threading.Lock()
_idx = None

STOP = set('i w z na do o od się nie że to jak co czy lub albo oraz a ale po przez dla jest są być może musisz możesz twoje twój twoja twoim swoje jeśli gdy ten ta te tym tego które który która jako przy także też już tylko ma mają dane danych'.split())
OGOLNE = set('wniosek wniosku wnioskiem wnioski zlozyc zalatwic zglosic prosze sprawdzic szukam potrzebuje gdzie online moge chce aplikacji zrobic za ze'.split())
GRUPY = {
    'dowod': r'dowod(?:em|zie|owi|u|ow|y|ami|ach)?|mdowod',
    'paszport': r'paszport\w*',
    'pojazd': r'pojazd\w*|samochod\w*|aut(?:o|a|em|ach|ami)',
    'kolizja': r'kolizj\w*|stlucz\w*|mstluczka',
    'dziecko': r'dziec\w*|dzieck\w*|noworod\w*',
    'urodzenie': r'urodz\w*|narodz\w*',
    '800plus': r'800(?:\+|plus)?',
    'mandat': r'mandat\w*',
    'sprzedaz': r'sprzeda\w*|zby\w*',
    'utrata': r'zgub\w*|utrat\w*|ukrad\w*|kradzie\w*',
    'rejestracja': r'rejestrac\w*|zarejestr\w*|przerejestr\w*',
    'wybory': r'wybor\w*|glosow\w*',
    'zastrzezenie': r'zastrze\w*',
    'pesel': r'pesel\w*',
    'historia': r'histori\w*',
    'dorosly': r'dorosl\w*|pelnolet\w*',
    'tymczasowy': r'tymczasow\w*',
    'zawieszenie': r'zawies\w*|zablok\w*|odblok\w*',
    'sms': r'sms',
    'kdr': r'kdr',
    'recepta': r'e?recept\w*',
    'eplatnosci': r'eplatnosc\w*',
    'oc': r'oc',
    'pcc': r'pcc\w*',
}
_WZORCE = [(n, re.compile(p)) for n, p in GRUPY.items()]

def _bez(s):
    return ''.join(c for c in unicodedata.normalize('NFKD', s) if not unicodedata.combining(c)).replace('ł', 'l').replace('Ł', 'L')

def tokeny(s):
    out = []
    for w in re.findall(r'[0-9a-z+]+', _bez(s.lower()).replace('800 plus', '800plus')):
        w = w.strip('-')
        if len(w) < 2 or w in STOP_NORM or w in OGOLNE: continue
        lemma = next((n for n, p in _WZORCE if p.fullmatch(w)), None)
        rdzen = re.sub(r'(owego|owemu|owych|ami|ach|owie|enie|ania|ego|owej|owi|em|om|ow|ie|a|u|y)$', '', w) if len(w) > 4 else w
        out.append(lemma or rdzen)
    return out

STOP_NORM = {_bez(w) for w in STOP}

def _sekcje(k):
    v = k.get('sekcje') or '[]'
    if not isinstance(v, str): return v
    try: return json.loads(v)
    except Exception:
        import ast
        try: return ast.literal_eval(v)
        except Exception: return []

def _warunki(k):
    v = k.get('warunki') or '[]'
    if isinstance(v, str):
        try: v = json.loads(v)
        except Exception:
            import ast
            try: v = ast.literal_eval(v)
            except Exception: v = []
    return '; '.join('%s: %s' % (x.get('pytanie', ''), x.get('odpowiedź', '')) for x in v)

def _wczytaj():
    global _idx
    with _lock:
        if _idx is not None: return _idx
        karty, frag = {}, []
        nazwy = set(os.listdir(KAT)) if os.path.isdir(KAT) else set()
        pary = [(f, f[:-len('cards.jsonl')] + 'chunks.jsonl') for f in sorted(nazwy)
                if f == 'cards.jsonl' or f.endswith('_cards.jsonl')]
        pary = [(os.path.join(KAT, k), os.path.join(KAT, f)) for k, f in pary if f in nazwy]
        def linie(pliki):
            for p_ in pliki:
                with open(p_, encoding='utf-8-sig') as plik:
                    yield from (l_ for l_ in plik if l_.strip())
        for l in linie(k for k, _ in pary):
            r = json.loads(l); karty[r['id']] = r
        df = Counter(); dl = 0; post = defaultdict(list); tyt = {}
        for l in linie(f for _, f in pary):
            r = json.loads(l)
            if r.get('język', 'pl') != 'pl' or r['karta_id'] not in karty: continue
            tf = Counter(tokeny(r['tekst']))
            i = len(frag)
            frag.append(dict(karta_id=r['karta_id'], sekcja=r.get('sekcja', ''), url=r.get('url', ''), usluga=r.get('usługa', ''), wariant=r.get('wariant', ''), n=sum(tf.values()) or 1))
            for t, f in tf.items(): post[t].append((i, f))
            df.update(tf.keys()); dl += frag[-1]['n']
            u = r.get('url', '')
            tyt.setdefault(u, set()).update(tokeny(' '.join((r.get('usługa', ''), r.get('hasla', '')))))
        _idx = dict(karty=karty, frag=frag, df=df, avg=dl / max(len(frag), 1), N=len(frag), post=post, tyt=tyt)
        return _idx

def szukaj(zapytanie, n=4, wariantow=3, znakow=1500):
    """Zwraca n usług (grupowanych po adresie karty): nazwa, url, data aktualizacji, instytucja i warianty z kluczowymi sekcjami."""
    I = _wczytaj()
    q = list(dict.fromkeys(tokeny(zapytanie)))
    if not q or not I['N']: return []
    idf = {t: math.log(1 + (I['N'] - I['df'].get(t, 0) + .5) / (I['df'].get(t, 0) + .5)) for t in q}
    k1, b = 1.4, 0.75
    sc = defaultdict(float)
    for t in q:
        for i, f in I['post'].get(t, ()):
            sc[i] += idf[t] * (f * (k1 + 1)) / (f + k1 * (1 - b + b * I['frag'][i]['n'] / I['avg']))
    po_url = defaultdict(list)
    for i, s in sc.items(): po_url[I['frag'][i]['url']].append((s, i))
    wyniki = []
    kotwice = set(q) & GRUPY.keys()
    for u, lst in po_url.items():
        lst.sort(reverse=True)
        tt = I['tyt'].get(u, set())
        if (kotwice and not kotwice <= tt) or (not kotwice and not set(q) & tt): continue
        trafienie = sum(idf[t] for t in q if t in tt)
        pokrycie = len(set(q) & tt) / len(q)
        if pokrycie < 0.20: continue
        w = lst[0][0] + 0.15 * sum(x[0] for x in lst[1:4]) + 3 * trafienie + 4 * pokrycie
        w -= 1.5 * len((tt & GRUPY.keys()) - kotwice)
        wyniki.append((w, u, lst))
    wyniki.sort(key=lambda x: -x[0])
    out = []
    wazne = ('Co musisz zrobić', 'Kto może', 'Ile zapłacisz', 'Ile będziesz czekać', 'Co musisz przygotować', 'Gdzie', 'Jak odbierzesz', 'Termin')
    fraza = _bez(zapytanie.lower())
    intencja = next((prefiksy for wzor, prefiksy in (
        (r'koszt|oplata|zaplac', ('Ile zapłacisz', 'Opłaty')),
        (r'czek|termin|kiedy|ile dni', ('Termin', 'Ile będziesz czekać')),
        (r'odbior|odebrac', ('Jak odbierzesz',)),
        (r'przygotowac|potrzebuj|jakie dokument', ('Co musisz przygotować', 'Dokumenty')),
    ) if re.search(wzor, fraza)), ('Co musisz zrobić',))
    for w, u, lst in wyniki[:n]:
        kid = [I['frag'][i]['karta_id'] for _, i in lst]
        warianty = list(dict.fromkeys(kid))[:wariantow]
        wv = []
        for k_id in warianty:
            k = I['karty'].get(k_id, {})
            trafione = [I['frag'][i]['sekcja'] for _, i in lst if I['frag'][i]['karta_id'] == k_id]
            sekcje = sorted(enumerate(_sekcje(k)), key=lambda p: (
                not p[1].get('tytuł', '').startswith(intencja),
                trafione.index(p[1].get('tytuł', '')) if p[1].get('tytuł', '') in trafione else len(trafione),
                not p[1].get('tytuł', '').startswith(wazne)))
            sek = [dict(id=f'{k_id}:{i + 1}', sekcja=x.get('tytuł', ''),
                        tresc=re.sub(r'\n{3,}', '\n\n', x.get('treść_md', '')))
                   for i, x in sekcje if len(x.get('treść_md', '')) <= znakow]
            wv.append(dict(wariant=_warunki(k), sekcje=sek[:7]))
        k0 = I['karty'].get(warianty[0], {})
        if not any(v['sekcje'] for v in wv): continue
        out.append(dict(usluga=k0.get('usługa', ''), url=u, aktualizacja=(k0.get('ostatnia_aktualizacja') or '')[:10],
                        instytucja=k0.get('instytucja_usługa', ''), zrodlo=k0.get('źródło', ''), opis=(k0.get('opis_md') or '')[:600], warianty=wv))
    return out

def gotowosc():
    if _idx is None: return dict(gotowy=False, fragmenty=0, karty=0)
    return dict(gotowy=bool(_idx['N']), fragmenty=_idx['N'], karty=len(_idx['karty']))

if __name__ == '__main__':
    import sys
    import time; t = time.time(); _wczytaj(); print('wczytanie %.1fs' % (time.time() - t)); t = time.time()
    w = szukaj(' '.join(sys.argv[1:]) or 'wniosek o dowód osobisty'); print('zapytanie %.2fs' % (time.time() - t))
    for k in w:
        print('##', k['usluga'], '|', k['url'], '|', k['aktualizacja'])
        for v in k['warianty']:
            print('  >>', v['wariant'])
            for s in v['sekcje']: print('     --', s['sekcja'], ':', s['tresc'][:160].replace('\n', ' '))
