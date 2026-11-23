"""Wspólny budżet czasu oraz kontekst wysyłany do modeli."""
import contextvars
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
# podpisy kart potwierdzenia: ochrona.py (podpis_akcji, poprawny_podpis_akcji, zuzyj_podpis)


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


_POSTEP = {
    'historia_pojazdu': 'Sprawdzam historię pojazdu…',
    'moje_pojazdy': 'Sprawdzam Twoje pojazdy…',
    'punkty_karne': 'Sprawdzam punkty karne…',
    'bezpieczny_autobus': 'Sprawdzam dane autobusu…',
    'sprawdz_oc': 'Sprawdzam ubezpieczenie pojazdu…',
    'karta_uslugi': 'Szukam oficjalnej karty usługi…',
    'gdzie_zalatwic': 'Sprawdzam, gdzie załatwisz sprawę…',
    'status_pesel': 'Sprawdzam, czy PESEL jest zastrzeżony…',
    'moje_dokumenty': 'Sprawdzam Twoje dokumenty…',
    'do_zalatwienia': 'Sprawdzam, co masz do załatwienia…',
    'twoje_sprawy': 'Sprawdzam status Twoich spraw…',
    'skrzynka': 'Sprawdzam pisma w skrzynce…',
    'naleznosci': 'Sprawdzam, co masz do zapłaty…',
    'analizuj_wiadomosc': 'Sprawdzam podejrzaną wiadomość…',
    'recepty': 'Sprawdzam recepty…',
}


def postep(nazwa):
    return _POSTEP.get(nazwa, 'Sprawdzam dane sprawy…')


_SKUTKI = {
    'zastrzez_dokumenty': 'Dokumenty trafią do systemu Dokumenty Zastrzeżone.',
    'zastrzez_pesel': 'Po potwierdzeniu numer PESEL będzie zastrzeżony w pokazie.',
    'cofnij_zastrzezenie_pesel': 'Po potwierdzeniu zastrzeżenie numeru PESEL zostanie cofnięte w pokazie.',
    'zawies_dowod': 'Zawieszonym e-dowodem nie będzie można się posłużyć.',
    'odwies_dowod': 'Po potwierdzeniu zawieszenie e-dowodu zostanie cofnięte.',
    'cofnij_zastrzezenie_dokumentu': 'Po potwierdzeniu dokument straci zastrzeżenie w bankach.',
    'wniosek_dowod': 'W pokazie wniosek trafi do urzędu. Sprawdź dalsze kroki w szczegółach.',
    'wniosek_paszport': 'W pokazie wniosek trafi do punktu paszportowego.',
    'zglos_urodzenie': 'W pokazie zgłoszenie trafi do urzędu stanu cywilnego.',
    'wniosek_800plus': 'W pokazie wniosek trafi do ZUS.',
    'wyslij_pismo': 'W pokazie adresat otrzyma pismo przez e-Doręczenia.',
    'podpisz_dokument': 'W pokazie podpis zostanie dodany do dokumentu.',
    'zamow_odpis_kw': 'W pokazie zamówisz i opłacisz dokument z księgi wieczystej.',
    'zaplac': 'W pokazie opłacisz należności wymienione w szczegółach.',
    'umow_ewizyte_zus': 'W pokazie zarezerwujesz wybrany termin e-wizyty w ZUS.',
    'zglos_zbycie_pojazdu': 'W pokazie zgłosisz zbycie pojazdu.',
    'umowa_kupna_pojazdu': 'W pokazie druga strona otrzyma umowę do podpisu.',
    'oswiadczenie_kolizji': 'W pokazie zapiszesz oświadczenie o kolizji.',
    'zglos_szkode': 'W pokazie zgłoszenie trafi do ubezpieczyciela.',
    'zloz_pcc3': 'W pokazie złożysz deklarację PCC-3 i opłacisz podatek.',
    'zglos_incydent_cert': 'W pokazie zgłoszenie trafi do CERT Polska.',
    'zgloszenie': 'W pokazie zgłoszenie trafi do wskazanej instytucji.',
    'zapisz_na_szkolenie': 'W pokazie zapiszesz się na wybrane szkolenie.',
    'zglos_podroz': 'W pokazie zgłosisz podróż w systemie Odyseusz.',
    'zmien_miejsce_glosowania': 'W pokazie wniosek o zmianę miejsca głosowania trafi do urzędu.',
    'zaloz_firme': 'W pokazie złożysz wniosek o wpis firmy do CEIDG.',
}

def skutek(nazwa, argumenty):
    if nazwa == 'zastrzez_dokumenty' and argumenty.get('uniewaznij'):
        return 'Dokumenty zostaną zastrzeżone i unieważnione w pokazie. Unieważnienia nie można cofnąć.'
    if nazwa == 'aktualizuj_dane_kontaktowe':
        return ('W pokazie nowy numer lub adres zostanie zapisany.'
                if argumenty.get('kod') else 'W pokazie kod trafi na nowy numer lub adres.')
    return _SKUTKI[nazwa]
