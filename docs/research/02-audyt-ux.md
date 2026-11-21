# Heurystyczny audyt UX i kierunek przebudowy (ekran główny, dokumenty, nawigacja, asystent)

Data audytu: 21.11.2026. Zakres: `prototyp/mockup` (index.html, core.js, variants.js, scenarios.js, agent.js, osoby.js, znak.js, style.css) uruchomiony lokalnie w trybie skryptowym (`python prototyp/serwer/server.py`, `/api/health` zwraca `agent:false`, czyli dokładnie to, co zobaczy juror na mobywatel.ai).

## 0. Metoda i ograniczenia (czytaj najpierw)

- **Co faktycznie zrobiłem:** przeczytałem całość front-endu i opisy narzędzi serwera; w przeglądarce (viewport 390×844 w ramce telefonu) przeszedłem cztery osoby (marta, jan, ewa, kacper), pięć układów dokumentów (stos, karuzela, lista, siatka; „pionowa karuzela” tylko w kodzie), szczegóły mDowodu i pojazdów, arkusz „Do załatwienia”, czat z pustym stanem, scenariusz „Zgubiłam portfel” do końca (z kartą potwierdzenia), scenariusze kafelków Kacpra i Jana, historię rozmów, skrzynkę, skaner znaku i ekran „Przyjmij dane”, menu układów/osób oraz widok trybu głosowego.
- **Czego NIE sprawdziłem:** prawdziwego rozpoznawania mowy i syntezy (brak kluczy API; w trybie skryptowym mikrofon jest atrapą), trybu agenta z modelem, kamery w skanerze (tylko ekran „Uruchamiam aparat…”), pary „telefon + komputer” dla znaku, czytników ekranu (to temat raportu o dostępności, 03), prawdziwej aplikacji mObywatel na telefonie. Opis oficjalnej aplikacji opieram na komunikatach gov.pl i opisie sklepu App Store, nie na własnym użyciu.
- **Narzędzia badawcze:** w tej sesji nie miałem WebSearch/WebFetch. Źródła pobrałem przez `curl`/Pythona i przez wyszukiwarkę Bing w przeglądarce; każdą cytowaną stronę faktycznie otworzyłem i przeczytałem fragment, na który się powołuję. Brak publicznego mobilnego design systemu mObywatela/gov.pl, który dałoby się zacytować (szukałem; nie znalazłem), więc wzorcem „administracyjnym” jest GOV.UK Design System i aplikacja GOV.UK.
- **Dowody:** twierdzenia o prototypie opatrzone są `plik:linia` (to moje obserwacje z kodu lub z uruchomienia); twierdzenia o świecie `[S#]` z adresem w sekcji 14. Parafrazuję, nie cytuję.
- **Skala ważności** (NN/g [S2]): 0 = to nie problem, 1 = kosmetyka, 2 = drobny, 3 = poważny (naprawić z wysokim priorytetem), 4 = katastrofa (naprawić przed publikacją). Ocenia jedna osoba (ja), więc to szacunek heurystyczny, nie pomiar na użytkownikach; NN/g zaleca uśrednianie ocen kilku ewaluatorów [S2].

## 1. Streszczenie (10 najważniejszych wniosków)

1. **Najgorszy problem jest niewidoczny w kodzie, a widoczny dla jurora:** w trybie skryptowym (publiczna wersja) kafelki i scenariusze ignorują wybraną osobę. Kacper klika kafelek „Mandat do zapłaty 200 zł” i dostaje kartę „Podatek od nieruchomości 210 zł, Apple Pay” z przyciskiem „Zapłać 210 zł”; jego „Punkty karne” otwierają OC Toyoty Marty; skrzynka Jana pokazuje sprawy Marty. Ważność 4 (sekcja 3, U-01).
2. **Przypomnienia kłamią o czasie:** dane fabularne są zamrożone na październik 2026 (serwer: `DZIS = 2026-10-18`), a zegar i część dat liczą się z prawdziwego dnia (dziś 21.11.2026). Aplikacja mówi „OC za 11 dni, 29.10” i „Odpowiedź do 26.10”, czyli terminy już minione, a „dowód Ewy ważny jeszcze 48 dni” (naprawdę 14). To podważa cały temat konkursowy „Przypomnienia i terminy”. Ważność 3 (U-02).
3. **Po załatwieniu sprawy świat się nie zmienia:** po „Zastrzeż i zablokuj” mDowód nadal pokazuje zielone „Dokument ważny”, nie ma plakietki „zablokowany do 05.12”, nowego zadania „odblokuj dowód” ani przycisku „Cofnij”; cofnięcie działa tylko po wpisaniu „znalazłam portfel”. Ważność 4 (U-03, U-05).
4. **Brak stałej nawigacji.** Oficjalny mObywatel ma dolne menu z „Usługi” (kategorie, ulubione, wyszukiwarka) [S36]; prototyp ma tylko pole czatu, dwie ikony i rozwijany tytuł, który w rzeczywistości jest przełącznikiem układów i osób dla ewaluatora. Dzwonek jest ukryty (`style.css:393`), a „skrzynka” to wiadomość w czacie. Ważność 3 (U-06).
5. **Asystent nie mówi, co umie:** serwer ma 66 narzędzi (33 odczyty, 27 akcji, 6 UI), a użytkownik widzi 5 podpowiedzi. NN/g: czatbot bez jasnego opisu możliwości i bez przycisków-podpowiedzi to nowa odmiana słabego „information scent” [S6][S7][S5]. Ważność 3 (U-08).
6. **Karta potwierdzenia jest dobrym zalążkiem, ale najważniejsze jest w szarym 13 px:** skutek „po 14 dniach dowód zostanie unieważniony” siedzi w notatce (`style.css:108`), nie ma zdania-streszczenia, wiersze nie mają „Zmień”, po wpisaniu czegokolwiek karta cicho traci przyciski (`agent.js:8`). Wzorce GOV.UK „sprawdź odpowiedzi” i „strona potwierdzenia” [S30][S29] oraz wytyczne NN/g dla potwierdzeń [S12] dają gotową listę poprawek. Ważność 3 (U-04).
7. **Czat jako tryb zastępuje portfel zamiast go uzupełniać:** po wejściu w rozmowę dokumenty znikają (`style.css:188`), a jedyną drogą powrotu jest orzełek 38×38 px w lewym górnym rogu lub Esc; brak obsługi przycisku „wstecz” (brak `pushState`). Ważność 2–3 (U-07).
8. **Cele dotykowe i czytelność:** ikony górnego paska 40×40, orzełek 38×38, „Pokaż dane” 118×29, „+ Nowa rozmowa” 135×28, zamknięcie 34×34; wszystkie akcje paska w górnej ćwiartce ekranu (y≈214 z 844), a 49% osób w badaniu Hoobera obsługiwało telefon jedną ręką [S27]. Tekst pomocniczy 12–13 px w kolorze `#8b8e9a` (kontrast 3,26:1 na bieli, poniżej progu 4,5:1 [S26]). Ważność 2.
9. **Oficjalna aplikacja już ma wiele „nowości” prototypu:** stos kart w stylu portfela, kafelki i listę miniatur od 4.08.2025 [S36], skróty na dokumentach [S37], powiadomienia o wygasaniu dokumentów i OC [S40], wirtualnego asystenta na PLLuM od 31.12.2025 (bez dostępu do danych osobowych) [S38][S39]. Przewaga prototypu nie leży w układzie kart, tylko w tym, że asystent **zna dane i wykonuje sprawy z potwierdzeniem**. Układ ekranu głównego trzeba więc oceniać pod kątem tej przewagi, a nie kopiować kart.
10. **Rekomendacja:** hybryda „asystent wszędzie, ale nic nie tylko w asystencie”: dolny pasek 5 pozycji (Dokumenty · Sprawy · ✦ Asystent · Skrzynka · Moje dane), ekran główny = portfel + jedna karta „Dziś” z akcjami + pole „Co chcesz załatwić?”, czat jako arkusz nad dowolnym ekranem, każda zakończona sprawa staje się obiektem w „Sprawach” z statusem, terminem i „Cofnij”. Szczegóły w sekcji 12.

## 2. Kontekst: jak wygląda dziś oficjalny mObywatel (punkt odniesienia dla Jakoba)

| Fakt | Źródło |
|---|---|
| 10 mln użytkowników (1/3 dorosłych Polaków), 1 mln logowań dziennie, ocena 4,8 w obu sklepach | [S36] gov.pl 31.07.2025 |
| Od 4.08.2025 nowy interfejs: dokumenty ułożone jak karty w portfelu, zachodzące na siebie; alternatywnie kafelki lub lista z miniaturami; ulubione dokumenty; tryb ciemny | [S36] |
| Usługi wybiera się w dolnym menu; są pogrupowane w kategorie i kolory, z wyszukiwarką i ulubionymi; katalog „Załatw sprawę” (m.in. wniosek o dowód), śledzenie postępu spraw, dostęp do danych meldunkowych | [S36] |
| Skróty na dokumentach (od 16.04.2025): pod statusem ważności „Potwierdź swoje dane” zawsze pierwsze, „Usuń dokument” zawsze ostatnie, między nimi skróty do usług powiązanych z dokumentem | [S37] |
| Wirtualny asystent (PLLuM) od 31.12.2025: odpowiada na pytania o administrację i działanie aplikacji, „nie ma dostępu do danych osobowych użytkowników” | [S38] gov.pl, [S39] onetech.pl (2.01.2026: ikona w prawym górnym rogu obok powiadomień albo przez „Więcej”, wersja 4.71.1+) |
| Powiadomienia, gdy dokumenty lub polisy OC tracą ważność | [S40] opis App Store (4,8; 811 tys. ocen) |
| Dolne menu zawiera co najmniej „Usługi” | [S36]. Pozostałe pozycje (Dokumenty, Kod QR, Więcej, Skrzynka) znam z opisu w wyszukiwarce opartego na stronach gov.pl, **nie zweryfikowałem ich w samej aplikacji** |
| Prototyp konkursowy (Cieszyński) w wersji przeglądarkowej działa bez asystenta AI, rozmowy to gotowe scenariusze | [S41] mobywatel.ai |

