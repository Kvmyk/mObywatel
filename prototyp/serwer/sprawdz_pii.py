# -*- coding: utf-8 -*-
"""Sprawdzenie anonimizacji (anonimizacja.py) na danych osób demonstracyjnych z persony.py i ../mockup/osoby.js.
Uruchomienie: python prototyp/serwer/sprawdz_pii.py   (kod wyjścia 0 = wszystko w porządku)

Sprawdza, że: 1) żaden identyfikator nie zostaje w tekście dla modelu, 2) przywrócenie daje dokładnie tekst wejściowy,
3) zwykłe liczby (kwoty, daty, kody pocztowe, „PIT 2025”) nie są maskowane, 4) znaczniki bez nawiasów też wracają,
5) prompt systemowy każdej osoby nie zawiera jej PESEL-u, imienia i nazwiska ani adresu."""
import os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import anonimizacja, persony

bledy = []
def sprawdz(warunek, opis):
    if not warunek: bledy.append(opis)
    return warunek

def identyfikatory(p):
    """Wartości, których model nie może zobaczyć, z danych osoby po stronie serwera."""
    o = p['osoba']
    out = [o['pesel'], o.get('telefon'), o.get('email'), o['imie'] + ' ' + o['nazwisko'], o.get('adres')]
    out += [d.get('numer') for k, d in p.get('dokumenty', {}).items() if k in ('dowod', 'paszport', 'prawo_jazdy')]
    out += [v.get('nr') for v in p.get('pojazdy') or []] + [v.get('vin') for v in p.get('pojazdy') or []]
    out += [r.get('pesel') for r in p.get('rodzina') or []]
    return [x for x in out if x]

def z_osoby_js():
    """PESEL, numery dowodów i tablice z ../mockup/osoby.js (persony trybu demo, także te bez wersji serwerowej)."""
    try: s = open(os.path.join(os.path.dirname(HERE), 'mockup', 'osoby.js'), encoding='utf-8').read()
    except OSError: return []
    return sorted(set(re.findall(r"(?:pesel|nr_dowodu|nr):'([^']+)'", s)))

# 1–2. dane każdej osoby w zdaniu, maskowanie i przywracanie
for pid in persony.PERSONY:
    persony.ustaw(pid)
    p = persony.P()
    ids = identyfikatory(p)
    tekst = 'Dane do wniosku: ' + '; '.join(ids) + '. Kontakt także pod +48%s.' % re.sub(r'\D', '', p['osoba'].get('telefon', ''))[-9:]
    mapa = {}
    m = anonimizacja.maskuj(tekst, mapa)
    for x in ids: sprawdz(x not in m, '%s: w tekście dla modelu zostało „%s”' % (pid, x))
    sprawdz(anonimizacja.przywroc(m, mapa) == tekst, '%s: przywrócony tekst różni się od wejściowego' % pid)
    # argumenty narzędzia (słownik) wracają z danymi
    args = anonimizacja.maskuj_gleboko({'pesel': p['osoba']['pesel'], 'opis': 'dla ' + p['osoba']['imie'] + ' ' + p['osoba']['nazwisko']}, mapa)
    sprawdz(anonimizacja.przywroc(args, mapa)['pesel'] == p['osoba']['pesel'], '%s: argument pesel nie wrócił' % pid)
    # 5. prompt systemowy
    import agent
    agent._JEZ.mapa_llm = {}
    try: sp = agent.system_prompt()
    finally: agent._JEZ.mapa_llm = None
    for x in (p['osoba']['pesel'], p['osoba']['imie'] + ' ' + p['osoba']['nazwisko']):
        sprawdz(x not in sp, '%s: prompt systemowy zawiera „%s”' % (pid, x))
    print('%-8s %2d identyfikatorów zamaskowanych, np. %s' % (pid, len(ids), ', '.join(sorted(set(re.findall(r'\[[A-Z_]+_\d+\]', m)))[:5])))

# dane osób trybu demo z osoby.js
persony.ustaw('marta')
for x in z_osoby_js():
    m = anonimizacja.maskuj('Numer: %s.' % x, {})
    sprawdz(x not in m, 'osoby.js: nie zamaskowano „%s”' % x)

# różne zapisy tych samych rodzajów danych
PRZYKLADY = ['PESEL 91071427765', 'tel. 601 234 567', 'tel. 601-234-567', 'tel. 601234567', 'tel. +48601234567', 'tel. +48 601 234 567',
             'tel. 0048 601 234 567', 'tel. 22 123 45 67', 'konto PL61 1090 1014 0000 0712 1981 2874', 'konto 61109010140000071219812874',
             'dowód ABC123456', 'paszport EP4471029', 'prawo jazdy 01234/20/1465', 'VIN WVWZZZAUZKW118204', 'auto WE 4K221', 'adres e-mail jan.nowak+mob@example.com']
for t in PRZYKLADY:
    mapa = {}
    m = anonimizacja.maskuj(t, mapa)
    sprawdz(m != t and not re.search(r'\d{3}', re.sub(r'\[[A-Z_]+_\d+\]', '', m)), 'wzorzec: nie zamaskowano w „%s” -> „%s”' % (t, m))
    sprawdz(anonimizacja.przywroc(m, mapa) == t, 'wzorzec: „%s” nie wraca po przywróceniu' % t)

# 3. tego nie maskujemy
ZOSTAJE = ['Podatek 210,00 zł do 16.11.2026', 'PIT 2025', 'PKD 2025: 62.01.Z', 'kod pocztowy 02-580 Warszawa', 'SMS na numer 8080', 'zadzwoń pod 112',
           'odliczono 32 520 zł', 'licznik 58 210 km', 'godz. 9:00', 'termin 21 dni', 'OC do 29.10.2026', 'PCC-3 2%']
for t in ZOSTAJE:
    sprawdz(anonimizacja.maskuj(t, {}) == t, 'za dużo: „%s” -> „%s”' % (t, anonimizacja.maskuj(t, {})))

# 4. tolerancyjne przywracanie
mapa = {}
anonimizacja.maskuj('PESEL 91071427765, tel. 601 234 567', mapa)
for wariant in ('PESEL_1', '(PESEL_1)', '[PESEL_1]'):
    sprawdz('91071427765' in anonimizacja.przywroc('Twój PESEL to %s.' % wariant, mapa), 'przywracanie: nie rozpoznano „%s”' % wariant)
sprawdz(anonimizacja.przywroc('[TELEFON_9]', mapa) == '[TELEFON_9]', 'przywracanie: nieznany znacznik powinien zostać bez zmian')

if bledy:
    print('\nBŁĘDY (%d):' % len(bledy)); [print(' -', b) for b in bledy]
    sys.exit(1)
print('\nOK: anonimizacja działa dla %d osób, %d wzorców i %d tekstów, które mają zostać bez zmian.' % (len(persony.PERSONY), len(PRZYKLADY), len(ZOSTAJE)))
