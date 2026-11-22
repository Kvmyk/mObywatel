"""Wspólny budżet czasu oraz kontekst wysyłany do modeli."""
import contextvars
import hashlib
import hmac
import json
import os
import re
import time
import urllib.error

from narzedzia import WSZYSTKIE
from wiedza import _bez

BUDZET = float(os.environ.get('AGENT_TURN_TIMEOUT') or 25)
TERMIN = contextvars.ContextVar('termin_tury', default=None)
PRZEJSCIOWE = {408, 429, 500, 502, 503, 504, 529}
_KLUCZ_POTWIERDZENIA = os.urandom(32)


def _mac_potwierdzenia(conv, osoba, wywolanie, stan, czas):
    dane = json.dumps([conv, osoba, wywolanie, stan, czas], sort_keys=True, ensure_ascii=False).encode()
    return hmac.new(_KLUCZ_POTWIERDZENIA, dane, hashlib.sha256).hexdigest()


def podpisz_potwierdzenie(conv, osoba, wywolanie, stan):
    czas = int(time.time())
    return '%d.%s' % (czas, _mac_potwierdzenia(conv, osoba, wywolanie, stan, czas))


def poprawny_podpis(podpis, conv, osoba, wywolanie, stan):
    if not isinstance(podpis, str) or not re.fullmatch(r'\d{1,12}\.[0-9a-f]{64}', podpis):
        return False
    czas, otrzymany = podpis.split('.', 1)
    czas = int(czas)
    return 0 <= time.time() - czas <= 3600 and hmac.compare_digest(
        otrzymany, _mac_potwierdzenia(conv, osoba, wywolanie, stan, czas))


def pozostalo(limit):
    termin = TERMIN.get()
    czas = min(limit, termin - time.monotonic()) if termin is not None else limit
    if czas <= 0:
        raise TimeoutError('Przekroczono czas odpowiedzi asystenta. Spróbuj ponownie.')
    return czas


def czekaj(sekundy):
    time.sleep(pozostalo(sekundy))
    pozostalo(sekundy)


def przejsciowy(blad):
    if isinstance(blad, urllib.error.HTTPError):
        return blad.code in PRZEJSCIOWE
    if isinstance(blad, urllib.error.URLError):
        return isinstance(blad.reason, (TimeoutError, ConnectionError))
    return isinstance(blad, (TimeoutError, ConnectionError))


def tekst_uzytkownika(wiadomosc):
    if wiadomosc.get('role') != 'user':
        return ''
    tresc = wiadomosc.get('content')
    if isinstance(tresc, str):
        return tresc
    return ' '.join(b.get('text', '') for b in tresc or [] if b.get('type') == 'text')


def kontekst(messages, limit=28000):
    """Tnij na granicy pełnych grup narzędzi i zachowuj początek bieżącej tury."""
    grupy = []
    for m in messages:
        ostatnia = grupy[-1][-1] if grupy else {}
        wyniki = isinstance(m.get('content'), list) and any(b.get('type') == 'tool_result' for b in m['content'])
        if wyniki and ostatnia.get('role') == 'assistant':
            grupy[-1].append(m)
        else:
            grupy.append([m])
    poczatek = next((i for i in range(len(grupy) - 1, -1, -1)
                     if any(tekst_uzytkownika(m) for m in grupy[i])), None)
    wybrane = []
    for i in range(len(grupy) - 1, -1, -1):
        grupa = grupy[i]
        rozmiar = len(json.dumps(grupa, ensure_ascii=False))
        if wybrane and rozmiar > limit:
            if poczatek is not None and i >= poczatek:
                pytanie = next(tekst_uzytkownika(m) for m in grupy[poczatek] if tekst_uzytkownika(m))
                wybrane.append([dict(role='user', content=pytanie)])
            break
        wybrane.append(grupa)
        limit -= rozmiar
    return [m for grupa in reversed(wybrane) for m in grupa]


_WSPOLNE = {'karta_uslugi', 'gdzie_zalatwic', 'zaproponuj_odpowiedzi', 'wybor_wielokrotny',
            'zakoncz_rozmowe', 'ustaw_przypomnienie', 'do_zalatwienia', 'twoje_sprawy', 'pokaz_dokument'}
_SPRAWY = (
    (r'dowod|paszport|pesel|portfel|dokument', 'dokument|dowod|paszport|pesel|przekaz_dane|przyjmij_dane'),
    (r'pojazd|samochod|\baut[oa]\b|stlucz|kolizj|rejestrac|pcc|\boc\b|vin|mandat', 'pojazd|oc$|kierow|pcc|kolizj|szkod|dokument|naleznosci|przyjmij_dane'),
    (r'dzieck|urodz|narodz|\b800|rodzin|\bkdr\b', 'dzieck|urodz|800|rodzin|paszport|odpis|kdr'),
    (r'sms|oszust|cert|phishing|link', 'wiadomosc|cert|pesel|dokument'),
    (r'firm|ceidg|dzialaln|zus|podat|platn|oplac', 'firm|pkd|zus|naleznosci|zaplac'),
    (r'wybor|glosow', 'wybor|glosow'),
    (r'podroz|odyseusz|kraju', 'podroz|kraj|odyseusz'),
)


def narzedzia(messages):
    pytania = [_bez(tekst_uzytkownika(m).lower()) for m in messages[-16:]]
    trafienia = [p for p in pytania if p.strip()]
    if not trafienia:
        return WSZYSTKIE
    temat = trafienia[-1]
    pasujace = [w for q, w in _SPRAWY if re.search(q, temat)]
    if not pasujace and len(temat.split()) <= 4:
        pasujace = [w for q, w in _SPRAWY if any(re.search(q, tekst) for tekst in trafienia[-3:-1])]
    if not pasujace:
        return WSZYSTKIE
    ostatnie = {b.get('name') for m in messages[-8:] if m.get('role') == 'assistant'
                for b in m.get('content', []) if isinstance(b, dict) and b.get('type') == 'tool_use'}
    return [t for t in WSZYSTKIE if t['name'] in _WSPOLNE | ostatnie
            or any(re.search(w, t['name']) for w in pasujace)]


def postep(nazwa):
    if nazwa in {'moje_pojazdy', 'historia_pojazdu', 'punkty_karne', 'bezpieczny_autobus'}:
        return 'Sprawdzam CEPiK…'
    if nazwa == 'sprawdz_oc':
        return 'Sprawdzam ubezpieczenie pojazdu…'
    if nazwa in {'karta_uslugi', 'gdzie_zalatwic'}:
        return 'Sprawdzam oficjalne źródła…'
    if nazwa == 'status_pesel':
        return 'Sprawdzam status PESEL…'
    return 'Sprawdzam dane sprawy…'