Wniosek dla projektu: (a) Jakob’s law [S20c] mówi, że użytkownicy przenoszą nawyki z aplikacji, której używają codziennie; 10 mln osób zna stos kart i dolne menu z „Usługi”; (b) oficjalny asystent jest „ślepy” na dane, więc prawdziwa luka to **asystent z danymi i akcjami**, i właśnie to prototyp ma pokazać; (c) przypomnienia o wygasaniu istnieją, więc nowością musi być **działanie po przypomnieniu** („Przedłuż OC”, „Złóż wniosek o dowód”), a nie samo powiadomienie.

## 3. Audyt ekran po ekranie

Format: obserwacja → heurystyka NN/g (H1–H10) → ważność → dowód.

### 3.1 Ekran główny (układ „stos”, domyślny)
- Widać: wiersz górny (orzełek, tytuł „Dokumenty ⌄”, ikona skanera, ikona poczty z czerwoną kropką), stos 4 kart, **jedna** zwinięta karta przypomnień z liczbą (3 lub 4) i pole czatu na dole. (`index.html:21-41`, `core.js:98`).
- Pozytyw: pole „Co chcesz załatwić?” jest zawsze na dole, w strefie kciuka, przy każdej osobie to jedyny główny przycisk (mało wyborów, Hick [S20a]); mDowód domyślnie ukrywa dane („Pokaż dane”, `core.js:44-46`), co chroni przed podglądaniem z boku.
- **U-09 (2) Słaby „information scent” stosu:** karty pokazują tylko nazwę; status (alert OC, „ważny jeszcze 48 dni”) widać wyłącznie w układach lista, siatka i karuzela (`variants.js:26`, `statusH`). W domyślnym stosie Ewa nie widzi, że jej dowód wygasa za dwa tygodnie, dopóki nie zajrzy do zwiniętego kafelka. H1, H6.
- **U-09b (2) Przypomnienia zwinięte do jednego wiersza:** `core.js:98` pokazuje tylko pierwszą sprawę + „i 2 inne sprawy”; dalej trzeba dotknąć i otworzyć arkusz (`core.js:220-226`). Dla Jana (4 sprawy, w tym ZUS do 20.11 i VAT) to ukrywa większość terminów. Arkusz sam w sobie jest dobry (lista z datami, wyróżnienie pilnych, przycisk „Zapytaj asystenta o wszystkie sprawy”), ale brak w nim akcji „w jednym kroku”: każdy wiersz otwiera nowy wątek czatu, a nie kartę potwierdzenia.
- **U-06 (3) Brak stałej nawigacji** (patrz 3.9).
- **U-11 (2–3) Cele dotykowe w górnej ćwiartce:** zmierzone w przeglądarce: orzełek 38×38, ikony 40×40, tytuł 146×40, „Pokaż dane” 118×29, kafelek przypomnień 358×62, pole czatu 262×40 (wszystko `getBoundingClientRect`). Apple zaleca min. 44×44 pt (przycisk) [S23], WCAG 2.2 AA wymaga tylko 24×24 px [S24], a AAA 44×44 px [S25]. (Material 3 [S21] w przeczytanej stronie o pasku nawigacji nie podaje wymiaru celu, tylko 3–5 pozycji.) Czyli formalnie AA przechodzi, ale poniżej zaleceń platform; akcje paska są w odległości ~210 px od górnej krawędzi i najdalej od kciuka [S27] (Fitts [S20b]).

### 3.2 Układy dokumentów (variants.js)
- Pięć układów w menu pod tytułem: stos (jak dziś), karuzela, pionowa karuzela, lista ze statusem, siatka 2×2 (`variants.js:2-8`). Stos, siatka (kafelki) i lista to **parytet z oficjalnym 4.08.2025** [S36]; karuzela i pionowa karuzela to nowe, ale karuzela w jednym wymiarze gubi poczucie ilości (wskaźnik kropek jest, ale to 4 elementy); NN/g na przykładzie agenta Qwen: karuzela bez licznika sprawiła, że ktoś uznał, że opcji jest mało [S8].
- **U-10 (2) Przełącznik układów jest narzędziem ewaluatora w głównym slocie nawigacji.** Rozwijany tytuł „Dokumenty ⌄” otwiera „Układ dokumentów” i „Osoba w pokazie” (`variants.js:122-131`, `index.html:31-32`). Prawdziwy użytkownik nie potrzebuje wyboru osoby; tytuł wygląda jak nawigacja. Układ zapamiętuje się tylko w adresie (`variants.js:120`), osoba w `localStorage` (`osoby.js:78-80`).
- Najlepsze informacyjnie: **lista ze statusem** (zdjęcie, dane, plakietka „OC za 11 dni”) i **siatka** (podpis + status pod kartą). Najsłabsze dla głównego zadania: stos (patrz wyżej).
- **U-10b (1–2) Błąd wizualny w układzie „lista”** dla „Moje pojazdy”: tablica rejestracyjna jako czarny pasek zasłania awatar, a nazwa jest skracana do „Moje poj…” (obserwacja na ekranie Marty i Ewy).
- Czas na wybór jednego układu: konkurs ocenia „Nowy mObywatel”; pięć wariantów rozmywa przekaz i kosztuje (każdy wariant to inny model mentalny, Jakob [S20c]). Rekomendacja: rdzeń = stos lub lista ze statusem (decyzja w sekcji 12), pozostałe jako ustawienie w „Moje dane”.

### 3.3 Szczegóły dokumentu
- mDowód: oficjalna grafika, zegar z sekundami (rozpoznawalna „żywa” weryfikacja wizualna), status „Dokument ważny”, rząd 4 skrótów (Potwierdź dane, Dane dowodu, Zastrzeż PESEL, Zapytaj asystenta) (`core.js:108-127`). Skróty odtwarzają oficjalny wzorzec [S37] (pierwszy „Potwierdź”), plus „Zapytaj asystenta” jako nowość: dobry pomysł (kontekstowe wejście do czatu, NN/g: pokaż czat tam, gdzie ma sens, a nie tylko jako pływającą ikonę [S6]).
- **U-19 (2) Niespójny status:** „Moje pojazdy” Marty ma zielone „Dokument ważny” przy jednoczesnym alercie „OC za 11 dni” na liście i w kafelku (obserwacja; `core.js:113` wstawia stałe „Dokument ważny” dla wszystkich poza mDowodem). Status dokumentu i status zdarzeń to różne rzeczy, ale użytkownik czyta jeden zielony znaczek jako „wszystko w porządku”. H1, H4.
- **U-19b (2) Akcje nie pasują do dokumentu:** w „Moje pojazdy” i legitymacji drugi skrót to „Zgubiony portfel” (`core.js:115`), choć pojazdów nie nosi się w portfelu; „Szczegóły” po dotknięciu wypisuje wiersze, które już widać na tym samym ekranie (`core.js:113` + `:124`). H2, H8.
- **U-20 (1–2) Prywatność niespójna:** karta na liście ukrywa PESEL do czasu „Pokaż dane”, ale ekran szczegółów mDowodu od razu pokazuje pełny obraz z PESEL (obserwacja po otwarciu karty Marty).
- Brak ekranu „historia: kto sprawdzał ten dokument / komu przekazano dane” przy dokumencie (temat „Prywatność i kontrola danych”): znak ma jednorazowy ekran zgody, ale nie zostawia śladu w aplikacji (`znak.js:84-99`).

