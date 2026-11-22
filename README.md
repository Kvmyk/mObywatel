# mObywatel: najpierw sprawa, AI jako skrót

Klikalny prototyp aplikacji mObywatel na konkurs [mObywatel Challenge](https://mobywatel.ai) (zgłoszenia do 30.11.2026).
Punktem wyjścia jest prototyp Janusza Cieszyńskiego (kod MIT, katalog `prototyp/`). Interfejs stawia sprawy i dokumenty na pierwszym planie: każda pozycja ma jedną główną akcję i menu „⋯”, ekran główny pokazuje dokumenty oraz jedną kartę „Dziś”, a puste sekcje pozostają ukryte. Asystent AI jest jednym z wejść, ma jeden nagłówek, krótkie wprowadzenie na jednym ekranie i źródło pod odpowiedziami.

**To nie jest usługa administracji publicznej.** Osoby, numery PESEL, dokumenty i płatności są zmyślone. Nie wpisuj prawdziwych danych.

## Jak uruchomić

Wystarczy Python 3.9 lub nowszy, bez dodatkowych bibliotek i bez kluczy API (tryb demo: gotowe scenariusze):

```bash
python prototyp/serwer/server.py          # albo z innym portem: python prototyp/serwer/server.py 8791
```

Otwórz w przeglądarce `http://127.0.0.1:8790/?osoba=marta`. Stare linki `/aplikacja` przekierowują na `/`. Domyślnie serwer działa w trybie skryptowym, więc klucze API nie są potrzebne. Inne osoby w pokazie:

| Adres | Kto |
|---|---|
| `?osoba=marta` | Marta, 35 lat, Warszawa, mama trójki dzieci |
| `?osoba=jan` | Jan, 43 lata, Kraków, własna firma |
| `?osoba=ewa` | Ewa, 57 lat, Lublin, opiekuje się mamą (pomoc bliskiej osobie) |
| `?osoba=kacper` | Kacper, 20 lat, Gdańsk, student, młody kierowca |
| `?osoba=stanislaw` | Stanisław, 72 lata, emeryt z gminy wiejskiej w świętokrzyskim |

Przydatne przełączniki: `&faceid=blad` pokazuje nieudane rozpoznanie twarzy (i drogę przez PIN), `&intro=0` pomija wprowadzenie do asystenta,
`&tryb=skrypt` wymusza tryb demo także przy działającym asystencie.
Katalog `prototyp/mockup/` można też wystawić na zwykłym hostingu plików statycznych i otworzyć `index.html`. Bez serwera Pythona prototyp działa zawsze w trybie demo.

Pełny asystent AI (z modelem językowym, także z polskimi modelami Bielik i PLLuM) i głos opisuje [prototyp/README.md](prototyp/README.md).

## Docker

Uruchom polecenie w katalogu głównym repozytorium.

```bash
docker compose up --build
```

Otwórz [http://localhost:2115/](http://localhost:2115/). Tryb skryptowy działa bez kluczy API. Port hosta zmienisz przez `MOBYWATEL_PORT`. Serwer nie ma logowania; po dodaniu kluczy API do `prototyp/.env` ustaw `MOBYWATEL_PORT=127.0.0.1:2115`, aby udostępnić go tylko lokalnie.

## Interfejs i dostępność

Katalog zaczyna się od 6 najczęstszych spraw i wyszukuje także synonimy oraz literówki. Widok prosty ma 4 duże kafelki i nie ma dolnego paska. Szczegóły potwierdzeń są zwinięte, a przed podpisaniem pisma pojawia się jedna karta z projektem odpowiedzi. Panel „Pokaż prototyp” poza ekranem telefonu przełącza osoby i układ dokumentów. Dostępne są pełne tłumaczenia polskie, angielskie i ukraińskie, obsługa klawiatury i czytników ekranu, duży tekst, szerokość 320 px oraz tryb ciemny.

## Dokumentacja

- [docs/zmiany.md](docs/zmiany.md): co zmieniliśmy względem oficjalnego prototypu (17 zmian), według kierunków konkursu, i komu to pomaga.
- [docs/opis-zgloszenia.md](docs/opis-zgloszenia.md): tekst do formularza zgłoszeniowego (do 4000 znaków).
- [docs/research/](docs/research/): cztery raporty z badań ze źródłami: potrzeby użytkowników, audyt UX, dostępność i seniorzy, sprawy, przypomnienia i prywatność.

## Licencje

Kod prototypu jest na licencji MIT ([prototyp/LICENSE](prototyp/LICENSE)). Godło, nazwa, logo i oznaczenia mObywatela, wygląd dokumentów,
zdjęcia osób z oryginalnego pokazu i opisy usług z gov.pl nie są objęte licencją MIT (szczegóły w [prototyp/README.md](prototyp/README.md#licencja)).
Sylwetka seniora (`prototyp/mockup/assets/foto-stanislaw.jpg`) to prosty rysunek przygotowany do tego prototypu.
