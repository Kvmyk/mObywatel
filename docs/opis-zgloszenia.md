Najpierw sprawa, AI jako skrót: mObywatel dla każdego, nie tylko dla tych, którzy umieją pisać do czatu.

Prototyp-poprzeczka stawia czat w centrum. Tymczasem 39% dorosłych Polaków ma poważne trudności z rozumieniem tekstu (PIAAC 2023), a z narzędzi AI korzysta 72% osób w wieku 16–24, ale tylko 9% w wieku 65–74 (GUS 2026). W 500 najnowszych recenzjach mObywatela w App Store asystent AI pojawia się raz. Ludzie piszą o tym, że dokument nie otwiera się w chwili kontroli, o fałszywych przypomnieniach i o tym, że „stary człowiek jest pogubiony”. Dlatego w naszej wersji wszystko da się kliknąć, a asystent jest jednym z wejść.

Co działa lepiej:
1. Prawdziwe dane. W oryginale 12 z 12 kafelków u Ewy, Jana i Kacpra otwierało dane Marty, np. „Wnioskodawczyni Marta Kowalska” albo „Zapłać 210 zł” przy podatku 164 zł. Teraz każda karta pokazuje dane właściwej osoby, a terminy liczą się od dzisiaj.
2. Sprawy bez pisania. Dolny pasek i katalog spraw: meldunek, dowód, rejestracja auta i 800+ od początku do końca. Każda sprawa ląduje w „Moich sprawach” ze statusem i następnym krokiem.
3. Karta potwierdzenia, której można ufać: streszczenie jednym zdaniem, skutek, kto decyduje (ZUS, gmina), opłata, czy da się cofnąć, i 10 sekund na cofnięcie.
4. Uczciwy asystent. Od pierwszej rozmowy mówi, że jest AI i może się mylić (wymóg art. 50 AI Act od 2.08.2026). Pod każdą odpowiedzią pokazuje źródło i datę danych, ma ekran „Co potrafię / czego nie zrobię” i stały przycisk Pomoc z infolinią 42 253 54 74. Przy awarii nie udaje: mówi, że model nie odpowiada, a tryb demo jest oznaczony.
5. Działa bez internetu i bez Face ID: dokumenty offline, wpisanie PIN-u zamiast skanu twarzy.
6. Widok prosty i nowa osoba w pokazie: Stanisław, 72 lata, emeryt ze wsi w świętokrzyskim, z e-receptami, legitymacją emeryta i decyzją z ZUS wyjaśnioną prostymi słowami. Większy tekst w rem, kontrast, duże przyciski, obsługa czytników ekranu, tryb ciemny.
7. Pomoc bliskiej osobie (wzór DigiD z Holandii): Ewa ma od mamy upoważnienie tylko do recept i ZUS, z datą końca. Widzi pasek „Działasz jako: mama”, każda czynność trafia do dziennika, a upoważnienie można cofnąć. Nikt nie podaje swojego hasła.
8. Przypomnienia z konkretem: czego dotyczą, skąd są dane, dodanie do kalendarza.
9. Kontrola danych: ekran „kto i kiedy sprawdzał moje dane” (jak panel transakcji z eIDAS 2) oraz przekazanie przez znak mObywatela tylko potrzebnych pól, np. samej pełnoletności, także przez wpisanie kodu.

Komu to pomaga:
- seniorom: w Polsce żyje ponad 10 mln osób 60+, a w grupie 65–74 aż 88% nie miało w 2025 r. podstawowych umiejętności cyfrowych;
- opiekunom rodziców (55–64 lata, najszybciej rosnące umiejętności cyfrowe);
- 5,4 mln osób z niepełnosprawnościami;
- mieszkańcom wsi i miejsc ze słabym zasięgiem (e-administracja: 52,8% na wsi wobec 68,3% w miastach);
- zapracowanym rodzicom i przedsiębiorcom, którzy mają kilka spraw naraz.

Polskie modele: gotowy zestaw z Bielikiem 11B v3.1 do rozmowy i wywoływania narzędzi oraz PLLuM do odpowiedzi z kart gov.pl (RAG). Przed wysłaniem do modelu PESEL, numery dokumentów i kont są zamieniane na znaczniki, tak jak w ukraińskim Diia.AI. Aplikacja pokazuje „Odpowiada: Bielik”.

Prototyp działa w przeglądarce bez logowania i bez kluczy API, dla pięciu osób. Każdą decyzję opisują cztery raporty z badań ze źródłami (GUS, IBE, KE, W3C, GDS, recenzje sklepów), dołączone w repozytorium (docs/research).