### 3.4 Czat: stan pusty, podpowiedzi, odpowiedzi
- **Stan pusty** (`core.js:164-170`): nagłówek „W czym mogę pomóc, Marto?”, jedno zdanie o tym, co asystent robi i że poprosi o potwierdzenie, 5 podpowiedzi-przycisków z podtytułem (np. „Zgubiłam portfel / zastrzeżenie dokumentów”), różne dla każdej osoby (`osoby.js:18,38,56,74`). To spełnia dwie zasady NN/g: czatbot powinien zaraz powiedzieć, co umie, i dawać gotowe pytania jako **przyciski, nie tekst** [S7]; podpowiedzi powinny być dopasowane do zadania i użytkownika [S5].
- **U-08 (3) Skala niedopasowania:** serwer ma 66 narzędzi, m.in. recepty, emerytura, wybory, księgi wieczyste, CEIDG, Odyseusz, szkolenia obronne (`serwer/narzedzia.py`), a stan pusty pokazuje 5 spraw, bez „zobacz wszystkie”, bez kategorii, bez informacji, czego asystent **nie** zrobi (składki ZUS, mandaty, dowód osobisty tylko wniosek). Użytkownicy w badaniach NN/g nie znajdują możliwości, o których nikt im nie powiedział, a ci przyzwyczajeni do słabych asystentów używają małego zestawu prostych zadań i nie odkrywają ulepszeń [S9][S15]. Kontrprzykład z tego samego badania: zbyt ogólne zachęty („zapytaj o cokolwiek”) przeszacowują możliwości [S7].
- **Wiadomości:** krótkie, 1–3 zdania, odpowiedź przed szczegółami: zgodne z wynikiem NN/g, że użytkownicy chatbotów witrynowych chcą odpowiedzi, nie rozmowy [S17]. Pozytyw.
- **Przyciski odpowiedzi (`chips`) i wielokrotny wybór (`multi`)** po pytaniu (np. „Co było w portfelu?”): redukują pisanie i obciążenie pamięci, dokładnie to opisuje NN/g jako najlepszy kierunek GenUI [S18]; „Dalej” jest czerwony od razu, mimo braku wyboru: klik bez zaznaczenia nic nie robi i nie mówi dlaczego (`core.js:158`). H1, H5 (ważność 1–2).
- **U-14 (3) Błąd i ładowanie:** są trzy kropki „pisze…” (`core.js:136`) i nic więcej. Gdy agent zwróci błąd, kod **po cichu przełącza się na scenariusz skryptowy** (`agent.js:34`), więc użytkownik nie wie, czy rozmawia z modelem, czy z szablonem, i może dostać odpowiedź o innej osobie (U-01). GOV.UK Chat odpowiada średnio 10,7 s i mimo to użytkownicy tolerują czas; satysfakcja rosła, gdy symulowano szybsze odpowiedzi, a strumieniowanie testowało się dobrze [S32]. Przy agencie, który odpytuje rejestry, trzeba pokazywać **postęp krokami** („Sprawdzam CEPiK… Sprawdzam UFG…”). NN/g ostrzega przy tym, że sama etykieta postępu to jeszcze nie wyjaśnienie, bo krok niezgodny z oczekiwaniem budzi podejrzliwość [S9].
- **U-13 (3) Mikrofon w trybie skryptowym jest atrapą:** po dotknięciu słychać „Słucham…” 1,6 s, po czym zawsze wysyłane jest zdanie „Miałam stłuczkę na parkingu”, także dla Jana i Kacpra (`variants.js:219`). Juror, który coś powie, zobaczy inne zdanie. H1, H2, H4.
- **Brak persystencji:** wątki rozmów żyją „w pamięci, do odświeżenia” (`core.js:175`); po odświeżeniu znika historia i nie ma nigdzie listy „moich spraw” (patrz U-18).
- **Brak ścieżki wyjścia z karty:** `lockOld` (`agent.js:8`) usuwa przyciski „Anuluj/Potwierdź” z wszystkich starszych kart, gdy użytkownik napisze kolejną wiadomość. Karta zostaje bez rozstrzygnięcia i bez komunikatu „nie potwierdzono”. H3, H1.
- **Konwersacja a płeć/forma:** asystent mówi „Anulowałem”, „Odczytałem”, „Zgłosiłem” (m.), w tej samej aplikacji „Nic nie usłyszałam” (ż.) (`core.js:148`, `scenarios.js:110`, `agent.js:155`). Mała niespójność (1).

### 3.5 Karta potwierdzenia i wynik (kluczowe dla zaufania)
Elementy karty: ikona + tytuł, wiersze klucz–wartość, notatka (13 px, szara), przyciski „Anuluj” (szary) i czasownikowy (czerwony, np. „Zastrzeż i zablokuj”), linia „Źródło: …”, następnie Face ID, napis „Potwierdzone”, karta wyniku (`core.js:144-149`).

Zgodność z wytycznymi:

| Wytyczna | Źródło | Prototyp |
|---|---|---|
| Przycisk nazywa skutek, nie „Tak/Nie” | NN/g [S12] | ✔ „Zastrzeż i zablokuj”, „Zapłać 210 zł”; ✘ drugi przycisk to zawsze ogólne „Anuluj” zamiast „Nie zastrzegaj” |
| Konsekwencje konkretne, w języku użytkownika | [S12] | ✔ treść dobra („Banki zobaczą…”), ✘ ważność wizualna: najważniejsze zdanie jest w notatce 13 px |
| Brak domyślnego „Tak”; nietypowa akcja przy najgroźniejszych | [S12] | ✔ dla „Unieważnij na stałe” jest osobna druga karta z ostrzeżeniem „Tego nie da się cofnąć” (`scenarios.js:40-48`); ✘ nadal ta sama jednoklikowa karta + Face ID; Face ID łatwo staje się odruchem (habit, [S28]) |
| Nie nadużywaj potwierdzeń (efekt „wilk, wilk”) | [S12] | ✔ potwierdzenia tylko przy skutkach prawnych/finansowych (zasada w promptcie `serwer/agent.py:22`); `ustaw_przypomnienie` bez potwierdzenia (`dane.py:471`) jest rozsądne |
| „Nigdy ostrzeżenie, gdy chodzi o cofnij” | [S28] | ✘ **brak Cofnij** po wykonaniu; cofnięcie tylko przez frazę w czacie (U-05) |
| Strona „sprawdź odpowiedzi” przed wysłaniem, z możliwością zmiany każdej pozycji | GOV.UK [S30] | ✔ wiersze podsumowania; ✘ brak „Zmień” przy wierszach (np. urząd, zdjęcie, rachunek do wypłaty 800+) |
| Strona potwierdzenia: numer sprawy, co dalej i kiedy, kontakt, link do kolejnych usług, możliwość zapisania | GOV.UK [S29] | ✔ numer wniosku, „Teraz: idź do urzędu do…” (`scenarios.js:66`); ✘ brak zapisu/PDF, brak linku „Zobacz w Sprawach”, bo nie ma takiego miejsca |
| Pokaż źródło odpowiedzi/danych | GOV.UK Chat: użytkownicy cenią linki do źródła [S33]; NN/g: pokaż, jakie źródła przeszukano, i wyjaśnij luki [S9] | ✔ linia „Źródło: CEPiK, UFG” pod każdą kartą; ✘ nie mówi, **czego nie sprawdziła** (np. „nie mam dostępu do rejestru X”) |
| Ostrzeżenie o możliwych błędach AI | GOV.UK: użytkownicy oczekują ostrzeżeń o dokładności [S32] | ✘ brak jakiejkolwiek informacji, że to model, ani o jego ograniczeniach |

- **U-04 (3) i U-03 (4):** patrz wyżej oraz test po zatwierdzeniu: karta wyniku „Dowód zastrzeżony i zablokowany, blokada do 05.12.2026” pozostaje w wątku czatu, a **ani karta w portfelu, ani ekran główny nie odzwierciedlają stanu** (zweryfikowane: po powrocie na stos i otwarciu mDowodu nadal „Dokument ważny”, skrót „Zastrzeż PESEL” bez zmian, brak nowego kafelka). `OFF` jest zmienną w pamięci modułu `scenarios.js:2`; nic poza czatem jej nie czyta. H1 (widoczność stanu) i H3.
- Wniosek NN/g o agentach: Qwen dał użytkownikom kontrolę (zmiany w trakcie, przegląd zamówienia), ale kosztem zaufania były **ukryte koszty i brakująca informacja decyzyjna** (cena końcowa, bagaż); „agent oszczędza czas tylko wtedy, gdy użytkownik jest poinformowany i ma kontrolę” [S8]. Analogia w mObywatelu: ukryta konsekwencja terminu 14 dni.
- Autonomia i prywatność: NN/g zaobserwował, że ujawnienie danych (adres) bez kontekstu po autoryzacji budziło poczucie „wycieku”; wyjaśnienie w małej szarej czcionce zostało przeoczone [S8]. W prototypie asystent „wie” PESEL i adres od pierwszej wiadomości (prompt systemowy `serwer/agent.py`), a użytkownik **nigdzie nie widzi ani nie zatwierdza zakresu dostępu**. To jest sedno tematu „Prywatność i kontrola danych” (U-15).

### 3.6 Historia rozmów, skrzynka, powiadomienia
- Historia (`core.js:204-214`): lista wątków z godziną i kropką „nieprzeczytane”, przycisk „+ Nowa rozmowa”. Rozsądna; wątki giną po odświeżeniu.
- **U-06b (3) „Skrzynka” to nie skrzynka:** ikona poczty z kropką wysyła do czatu zdanie „Co mam w skrzynce?” (`variants.js:215`); w trybie skryptowym `route` dopasowuje „skrzynk” do jednego pisma Marty (`scenarios.js:199`), w trybie agenta narzędzie `skrzynka` zwraca pisma z e-Doręczeń. Każde dotknięcie zakłada **nowy wątek** (`startTopic` robi `newConv` gdy bieżący ma tytuł, `core.js:215`), więc historia zapełnia się wpisami „Co mam w skrzynce?”. Brak listy pism z datą odebrania, stanem przeczytane/nie, terminem. Oficjalna aplikacja ma „Skrzynkę”/e-Doręczenia jako osobne miejsce (opis wyszukiwarki; nie zweryfikowane w aplikacji).
- **U-06c (2) Dzwonek ukryty:** `#bellBtn{display:none}` (`style.css:393`), kod i etykieta „Powiadomienia” są, ale nieużywane; „Powiadomienia” z `variants.js:216` wysyłają „Co mam do załatwienia?”. Użytkownik, który oczekuje listy powiadomień, nie ma jej.

