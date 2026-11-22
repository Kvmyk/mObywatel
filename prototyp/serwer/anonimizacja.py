# -*- coding: utf-8 -*-
"""Anonimizacja danych osobowych przed modelem językowym (wzór Diia.AI).

Model widzi znaczniki ([PESEL_1], [TELEFON_2], [OSOBA_1]…) zamiast identyfikatorów, a serwer po odpowiedzi
wstawia prawdziwe wartości z powrotem: w tekście i w argumentach wywołań narzędzi. Jedna mapa (znacznik -> wartość)
obowiązuje przez całe zapytanie do /api/agent: rozmowę z modelem, poprawkę języka i tłumaczenie rozmowy.
Sprawdzenie: python prototyp/serwer/sprawdz_pii.py"""
import re, threading

# kolejność ma znaczenie: konto przed telefonem, telefon z +48 przed PESEL-em (+48 i 9 cyfr to też 11 cyfr), VIN przed tablicą
WZORCE = [
    ('EMAIL', re.compile(r'\b[\w.+-]+@[\w-]+(?:\.[\w-]+)+\b')),
    ('KONTO', re.compile(r'\b(?:PL ?)?\d{2}(?: ?\d{4}){6}\b')),
    # telefon: +48 i 9 cyfr z separatorami albo bez; nie rusza kwot (12 345,00) ani dłuższych liczb
    ('TELEFON', re.compile(r'(?<![\d,.])(?:(?:\+|00)48[ -]?)?(?:\d{3}[ -]\d{3}[ -]\d{3}|\d{2}[ -]\d{3}[ -]\d{2}[ -]\d{2}|[1-9]\d{8})(?![\d]|[,.]\d)')),
    ('PESEL', re.compile(r'(?<!\d)\d{11}(?!\d)')),
    ('VIN', re.compile(r'\b(?=[A-HJ-NPR-Z0-9]{17}\b)(?=[A-Z0-9]*\d)(?=[A-Z0-9]*[A-Z])[A-HJ-NPR-Z0-9]{17}\b')),
    ('PRAWO_JAZDY', re.compile(r'(?<![\d/])\d{5}/\d{2}/\d{4}(?![\d/])')),
    ('DOWOD', re.compile(r'\b[A-Z]{3} ?\d{6}\b')),
    ('PASZPORT', re.compile(r'\b[A-Z]{2} ?\d{7}\b')),
    # tablica rejestracyjna: wyróżnik powiatu (2–3 litery, pierwsza to województwo) i 4–5 znaków z cyframi i literami,
    # np. WX 4521K, WE 4K221; samych cyfr nie bierzemy, bo „PIT 2025” czy „PKD 2025” to nie tablice (tablice osoby są w słowniku)
    ('TABLICA', re.compile(r'\b[BCDEFGKLNOPRSTWZ][A-Z]{1,2} ?(?=[A-Z0-9]{4,5}\b)(?=[A-Z]*\d)(?=\d*[A-Z])[A-Z0-9]{4,5}\b')),
]
TYPY = [t for t, _ in WZORCE] + ['OSOBA', 'ADRES']
# znacznik także bez nawiasów albo z innymi nawiasami: model czasem pisze PESEL_1 albo (PESEL_1)
ZNACZNIK = re.compile(r'\[?\b(' + '|'.join(TYPY) + r')_(\d{1,3})\b\]?')

_tl = threading.local()

