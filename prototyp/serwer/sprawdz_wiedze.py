"""Sprawdza jakość lokalnego wyszukiwania, bez klucza API i połączenia z siecią."""
import wiedza

PYTANIA = (
    ('wniosek o nowy dowód osobisty', '/uzyskaj-dowod-osobisty'),
    ('jak złożyć wniosek o dowód dla dziecka', '/uzyskaj-dowod-osobisty-dla-dziecka-lub-podopiecznego'),
    ('co zrobić ze zgubionym dowodem', '/zglos-utrate-lub-uszkodzenie-swojego-dowodu-osobistego-uniewaznij-dowod'),
    ('jak odblokować e-dowód', '/zglos-zawieszenie-lub-cofnij-zawieszenie-swojego-e-dowodu'),
    ('chcę zastrzec PESEL', '/zastrzez-swoj-numer-pesel-lub-cofnij-zastrzezenie'),
    ('gdzie złożyć wniosek o paszport dla osoby dorosłej', '/uzyskaj-paszport-usluga-dla-osoby-doroslej'),
    ('paszport dla dziecka', '/uzyskaj-paszport-dla-dziecka'),
    ('co zrobić, żeby dostać paszport tymczasowy', '/uzyskaj-paszport-tymczasowy'),
    ('jak zgłosić narodziny dziecka', '/zglos-urodzenie-dziecka'),
    ('jak złożyć wniosek o 800+', '/skorzystaj-z-programu-rodzina-500'),
    ('gdzie sprawdzę historię auta', '/sprawdz-historie-pojazdu'),
    ('co zrobić po stłuczce', '/mstluczka-koniec-papierowych-formalnosci-po-kolizji-drogowej-dla-uzytkownikow-aplikacji-mobywatel'),
    ('jak zmienić miejsce głosowania', '/zmien-miejsce-glosowania'),
    ('jak wyrobić KDR dla dziecka', '/uzyskaj-karte-duzej-rodziny'),
    ('jak zapłacić w ePłatnościach', '/jak-korzystac-z-eplatnosci'),
    ('jak zrealizować e-receptę', '/erecepta'),
    ('gdzie sprawdzić OC samochodu', '?dDocName=UCM_UFG_009361'),
    ('jaki jest PCC za kupno auta', '/stawki-i-limity'),
    ('wniosek', None),
    ('jak złożyć wniosek', None),
    ('jak ugotować zupę', None),
)


def sprawdz():
    bledy = []
    for pytanie, oczekiwany in PYTANIA:
        wyniki = wiedza.szukaj(pytanie, n=2)
        url = wyniki[0]['url'] if wyniki else None
        if (oczekiwany is None and wyniki) or (oczekiwany and (not url or not url.endswith(oczekiwany))):
            bledy.append(f'{pytanie!r}: {url!r}, oczekiwano {oczekiwany!r}')
        for karta in wyniki:
            if not karta['url'].startswith('https://'):
                bledy.append(f'{pytanie!r}: brak adresu źródłowego')
            sekcje = [s for v in karta['warianty'] for s in v['sekcje']]
            if not sekcje or len({s['id'] for s in sekcje}) != len(sekcje):
                bledy.append(f'{pytanie!r}: brak sekcji lub powtórzone identyfikatory')
    if bledy:
        raise SystemExit('\n'.join(bledy))
    print(f'Wiedza: {len(PYTANIA)}/{len(PYTANIA)} sprawdzonych pytań. {wiedza.gotowosc()}')


if __name__ == '__main__':
    sprawdz()