### 3.7 Znak mObywatela / „Potwierdź swoje dane” (`znak.js`)
- Jeden skaner: kto **skanuje**, ten **przekazuje** swoje dane; kto **pokazuje** znak, ten **je przyjmuje** (`znak.js:1-2`, `:51-56`, `:102-115`). Ekran zgody jest wzorcowy: kto prosi (z rodzajem: telefon/strona), „Zobaczy te dane” z pełną listą pól, jednorazowość, przyciski „Odmów/Udostępnij dane”, potem Face ID i „Dane przekazane”, godzina i lista pól (`znak.js:84-99`). To bardzo dobre wobec tematu prywatności: minimalizacja i przejrzystość przed zgodą.
- **U-16 (2) Model mentalny dwóch kierunków pod jedną ikoną:** nazwa „Potwierdź swoje dane” opisuje tylko jeden kierunek; drugi (przyjmowanie) ukryty jest jako przycisk pomocniczy „Chcę przyjąć dane: pokaż mój znak” na dole ekranu skanera (`znak.js:55`). Oficjalnie te czynności są rozdzielone: „Potwierdź swoje dane” w dokumencie i „Kod QR → pokaż kod” w dolnym menu (opis na gov.pl/info.mobywatel.gov.pl, nie zweryfikowane w aplikacji). H2 (słowa), H4.
- Odmowa dostępu do aparatu kończy się jednym zdaniem w podpowiedzi (`znak.js:60`), bez przycisku „Wpisz kod” (oficjalnie jest kod 6-cyfrowy jako alternatywa [S37]). H9.
- Dane na ekranie odbiorcy znikają po 3:00 (licznik), dobra praktyka, ale w kroku „przyjmij dane” brak jawnego „zakończ i wyczyść teraz” poza przyciskiem „Zakończ”.

### 3.8 Tryb głosowy
- Tryb pełnoekranowy: wielki mikrofon 96×96, stany „Dotknij, aby mówić / Słucham… / Rozpoznaję… / Sprawdzam… / Mówię, dotknij, aby przerwać / Potwierdź na karcie” (`agent.js:69`), przycisk „Pisz zamiast mówić”, na scenie tylko dokument lub karta potwierdzenia (`agent.js:71-77`). Projektowo bardzo dobre: duży cel (Fitts), jasny stan systemu, ucieczka do tekstu, potwierdzenie zawsze wizualne (nie głosem), co jest zgodne z zaleceniem NN/g, by oferować głos jako alternatywę wejścia i ze względu na dostępność [S7].
- Zastrzeżenia: (1) NN/g w badaniu asystentów głosowych: dobrze działają proste, krótkie zapytania, wielowątkowe i złożone zawodzą, a odpowiedzi głosowe mają „inherentnie ograniczoną” użyteczność poza prostymi informacjami [S15] (badanie z 2018 r., modele sprzed LLM; dziś lepsze, ale zasada „potwierdzaj na ekranie” zostaje); (2) w trybie skryptowym ten tryb **w ogóle nie jest dostępny** (patrz U-13), więc jurorzy bez kluczy go nie ocenią. Nie sprawdziłem prawdziwego STT/TTS, widok oceniłem po wymuszeniu stanu „Słucham…”.

### 3.9 Nawigacja i architektura informacji (podsumowanie)
- Aktualnie: Ekran główny ↔ Czat (przełączane klasą `chatting`) + nakładki (menu układów, historia, arkusz „Do załatwienia”, szczegóły dokumentu, skaner). Brak: katalogu usług, listy spraw/statusów, skrzynki, powiadomień, ustawień, prywatności. Orzełek na ekranie głównym prowadzi na **zewnętrzną stronę startową** (`variants.js:211-214`), co jest nieoczekiwane dla ikony „home” w aplikacji.
- NN/g: nawigacja ukryta jest mniej odkrywana: na telefonie ukryte menu użyto w 57% zadań, a menu częściowo widoczne („combo”) w 86%; przy ≤4 pozycjach zalecają pokazać je wprost, przy >4 ukryć część [S3]. Pasek kart (tab bar) jest zalecany dla niewielu opcji, z etykietami [S4]. Material 3: pasek nawigacji to 3–5 celów, zawsze na dole, z etykietami 1–2 słowa, bez przewijania, nie ukrywany na stałe [S21]. Apple: pasek kart służy do nawigacji, nie do akcji; nie ukrywaj go; unikaj kart „Więcej”; nie wyłączaj przycisków, gdy sekcja pusta, tylko wyjaśnij; plakietka tylko dla spraw krytycznych [S22].
- **U-07 (2–3) Wejście do czatu zabiera portfel i drogę powrotu:** w czacie stos jest przezroczysty i nieklikalny (`style.css:188`); powrót tylko orzełkiem/Esc (`variants.js:211-221`); nie ma `history.pushState`/`popstate` w żadnym pliku (grep), więc systemowe „wstecz” w przeglądarce lub gest Androida opuszcza stronę. H3. Apple: nie ukrywaj paska, bo ludzie zapominają, gdzie są [S22].
- Wniosek: największa pojedyncza różnica względem oficjalnej aplikacji to **brak widocznych miejsc docelowych**. „Asystent-first” nie musi znaczyć „asystent-only”: NN/g wskazuje, że czat nie powinien powielać tego, co dobrze działa (wyszukiwarka, filtry, nawigacja), a chatbot nie musi robić wszystkiego [S6]; badanie agenta Qwen pokazało, że użytkownicy najpierw szukali działu „zamów jedzenie”, a nie pola czatu, i dlatego zalecono **redundantne punkty wejścia** (czat + wizualna kategoria) [S8].

### 3.10 Scenariusze skryptowe (scenarios.js) i osoby (osoby.js)
Przetestowane/przeczytane: portfel (wielowybór → blokada → PESEL → unieważnienie), stłuczka (ranni? → znak → uczestnicy → sprawca → opis → zdjęcia → karta → szkoda), kupno auta (zdjęcie dowodu rejestracyjnego → historia pojazdu z czerwoną flagą przebiegu → PCC → umowa), narodziny dziecka (imię → karta → 800+ → KDR), SMS (phishing → CERT), pismo z US, OC, podatek, punkty karne, pokaż dokument, KDR, fallback.

- **U-01 (4) Scenariusze nie znają osoby.** Kafelki każdej osoby mapują na wspólne funkcje `S.letter/S.oc/S.pay` (`osoby.js:12-14,31-34,49-52,67-70`), a te mają dane Marty wpisane na sztywno (`scenarios.js:141,149,154,65,132-139`). Zweryfikowane w przeglądarce: Kacper, „Jak zapłacić mandat?” → karta „Podatek od nieruchomości, IV 2026, 210,00 zł, Apple Pay, Zapłać 210 zł”; Kacper, „Ile mam punktów karnych…” → „OC: Toyota Corolla, WX 4521K, Warta” (kafelek ma klucz `oc`, `osoby.js:68`); Jan, „Co mam w skrzynce?” → lista z pismem US, OC Toyoty i podatkiem 210 zł (Marty); Ewa, kafelek „Podatek 164 zł” → 210 zł (`osoby.js:51` vs `scenarios.js:154`); `S.renew` zawsze „Wnioskodawczyni: Marta Kowalska” (`scenarios.js:65`, także dla Ewy). To H2/H5: **przycisk płatności z kwotą, która nie jest tą z kafelka**. Wersja na mobywatel.ai jest skryptowa [S41], więc to pierwsza rzecz, którą zobaczy juror klikający inną osobę niż Marta.
- **U-02 (3) Daty.** `scenarios.js:3` liczy daty od prawdziwego dziś, zegar też (`core.js:7`, dziś 21.11.2026), natomiast kafelki i karty mają stałe tekstowe daty z października (`osoby.js:12-14` „Odpowiedź do 26.10”, „Za 11 dni, 29.10”; Ewa „05.12.2026, za 48 dni”, w rzeczywistości za 14 dni) i serwer ma `DZIS = 18.10.2026` (`serwer/dane.py:7`). Efekt 21.11: „blokada do 05.12.2026” (obliczona z dziś) obok „podatek do 16.11” (już po terminie). NN/g: zaufanie do systemu buduje spójna informacja o stanie [S1].
- **U-17 (1) Router po słowach kluczowych** (`scenarios.js:183-205`) łapie „oc” w dowolnym zdaniu, a nieznane zapytania dostają „Tego w tej wersji jeszcze nie załatwię. Najbliżej pasuje:” + trzy chipy, co jest uczciwe, ale ślepa uliczka (H9: komunikat bez wskazania, co można zrobić poza trzema chipami).
- Opisana w README przewaga (agent z narzędziami) jest widoczna dopiero z kluczami API [S41]; dla jurorów bez nich jakość zależy od skryptów, które są niespójne.

### 3.11 Onboarding, stany puste, błędne, ładowania
- **Onboarding: brak.** Pierwszy kontakt to stan pusty czatu (dobry), ale nie ma: informacji, że to asystent AI i może się mylić, jakie rejestry czyta, jak cofnąć, gdzie są ustawienia prywatności. NN/g: samouczki bywają pomijane i zapominane; lepsze jest pomoc kontekstowa uruchamiana w chwili potrzeby („pull revelation”) [S14]. Stany puste to okazja do komunikowania stanu, nauki i skrótów do kluczowych zadań [S13].
- **Pusty stan wątku (wiadomość startowa)** jest dobry. **Pusty stan „Do załatwienia”**: nie istnieje (dla żadnej osoby lista nie jest pusta); brak scenariusza „wszystko załatwione” (np. „Nic nie wygasa w 90 dni. Sprawdziłem: dowód, prawo jazdy, OC, badanie.”), który buduje zaufanie, że system patrzy w tle.
- **Błędy:** brak komunikatów o braku sieci/awarii rejestru; milczący fallback (U-14).
- **Ładowanie:** trzy kropki; brak postępu krokami (sekcja 3.4).

## 4. Ocena według 10 heurystyk Nielsena (ważność 0–4)

