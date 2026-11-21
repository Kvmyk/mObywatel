# Sprawy od A do Z, przypomnienia i prywatność

> Raport dla zadania konkursowego mObywatel Challenge (https://mobywatel.ai).
> Zakres: end-to-end cases (zameldowanie, dowód, rejestracja auta, 800+), przypomnienia i terminy, prywatność i kontrola danych.
> Stan: 21.11.2026.

---

## 1. Stan prawny i proceduralny wybranych spraw życiowych

### 1.1 Zameldowanie

**Podstawa prawna:** Ustawa z dnia 24 września 2010 r. o ewidencji ludności (Dz.U. 2010 nr 217 poz. 1427 z późn. zm.).

**Termin:** 30 dni od zamieszkania pod nowym adresem (obywatele PL i UE/EFTA).  
**Źródło:** https://www.gov.pl/web/gov/zamelduj-sie-na-pobyt-staly-lub-czasowy-dluzszy-niz-3-miesiace

**Kanał online:** e-usługa „Zamelduj się" na gov.pl (wymaga Profilu Zaufanego, e-dowodu lub bankowości elektronicznej). Możliwe zameldowanie dla siebie i małoletniego dziecka.

**Kroki online:**
1. Zaloguj się na gov.pl przez Profil Zaufany / e-dowód / bankowość.
2. Wybierz rodzaj pobytu (stały lub czasowy > 3 mies.) i wskaż, kogo meldujesz.
3. Wypełnij formularz (część danych zaciągana automatycznie z PESEL).
4. Dołącz dokumenty (jeśli nie jesteś właścicielem: umowę najmu lub oświadczenie właściciela).
5. Podpisz i wyślij.
6. W przypadku właściciela, którego dane zgadzają się z księgą wieczystą – system może zameldować automatycznie.

**Opłaty:**
- Samo zameldowanie: **bezpłatne**.
- Zaświadczenie o zameldowaniu na pobyt czasowy: **17 zł** (opłata skarbowa).
- Zaświadczenie o zameldowaniu na pobyt stały: **bezpłatne**.

**Wymeldowanie:** można dokonać jednocześnie z zameldowaniem w nowym miejscu (jeden wniosek).

**Gdzie nie działa online:** zameldowanie dla dorosłych dzieci ani osób spoza rodziny nie jest możliwe przez jedną e-usługę.  
**Źródło:** https://www.gov.pl

---

### 1.2 Nowy dowód osobisty (wniosek, odbiór, utrata, zastrzeżenie)

**Podstawa prawna:** Ustawa z dnia 6 sierpnia 2010 r. o dowodach osobistych (Dz.U. 2010 nr 167 poz. 1131 z późn. zm.).

**Wniosek online:**
- Przez gov.pl (Profil Zaufany / e-dowód / podpis kwalifikowany) lub osobiście w dowolnym urzędzie gminy.
- Po złożeniu online: obowiązkowa wizyta w urzędzie **w ciągu 30 dni** – złożenie odcisków palców i wzoru podpisu (pominięcie = wniosek anulowany).
- Dzieci poniżej 12 lat: bez odcisków palców, obecność dziecka od 5. roku życia wymagana przy odbiorze.

**Dokumenty:**
- Zdjęcie 35×45 mm (online: plik cyfrowy; urząd może poprosić o inne).
- Poprzedni dowód lub paszport (do wglądu).

**Opłata:** **bezpłatnie**.

**Termin realizacji:** do **30 dni** od wizyty w urzędzie.

**Odbiór:** wyłącznie osobiście w urzędzie, w którym złożono odciski palców. Przy odbiorze aktywacja warstwy elektronicznej (e-dowód).  
**Źródło:** https://www.gov.pl/web/gov/uzyskaj-dowod-osobisty; https://mobywatel.gov.pl

**Utrata / kradzież:**
- Zastrzeżenie w Systemie Dokumenty Zastrzeżone (ZBP/SDZ): banki i operatorzy telko muszą sprawdzać przy umowach – cofalne.
- Zawieszenie (blokada) e-dowodu: na 14 dni, przez aplikację mObywatel, gdy jest szansa na odnalezienie; po 14 dniach bez odblokowania → unieważnienie automatyczne.
- Unieważnienie w Rejestrze Dowodów Osobistych: nieodwracalne; automatycznie zastrzega PESEL z urzędu.
- Zaświadczenie o utracie: ważne do 2 miesięcy; nie jest dokumentem tożsamości; wpada do e-Doręczeń.

**Zastrzeżenie PESEL:**
- Dostępne w aplikacji mObywatel i na gov.pl.
- Historia weryfikacji (kto, kiedy, po co sprawdzał) widoczna w mObywatelu i na gov.pl.
- Obowiązek weryfikacji przez banki, firmy pożyczkowe, operatorów telko, notariuszy od 1.06.2024.  
  **Źródło:** https://www.gov.pl/web/gov/sprawdz-kto-weryfikowal-czy-masz-zastrzezony-numer-pesel

---

### 1.3 Rejestracja pojazdu po zakupie

**Podstawa prawna:** Ustawa Prawo o ruchu drogowym; zmiany od 1 stycznia 2024 r.

**Termin:** **30 dni** od dnia zakupu / nabycia (podpisania umowy). Dla przedsiębiorców obrotu pojazdami: 90 dni.

**Uwaga (zmiana 2024):** Zlikwidowano obowiązek samego „zgłoszenia nabycia" – teraz jedyną czynnością jest złożenie wniosku o rejestrację (przerejestrowanie).

**Kary za nierejestrowanie (nakładane przez starostę):**
- Przekroczenie terminu powyżej 30 dni: **500 zł**.
- Przekroczenie terminu powyżej 180 dni: **1 000 zł**.  
  **Źródło:** https://warszawa19115.pl (oparcie na przepisach Prawa o ruchu drogowym)

**Opłaty w wydziale komunikacji (standardowe 2024):**
- Dowód rejestracyjny + znaki legalizacyjne: **66,50 zł**.
- Pozwolenie czasowe: **13,50 zł**.
- Tablice rejestracyjne samochodowe: **80 zł** (można zachować dotychczasowe, jeśli w dobrym stanie).

**Obowiązek OC:** wykupić przed rejestracją.

**PCC-3:** 2% wartości rynkowej pojazdu, termin **14 dni od umowy**, składane w e-Urzędzie Skarbowym (online).

**CEPiK online:** wybrany kanał elektroniczny dostępny tam, gdzie urząd to umożliwia; wniosek przez mObywatel planowany od **18.01.2027** (odbiór nadal osobiście).  
**Źródło:** prototyp/serwer/dane.py (POZA_APLIKACJA: rejestracja pojazdu); https://www.gov.pl

**Dokumenty do rejestracji (fizycznie w urzędzie):**
- Wniosek.
- Umowa kupna lub faktura.
- Poprzedni dowód rejestracyjny z ważnym badaniem technicznym.
- Tablice rejestracyjne (lub zachowanie dotychczasowych).
- Potwierdzenie OC.
- Potwierdzenie zapłaty PCC-3.

---

### 1.4 Świadczenie 800+ (kto, gdzie, kiedy)

**Podstawa prawna:** Ustawa z dnia 11 lutego 2016 r. o pomocy państwa w wychowywaniu dzieci (Dz.U. 2016 poz. 195 z późn. zm.).

**Kwota:** 800 zł miesięcznie na każde dziecko do 18. roku życia, bez kryterium dochodowego.

**Uprawnieni do złożenia wniosku:**
- Matka lub ojciec.
- Opiekun faktyczny (osoba, która wystąpiła do sądu o przysposobienie).
- Opiekun prawny.
- Rodzic zastępczy, prowadzący rodzinny dom dziecka, dyrektor placówki.

**Kanały (wyłącznie elektroniczne):**
- PUE ZUS / eZUS.
- Aplikacja mZUS.
- Portal Emp@tia.
- Bankowość elektroniczna.  
  **Źródło:** https://www.zus.pl; https://www.gov.pl/web/rodzina/800plus

**Terminy i okresy świadczeniowe:**
- Okres świadczeniowy: 1 czerwca – 31 maja roku następnego.
- Wnioski na nowy okres od **1 lutego** każdego roku.
- Złożenie do 30 kwietnia → wypłata bez przerwy od 1 czerwca.
- Złożenie po 30 czerwca → świadczenie od miesiąca złożenia (brak wyrównania za czerwiec).
- **Nowo narodzone dziecko:** złożenie wniosku w ciągu **3 miesięcy od urodzenia** = wypłata od dnia urodzenia z wyrównaniem.

**Odpowiedź ZUS:** zwykle do 1 miesiąca (maks. 2 miesiące); informacja na koncie eZUS, bez decyzji papierowej.

---

## 2. Co oferuje oficjalny mObywatel dla tych spraw i prywatności

### 2.1 Funkcje mObywatel 2.x (oficjalna aplikacja)

**Dokumenty:**
- mDowód (pełnoprawny dokument tożsamości z animowaną flagą i zegarem, podpisany kryptograficznie przez MC).
- mPrawo jazdy, mLegitymacja studencka, Karta Dużej Rodziny, mPojazd.

**Bezpieczeństwo i prywatność:**
- Zastrzeżenie PESEL jednym kliknięciem (suwak), cofnięcie bezterminowe lub czasowe.
- **Historia weryfikacji PESEL:** kto, kiedy, w jakim celu sprawdzał PESEL – widoczna w sekcji „Zastrzeż PESEL" w aplikacji i na gov.pl.  
  **Źródło:** https://www.gov.pl/web/gov/sprawdz-kto-weryfikowal-czy-masz-zastrzezony-numer-pesel; https://sprawdzamnumer.pl

**mStłuczka:**
- Wymiana danych przez znak mObywatela (bezpieczny QR rotujący co 30 s).
- Dane o pojazdach, OC (CEPiK, UFG) i tożsamości z rejestrów państwowych automatycznie.
- Oświadczenie podpisane cyfrowo z pieczęcią elektroniczną MC; PDF do obu kierowców.
- Bezpośrednie zgłoszenie szkody do ubezpieczyciela z poziomu aplikacji.  
  **Źródło:** https://www.gov.pl; https://ergohestia.pl

**e-Doręczenia (skrzynka):**
- Pełnoprawna skrzynka do doręczeń urzędowych (wymaga aktywnego ADE + potwierdzenia tożsamości mDowodem).
- Odbiór pism, wysyłanie odpowiedzi z załącznikami, potwierdzenia doręczenia (UPP/UPD).  
  **Źródło:** https://wspolnota.org.pl; https://e-doreczenia-poradnik.pl

**Powiadomienia:**
- Push o nowych funkcjach i alertach.
- Powiadomienia o statusach e-Doręczeń.
- Brak w oficjalnej aplikacji proaktywnych powiadomień o terminach (OC, badanie, dowód) skonfigurowanych przez użytkownika.

**Znak mObywatela (Potwierdź swoje dane):**
- Rotujący token (żeton) co 30 sekund.
- Zakres danych do wyboru: tożsamość, pełnoletność, prawo jazdy, dane do mStłuczki.
- Przekazanie jednorazowe; odbiorca nie dostaje trwałego dostępu.  
  **Źródło:** https://mobywatel.gov.pl

---

## 3. Analiza prototypu

### 3.1 scenarios.js – scenariusze scripted

**Zaimplementowane sprawy (scripted mode):**

| Scenariusz | Funkcja | Pokrycie |
|---|---|---|
| Zgubiony portfel | `S.portfel()` → zastrzeżenie/blokada/unieważnienie | Kompletny A–Z |
| Nowy dowód | `S.renew(powod)` | Wniosek + przypomnienie o wizycie |
| Stłuczka | `S.stluczka()` → `S.stl2()` → `S.stl3()` | Kompletny A–Z |
| Kupno auta | `S.auto()` → historia → umowa → PCC informacyjnie | Bez rejestracji |
| Narodziny dziecka | `S.dziecko()` → zgłoszenie USC + 800+ + KDR | Kompletny |
| Sprawy do załatwienia | `S.todo()` | Lista zagregowana |
| OC | `S.oc()` | Informacja + przypomnienie |

**Braki w scenarios.js:**
- **Zameldowanie** – w `POZA_APLIKACJA` (narzedzia/dane.py) jest wzorzec regex i opis; w scenarios.js brak dedykowanego flow; asystent odsyła do gov.pl.
- **Rejestracja auta** – tylko informacja w `S.auto2()`: „w wydziale komunikacji w 30 dni"; brak śledzenia 30-dniowego okna, brak kalkulatora kary, brak checklisty dokumentów.
- **800+ dla istniejącego dziecka** – scenariusz tylko po narodzinach; brak wniosku dla starszego dziecka lub wznawiania na nowy okres świadczeniowy (od 1 lutego).
- **Wymiana dowodu przed upływem ważności** – jest (`S.renew('uplyw_waznosci')`), ale brak proaktywnego wykrywania zbliżającego się terminu > 90 dni (tile Ewy: 48 dni, ale tylko dla Ewy; inne przypadki nie mają).
- Brak flow dla **zameldowania online** krok-po-kroku.

**Śledzenie kroków (progress tracker):** Prototyp po złożeniu wniosku o dowód pokazuje kartę wynikową z `numer_wniosku`, `wizyta_do`, `gotowy`, `odbior`. Ale nie ma persystentnego widgetu statusu sprawy na ekranie głównym – użytkownik musi sam zapamiętać numer i termin.

### 3.2 core.js – silnik UI

**Tiles (przypomnienia):**
- Implementacja: `const TILES = OS.tiles;` → kafelek przypomnienia pokazuje pierwszą pilną sprawę + „i N innych".
- `openTodo()` pokazuje pełną listę spraw z ikonami, opisem i datą.
- Kliknięcie kafelka → `startTopic(x.q, () => S[x.k]())`.
- **Problemy:**
  - Kafelek pokazuje zawsze tylko pierwszą pilną sprawę; priorytetyzacja jest sztywna (kolejność w `tiles[]`).
  - Brak mechanizmu eskalacji: jeśli użytkownik zignoruje pilną sprawę, kafelek nie „eskaluje" ani nie zmienia wyglądu.
  - Brak eksportu do kalendarza (`.ics`).
  - Funkcja `dPlus(n)` liczy od momentu uruchomienia, ale wizyta w urzędzie ma termin do `dPlus(30)` – brak faktycznej daty wynikającej z numeru wniosku.

**Skrzynka (inbox):**
- `$('#mailBtn').onclick` → `startTopic('Co mam w skrzynce?')` → route do `S.letter()`.
- `S.letter()` jest jednym statycznym scenariuszem (pismo z US).
- Brak dynamicznego licznika nowych wiadomości, brak badge na ikonie skrzynki.

**Profil Face ID:**
- `confirmCard` → `faceid()` – każde działanie wymaga Face ID; stały feedback użytkownikowi co zostanie wysłane i do kogo (source).
- **Brak przycisku „Cofnij"** po pomyślnym Face ID – wynik znika, nie ma mechanizmu odwołania.

### 3.3 osoby.js – persony

**Marta (35 lat, mama 3 dzieci, Warszawa):**
- Tiles: pismo z US (pilne), OC Toyoty (za 11 dni), podatek od nieruchomości.
- Sugestie: portfel, stłuczka, kupno auta, narodziny, SMS phishing.
- Brak: wznawianie 800+, zameldowanie, rejestracja auta (choć flow dla kupna auta istnieje).

**Ewa (57 lat, Lublin):**
- Tiles: dowód traci ważność (za 48 dni, pilne!), badanie auta, podatek, info z ZUS.
- Tile dla dowodu prowadzi do `S.renew('uplyw_waznosci')` – poprawne.
- Brak: scenariusz zameldowania ani żadnego procesu dla matki opieki (Ewa opiekuje się mamą).

**Kacper (20 lat, student, Gdańsk):**
- Tiles: mandat, punkty karne, stypendium, głosowanie.
- Tile głosowania: `k: 'todo'` → prowadzi do `S.todo()` (fallback, nie do faktycznego flow zmiany miejsca głosowania).
- Brak scenariusza zameldowania w Gdańsku (student na wynajmie).

**Jan (43 lata, firma, Kraków):**
- Tiles: VAT do US, OC Transportera, składki ZUS, podatek od nieruchomości.
- Brak scenariusza rejestracji nowego pojazdu po zakupie.

### 3.4 akcje.py – warstwa serwerowa (AI mode)

**Zameldowanie (`gdzie_zalatwic` z regex zameldowania):**
```python
(r'((?<!wy)(zamel|meldun|meldow)', 'Zameldowanie',
 'online na gov.pl, usługa „Zamelduj się" ...',
 'masz 30 dni od zamieszkania. Właściciel z KW zamelduje się od razu, najemca dołącza umowę...',
 'online')
```
- Poprawna odpowiedź: 30 dni, bezpłatne, dołączyć umowę, kanał online.
- **Brak:** flow krok-po-kroku w prototypie (scripted mode); nie ma `confirmCard` dla zameldowania.

**Rejestracja pojazdu (`gdzie_zalatwic`):**
```python
(r'rejestr...(aut|pojazd...)', 'Rejestracja pojazdu',
 'wydział komunikacji... w 30 dni od zakupu... Wniosek w mObywatelu ma ruszyć 18.01.2027...',
 'wniosek, umowa, dr z badaniem, tablice, opłaty. OC przed rejestracją. PCC-3 (2%, 14 dni)...',
 'osobiście')
```
- Podaje datę planowanego uruchomienia (18.01.2027) – dobra transparentność.
- Brak kalkulatora kary (500 zł po 30 dniach, 1000 zł po 180 dniach).
- Brak proaktywnego powiadomienia użytkownikowi, który ma auto z `oc_do` za 30 dni (jest) ale nie ma nowo kupionego auta w stanie.

**Wniosek o dowód (`wniosek_dowod`):**
- Pełna implementacja w `akcje.py` (podglad + wykonaj).
- Wynik zawiera `nastepne: ['przypomnienie o wizycie (ustaw_przypomnienie)']` – agent może od razu zaproponować reminder.
- **Brak:** śledzenia stanu sprawy po złożeniu (tile nie aktualizuje się dynamicznie).

**800+ (`wniosek_800plus`):**
- Implementacja: wyłącznie dla noworodka lub dziecka podanego z imienia.
- `podglad()` rozróżnia `nowe` (noworodek) vs stare dziecko.
- **Brak:** scenariusza wznawiania wniosku na nowy okres (od 1 lutego), powiadomienia w lutym.

**Prywatność i zastrzeżenie PESEL:**
- `r_status_pesel()` zwraca historię zmian i historię weryfikacji (kto sprawdzał).
- `r_sprawdz_pesel_osoby()` – sprawdzenie PESEL innej osoby z wymogiem podania celu + dokumentu.
- Uwaga: `'Ta osoba zobaczy w historii weryfikacji, że sprawdzałaś jej PESEL.'`
- **Brak:** widoku historii dostępu do danych udostępnionych przez znak mObywatela (kto, kiedy, jaki zakres dostał przez `przyjmij_dane` / `przekaz_dane`).

### 3.5 znak.js – przekazywanie danych

**Mechanizm:**
- Token rotuje co 30 s (losowy 16-bit).
- Zakresy: `tozsamosc`, `pelnoletnosc`, `prawo_jazdy`, `mstluczka`.
- Zgoda: `pConsent()` pokazuje, kto prosi (web/telefon), jaki zakres, listę pól.
- Po potwierdzeniu Face ID: dane przekazane jednorazowo, odbiorca widzi ekran „Dane znikną za 3:00".
- Uwaga w UI: `'Dane zostaną przekazane jednorazowo. Odbiorca nie dostanie dostępu do niczego więcej.'`

**Brak w znak.js:**
- Brak logu przekazań (kiedy, komu, jaki zakres) po stronie nadawcy.
- Brak możliwości wyboru przez użytkownika, które pola z zakresu przekazać (np. potwierdzenie pełnoletności bez PESEL).
- Brak notyfikacji push po kilku minutach: „Przekazałeś dane do [podmiot] – czy to było prawidłowe?".
- Zakres `pelnoletnosc` zawiera PESEL w `ZAKRESY.pelnoletnosc.pola` – to nadmiarowe; sama pełnoletność wymagałaby jedynie potwierdzenia tak/nie + zdjęcia.

### 3.6 komputer.html – weryfikacja na stronie zewnętrznej

**Mechanizm:**
- Strona Autoplus (wypożyczalnia samochodów) wyświetla znak mObywatela i czeka na skan.
- Zakres: `[['Zdjęcie','foto'], ['Imię i nazwisko','imie_nazwisko'], ['Data urodzenia','data_urodzenia'], ['PESEL','pesel'], ['Numer dowodu','nr_dowodu'], ['Prawo jazdy','prawo_jazdy']]`.
- **Problem:** Wypożyczalnia prosi o PESEL i numer dowodu przy weryfikacji kierowcy – są to dane nadmiarowe; do weryfikacji uprawnienia do kierowania wystarczyłoby: imię/nazwisko + zdjęcie + status prawa jazdy. PESEL i numer dowodu są potrzebne jedynie do umowy.
- Po pomyślnej weryfikacji strona pokazuje dane – brak timeout po stronie web; dane trwają do przeładowania strony.

---

## 4. Prywatność i kontrola danych – luki

### 4.1 Luki w historii dostępu

| Funkcja | Obecny stan | Co brakuje |
|---|---|---|
| Zastrzeżenie PESEL – historia | ✅ Zaimplementowane (r_status_pesel) | Historia jest tylko w trybie AI mode; scripted mode nie ma ekranu historii |
| Przekazanie przez znak | ✅ Jednorazowe, z zakresem | Brak logu po stronie nadawcy: „kiedy, komu, co przekazałem" |
| Zawieszenie/zastrzeżenie dowodu | ✅ W stanie sesji | Brak persystentnej historii zmian widocznej w UI |
| e-Doręczenia – dowód odbioru | ✅ UPD w skrzynce | Brak licznika nowych pism w UI (badge) |

### 4.2 Minimalizacja danych w znaku

Zakres `pelnoletnosc` w prototypie przekazuje PESEL:
```javascript
pelnoletnosc:{nazwa:'Pełnoletność',pola:[['Zdjęcie','foto'],['Pełnoletność','pelnoletnosc']]}
```
To jest poprawne – PESEL nie jest tu zawarty! Ale `tozsamosc` zawiera PESEL. W `komputer.html` (wypożyczalnia) żąda się zarówno PESEL jak i numeru dowodu przy weryfikacji kierowcy – to jest nadmiarowe i narusza zasadę minimalizacji RODO.

### 4.3 Brak widoku „Kto miał dostęp do moich danych"

Oficjalny mObywatel ma historię weryfikacji PESEL (kto sprawdzał). Prototyp ma to zaimplementowane po stronie serwera (`r_status_pesel()` → `pesel_hist` + `pesel_spr`), ale:
- Brak dedykowanego kafelka lub ekranu „Prywatność i dostęp" w UI.
- Historia dostępu przez znak mObywatela nie jest logowana ani wyświetlana.
- Brak kontroli aktywnych zgód (nie ma widoku „komu aktualnie udostępniasz dane").

---

## 5. Przypomnienia i terminy – luki

### 5.1 Obecne przypomnienia (scripted mode)

| Wydarzenie | Obecna obsługa |
|---|---|
| OC za 11 dni | Tile u Marty, `S.oc()` → propozycja przypomnienia ręczne |
| Dowód Ewy za 48 dni | Tile pilny, `S.renew()` → wniosek |
| Badanie Pandy za 21 dni | Tile u Ewy, prowadzi do `S.oc()` (!) – błąd routingu |
| Pismo z US | Tile pilny, termin odpowiedzi |
| Wniosek o dowód złożony | Jednorazowa propozycja przypomnienia o wizycie |

**Braki:**
- Brak automatycznego przypomnienia 90 dni przed końcem ważności dokumentu (poza Ewą).
- Brak przypomnienia o rejestracji auta po zakupie (brak stanu „kupiłem auto, mam 30 dni").
- Brak proaktywnego przypomnienia o 800+ w lutym każdego roku.
- Brak eksportu terminu do kalendarza (`.ics` / Google Calendar / Apple Calendar).
- Brak eskalacji: kafelek nie zmienia wyglądu po kilkudniowym ignorowaniu.
- Tile badania technicznego u Ewy prowadzi do `k: 'oc'` → `S.oc()` – powinien prowadzić do informacji o stacji kontroli pojazdów (bug w danych personas).

### 5.2 Braki w lead time'ach (wyprzedzeniu)

Optymalny czas ostrzeżenia dla każdej sprawy:

| Sprawa | Rekomendowany lead time | Prototyp |
|---|---|---|
| Ważność dowodu | 90 dni + eskalacja 30 dni | Tylko 48 dni (Ewa) |
| OC | 30 dni + 7 dni | 11 dni (Marta) |
| Badanie techniczne | 30 dni | 21 dni (Ewa) |
| Rejestracja auta | D+1, D+7, D+25 (bez rejestracji) | Brak |
| PCC-3 po kupnie auta | 7 dni od umowy (bufor przed terminem 14-dniowym) | Brak |
| 800+ – nowy okres | 1 luty każdego roku | Brak |
| Wizyta w urzędzie po wniosku dowodowym | 7 dni przed deadlinem (D+30) | Jednorazowa propozycja |

---

## 6. AI actions – transparentność

### 6.1 Obecne zabezpieczenia (dobre)

- Każda akcja z efektem ma `confirmCard` z: ikoną, tytułem, źródłem rejestru, listą pól, uwagą, przyciskiem „Podpisz i wyślij" / „Zastrzeż".
- Face ID przed wykonaniem.
- Po wykonaniu: karta wynikowa z potwierdzeniem źródła i godziną.
- Anulowanie: przycisk „Anuluj" w `confirmCard` → `'Anulowałem. Nic nie zostało wysłane.'`

### 6.2 Braki

- **Brak przycisku „Cofnij"** po wykonaniu akcji (tam gdzie cofnięcie jest możliwe, np. zastrzeżenie dokumentu, przypomnienie).
- Nieodwracalne akcje (unieważnienie dowodu): jest nota ostrzegawcza, ale nie ma dodatkowego kroku potwierdzenia.
- Brak receipt (dowód wysłania/potwierdzenia) persystentnego w UI – po zamknięciu czatu wynik znika.
- Po złożeniu wniosku o dowód: numer wniosku pojawia się w czacie, ale nie trafia automatycznie do tiles/todo jako otwarta sprawa.

---

## 7. Braki w scenariuszach life-event

### 7.1 Zameldowanie (life-event: przeprowadzka)

Prototyp **nie ma** flow zameldowania end-to-end. Możliwe odpowiedzi asystenta (AI mode): `gdzie_zalatwic('zameldowanie')` → instrukcja gov.pl. Scripted mode: brak scenariusza.

**Czego brakuje:**
- Checklist dokumentów (właściciel: KW; najemca: umowa najmu lub oświadczenie).
- Link do usługi gov.pl z objaśnieniem, jak się zalogować.
- Propozycja przypomnienia za 25 dni (5 dni przed deadlinem 30-dniowym).
- Automatyczne wymeldowanie z poprzedniego adresu.

### 7.2 Nowy dowód – flow kompletny (na podstawie stanu prototypu)

Flow jest zaimplementowany, ale:
- Brak **step trackera** z krokami: (1) Wniosek złożony → (2) Wizyta w urzędzie → (3) Dowód gotowy → (4) Odbiór.
- Brak informacji o możliwości rezerwacji wizyty online (jest wzmianka w danych `akcje.py`: `'urząd ma rezerwację wizyt online na swojej stronie' if rez else 'zapytaj urząd o termin'`).
- Brak połączenia stanu sprawy z tiles (po złożeniu wniosku tile powinien pojawić się jako „Wizyta w urzędzie – do DD.MM").

### 7.3 Rejestracja auta (life-event: zakup używanego auta)

Flow zakupu auta istnieje (`S.auto()`), ale kończy się na: umowa + „rejestracja w wydziale komunikacji w 30 dni". Brakuje:
- Licznika 30-dniowego od daty umowy (tile z odliczaniem).
- Listy dokumentów do rejestracji.
- Kalkulatora kary (500 zł / 1000 zł).
- Przypomnienia o PCC-3 (14 dni od umowy).
- Informacji o możliwości zachowania tablic (od 2024).

### 7.4 800+ – flow dla istniejących dzieci

Brak scenariusza:
- Wznowienia wniosku na nowy okres (od 1 lutego).
- Złożenia wniosku dla dziecka, które już jest w rodzinie (nie noworodek).
- Sprawdzenia statusu aktualnego wniosku.

---

## 8. Podsumowanie: gap matrix

| Kategoria | Pokrycie prototypu | Priorytet poprawy |
|---|---|---|
| Zameldowanie E2E | ❌ Brak flow | Wysoki |
| Dowód – step tracker | ⚠️ Brak persystentnego statusu | Wysoki |
| Rejestracja auta – 30-dniowy timer | ❌ Brak | Wysoki |
| 800+ – wznowienie / luty | ❌ Brak | Średni |
| Przypomnienia z lead time | ⚠️ Częściowe | Wysoki |
| Eksport do kalendarza (.ics) | ❌ Brak | Średni |
| Eskalacja tiles po ignorowaniu | ❌ Brak | Średni |
| Historia dostępu (znak) | ❌ Brak logu | Wysoki |
| Dashboard prywatności | ❌ Brak | Wysoki |
| Minimalizacja danych w znaku | ⚠️ komputer.html nadmiarowy zakres | Średni |
| Cofnięcie po akcji (undo) | ❌ Brak | Średni |
| Receipt persystentny | ❌ Brak | Niski |
| Błąd routingu tile badania Ewy | 🐛 `k:'oc'` zamiast `k:'badanie'` | Wysoki |

---

## Źródła

- https://www.gov.pl/web/gov/zamelduj-sie-na-pobyt-staly-lub-czasowy-dluzszy-niz-3-miesiace
- https://www.gov.pl/web/gov/uzyskaj-dowod-osobisty
- https://www.gov.pl/web/gov/sprawdz-kto-weryfikowal-czy-masz-zastrzezony-numer-pesel
- https://www.gov.pl/web/rodzina/800plus
- https://www.zus.pl (świadczenie wychowawcze 800+, okresy świadczeniowe)
- https://mobywatel.gov.pl (opis funkcji mObywatel 2.x)
- https://warszawa19115.pl (rejestracja pojazdu, kary, opłaty po zmianie 2024)
- https://ergohestia.pl (mStłuczka – wymiana danych)
- https://sprawdzamnumer.pl (historia weryfikacji PESEL)
- prototyp/mockup/scenarios.js (analiza scripted flows)
- prototyp/mockup/core.js (architektura UI, tiles, confirmCard)
- prototyp/mockup/osoby.js (persony i ich tiles)
- prototyp/mockup/znak.js (mechanizm przekazywania danych)
- prototyp/mockup/komputer.html (strona zewnętrzna z zakresem danych)
- prototyp/serwer/akcje.py (implementacja akcji serwerowych)
- prototyp/serwer/dane.py (POZA_APLIKACJA, r_status_pesel, r_do_zalatwienia)
- prototyp/serwer/narzedzia.py (definicje narzędzi AI)
