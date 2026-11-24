# Co zmieniliśmy w stosunku do oficjalnego prototypu i komu to pomaga

Punkt odniesienia to prototyp Janusza Cieszyńskiego z [mobywatel.ai](https://mobywatel.ai) (kod MIT, w katalogu `prototyp/`).
Zmiany są pogrupowane według kierunków konkursu. Przy każdej podajemy, kto na niej zyskuje i na jakich danych się opieramy.
Numery w nawiasach kwadratowych to sekcje raportów w [docs/research/](research/).
Badania pokazały jedno: prototyp ma mocne pomysły (karta potwierdzenia, terminy, dokumenty na wierzchu), ale stawia czat w centrum.
Tymczasem 39% dorosłych w Polsce ma poważne trudności z rozumieniem tekstu, a z AI korzysta 9% osób w wieku 65–74 [01 §4].
Dlatego przyjęliśmy zasadę „najpierw sprawa, AI jako skrót”: wszystko da się kliknąć, a asystent jest jednym z wejść.

## Wiarygodność (podstawa wszystkich kierunków)

**1. Poprawione dane w scenariuszach.** W oryginale 12 z 12 kafelków „Do załatwienia” u Ewy, Jana i Kacpra otwierało dane Marty, np. „Wnioskodawczyni Marta Kowalska” przy wniosku Ewy albo „Zapłać 210 zł” przy jej podatku 164 zł [01 §8.3 A].
Teraz każdy scenariusz bierze imię, urząd, kwotę, pojazd, termin i punkty z danych bieżącej osoby (`prototyp/mockup/osoby.js`, `scenarios.js`).
Daty liczą się od dzisiaj, a formy męskie i żeńskie są poprawne. Doszły brakujące sprawy z podpowiedzi: badanie techniczne, recepty, emerytura, głosowanie poza miejscem zameldowania, czasowe odblokowanie PESEL, paszporty dzieci przed wyjazdem.
*Komu pomaga:* każdemu, kto ogląda pokaz, a w prawdziwej usłudze każdemu, kto podpisuje. Karta potwierdzenia chroni tylko wtedy, gdy dane na niej są prawdziwe [01 §7.1].

**13. Błędy i tryb offline.** Przy awarii modelu asystent nie przełącza się już po cichu na skrypt. Pokazuje komunikat „Asystent AI nie odpowiada” i pozwala spróbować ponownie albo świadomie przejść do trybu demo, który jest wtedy widocznie oznaczony.
Bez internetu pojawia się pasek z informacją, że dokumenty działają bez sieci. Face ID ma drugą drogę („Użyj PIN-u”) i stan nieudanego rozpoznania.
W rozmowie jest przycisk pomocy, a w Widoku prostym „Zadzwoń po pomoc” ([coi.gov.pl/kontakt](https://www.coi.gov.pl/kontakt)) i wskazaniem urzędu (`agent.js`, `core.js`: `faceid`, `asystent-info.js`).
*Komu pomaga:* osobom w słabym zasięgu (z e-administracji korzysta 52,8% mieszkańców wsi wobec 68,3% w miastach [01 §4.1]), osobom, u których biometria zawodzi (częsta skarga w recenzjach [01 §3.1]), oraz wszystkim w chwili okazywania dokumentu.

## Nowy mObywatel: ekran główny, dokumenty, nawigacja

**2. Uproszczony ekran główny i katalog spraw.** Każdy element ma jedną główną akcję, a pozostałe są w menu „⋯”. Ekran główny pokazuje dokumenty i jedną kartę „Dziś”, bez powielania terminów; puste sekcje są ukryte. Katalog zaczyna się od 6 najczęstszych spraw, z wyszukiwaniem uwzględniającym synonimy i literówki oraz zestawem spraw dopasowanym do wybranej osoby [02].
*Komu pomaga:* osobom, które nie wiedzą, jak sformułować pytanie (bariera artykulacji, [01 §4.4]), i wszystkim, którzy szukają szybkich zadań: punkty karne to najczęściej oglądana usługa mObywatela, 31 mln wyświetleń [01 §2.1].

**16. Tryb ciemny.** Interfejs w jasnej i ciemnej wersji zgodnie z ustawieniem telefonu.
*Komu pomaga:* osobom wrażliwym na światło i korzystającym z telefonu wieczorem. Jeden z recenzentów w App Store prosił nawet o ciemną ikonę (27.10.2026).

## Jedna sprawa od początku do końca

**3. Moje sprawy i wspólny stan.** Każda złożona sprawa trafia na listę ze statusem, numerem, terminem i następnym krokiem (`stan.js`). Oryginał odsyłał do „Twoich spraw”, których nie było [01 §8.3 E].
*Komu pomaga:* Marcie i Janowi, czyli rodzicom i przedsiębiorcom z wieloma sprawami naraz [01 §9], a także każdemu, kto wraca do sprawy po kilku dniach.

**4. Karta potwierdzenia z cofaniem.** Karta pokazuje najpierw krótkie podsumowanie i skutek, a pozostałe informacje, w tym kto decyduje, są zwinięte pod przyciskiem „Pokaż szczegóły”. Po wykonaniu czynności „Cofnij” pozostaje na karcie wyniku. Wzór: GOV.UK „Check answers”.
*Komu pomaga:* wszystkim, którzy podpisują. AI przygotowuje, ale decyduje urząd, co porządkuje odpowiedzialność wymaganą przez AI Act (zał. III pkt 5a) [01 §5].

**10. Nowe sprawy: zameldowanie, rejestracja auta, wznowienie 800+.** Sprawy z listy konkursu działają od początku do końca, z terminami i opłatami z kart gov.pl [04].
*Komu pomaga:* osobom w momentach życiowych. Wnioski o świadczenia składa tyle samo osób na wsi i w mieście, ok. 19% [01 §4.1].

## Asystent i rozmowa

**8. Przejrzysty asystent.** Rozmowa ma jeden nagłówek, a pierwsze wprowadzenie mieści się na jednym ekranie: co asystent umie, że może się pomylić i dokąd trafiają dane.
Jest też ekran „Co potrafię / Czego nie zrobię”, a pod każdą odpowiedzią źródło (rejestr albo urząd) i data danych (`asystent-info.js`, `asystent.css`).
To wymóg art. 50 AI Act od 2.08.2026 i wzorzec GOV.UK Chat [01 §5, §6.1].
*Komu pomaga:* wszystkim. 90% Polaków nie wie o regulacjach AI [01 §4.5], a nawet najlepszy publiczny czat (GOV.UK) ma 90% trafności [01 §6.1].

**15. Polskie modele.** Gotowy zestaw: Bielik 11B v3.1 prowadzi rozmowę i wywołuje narzędzia, a PLLuM streszcza karty usług gov.pl (RAG).
Przed wysłaniem do modelu PESEL, numery dokumentów, kont, telefonów i adresy e-mail są zamieniane na znaczniki (wzór Diia.AI). W trybie połączonym z modelami aplikacja pokazuje w źródle odpowiedzi, który model jej udzielił (`serwer/agent.py`, `serwer/dane.py`, `serwer/server.py`, `prototyp/README.md`).
*Komu pomaga:* państwu, które może uruchomić asystenta na otwartych polskich modelach u siebie, i obywatelom, których identyfikatory nie trafiają do modelu [01 §7.3].

## Dla seniorów i dostępność

**5. Widok prosty i persona seniora.** Tryb z czterema dużymi kafelkami, dużym tekstem i bez dolnego paska nawigacji (ekran `tryb-prosty`). Do tego nowa osoba w pokazie: Stanisław, 72 lata, emeryt z gminy wiejskiej w świętokrzyskim.
Ma mLegitymację emeryta-rencisty, e-recepty (bezpłatne 65+), decyzję z ZUS z terminem odwołania, a zamiast zdjęcia sylwetkę (`osoby.js`, `assets/foto-stanislaw.jpg`).
*Komu pomaga:* osobom 65+: tylko 22,8% osób w wieku 65–74 ma podstawowe umiejętności cyfrowe, a ok. 3,2 mln osób 75+ jest poza badaniem GUS [01 §4.1–4.2].

**6. Kontrast, jednostki rem, cele dotyku.** Tekst skaluje się z ustawieniami telefonu, kontrast spełnia WCAG, a przyciski są większe. W oryginale 44% tekstów miało mniej niż 14 px, a ikony 38–40 px [01 §8.3 C, 03].
*Komu pomaga:* osobom słabowidzącym i starszym oraz każdemu, kto używa telefonu jedną ręką.

**7. Czytniki ekranu i fokus.** Lepsza semantyka rozmowy i kart, kolejność fokusu, ogłaszanie zmian [03].
*Komu pomaga:* osobom niewidomym (Tomasz z person [01 §9]). Z niepełnosprawnościami żyje w Polsce 5,4 mln osób [01 §4.3].

**14. Pomoc bliskiej osobie.** Ewa ma upoważnienie od mamy ograniczone do recept i spraw w ZUS, z datą końca. Pasek „Działasz jako: mama” pokazuje, w czyim imieniu działa, każda czynność trafia do dziennika, a upoważnienie można cofnąć.
Można też samemu upoważnić bliską osobę. Podpowiedź „Jakie recepty ma moja mama?” działa, a powrót do własnego profilu czyści tryb pomocy (`bliscy.js`, ekran `bliscy`). Wzór: DigiD Machtigen [01 §6.6].
*Komu pomaga:* opiekunom rodziców (55–64 lata, najszybciej rosnące umiejętności cyfrowe, +16,8 p.p. w rok) i ich rodzicom, którzy nie muszą nikomu oddawać hasła [01 §4.1, §9].

## Przypomnienia i terminy

**9. Karta „Dziś” i przypomnienia z plikiem .ics.** Na ekranie głównym jest jedna karta „Dziś” bez powielonych terminów. Szczegóły przypomnienia, dodanie do kalendarza i pozostałe czynności są dostępne z menu „⋯”. Rutynowe działania nie wymagają dodatkowych potwierdzeń.
*Komu pomaga:* wszystkim z terminami (dowód, OC, badanie, podatek). Fałszywe i nieprecyzyjne powiadomienia to jedna z głównych skarg na obecną aplikację [01 §3.1].

## Prywatność i kontrola danych

**11. Ustawienia i „Kto sprawdzał moje dane”.** Zakładka „Moje dane” nazywa się teraz „Ustawienia” i ma grupy: Wygląd i dostępność (motyw, Widok prosty jako przełącznik, język z aktualną wartością), Powiadomienia, Prywatność i bezpieczeństwo, Pomoc i kontakt (infolinia) oraz O aplikacji. U góry jest klikalna karta osoby i dwa skróty: „Kto sprawdzał moje dane” i „Pomoc bliskiej osobie”. Ekran „kto, kiedy i jakie dane sprawdzał” z możliwością reakcji, zgodnie z panelem transakcji z eIDAS 2, art. 5a ust. 4 lit. d [01 §2.3, 04].
*Komu pomaga:* każdemu, kto zastrzegł PESEL (ponad 8 mln osób [01 §2.1]) albo boi się wyłudzeń.

**12. Znak mObywatela z wpisaniem kodu i minimalnym zakresem danych.** Dane można przekazać także przez wpisanie kodu, bez skanowania, i tylko w potrzebnym zakresie (np. sama pełnoletność). Wzór: Singpass Myinfo [01 §6.4, 04].
*Komu pomaga:* osobom, którym aparat albo skanowanie sprawia kłopot (skargi na QR [01 §3.1]), i każdemu, kto nie chce oddawać więcej danych, niż trzeba.

## Bezpieczeństwo asystenta AI

W oficjalnym prototypie przeglądarka przechowuje całą rozmowę, a serwer jej wierzy. Mogła więc dopisać „potwierdzono Face ID” albo podmienić dane wniosku już po pokazaniu karty. Pseudonimizacja danych działała tylko przy jednym dostawcy modelu. Uzupełniliśmy zabezpieczenia (kod: `prototyp/serwer/ochrona.py` i `anonimizacja.py`):
- **Karta potwierdzenia z podpisem serwera.** Każda karta ma podpis HMAC: rodzaj czynności, jej dane i stan sprawy. Serwer wykona czynność tylko z tym podpisem, raz, i jeszcze raz liczy podgląd. Gdy coś się nie zgadza, aplikacja pokazuje „Czynność nie została wykonana” i nigdy nie zgłasza sukcesu. Wyniki narzędzi w historii też są podpisane, a historia może zawierać wyłącznie wiadomości użytkownika i asystenta.
- **Model nie widzi danych osobowych, niezależnie od dostawcy.** PESEL, numery dowodu, paszportu, prawa jazdy, kont, telefonów, tablic i VIN, e-maile oraz imię, nazwisko i adres osoby serwer zamienia na znaczniki. Po odpowiedzi wstawia dane z powrotem, także do argumentów wniosku. Ta sama zasada obowiązuje przy tłumaczeniu rozmowy. Sprawdzenie: `python prototyp/serwer/sprawdz_pii.py`.
- **Odporność na wstrzykiwanie poleceń.** Wyniki rejestrów, karty gov.pl i dane od drugiej osoby trafiają do modelu jako `<dane_niezaufane>`, a prompt systemowy zabrania wykonywania poleceń z tych danych. Znaczniki „[głos]” i „[zdjęcie]” dopisuje serwer, więc wpisany tekst nie podszyje się pod odczyt aparatu. Tekst od modelu (karty, przyciski) aplikacja pokazuje jako tekst, a nie jako HTML.
- **Serwer pokazu.** Dziennik nie zapisuje treści rozmowy, tylko długości i nazwy narzędzi. Pełną, zamaskowaną treść włącza `AGENT_LOG_TRESC=1`. Dziennik jest rotowany po 5 MB. Serwer ma też limity wielkości zapytań i liczby zapytań z jednego adresu (komunikat 429 po polsku) oraz blokadę zapytań z innych stron. Komunikaty błędów nie ujawniają szczegółów, tylko numer zdarzenia. Dochodzą nagłówki CSP, nosniff i Referrer-Policy, a listing katalogów jest wyłączony. Klucz API trafia wyłącznie do hosta, dla którego go podano. Klucze można trzymać w `prototyp/serwer/.env`.
- **Znak mObywatela.** Urządzenie dostaje od serwera 128-bitowy klucz. Skaner dostaje jednorazowy nonce tylko dla zeskanowanego odbiorcy, a sprawdzanie kodów ma limit. Dane są podpisane przez serwer, więc odbiorca widzi „Zweryfikowane przez serwer” dopiero wtedy, gdy podpis się zgadza.

*Komu pomaga:* każdemu, kto powierza asystentowi sprawę z PESEL-em albo płatnością. Zespołowi, który przeniesie prototyp na serwery państwowe, bo dostaje gotowy wzór zabezpieczeń zamiast obietnicy „dane są bezpieczne”.

## Dokumentacja

**17. Dokumentacja.** Cztery raporty z badań ze wszystkimi źródłami ([docs/research/](research/)), ten opis zmian i tekst zgłoszenia ([opis-zgloszenia.md](opis-zgloszenia.md)).
*Komu pomaga:* jury i każdemu, kto będzie rozwijać prototyp: każda decyzja ma uzasadnienie i źródło.