| # | Heurystyka [S1] | Najważniejsze obserwacje | Ważność |
|---|---|---|---|
| H1 | Widoczność stanu systemu | stan po akcji nie trafia do portfela ani na ekran główny (U-03); status „ważny” zielony przy alercie OC (U-19); brak postępu kroków; wątki znikają | **4** |
| H2 | Zgodność z rzeczywistością | „Zastrzeż/Zablokuj/Unieważnij” wyjaśnione po ludzku (plus); „Potwierdź swoje dane” dwukierunkowe (U-16); mikrofon-atrapa (U-13); kafelek „mandat” → podatek (U-01) | 4 |
| H3 | Kontrola i swoboda użytkownika | brak Cofnij (U-05); karta traci przyciski po kolejnej wiadomości; brak „wstecz”, orzełek jako jedyne wyjście z czatu (U-07) | 3 |
| H4 | Spójność i standardy | układ stosu jak oficjalny (plus); brak dolnego menu względem oficjalnej aplikacji (U-06); orzełek → strona zewnętrzna; „Dokument ważny” różnie liczone | 3 |
| H5 | Zapobieganie błędom | potwierdzenia przy skutkach (plus); osobna karta dla nieodwracalnego „Unieważnij” (plus); ale płatność z błędną kwotą w skrypcie (U-01); konsekwencja terminu 14 dni w drobnym druku (U-04) | 4 (U-01), 3 (U-04) |
| H6 | Rozpoznawanie zamiast przypominania | podpowiedzi-przyciski, chipy, wielowybór (plus); brak widocznej listy możliwości; brak katalogu usług (trzeba wiedzieć, co zapytać) | 3 |
| H7 | Elastyczność i efektywność | pole + mikrofon + aparat zawsze pod kciukiem (plus); brak skrótów dla ekspertów (np. ulubione), brak „powtórz poprzednią sprawę”; akcje w kafelku wymagają przejścia przez czat | 2 |
| H8 | Estetyka i minimalizm | bardzo czysty ekran główny (plus); 12–13 px i niski kontrast tekstów pomocniczych (U-12); pięć układów + przełącznik osób w tytule (U-10) | 2 |
| H9 | Pomoc w rozpoznaniu i naprawie błędów | fallback „tego jeszcze nie załatwię” jasny, lecz ślepy; brak „Wpisz kod”, gdy brak aparatu; milczący błąd agenta | 3 |
| H10 | Pomoc i dokumentacja | brak informacji o ograniczeniach AI, o zakresie danych, o tym, jak cofnąć; brak „Co potrafię” | 3 |

## 5. Prawa UX (Hick, Fitts, Jakob, Miller) w zastosowaniu do prototypu

- **Hick [S20a]** (czas decyzji rośnie z liczbą i złożonością wyborów; pokazuj rekomendowaną opcję; wprowadzaj funkcje stopniowo): ekran główny ma mało wyborów (plus: jeden główny cel), ale „ukrywa” resztę zamiast je porządkować. Rekomendacja: jedna wyróżniona akcja „Dziś”, pięć celów na dolnym pasku, reszta w katalogu z kategoriami. Slack (przykład w źródle) ukrywał funkcje do czasu poznania pisania wiadomości; analogicznie asystent może najpierw pokazać 3–5 spraw kontekstowych, a „Co potrafię” dać na żądanie.
- **Fitts [S20b]** (czas dotarcia zależy od odległości i rozmiaru; cele powinny być duże, z odstępami, w łatwo dostępnych miejscach): pole czatu i mikrofon dobrze w dole (plus), ale wszystkie ikony akcji w górze, 38–40 px, a „Pokaż dane” 29 px wysokości. Hoober: 49% obserwowanych osób używało jednej ręki, 36% „kołyski”, 15% dwóch rąk [S27] (badanie z 2013 r., przy dzisiejszych większych telefonach zasięg kciuka jest jeszcze gorszy; traktuję to jako kierunek, nie liczbę do przeniesienia).
- **Jakob [S20c]** (użytkownicy przenoszą oczekiwania z innych produktów; zmiany łagodzić możliwością powrotu do znanej wersji): oficjalny mObywatel ma ~10 mln użytkowników i znany układ [S36]; prototyp zachowuje stos, ale usuwa dolne menu. Rekomendacja: zachować stos i dolne menu z tymi samymi nazwami (Dokumenty, Usługi/Sprawy, Skrzynka, Więcej), a nowość (asystent) dodać jako środkową akcję.
- **Miller [S20d]** (pamięć robocza ~7±2; dziel treść na porcje; nie używaj „7” jako pretekstu do sztucznych ograniczeń): kafelek przypomnień pokazuje 1 z 3–4 spraw, co jest ostrożne, ale karta potwierdzenia ma do 8 wierszy bez grupowania (np. narodziny dziecka: 8 wierszy `scenarios.js:125`). Rekomendacja: grupy „Co zgłaszam / Kto / Skutki / Koszt”, a najważniejsze zdanie na górze.

## 6. Wzorce mobilne: dolny pasek vs ukryte menu, strefa kciuka, jedna ręka

- NN/g (2016, 179 uczestników, 6 serwisów): ukryta nawigacja jest rzadziej używana; mobile: ukryte 57% vs combo 86%; zalecenie: ≤4 pozycje pokazać, >4 częściowo ukryć [S3]. NN/g (2015): tab bar dobry przy niewielu opcjach, z etykietami; powyżej 5 trudno zachować rozmiar celu [S4].
- Material 3: 3–5 celów, na dole, ikony z etykietą 1–2 słowa, jeden aktywny, odznaki małe/duże, nie ukrywać na stałe, nie przewijać [S21]. Apple HIG: tab bar do nawigacji, nie do akcji; unikać karty „Więcej”; odznaka tylko dla spraw krytycznych [S22].
- Konsekwencje dla mObywatela: pięć celów (Dokumenty, Sprawy, ✦ Asystent, Skrzynka, Moje dane) mieści się w zaleceniach obu platform; asystent jako **środkowy, wyróżniony cel** jest odpowiednikiem Material „FAB nad paskiem” (FAB nie może zasłaniać paska [S21]) lub centralnego przycisku. Pole tekstowe „Co chcesz załatwić?” zostaje na ekranie Dokumenty (strefa kciuka), a na innych kartach pasek sam wystarcza.
- Strefa kciuka: przenieść akcje z góry w dół (Potwierdź/Znak jako przycisk w dolnej strefie karty dokumentu, nie ikona w prawym górnym rogu); górny pasek zostawić na rzeczy rzadkie (profil, historia).

## 7. Architektura informacji ekranu głównego i portfela

Dziś: **portfel = ekran główny**, status ukryty, zadania zwinięte do jednego wiersza, czat jako osobny tryb. Rekomendacja: ekran główny = portfel + **„Dziś”** (jedna lub dwie sprawy z akcją) + **wejście do asystenta** + **„Do załatwienia” jako poziomy pasek chipów z terminem** (GOV.UK: lista zadań ze statusami; zadania nazwane czasownikiem, np. „Odpowiedz”, „Zapłać”, „Przedłuż” [S31]). Zasada „portfel najpierw” trzyma się Jakoba, a „Dziś” realizuje cel konkursu (przypomnienia i działanie). GOV.UK wskazuje przy tym, że dobry serwis **pomaga odkryć możliwości, a nie tylko odpowiada na pytania**: asystenci AI odpowiadają na zadane pytanie, ale nie pokazują ścieżki i tego, czego użytkownik nie wie, że powinien zapytać [S34]. Dlatego proaktywna warstwa „Dziś” nie jest ozdobą, tylko przeciwwagą dla czatu.

## 8. Odkrywalność asystenta

Fakty: 66 narzędzi vs 5 podpowiedzi (sekcja 3.4); nikt nie zauważa funkcji AI, jeśli nie jest oczywista i nazwana prostym językiem [S11]; chatboty bez czytelnego opisu możliwości są oceniane jako bezużyteczne [S6]; podpowiedzi-przyciski są skuteczniejsze niż tekst [S7]; w badaniu Qwen użytkownicy szukali najpierw znajomej kategorii, a wstępnie wypełniony prompt z kategorii ogólnej trafiał w złe zamierzenie (zamiast herbaty: makaron), więc przy szerokich kategoriach lepiej zadać pytanie doprecyzowujące [S8]. Rekomendacje:
1. Arkusz „Co potrafię” z kategoriami (Dokumenty i tożsamość, Auto, Rodzina, Pieniądze i podatki, Bezpieczeństwo, Firma, Podróże i wybory) + sekcja „Czego nie zrobię” (składki ZUS, mandaty, paszport dorosłego).
2. Podpowiedzi kontekstowe z danych (np. „OC kończy się za 11 dni: przedłużyć?”), nie tylko stałe pięć.
3. Wejście kontekstowe z dokumentu („Zapytaj o ten dokument”) z pytaniem doprecyzowującym, nie z automatycznym promptem.
4. Etykieta „Asystent” w menu dolnym prostym językiem, bez wymyślnych nazw i ikon, bo NN/g zaleca standardowe wzorce i zwykłe słowa, a nie „urocze nazwy i niezrozumiałe ikony”, żeby funkcja AI była zauważona [S11].

## 9. Zaufanie i kontrola, gdy AI działa w czyimś imieniu