def slownik_persony():
    """Imię i nazwisko oraz adres zalogowanej osoby (persony.P()), najdłuższe najpierw. Imion samych nie maskujemy:
    model potrzebuje ich np. do wniosku dla dziecka."""
    try:
        import persony
        p = persony.P()
    except Exception:
        return []
    o = p.get('osoba') or {}
    out = []
    pelne = ('%s %s' % (o.get('imie', ''), o.get('nazwisko', ''))).strip()
    if ' ' in pelne: out.append(('OSOBA', pelne))
    adres = o.get('adres') or ''
    if adres:
        out.append(('ADRES', adres))
        ulica = adres.split(',')[0].strip()          # „ul. Kwiatowa 12”
        if re.search(r'\d', ulica): out.append(('ADRES', ulica))
    if p.get('zameldowanie_krotko'): out.append(('ADRES', p['zameldowanie_krotko']))
    for v in p.get('pojazdy') or []:
        if v.get('nr'): out.append(('TABLICA', v['nr']))
        if v.get('vin'): out.append(('VIN', v['vin']))
    for r in p.get('rodzina') or []:
        im = r.get('imie') or ''
        if ' ' in im: out.append(('OSOBA', im))
    return sorted(dict.fromkeys(out), key=lambda x: -len(x[1]))

def _znacznik(typ, v, mapa, odw):
    if v not in odw:
        z = '[%s_%d]' % (typ, sum(1 for k in mapa if k.startswith('[' + typ + '_')) + 1)
        mapa[z] = v; odw[v] = z
    return odw[v]

def maskuj(tekst, mapa, slownik=None):
    """Zamienia dane osobowe w tekście na znaczniki; mapa (znacznik -> wartość) jest uzupełniana."""
    if not isinstance(tekst, str) or not tekst: return tekst
    odw = {v: k for k, v in mapa.items()}
    for typ, v in (slownik_persony() if slownik is None else slownik):
        if v and v in tekst: tekst = tekst.replace(v, _znacznik(typ, v, mapa, odw))
    for typ, wz in WZORCE:
        tekst = wz.sub(lambda m, typ=typ: _znacznik(typ, m.group(0), mapa, odw), tekst)
    return tekst

def przywroc(x, mapa):
    """Odwrotność maskuj, także w słownikach i listach (argumenty wywołań narzędzi). Toleruje znaczniki bez nawiasów."""
    if not mapa: return x
    if isinstance(x, str):
        return ZNACZNIK.sub(lambda m: mapa.get('[%s_%s]' % (m.group(1), m.group(2)), m.group(0)), x)
    if isinstance(x, list): return [przywroc(i, mapa) for i in x]
    if isinstance(x, dict): return {k: przywroc(v, mapa) for k, v in x.items()}
    return x

# pola techniczne formatów Anthropic, OpenAI Responses i Chat Completions: nie maskujemy ich
TECHNICZNE = {'role', 'type', 'id', 'call_id', 'tool_use_id', 'tool_call_id', 'name', 'model', 'cache_control', 'is_error', 'podpis'}

def maskuj_gleboko(x, mapa, slownik=None):
    """Maskuje każdy tekst w strukturze wiadomości (system, treść, argumenty tool_use, wyniki narzędzi)."""
    if slownik is None: slownik = slownik_persony()
    if isinstance(x, str): return maskuj(x, mapa, slownik)
    if isinstance(x, list): return [maskuj_gleboko(i, mapa, slownik) for i in x]
    if isinstance(x, dict): return {k: (v if k in TECHNICZNE else maskuj_gleboko(v, mapa, slownik)) for k, v in x.items()}
    return x

# --- mapa jednego zapytania (wątek obsługujący /api/agent) ---
def nowa_mapa():
    _tl.mapa = {}
    return _tl.mapa

def mapa():
    """Mapa bieżącego zapytania; poza zapytaniem nowa, pusta."""
    m = getattr(_tl, 'mapa', None)
    return m if m is not None else nowa_mapa()

def maskuj_teksty(teksty):
    """Lista tekstów -> zamaskowane, z mapą bieżącego zapytania (tłumaczenie rozmowy)."""
    m = mapa()
    return [maskuj(t, m) for t in teksty]

def przywroc_teksty(teksty):
    m = mapa()
    return [przywroc(t, m) for t in teksty]

# --- dziennik: maskowanie bez mapy zwrotnej ---
def maskuj_do_logu(tekst):
    if not isinstance(tekst, str) or not tekst: return tekst
    return maskuj(tekst, {})
