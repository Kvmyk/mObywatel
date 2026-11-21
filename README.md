# mObywatel: najpierw sprawa, AI jako skrót

Klikalny prototyp aplikacji mObywatel na konkurs [mObywatel Challenge](https://mobywatel.ai) (zgłoszenia do 30.11.2026).
Punktem wyjścia jest prototyp Janusza Cieszyńskiego (kod MIT, katalog `prototyp/`). Nasza wersja zostawia jego mocne strony, ale nie stawia czatu w centrum:
każdą sprawę da się kliknąć, a asystent AI jest jednym z wejść, uczciwie oznaczonym i ze źródłem pod każdą odpowiedzią.

**To nie jest usługa administracji publicznej.** Osoby, numery PESEL, dokumenty i płatności są zmyślone. Nie wpisuj prawdziwych danych.

## Jak uruchomić

Wystarczy Python 3.9 lub nowszy, bez dodatkowych bibliotek i bez kluczy API (tryb demo: gotowe scenariusze):

```bash
python prototyp/serwer/server.py          # albo z innym portem: python prototyp/serwer/server.py 8791
```

Otwórz w przeglądarce `http://127.0.0.1:8790/aplikacja?osoba=marta`. Inne osoby w pokazie:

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

Otwórz [http://localhost:2115/aplikacja](http://localhost:2115/aplikacja). Bez `prototyp/.env` aplikacja działa w trybie demo. Port hosta zmienisz przez `MOBYWATEL_PORT`.
Serwer nie ma logowania. Jeśli dodasz klucze API do `prototyp/.env`, ustaw przed uruchomieniem `MOBYWATEL_PORT=127.0.0.1:2115`, aby udostępnić aplikację tylko lokalnie.

## Dokumentacja

- [docs/zmiany.md](docs/zmiany.md): co zmieniliśmy względem oficjalnego prototypu (17 zmian), według kierunków konkursu, i komu to pomaga.
- [docs/opis-zgloszenia.md](docs/opis-zgloszenia.md): tekst do formularza zgłoszeniowego (do 4000 znaków).
- [docs/research/](docs/research/): cztery raporty z badań ze źródłami: potrzeby użytkowników, audyt UX, dostępność i seniorzy, sprawy, przypomnienia i prywatność.

## Licencje

Kod prototypu jest na licencji MIT ([prototyp/LICENSE](prototyp/LICENSE)). Godło, nazwa, logo i oznaczenia mObywatela, wygląd dokumentów,
zdjęcia osób z oryginalnego pokazu i opisy usług z gov.pl nie są objęte licencją MIT (szczegóły w [prototyp/README.md](prototyp/README.md#licencja)).
Sylwetka seniora (`prototyp/mockup/assets/foto-stanislaw.jpg`) to prosty rysunek przygotowany do tego prototypu.