Zbiór zasad wynikający ze źródeł i z audytu:
1. **Zakres dostępu widoczny i odwołalny.** Asystent powinien przy pierwszym użyciu pokazać, jakie rejestry czyta (PESEL, CEPiK, UFG, e-Doręczenia…) i pozwolić to wyłączyć; NN/g agent „harness”: to oprogramowanie wokół modelu decyduje o uprawnieniach i o tym, kiedy prosić o zgodę (np. okno potwierdzenia) [S19]; Qwen: ujawnienie adresu bez kontekstu = „wyciek” w oczach użytkowników [S8]; GOV.UK Chat: informuje, by nie podawać danych osobowych, i filtruje je [S33].
2. **Streszczenie zdaniem przed rzędami danych** (GOV.UK: strona „sprawdź odpowiedzi” zwiększa pewność i zmniejsza błędy, bo daje drugą szansę [S30]).
3. **Skutki i termin wyraźnie, nie drobnym drukiem** (NN/g: konkretność, przyciski czasownikowe, progresywne ujawnianie [S12]).
4. **Cofnij zamiast ostrzegaj** (A List Apart: ostrzeżenie zamiast cofnięcia uczy odruchowego klikania „OK” [S28]); gdy cofnięcie niemożliwe (unieważnienie dowodu), wymagaj nietypowej akcji (NN/g: np. przytrzymanie/wpisanie słowa, tylko dla najrzadszych, najgroźniejszych akcji [S12]).
5. **Ślad działań** („Co zrobił asystent”): lista akcji z godziną, źródłem i statusem w „Moje dane”, spójna z kartą wyniku (GOV.UK: strona potwierdzenia ma numer, co dalej, kontakt, możliwość zapisu [S29]).
6. **Uczciwy zakres:** NN/g: węższy zakres funkcji AI jest łatwiejszy do zrozumienia i przyjęcia [S16]; asystent może wiedzieć, że czegoś nie widzi (np. Siri bez Signala: odpowiedź „nie znalazłem” brzmi jak „nie istnieje”, więc trzeba pokazać, jakie źródła przeszukano, i zaproponować podanie brakujących informacji) [S9].
7. **Przekazanie człowiekowi:** GOV.UK Chat: użytkownicy chcieli rozmawiać z doradcą z dostępem do swoich danych, czego czat nie wspierał; plan: przekazanie w tym samym interfejsie [S32]. W mObywatelu: „Zadzwoń do COI/urzędu” jako stała ścieżka ucieczki.
8. **Dokładność i zastrzeżenia:** GOV.UK Chat mierzy dokładność (76% → 90%), 73% użytkowników uznało czat za pomocny, 64% jest zadowolonych; uczciwie komunikuje możliwość błędu [S32]. Prototyp nie ma żadnych metryk jakości ani informacji o tym, że to model.
9. **Zaufanie po oszustwach:** GOV.UK: osoby po oszustwach wolą wolniejszy, wyraźniejszy przebieg i jawne statusy w czasie rzeczywistym, a dodatkowy ekran wyjaśniający „po co nam te dane” zwiększał pewność mimo dłuższej ścieżki [S35]. To uzasadnia „wolne” karty potwierdzeń w sprawach o skutkach prawnych (nie skracać na siłę).
10. **Agent nie jest jeszcze gotowy na wszystko:** NN/g w pierwszych wrażeniach z agentem ChatGPT: rezerwacja się udała, ale była powolna, podatna na nieporozumienia i błędy [S43]. Dlatego pozostawić człowieka w pętli przy każdym skutku i pokazywać każdy krok.

## 10. Spójność z oficjalnym mObywatelem i systemem gov.pl

- Zgodne: stos kart [S36], skróty pod statusem [S37], „Potwierdź swoje dane” jako pierwszy skrót [S37], czerwień mObywatela jako akcent, ukrywanie danych na karcie, Face ID jako symulacja potwierdzenia.
- Rozbieżne: brak dolnego menu z „Usługi” [S36]; dzwonek wyłączony; orzełek jako link na zewnątrz; `Dokument ważny` dla wszystkiego; „Skrzynka” jako czat; brak ulubionych/wyszukiwarki usług; asystent jako cały interfejs (w oficjalnej aplikacji to ikona w prawym górnym rogu obok powiadomień lub w „Więcej” [S39], bez dostępu do danych [S38]).
- System projektowy: nie znalazłem publicznego mobilnego design systemu mObywatela (brak źródła do cytowania). Praktyczny punkt odniesienia dla wzorców administracyjnych: GOV.UK Design System, wzorce „Potwierdzenie transakcji” [S29], „Sprawdź odpowiedzi” [S30], „Wykonaj wiele zadań” (lista zadań ze statusami) [S31]. Aplikacja GOV.UK wdrożyła czat z fundamentami zaufania (zakres tylko z oficjalnych treści, link do źródła, ostrzeżenie o dokładności) [S33][S32].
- Uwaga licencyjna (poza zakresem UX): README wyłącza z MIT godło, logo i wygląd dokumentów mObywatela; rekomendowane makiety do zgłoszenia powinny używać własnych, neutralnych kart albo jasno oznaczyć element jako ilustrację.

## 11. Co działa dobrze i warto zachować

1. Jedno pole „Co chcesz załatwić?” + mikrofon + aparat w strefie kciuka na ekranie głównym.
2. Podpowiedzi-przyciski różne dla każdej osoby, z podtytułem.
3. Karty potwierdzenia z czasownikowym przyciskiem, linią źródła i osobnym krokiem dla nieodwracalnego.
4. Ekran zgody „Zobaczy te dane” w przepływie znaku, jednorazowość, licznik zniknięcia danych.
5. Ukrywanie danych mDowodu na karcie do czasu „Pokaż dane”.
6. Wielowybór i chipy zamiast pisania odpowiedzi.
7. Tryb głosowy: wielki mikrofon, stany, „Pisz zamiast mówić”, potwierdzenie wyłącznie wizualne.
8. Arkusz „Do załatwienia” z datami i wyróżnieniem pilnych.
9. `prefers-reduced-motion` (`style.css:182`), widoczny `:focus-visible` (`style.css:13`).
10. Krótkie, ciepłe, odpowiedź-najpierw komunikaty asystenta.

## 12. Koncepcja przebudowy („asystent wszędzie, nic tylko w asystencie”)

### 12.1 Zasady
1. **Portfel pozostaje domem** (Jakob), ale dostaje warstwę „Dziś”, bo przypomnienie bez akcji to nie przewaga nad oficjalnym [S40].
2. **Pięć miejsc docelowych na dole** (Material 3–5 [S21], Apple: mało kart, bez „Więcej” [S22]): Dokumenty · Sprawy · ✦ Asystent · Skrzynka · Moje dane.
3. **Czat jest warstwą**, nie trybem: arkusz nad bieżącym ekranem z paskiem nawigacji pod spodem; powrót jednym ruchem (przeciągnięcie w dół, „wstecz”); portfel nie znika.
4. **Każdy skutek staje się obiektem:** sprawa z numerem, statusem, terminem, „Cofnij/Zmień/Przypomnij”, widoczna w „Sprawach” i jako plakietka na dokumencie (GOV.UK potwierdzenie: co dalej i kiedy [S29]).
5. **Czat i GUI ten sam rdzeń:** każda akcja z czatu otwiera ten sam ekran potwierdzenia, który można też wywołać z „Spraw” lub z dokumentu (NN/g: redundancja wejść [S8]; chat nie ma powielać dobrze działającej nawigacji [S6]).
6. **Uczciwy zakres:** „Co potrafię / Czego nie zrobię” [S16][S6]; ślad „Co zrobił asystent”; ostrzeżenie o możliwych błędach [S32].

### 12.2 Nawigacja (proponowana struktura)

```
Dokumenty (dom)   stos kart + „Dziś” + pole „Co chcesz załatwić?”
Sprawy            [Do załatwienia] [W toku] [Zakończone]  +  Katalog usług (szukaj, kategorie, ulubione)
✦ Asystent        arkusz rozmowy (też: długie dotknięcie = rozmowa głosowa)
Skrzynka          pisma z urzędów (nieprzeczytane, termin odpowiedzi), powiadomienia
Moje dane         profil, znak/Kod QR i historia przekazań, kto sprawdzał moje dane,
                  co zrobił asystent, zakres dostępu asystenta, ustawienia, tryb prosty, pomoc/kontakt
```
- „Znak (Potwierdź swoje dane / Pokaż mój znak)” jest dodatkowo przyciskiem w dolnej strefie ekranu Dokumenty i skrótem pierwszym pod każdym dokumentem (jak oficjalnie [S37]); dwa kierunki dostają dwa jasne czasowniki: **„Przekaż swoje dane”** (skanuj) i **„Przyjmij dane”** (pokaż znak).
- Orzełek = stały element nagłówka bez linku zewnętrznego; powiadomienia w nagłówku jako dzwonek z liczbą (nie ukryty).
- Dolny pasek nie znika w czacie; aktywny element wyraźny (Material: jeden aktywny wskaźnik [S21]); plakietka tylko dla spraw krytycznych (Apple [S22]).

### 12.3 Ekran główny (Dokumenty): wireframe (390×844)

```
┌──────────────────────────────────┐
│ ⚜ mObywatel               🔔2  ⌂ │  nagłówek: dzwonek (z liczbą), profil → „Moje dane”
│ Dzień dobry, Marto               │
│ ┌──────────────────────────────┐ │
│ │ ● DZIŚ                       │ │  karta „Dziś”: 1 najpilniejsza sprawa (wszystko z danych,
│ │ OC Toyoty kończy się za 11   │ │  daty liczone od dziś)
│ │ dni (29.10), Warta           │ │
│ │ [ Przedłuż OC ] [Przypomnij] │ │  akcje 48 px, pierwsza = prowadzi do karty potwierdzenia
│ └──────────────────────────────┘ │
│  Do załatwienia (3)         Wszystkie ›│  poziomy pasek chipów z terminem
│  [Pismo z US · do 26.10] [Podatek·16.11] ›
│ ┌──────────────────────────────┐ │
│ │ mDowód            ◉ znak     │ │  stos kart jak dziś; na każdej karcie CHIP STATUSU
│ │ ┌────┐ MARTA        ✓ ważny  │ │  (✓ ważny / ⚠ OC za 11 dni / ⛔ zablokowany do 05.12)
│ │ │foto│ [Pokaż dane]         │ │
│ └──────────────────────────────┘ │
│   (wystające krawędzie: KDR · mPrawo jazdy · pojazdy ⚠)
│                                  │
│ Co mogę załatwić:                │
│ [Zgubiony portfel][Stłuczka][Auto]› │  3–5 chipów kontekstowych + „Wszystkie sprawy ›”
│ ┌────────────────────────────────┐│
│ │📷 Co chcesz załatwić?     🎤 ➤ ││  pole w strefie kciuka, mikrofon, aparat
│ └────────────────────────────────┘│
│ Dokumenty  Sprawy  ✦  Skrzynka  Moje│  pasek dolny, etykiety 1 słowo, cele ≥ 48 px
│   ●                    ●1           │  ● aktywny / plakietka tylko krytyczna
└──────────────────────────────────┘
```
Zasady: (a) „Dziś” pojawia się tylko, gdy coś jest do zrobienia; pusty stan: „Nic nie wygasa w ciągu 90 dni. Sprawdziłem: dowód, prawo jazdy, OC, badanie” (NN/g: pusty stan komunikuje stan systemu [S13]); (b) chip statusu na karcie zastępuje ukryty alert (U-09); (c) wszystkie terminy relatywne od dziś (U-02).

### 12.4 Asystent jako arkusz: wireframe

```
┌──────────────────────────────────┐
│ (przyciemniony ekran Dokumenty)  │
│ ┌──────────────────────────────┐ │
│ │ ━━      Asystent       ⓘ  ✕  │ │  ⓘ = „Co potrafię / Czego nie zrobię / Co wiem o Tobie”
│ │ Zgubiłam portfel             │ │
│ │ Zablokuję dowód na 14 dni i  │ │
│ │ zastrzegę go w bankach.      │ │  ← zdanie-streszczenie (dostaje 16 px, nie szara notatka)
│ │ ┌──────────────────────────┐ │ │
│ │ │ Dowód ABC 123456         │ │ │
│ │ │ Zastrzeżenie  w bankach  │Zmień│
│ │ │ Blokada  do 05.12.2026   │Zmień│
│ │ │ ⚠ Bez odblokowania do 05.12 │ │  skutek na czerwono 15 px
│ │ │   dowód zostanie unieważniony│ │
│ │ │ Możesz cofnąć: tak (tu, 14 dni)│
│ │ │ Źródło: ZBP, RDO · nie sprawdziłem: karty płatnicze │
│ │ │ [Nie zastrzegaj] [Zastrzeż i zablokuj]│
│ │ └──────────────────────────┘ │ │
│ └──────────────────────────────┘ │
│ ┌────────────────────────────────┐│
│ │ Co chcesz załatwić?     🎤  ➤ ││
│ Dokumenty  Sprawy  ✦  Skrzynka  Moje│  pasek zostaje widoczny
└──────────────────────────────────┘
```
Karta potwierdzenia v2 (do zbudowania w `confirmCard`): (1) zdanie-streszczenie; (2) wiersze z „Zmień” (GOV.UK „sprawdź odpowiedzi” [S30]); (3) skutek i termin w głównym kolorze, 15 px (NN/g [S12]); (4) plakietka „Można cofnąć / Nieodwracalne”, dla nieodwracalnych nietypowa akcja (przytrzymaj 1,5 s lub wpisz słowo; NN/g [S12]); (5) przyciski opisujące skutek obu odpowiedzi („Nie zastrzegaj” / „Zastrzeż i zablokuj”); (6) linia źródła + „Czego nie sprawdziłem” (NN/g [S9]); (7) po akcji: karta wyniku z numerem, „Co dalej i kiedy”, **Cofnij** (okno 10 s dla odwracalnych, potem „Cofnij w Sprawach”), zapis do „Spraw” i automatyczne przypomnienie z możliwością wyłączenia (GOV.UK potwierdzenie [S29]); (8) wpis w „Co zrobił asystent”.

### 12.5 Jak czat współistnieje z bezpośrednią nawigacją
- **Dwa wejścia, ten sam wynik:** „Przedłuż OC” na karcie „Dziś”, chip „Zgubiony portfel”, pole tekstowe, mikrofon i wiersz w „Sprawach/Katalog” kończą na tej samej karcie potwierdzenia. Redundancja wejść ma poparcie w badaniach agenta [S8].
- **Czat nie przejmuje ekranu:** arkusz dwustanowy (połowa/pełny); portfel i pasek widoczne; przeciągnięcie w dół = powrót. Znika problem „jedynego wyjścia orzełkiem” (U-07) i brak `pushState`: dodać historię przeglądarki dla arkusza i dokumentu.
- **Kontekst z ekranu:** „Zapytaj o ten dokument” z karty dokumentu otwiera arkusz z **pytaniem doprecyzowującym** (nie z gotowym promptem), jeśli kategoria jest szeroka [S8]; na ekranie „Sprawy” pole czatu dostaje etykietę „Zapytaj o tę sprawę”.
- **Katalog zastępuje zgadywanie:** „Katalog usług” z wyszukiwarką i kategoriami (jak oficjalne „Usługi” [S36]) pozwala dojść do sprawy bez formułowania zapytania; NN/g: nawigacja uzupełnia wyszukiwanie, bo formułowanie zapytań wymaga wysiłku i ludzie robią to słabo [S4]; to samo dotyczy bariery artykulacji w narzędziach promptowych (hybrydowe interfejsy zmniejszają obciążenie poznawcze i wysiłek pisania) [S44] (badanie dotyczyło generatorów obrazów, więc to analogia, nie dowód dla spraw urzędowych).
- **Głos:** mikrofon z pola otwiera tryb głosowy; potwierdzenie zawsze na ekranie; „Pisz zamiast mówić” zostaje (prototyp już to ma). Dla seniorów (zob. raport o dostępności, 03): duży mikrofon jako główny element „Trybu prostego”.
- **Spójność języka:** „Przekaż swoje dane” / „Przyjmij dane”, ta sama forma gramatyczna asystenta wobec użytkownika.

### 12.6 Plan wdrożenia w tym prototypie (kilka dni)
| Dzień | Zadanie | Pliki |
|---|---|---|
| 1 | Naprawa trybu skryptowego: handlery danych z `OS.*`, brak „Marta” na sztywno, kafelek→scenariusz per osoba, testy automatyczne 4 osoby × kafelki; daty względne od dziś | `scenarios.js`, `osoby.js`, `core.js` |
| 1–2 | Wspólny magazyn stanu (`localStorage`): `OFF`, sprawy, przypomnienia; plakietka statusu na karcie, nowy kafelek „Odblokuj dowód do …” | `scenarios.js`, `core.js`, `variants.js` |
| 2 | Dolny pasek + ekrany „Sprawy”, „Skrzynka”, „Moje dane” (statyczne dane z `OS` + stan); przełącznik osób/układów do „Moje dane → Tryb pokazowy” | `index.html`, `style.css`, `core.js` |
| 3 | Karta potwierdzenia v2 + „Cofnij” + „Zmień” + „Czego nie sprawdziłem” | `core.js` (`confirmCard`, `info`), `style.css` |
| 3–4 | Arkusz „Co potrafię” (kategorie z tabeli narzędzi), kontekstowe chipy, pusty stan „Nic nie wygasa” | `core.js`, `osoby.js` |
| 4 | Cele ≥48 px, tekst ≥14 px, kontrast `#8b8e9a`→≥4,5:1, `pushState` dla arkuszy | `style.css`, `core.js` |

### 12.7 Co działa lepiej i komu pomaga (do opisu zgłoszenia)
- **Mniej szukania, więcej robienia:** z karty „Dziś” jednym dotknięciem do potwierdzenia sprawy (OC, odpowiedź na pismo, płatność) zamiast ścieżki przez trzy ekrany; pomaga zapracowanym rodzicom i przedsiębiorcom (persony Marta, Jan).
- **Asystent, któremu można ufać:** zdanie-streszczenie, skutek i termin na wierzchu, „Cofnij”, „Czego nie sprawdziłem”, ślad „Co zrobił asystent”; pomaga osobom nieufnym wobec AI i po oszustwach [S35].
- **Znajoma nawigacja:** dolny pasek z „Sprawami” i „Skrzynką” zachowuje nawyki 10 mln obecnych użytkowników [S36], a czat jest dodatkiem, nie jedyną drogą: pomaga starszym osobom (Ewa) i tym, którzy nie umieją formułować próśb [S4][S8].
- **Terminy, które się same przypominają i prowadzą do akcji:** wygasający dowód Ewy → wniosek w dwóch krokach.

### 12.8 Jak to zmierzyć (propozycja testu, własna)
Zadania: (1) „Sprawdź, czy coś ci wygasa” (czas do „Dziś”); (2) „Zgubiłeś portfel: zablokuj dowód i potem go odblokuj” (czy użytkownik znajdzie Cofnij bez podpowiedzi); (3) „Znajdź status wniosku z zeszłego tygodnia” (czas do „Spraw”); (4) „Przekaż swój wiek sprzedawcy / przyjmij dane od drugiej osoby”; (5) „Co ten asystent potrafi?” (czy znajdzie „Co potrafię”). Miary: sukces/czas/błąd, SUS, skala zaufania 1–7, a dla zadania 2 liczba osób, które po akcji wierzą, że mDowód jest zablokowany. Próba: po kilka osób na personę (mała próba daje ocenę jakościową, nie statystykę).

## 13. Ryzyka i uwagi do decyzji
- Dolny pasek zwiększa liczbę celów, ale NN/g/Material pokazują, że lepiej niż ukrywanie [S3][S21]; ryzyko: konkurencja „Sprawy” vs „Skrzynka” (dwa miejsca z pismami). Test A/B: jedna zakładka z segmentami.
- Karta v2 spowalnia ścieżkę; to świadomy kompromis (GOV.UK: dłuższa ścieżka bywa bardziej uspokajająca [S35]), ale potwierdzenia trzeba zostawić tylko przy skutkach prawnych/finansowych, by nie powstał efekt „wilk, wilk” [S12].
- „Co potrafię” może przeszacować możliwości, jeśli lista wskaże coś, co w danej chwili nie działa (NN/g: sugestie muszą wskazywać dane, do których asystent naprawdę ma dostęp, i mieć ścieżkę ratunkową [S9]).

## 14. Źródła (wszystkie otwarte i przeczytane w tej sesji, 21.11.2026)

NN/g (Nielsen Norman Group)
- [S1] 10 Usability Heuristics (Nielsen, 1994, przegląd 30.01.2024): https://www.nngroup.com/articles/ten-usability-heuristics/
- [S2] How to Rate the Severity of Usability Problems (skala 0–4): https://www.nngroup.com/articles/how-to-rate-the-severity-of-usability-problems/
- [S3] Hamburger Menus and Hidden Navigation Hurt UX Metrics (26.06.2016; 179 uczestników; 57% vs 86% na telefonie): https://www.nngroup.com/articles/hamburger-menus/
- [S4] Basic Patterns for Mobile Navigation: A Primer (15.11.2015): https://www.nngroup.com/articles/mobile-navigation-patterns/
- [S5] Prompt Controls in GenAI Chatbots: 4 Main Uses and Best Practices (2.08.2024): https://www.nngroup.com/articles/prompt-controls-genai/
- [S6] What Is Your Site’s AI Chatbot for? Users Can’t Tell (20.03.2026): https://www.nngroup.com/articles/site-ai-chatbot/
- [S7] 10 Guidelines for Designing Your Site’s AI Chatbots (24.04.2026): https://www.nngroup.com/articles/ai-chatbots-design-guidelines/
- [S8] Designing AI Agents: 4 Lessons from Qwen (8.05.2026): https://www.nngroup.com/articles/designing-ai-agents/
- [S9] The New Siri’s Biggest Strength Is Not Intelligence (9.10.2026): https://www.nngroup.com/articles/ai-assistant-context/
- [S10] AI Chat Is Not (Always) the Answer (1.03.2024): https://www.nngroup.com/articles/ai-chat-not-the-answer/
- [S11] AI Discoverability (Amazon Rufus; 21.03.2025): https://www.nngroup.com/articles/discoverability-ai-amazon/
- [S12] Confirmation Dialogs Can Prevent User Errors (18.02.2018): https://www.nngroup.com/articles/confirmation-dialog/
- [S13] Designing Empty States in Complex Applications (19.09.2021): https://www.nngroup.com/articles/empty-state-interface-design/
- [S14] Onboarding Tutorials vs. Contextual Help (12.02.2023): https://www.nngroup.com/articles/onboarding-tutorials/
- [S15] Intelligent Assistants Have Poor Usability (22.07.2018): https://www.nngroup.com/articles/intelligent-assistant-usability/
- [S16] Scope in Generative AI Features (28.02.2025): https://www.nngroup.com/articles/scope-ai-features/
- [S17] Less Chat, More Answer (17.04.2026): https://www.nngroup.com/articles/less-chat-more-answer/
- [S18] The Most Exciting Development in GenUI: Buttons and Checkboxes (6.03.2026): https://www.nngroup.com/articles/genui-buttons-and-checkboxes/
- [S19] Agent Harness: Definition (6.11.2026): https://www.nngroup.com/articles/agent-harness/
- [S43] First Impressions of ChatGPT’s Agent (8.08.2025): https://www.nngroup.com/articles/impressions-chatgpt-agent/
- [S44] Overcoming the Articulation Barrier Using Hybrid Interfaces (13.08.2023): https://www.nngroup.com/articles/ai-articulation-barrier/

Prawa UX, platformy, dostępność
- [S20a] Hick’s Law: https://lawsofux.com/hicks-law/ · [S20b] Fitts’s Law: https://lawsofux.com/fittss-law/ · [S20c] Jakob’s Law: https://lawsofux.com/jakobs-law/ · [S20d] Miller’s Law: https://lawsofux.com/millers-law/
- [S21] Material Design 3: Navigation bar: https://m3.material.io/components/navigation-bar/guidelines
- [S22] Apple HIG: Tab bars: https://developer.apple.com/design/human-interface-guidelines/tab-bars (treść pobrana z danych strony developer.apple.com/tutorials/data/design/human-interface-guidelines/tab-bars.json)
- [S23] Apple HIG: Buttons (hit region min. 44×44 pt) i Accessibility (domyślne/minimalne rozmiary kontrolek iOS 44×44 / 28×28 pt): https://developer.apple.com/design/human-interface-guidelines/buttons oraz https://developer.apple.com/design/human-interface-guidelines/accessibility
- [S24] WCAG 2.2 SC 2.5.8 Target Size (Minimum), AA, 24×24 CSS px: https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html
- [S25] WCAG 2.2 SC 2.5.5 Target Size (Enhanced), AAA, 44×44 CSS px: https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced.html
- [S26] WCAG 2.2 SC 1.4.3 Contrast (Minimum), 4,5:1: https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html
- [S27] Hoober, How Do Users Really Hold Mobile Devices? (UXmatters, 2013): https://www.uxmatters.com/mt/archives/2013/02/how-do-users-really-hold-mobile-devices.php
- [S28] Raskin, Never Use a Warning When You Mean Undo (A List Apart #241): https://alistapart.com/article/neveruseawarning/

Administracja
- [S29] GOV.UK Design System, Confirmation pages: https://design-system.service.gov.uk/patterns/confirmation-pages/
- [S30] GOV.UK Design System, Check answers: https://design-system.service.gov.uk/patterns/check-answers/
- [S31] GOV.UK Design System, Complete multiple tasks (lista zadań): https://design-system.service.gov.uk/patterns/complete-multiple-tasks/
- [S32] GDS, 5 things we learned testing GOV.UK Chat (16.03.2026; 10 tys. użytkowników, 26 tys. pytań, dokładność 76%→90%, 73% uznało za pomocny, 64% zadowolonych, średnio 10,7 s): https://insidegovuk.blog.gov.uk/2026/03/16/5-things-we-learned-testing-gov-uk-chat-an-ai-assistant-for-government/
- [S33] GDS, GOV.UK Chat launches in the GOV.UK app (14.05.2026): https://gds.blog.gov.uk/2026/05/14/gov-uk-chat-launches/
- [S34] DfE Design in government, When AI answers the question, what happens to the user journey? (31.03.2026): https://designnotes.blog.gov.uk/2026/03/31/when-ai-answers-the-question-what-happens-to-the-user-journey/
- [S35] Design in government, Designing services for people who’ve lost trust online (23.06.2026): https://designnotes.blog.gov.uk/2026/06/23/designing-services-for-people-whove-lost-trust-online/
- [S36] Ministerstwo Cyfryzacji, mObywatel: 10 milionów użytkowników, nowa odsłona aplikacji (31.07.2025): https://www.gov.pl/web/cyfryzacja/mobywatel--10-milionow-uzytkownikow-nowa-odslona-aplikacji-i-plany-jej-rozwoju
- [S37] Skróty na dokumentach, więcej wygody w mObywatelu (16.04.2025): https://www.gov.pl/web/cyfryzacja/skroty-na-dokumentach--wiecej-wygody-w-mobywatelu
- [S38] gov.pl, strona mObywatel (Wirtualny Asystent, PLLuM, brak dostępu do danych osobowych): https://www.gov.pl/web/mobywatel
- [S39] onetech.pl, Nowy asystent AI w mObywatel (2.01.2026): https://onetech.pl/nowy-asystent-ai-w-mobywatel-co-potrafi (źródło wtórne)
- [S40] App Store, Aplikacja mObywatel (4,8; 811 tys. ocen; powiadomienia o wygasaniu dokumentów i OC): https://apps.apple.com/pl/app/mobywatel/id1339613469?l=pl
- [S41] mObywatel Challenge (zasady, wersja przeglądarkowa bez asystenta AI): https://mobywatel.ai

Materiały pobrane, lecz nieużyte w tezach: Microsoft HAX Toolkit (tylko strona wejściowa z informacją o 18 wytycznych; treści wytycznych nie czytałem): https://www.microsoft.com/en-us/haxtoolkit/ai-guidelines/ · NN/g „Mobile UX” https://www.nngroup.com/articles/mobile-ux/.
Nie znalazłem/nie przeczytałem: publicznego mobilnego design systemu mObywatela/gov.pl; badań użyteczności samej aplikacji mObywatel; pozostałych pozycji dolnego menu oficjalnej aplikacji w pierwotnym źródle (poza „Usługi” [S36]).

## 15. Korekty własne po przeglądzie
- Liczby 48 dp (Material) w tym raporcie nie używam, bo przeczytana strona S21 jej nie podaje.
- Identyfikatory U-xx nie są ciągłe (U-01…U-20 z lukami i sufiksami a/b/c); to etykiety robocze użyte w propozycjach.
- Rekomendacje „przytrzymaj 1,5 s” i „okno cofnięcia 10 s” to moje propozycje projektowe, nie wyniki badań.
- Oceny ważności (0–4) to ocena jednego ewaluatora.
