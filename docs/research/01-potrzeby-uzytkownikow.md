# Potrzeby użytkowników i dowody: analiza kategorii dla redesignu mObywatela

Stan wiedzy na 21.11.2026. Wszystkie liczby mają źródło (URL) w tej samej linijce albo w nagłówku sekcji.
Zakres: realny mObywatel, głos użytkowników, wykluczenie cyfrowe, prawo dostępności i AI, najlepsze aplikacje rządowe, ryzyka i wzorce asystentów AI, polskie modele, ocena prototypu AI-chat-first Janusza Cieszyńskiego (`prototyp/`), persony i JTBD.

---

## 0. Najważniejsze wnioski (TL;DR)

1. **mObywatel to dziś przede wszystkim portfel dokumentów i kilka „hitów”, nie rozmowa.** 12 mln użytkowników (V 2026), 1,5 mln logowań dziennie; najczęściej oglądana usługa to punkty karne (31 mln wyświetleń), potem Historia pojazdu (10 mln+) i Zastrzeż PESEL (8 mln+); 12 mln aktywnych mDowodów ([gov.pl, 26.05.2026](https://www.gov.pl/web/cyfryzacja/12-milionow-mobywateli-cyfrowe-uslugi-zmieniaja-polske)). W listopadzie 2026 media podają już 13,5 mln ([Biometric Update](https://www.biometricupdate.com/202611/poland-approves-draft-eudi-wallet-law-building-on-mobywatel)). Redesign musi najpierw nie zepsuć szybkiego „pokaż dokument / sprawdź punkty”, a dopiero potem dokładać rozmowę.
2. **Oficjalny asystent AI już istnieje, ale jest celowo wąski:** od 31.12.2025 czat na modelu PLLuM odpowiada z bazy gov.pl, **bez dostępu do rejestrów i bez danych osobowych**, z linkiem do źródła i ostrzeżeniem, że LLM może się mylić ([gov.pl, 30.12.2025](https://www.gov.pl/web/cyfryzacja/nowa-usluga-w-mobywatelu-wirtualny-asystent-ulatwi-korzystanie-z-uslug-publicznych)). Prototyp Cieszyńskiego idzie dużo dalej (asystent działa na rejestrach i składa wnioski), więc musi pokazać rozwiązania problemów, których rząd świadomie uniknął: odpowiedzialność, ujawnienie AI, ścieżka do człowieka.
3. **Użytkownicy narzekają na niezawodność, a nie na brak czatu.** W 500 najnowszych recenzjach App Store (03.09–20.11.2026) asystent AI pojawia się 1 raz. W 106 recenzjach na 1–2★ dominują: natarczywe prośby o ocenę (15), dokument nie otwiera się lub znika (15), ponowna aktywacja po aktualizacji lub zmianie telefonu (13), fałszywe lub nieaktualne powiadomienia i dane: OC, przegląd, punkty (12), „nieintuicyjne, seniorzy się gubią” (9) (analiza własna [RSS App Store](https://itunes.apple.com/pl/rss/customerreviews/page=1/id=1339613469/sortby=mostrecent/json), §3).
4. **Tekstowy czat jako główne wejście wyklucza dużą grupę.** 39% dorosłych w Polsce ma poważne trudności z rozumieniem tekstu (PIAAC 2023, poziom ≤1) ([IBE](https://ibe.edu.pl/images/Badania%20midzynarodowe/Publikacje/Raport-PIAAC-2023.pdf)). Z narzędzi AI korzysta 72,5% osób w wieku 16–24, ale tylko 9,0% w wieku 65–74. Podstawowe umiejętności cyfrowe ma 22,8% osób w wieku 65–74 ([GUS 2026](https://stat.gov.pl/obszary-tematyczne/nauka-i-technika-spoleczenstwo-informacyjne/spoleczenstwo-informacyjne/spoleczenstwo-informacyjne-w-polsce-w-2026-r-,2,16.html)). Osób 75+ (ok. 3,2 mln) badanie GUS w ogóle nie obejmuje (§4).
5. **Najlepsze aplikacje rządowe łączą AI z GUI, nie zastępują nim GUI.** GOV.UK Chat: 90% trafności, odpowiedź średnio po 10,7 s, 88% odpowiedzi na pytania z zakresu; link do źródła przy każdej odpowiedzi, 3-ekranowy onboarding („AI może się mylić”), plan przekazania rozmowy do człowieka ([GDS, 16.03.2026](https://insidegovuk.blog.gov.uk/2026/03/16/5-things-we-learned-testing-gov-uk-chat-an-ai-assistant-for-government/)). Diia.AI to agent na rejestrach, ale z czterostopniową anonimizacją PII i cytowaniem źródeł; zaczęto od 20 najczęstszych usług ([Interoperable Europe](https://interoperable-europe.ec.europa.eu/collection/public-sector-tech-watch/diiaai-ukraines-national-ai-agent-government-services)). DigiD i Dania mają formalną pomoc bliskiej osoby i ścieżkę bez cyfry (§6).
6. **Prawo wymusza konkretne elementy UI.** Art. 50 AI Act obowiązuje od 2.08.2026: od pierwszej interakcji trzeba jasno i dostępnie poinformować, że rozmawia się z AI ([KE FAQ](https://digital-strategy.ec.europa.eu/en/faqs/transparency-obligations-under-article-50-ai-act)). AI oceniające uprawnienia do świadczeń publicznych to system wysokiego ryzyka (zał. III pkt 5a), z obowiązkami od 2.12.2027 ([tekst](https://artificialintelligenceact.eu/annex/3/), [Omnibus](https://www.winstontaylor.com/insights/ai-act-rules-on-high-risk-ai-delayed-as-ai-digital-omnibus-agreed)). eIDAS 2 wymaga dziennika wszystkich transakcji portfela, listy stron ufających oraz przycisków „usuń dane” i „zgłoś do UODO” ([art. 5a ust. 4 lit. d](https://www.european-digital-identity-regulation.com/Article_5a_(Regulation_EU_2024_1183).html)), a termin wdrożenia portfeli w UE mija 24.12.2026. Aplikacja publiczna musi spełniać WCAG AA od 23.06.2021 ([gov.pl](https://www.gov.pl/web/dostepnosc-cyfrowa/jakie-akty-prawne-dotycza-dostepnosci-cyfrowej)).
7. **Prototyp ma poważny problem z wiarygodnością danych.** W wersji skryptowej, która działa na stronie mobywatel.ai, **12 z 12 kafelków „Do załatwienia” u Ewy, Jana i Kacpra otwiera dane Marty**. U Ewy przycisk „Podpisz i wyślij” stoi pod wnioskiem o dowód z „Wnioskodawczyni Marta Kowalska, Urząd Dzielnicy Mokotów”, a przy podatku 164 zł karta proponuje „Zapłać 210 zł”. Odtworzyłem to lokalnie i na [żywej kopii](https://mobywatel.ai/aplikacja?osoba=ewa) (§8.3). To dokładnie ten błąd, którego karta potwierdzenia miała zapobiegać.
8. **Prototyp nigdzie nie mówi, że rozmawiasz z AI**, przy błędzie API po cichu przełącza się na skrypty (`prototyp/mockup/agent.js:34`), potwierdzenie zawsze „przechodzi” Face ID bez alternatywy (`core.js:161`), a 44% widocznych tekstów ma poniżej 14 px (minimum 9,7 px) (§8.3).
9. **Polskie modele są gotowe na tryb hybrydowy.** Bielik 11B v3.1 (10.11.2026) ma wywoływanie funkcji, ustrukturyzowane wyjście i 56 języków ([Cyfronet](https://www.cyfronet.pl/pl/news/2026/premiera-bielika-3-1)). PLLuM udostępniono w maju 2026 w 11 wariantach (4B–70B), są przygotowane pod RAG i już działają w mObywatelu ([aiport](https://aiport.pl/co-nowego-w-ai/wirtualny-asystent-w-mobywatelu-dziala-na-polskim-modelu-pllum-nie-ma-dostepu-do-rejestrow-i-nie-odpowie-na-pytanie-o-twoja-sprawe/)). README prototypu już opisuje podłączenie API zgodnego z OpenAI (`prototyp/README.md`, sekcja „Polskie modele”).
10. **Rekomendacja kierunku:** zamiast „AI-chat-first” zrobić **„sprawa-first, AI jako skrót”**: ekran główny z dokumentami i listą spraw (katalog plus terminy), asystent jako jedno z wejść, z obowiązkowym oznaczeniem AI, źródłami, kartą potwierdzenia z prawdziwymi danymi, przekazaniem do człowieka lub infolinii, trybem prostym (duży tekst) i pomocą bliskiej osoby (pełnomocnictwo). Szczegóły w §10 i `proposals.md`.

---

## 1. Metoda i ograniczenia

- Źródła pierwotne pobierałem bezpośrednio: gov.pl, stat.gov.pl, info.mobywatel.gov.pl, W3C, KE, blogi GDS, digst.dk, digid.nl, kratid.ee, NIK, IBE, Cyfronet. Do wyszukiwania używałem DuckDuckGo i Brave przez curl, a gdy te blokowały zapytania (HTTP 429), Google w przeglądarce. Wtórne źródła prasowe oznaczam jako takie.
- Recenzje: pobrałem 500 najnowszych recenzji App Store (PL) przez publiczny kanał RSS (10 stron × 50) i sklasyfikowałem je regułami słownikowymi (wyrażenia regularne). Liczby w §3 są przybliżone: jedna recenzja może trafić do kilku kategorii, a klasyfikacja jest automatyczna. Z Google Play mam tylko ocenę zbiorczą i 3 recenzje wyróżnione przez sklep, bo pełna lista wymaga JS.
- Prototyp: przeczytałem `prototyp/README.md`, `prototyp/mockup/index.html`, `core.js`, `scenarios.js`, `osoby.js`, `agent.js`. Uruchomiłem lokalnie `python prototyp/serwer/server.py` (tryb skryptowy, bez kluczy), a scenariusze uruchamiałem skryptem JS w przeglądarce dla 4 osób. Wyniki dla Ewy, Jana i Kacpra powtórzyłem na żywej kopii https://mobywatel.ai/aplikacja?osoba=… (21.11.2026). Serwer zatrzymałem.
- Nie znalazłem publicznego raportu NIK z lat 2024–2026 poświęconego wprost aplikacji mObywatel (§3.4). Nie mam dostępu do wewnętrznych danych COI (analityka, ścieżki, oceny czatu).

---

## 2. Realny mObywatel (stan XI 2026)

### 2.1 Skala i najczęstsze zadania
- 12 mln użytkowników (5,7 mln na koniec 2023), 1,5 mln logowań dziennie, 26 mln cyfrowych dokumentów, 12 mln mDowodów, 6,8 mln mPraw jazdy, 4,5 mln użytkowników Moich pojazdów (9 mln aut), 47 usług. Najczęściej oglądane: **punkty karne (31 mln wyświetleń), Historia pojazdu (10 mln+), Zastrzeż PESEL (8 mln+ osób)**. Ministerstwo nazywa mObywatela „najpopularniejszą aplikacją rządową w UE” ([gov.pl, 26.05.2026](https://www.gov.pl/web/cyfryzacja/12-milionow-mobywateli-cyfrowe-uslugi-zmieniaja-polske)).
- Listopad 2026: 13,5 mln użytkowników ([Biometric Update, 11.2026](https://www.biometricupdate.com/202611/poland-approves-draft-eudi-wallet-law-building-on-mobywatel); źródło wtórne).
- Oceny w sklepach: Google Play 4,83 (750 007 ocen) ([Google Play](https://play.google.com/store/apps/details?id=pl.nask.mobywatel&hl=pl)), App Store 4,82 (811 284 ocen), wersja 4.94.0 z 10.11.2026 ([App Store](https://apps.apple.com/pl/app/mobywatel/id1339613469); dane z iTunes Search API).
- mDowód i inne dokumenty działają offline. Certyfikat mDowodu trzeba odnawiać co rok ([gov.pl](https://www.gov.pl/web/cyfryzacja/juz-8-milionow-polakow-ma-swoj-mdowod-w-aplikacji-mobywatel)).
- Wniosek dla redesignu: ekran główny musi dawać **jedno dotknięcie do dokumentu i do punktów karnych**, bo to najczęstsze zadania. Prototyp dobrze trzyma stos dokumentów na górze (`core.js`, `renderStack`), ale punkty karne są tylko w czacie (`scenarios.js`, `S.punkty`).

### 2.2 Oficjalny Wirtualny asystent (od 31.12.2025)
- PLLuM, wersja aplikacji 4.71.1+, poprzedzony pilotażem trwającym ok. 2 miesiące. Szuka artykułu w bazie wiedzy (info.mobywatel.gov.pl, gov.pl, prezydent.pl) i na jego podstawie odpowiada; może dopytywać. **Nie przetwarza danych osobowych, nie ma dostępu do rejestrów, nie interpretuje przepisów.** Odmawia rozmowy przy pytaniach spoza tematu, „skomplikowanych słowach lub wulgaryzmach”. Komunikat wprost mówi, że LLM „nie zawsze odpowiada precyzyjnie”, a odpowiedzi trzeba weryfikować. Ocena rozmowy kciukiem i komentarz ([gov.pl, 30.12.2025](https://www.gov.pl/web/cyfryzacja/nowa-usluga-w-mobywatelu-wirtualny-asystent-ulatwi-korzystanie-z-uslug-publicznych)).
- Ikona asystenta leży obok powiadomień i w menu „Więcej”, czyli jest **dodatkiem, a nie ekranem głównym**. W jednym wątku można zadać do 10 pytań. Pod odpowiedzią widać źródło. W maju 2026 udostępniono 11 nowych modeli PLLuM ([aiport.pl, 19.09.2026](https://aiport.pl/co-nowego-w-ai/wirtualny-asystent-w-mobywatelu-dziala-na-polskim-modelu-pllum-nie-ma-dostepu-do-rejestrow-i-nie-odpowie-na-pytanie-o-twoja-sprawe/)).
- Test redakcyjny: asystent radzi sobie z prostymi i złożonymi pytaniami o procedury, dołącza link do źródła, przyznaje się do niewiedzy, toleruje literówki. Słabo wypada przy cyberbezpieczeństwie, ale kieruje do usług „Sprawdź, kto weryfikował twój PESEL” i „Bezpiecznie w sieci”. Nie odpowiada na pytania z pogranicza porady prawnej ([android.com.pl](https://android.com.pl/tech/1009487-wirtualny-asystent-mobywatel-bledy/)).
- Lider projektu w COI: największym wyzwaniem było oczekiwanie użytkowników, że odpowiedzi będą w 100% zgodne z faktami. Asystent pokrywa ponad 70 usług ([Wszystko co najważniejsze/PAP, 26.01.2026](https://wszystkoconajwazniejsze.pl/pepites/asystent-ai-w-mobywatelu-i-zagrozenie-halucynacja/)).
- **Wniosek:** granica „informacja tak, czynności na rejestrach nie” jest w oficjalnej aplikacji świadoma. Prototyp ją przekracza (narzędzia w `prototyp/serwer/akcje.py`, `narzedzia.py`), więc żeby obronić tę wartość, musi pokazać mechanizmy bezpieczeństwa (§7, §10).

### 2.3 Roadmapa i obowiązki na 2026
- **e-Doręczenia w mObywatelu od 12.06.2026:** skrzynka osobista, odbieranie decyzji, odpowiedzi, monitorowanie terminów; dla pełnoletnich z mDowodem ([gov.pl](https://www.gov.pl/web/cyfryzacja/milowy-krok-w-cyfrowych-uslugach-e-doreczenia-w-mobywatelu)).
- **EUDI / Europejski Portfel Tożsamości Cyfrowej (EPTC):** rząd przyjął projekt ustawy 17.11.2026. Portfel będzie dobrowolny, z selektywnym ujawnianiem danych (np. tylko „pełnoletni”), rejestrem stron ufających i kwalifikowanym podpisem. Od 09.2026 działa Sandbox EPTC z aplikacją demonstracyjną „mObywatel Europa” (80 firm i instytucji) ([gov.pl, 17.11.2026](https://www.gov.pl/web/cyfryzacja/rzad-przyjal-projekt-ustawy-o-europejskim-portfelu-tozsamosci-cyfrowej)). Portfel ma na początku działać jako osobna aplikacja dostępna przez mObywatela, docelowo połączona z nim. Termin UE to 24.12.2026, a żaden krajowy portfel nie jest jeszcze certyfikowany ([Biometric Update](https://www.biometricupdate.com/202611/poland-approves-draft-eudi-wallet-law-building-on-mobywatel)). Przyjęcie projektu nie oznacza uruchomienia usługi ([CEO.com.pl](https://ceo.com.pl/en/poland-eu-digital-identity-wallet-mobywatel-2026/)).
- **eIDAS 2, art. 5a ust. 4 lit. d:** portfel musi dać „wspólny panel” z dziennikiem wszystkich transakcji, listą stron ufających i wymienionych danych, łatwym żądaniem usunięcia danych (art. 17 RODO) i zgłoszeniem strony ufającej do organu ochrony danych. Ust. 15: korzystanie jest dobrowolne, a brak portfela nie może ograniczać dostępu do usług ([tekst art. 5a](https://www.european-digital-identity-regulation.com/Article_5a_(Regulation_EU_2024_1183).html)). **Dla motywu konkursu „Prywatność i kontrola danych” to gotowa specyfikacja ekranu.**
- Weryfikacja wieku przy zakazie social mediów dla dzieci poniżej 15 lat ma iść przez mObywatela lub EUDI ([ID Tech](https://idtechwire.com/poland-plans-age-checks-via-mobywatel-the-eu-digital-identity-wallet-or-platform-tools-for-under-15-social-media-ban/)).
- Odświeżenie interfejsu 28–29.10.2026: nowy ekran logowania i „Co nowego” w formie stories. Chip.pl nazywa aplikację „kombajnem”, w którym szukanie funkcji zajmuje chwilę ([chip.pl](https://www.chip.pl/2026/10/mobywatel-aplikacja-nowy-interfejs-co-nowego), [info.mobywatel](https://info.mobywatel.gov.pl/aktualnosci/nowy-ekran-logowania-i-sekcja-co-nowego)).
- 17.11.2026 odnowiono certyfikat domeny. Starsze wersje aplikacji przestały się logować, a oszuści próbowali to wykorzystać ([moto.pl](https://moto.pl/MotoPL/7,88389,33134103,od-wtorku-mobywatel-moze-juz-niedzialac-zamieszanie-probuja.html)).

### 2.4 Oficjalna deklaracja dostępności (iOS, przegląd 31.03.2026)
- Status: aplikacja „częściowo zgodna”. Znane niezgodności: po powiększeniu tekstu treść aktywacji układa się w wąską kolumnę; zmiana kolejności dokumentów i usług wymaga przeciągania, bez przycisków „w górę/w dół”. Odpowiedź na zgłoszenie do 7 dni ([gov.pl](https://www.gov.pl/web/mobywatel-w-aplikacji/deklaracja); Android: [gov.pl](https://www.gov.pl/web/mobywatel-w-aplikacji/dostepnosc)).

---

## 3. Głos użytkowników: recenzje, media, kontrole

### 3.1 App Store: 500 najnowszych recenzji (03.09–20.11.2026)
Źródło: [RSS App Store PL](https://itunes.apple.com/pl/rss/customerreviews/page=1/id=1339613469/sortby=mostrecent/json) (strony 1–10). Rozkład: 5★ 348, 4★ 20, 3★ 26, 2★ 16, 1★ 90.

Tematy w 106 recenzjach 1–2★ (klasyfikacja słownikowa, kategorie się nakładają):

| Temat | Liczba | Przykład (data) |
|---|---|---|
| Natarczywe prośby o ocenę | 15 | „po każdym użyciu wyskakuje okienko: jak oceniasz” (30.09) |
| Dokument nie otwiera się, nie pobiera, znika | 15 | „W momencie, w którym trzeba jakiś dokument faktycznie okazać, aplikacja stwierdza, że wystąpił błąd” (17.09) |
| Ponowne logowanie lub aktywacja (aktualizacja, zmiana telefonu) | 13 | „idąc załatwiać coś ważnego nagle wyskakuje o zalogowaniu” (19.11) |
| Fałszywe lub nieaktualne powiadomienia i dane (OC, przegląd, punkty) | 12 | „W powiadomieniu nie ma informacji, jakiego pojazdu to dotyczy” (25.10); „wysyła fałszywe powiadomienia o nieważnym badaniu technicznym i OC” (03.11) |
| Nieintuicyjność, seniorzy | 9 | „stary człowiek jest pogubiony. Proszę to uprościć” (15.11); „Wytłumaczcie ludziom w wieku 70…80…” (22.09) |
| Wsparcie nie odpowiada | 7 | „oczekiwanie na odpowiedź… 3 tyg.” (14.10) |
| Kody QR | 5 | „Bardzo ciężko loguje się kodem QR” (18.11) |

Pojedyncze, ale ważne sygnały: VoiceOver blokuje aktualizację (04.11); brak dokumentów dla cudzoziemców z kartą pobytu (03.10, 14.10); konduktorka czeka 5 minut, bo aplikacja się zablokowała (19.10); „Przydałyby się powiadomienia o uciekających terminach” (18.10); e-Doręczenia „nie są zintegrowane” (08.10, przed pełnym wdrożeniem); aplikacja działa tylko na jednym urządzeniu (27.10). **Asystent AI pojawia się w 1 z 500 recenzji.**
W pozytywnych recenzjach (5★) najczęściej padają słowa „super” (94), „polecam” (24), „wygodna” (12), „szybka” (11).

### 3.2 Google Play
4,83 i 750 007 ocen. Wyróżnione recenzje: aplikacja „co chwilę straszy” fałszywym przypomnieniem o opłacie za odpady, autor prosi o „opcję wyłączenia tego komunikatu”; po zmianie telefonu nie da się zalogować (push i NFC nie działają); czytnik biometrii pokrywa się z przyciskiem „wpisz hasło” ([Google Play](https://play.google.com/store/apps/details?id=pl.nask.mobywatel&hl=pl)).

### 3.3 Wnioski z recenzji dla redesignu
- **Zaufanie buduje poprawność danych i przypomnień.** Każde przypomnienie musi mówić, czego dotyczy (pojazd, dokument), skąd są dane i z kiedy, oraz dawać akcje „to już załatwione” i „wyłącz” (§10).
- **Krytyczny moment to okazanie dokumentu** (kontrola, konduktor, urząd). Dokumenty muszą działać offline i bez ponownego logowania. Czat nie może zasłaniać tej ścieżki.
- **Seniorzy wprost proszą o prostotę.** Ani jedna recenzja nie prosi o asystenta, wiele prosi o uproszczenie.

### 3.4 Kontrole (NIK) i media
- Nie znalazłem raportu NIK z lat 2024–2026 dotyczącego wprost mObywatela (wyszukiwanie: Google, nik.gov.pl). Najbliższy jest raport „Realizacja usług publicznych dla obywateli z wykorzystaniem platformy ePUAP” (KAP, 2021), który obejmuje też aplikacje mObywatel i mTożsamość. NIK stwierdził w nim m.in., że raportowana dostępność systemów „nie uwzględniała wszystkich utrudnień w dostępie użytkowników”. Skargi do MC dotyczyły m.in. „braku intuicyjności systemu” i wysyłania kodów „tylko na telefon komórkowy, co wyklucza osoby nieposiadające telefonów” ([NIK, PDF](https://www.nik.gov.pl/plik/id,23781,vp,26519.pdf)). Lekcja: mierzyć dostępność z perspektywy użytkownika i zawsze mieć ścieżkę alternatywną.
- Digital Decade 2025 (KE) o Polsce: niskie umiejętności cyfrowe, wyraźne luki miasto–wieś i między grupami wieku. Środki identyfikacji elektronicznej są szeroko dostępne. 78% Polaków uważa, że cyfryzacja ułatwia im życie ([KE](https://digital-strategy.ec.europa.eu/en/factpages/poland-2025-digital-decade-country-report)).

---

## 4. Wykluczenie cyfrowe: kto zostaje w tyle

### 4.1 GUS „Społeczeństwo informacyjne w Polsce w 2026 r.” (21.10.2026)
Źródło: [strona](https://stat.gov.pl/obszary-tematyczne/nauka-i-technika-spoleczenstwo-informacyjne/spoleczenstwo-informacyjne/spoleczenstwo-informacyjne-w-polsce-w-2026-r-,2,16.html), [PDF](https://stat.gov.pl/download/gfx/portalinformacyjny/pl/defaultaktualnosci/5497/2/16/1/spoleczenstwo_informacyjne_w_polsce_w_2026.pdf), dane do wykresów: `..._wyk.xlsx` na tej samej stronie. Badanie obejmuje osoby w wieku 16–74 lata.

| Wskaźnik (2026) | Ogółem | 16–24 | 25–34 | 35–44 | 45–54 | 55–64 | 65–74 |
|---|---|---|---|---|---|---|---|
| Korzystanie z narzędzi AI (3 mies.) | 39,8% | 72,5 | 62,1 | 47,9 | 35,9 | 20,8 | **9,0** |
| Podstawowe lub ponadpodstawowe umiejętności cyfrowe | 61,6% | 74,2 | 82,6 | 76,9 | 64,4 | 49,1 | **22,8** |

- e-administracja (12 mies.): 62,1% ogółem, **miasta 68,3%, wieś 52,8%**. Na wsi szczególnie rzadko: umówienie wizyty (10,1%), dostęp do danych osobistych (20,8%), wnioski o dokumenty i akty (5,7%). Wnioski o świadczenia są równie częste na wsi i w mieście (18,7% wobec 18,9%), więc 800+ to sprawa dla wszystkich.
- Umiejętności cyfrowe w grupie 55–64 wzrosły w rok o 16,8 p.p., do 49,1%. To pokolenie opiekunów starszych rodziców uczy się szybko.
- Internet ma 96,6% gospodarstw domowych.

### 4.2 Seniorzy
- Ponad 10 mln osób w wieku 60+, czyli 26,9% ludności (37,33 mln, koniec 2025). Kobiety to ok. 58% seniorów ([GUS, informacja prasowa](https://new.stat.gov.pl/dla-mediow/informacje-prasowe/ponad-10-milionow-polakow-ma-juz-60-lat-gus-ujawnia-jak-naprawde-zyja-seniorzy); [Informacja o sytuacji osób starszych za 2025 r.](https://www.gov.pl/attachment/30217ef2-77cd-4fcf-a208-88e3b41fdbea)).
- Osoby 75–79 to 15,9%, a 80+ to 16,1% populacji seniorów, łącznie ok. 3,2 mln osób **poza zakresem badania ICT GUS (16–74)** (ten sam raport, s. 5).
- W 2025 r. 83% osób w wieku 60–74 i 88% w wieku 65–74 nie miało podstawowych umiejętności cyfrowych. Z internetu nie korzystało 26% osób w wieku 60–74 i 32% w wieku 65–74 (raport, s. 42).
- Ubóstwo: w grupie 80+ zagrożenie ubóstwem relatywnym przekracza 15%. Wśród osób 60+ ubóstwo skrajne na wsi wynosi 8,9%, w mieście 2,8% ([GUS](https://new.stat.gov.pl/dla-mediow/informacje-prasowe/ponad-10-milionow-polakow-ma-juz-60-lat-gus-ujawnia-jak-naprawde-zyja-seniorzy)). Wniosek: starsze i tańsze telefony, mniejsze ekrany, słabszy zasięg.
- Państwo inwestuje w pomoc międzypokoleniową: „Szkoła międzypokoleniowa” (12 tys. uczestników) i 2000 Klubów Rozwoju Cyfrowego za ok. 2 mld zł ([gov.pl, 20.11.2026](https://www.gov.pl/web/cyfryzacja/mlodzi-ucza-seniorow-seniorzy-inspiruja-mlodych-final-szkoly-miedzypokoleniowej)). Pasuje to do wzorca „pomoc bliskiej osoby”.

### 4.3 Osoby z niepełnosprawnościami
- NSP 2021: 5,4 mln osób, czyli 14,3% ludności. 63,7% (3 471 193) ma orzeczenie, 54,9% to kobiety ([Biuro Pełnomocnika](https://niepelnosprawni.gov.pl/baza-wiedzy/niepelnosprawnosc-w-liczbach/dane-demograficzne/)).
- W recenzjach: niewidomy użytkownik VoiceOver nie mógł zaktualizować aplikacji (§3.1).

### 4.4 Umiejętności czytania (najmocniejszy argument przeciw samemu czatowi tekstowemu)
- PIAAC 2023: średnia Polski w rozumieniu tekstu to 236, jeden z najsłabszych wyników. **39% ma poważne trudności z rozumieniem tekstu (poziom ≤1)**, 9% nie radzi sobie z najprostszymi zadaniami, 48% ma rozwiązywanie problemów na poziomie ≤1. Dla porównania poziom ≤1 w czytaniu: Niemcy ok. 17%, Czechy 19%, Estonia 8–9%. Zastrzeżenie IBE: wyniki Polski są niedoszacowane przez skład próby i motywację badanych ([IBE, raport](https://ibe.edu.pl/images/Badania%20midzynarodowe/Publikacje/Raport-PIAAC-2023.pdf), s. 21).
- Nielsen (NN/g): interfejs czatu wymaga opisania problemu prozą, a „połowa populacji w bogatych krajach” prawdopodobnie nie formułuje myśli na piśmie na tyle sprawnie, by dostać dobre wyniki od bota ([NN/g](https://www.nngroup.com/articles/ai-paradigm/)). Ratunkiem są interfejsy hybrydowe: kontrolki, podpowiedzi, sugestie dalszych pytań ([NN/g, prompt controls](https://www.nngroup.com/articles/prompt-controls-genai/); [NN/g, articulation barrier](https://www.nngroup.com/articles/ai-articulation-barrier/)).

### 4.5 Zaufanie do AI w Polsce
- 69% Polaków korzysta z AI regularnie, 29% przeszło szkolenie, **90% nie wie o regulacjach AI**. Poziom zaufania do AI jest relatywnie niski ([KPMG / Uniwersytet w Melbourne 2025, polska część](https://kpmg.com/pl/pl/wiedza/technologia/sztuczna-inteligencja-w-polsce.html)).

---

## 5. Prawo: co z niego wynika dla UI

| Akt | Co wymaga | Konsekwencja dla prototypu |
|---|---|---|
| Ustawa z 4.04.2019 o dostępności cyfrowej (dyr. 2016/2102) | Aplikacje podmiotów publicznych od 23.06.2021 muszą spełniać załącznik (≈ WCAG AA, EN 301 549 rozdz. 11), mieć deklarację dostępności; za uporczywe naruszenia grożą kary ([gov.pl](https://www.gov.pl/web/dostepnosc-cyfrowa/jakie-akty-prawne-dotycza-dostepnosci-cyfrowej)) | Minimum AA; zero funkcji dostępnych tylko przez gest, głos albo Face ID |
| Ustawa z 19.07.2019 o zapewnianiu dostępności osobom ze szczególnymi potrzebami | Obejmuje też osoby z „obniżonym poziomem sprawności z powodu wieku czy choroby”; dostępność informacyjno-komunikacyjna (Głusi: PJM, osoby z niepełnosprawnością intelektualną: tekst łatwy do czytania, osoby niewidome); kontakt w dogodnej formie ([gov.pl](https://www.gov.pl/web/dostepnosc-cyfrowa/jakie-akty-prawne-dotycza-dostepnosci-cyfrowej)) | Tryb prosty i ETR, kontakt z człowiekiem (czat, telefon, PJM) |
| EAA: ustawa z 26.04.2024 (Dz.U. 2024 poz. 731), od 28.06.2025 | Bankowość, e-commerce, transport, telekomunikacja; mikrofirmy zwolnione ([biznes.gov.pl](https://www.biznes.gov.pl/pl/portal/005142)) | Płatności (ePłatności, BLIK) i bilety w ekosystemie powinny spełniać te same wymagania |
| WCAG 2.2 (W3C Rec., wersja 12.12.2024) | Nowe kryteria: 2.4.11 Focus Not Obscured (AA), 2.5.7 Dragging (AA), **2.5.8 Target Size ≥24×24 px (AA)**, **3.2.6 Consistent Help (A)**, **3.3.7 Redundant Entry (A)**, **3.3.8 Accessible Authentication (AA)**; nadal 1.4.4 powiększenie 200% i 1.4.10 reflow ([W3C](https://www.w3.org/TR/WCAG22/)) | Pomoc w stałym miejscu na każdym ekranie; dane z rejestrów zamiast wpisywania; uwierzytelnianie bez testu pamięci (PIN lub biometria z alternatywą); kolejność dokumentów zmieniana przyciskami, nie tylko przeciąganiem |
| AI Act art. 50 (od 2.08.2026) | Dostawca systemu, który rozmawia z ludźmi, musi poinformować o AI „od początku pierwszej interakcji, w sposób jasny i wyraźny oraz zgodny z wymogami dostępności”; wyjątek „to oczywiste” stosuje się zawężająco ([KE FAQ, 24.07.2026](https://digital-strategy.ec.europa.eu/en/faqs/transparency-obligations-under-article-50-ai-act)) | Stałe oznaczenie „Asystent AI” plus pierwszy komunikat; ogłaszane czytnikom ekranu |
| AI Act zał. III pkt 5a | AI używane przez władze do oceny uprawnień do świadczeń i usług publicznych (przyznanie, obniżenie, cofnięcie) to system wysokiego ryzyka ([tekst](https://artificialintelligenceact.eu/annex/3/)); obowiązki od 2.12.2027 po Omnibusie ([Winston Taylor](https://www.winstontaylor.com/insights/ai-act-rules-on-high-risk-ai-delayed-as-ai-digital-omnibus-agreed)) | Asystent może przygotować wniosek (np. 800+), ale decyzję wydaje organ. UI musi to mówić („Decyzję wyda ZUS”) |
| eIDAS 2 art. 5a | Panel transakcji, lista stron ufających, usunięcie danych, zgłoszenie do UODO, dobrowolność ([tekst](https://www.european-digital-identity-regulation.com/Article_5a_(Regulation_EU_2024_1183).html)) | Ekran „Kto i kiedy sprawdzał moje dane” jako realizacja przepisu, nie gadżet |

---

## 6. Najlepsze aplikacje rządowe: konkretne wzorce UI

### 6.1 GOV.UK app i GOV.UK Chat (Wielka Brytania)
- Aplikacja w publicznej becie od 07.2025. Chat po 2 pilotażach: ponad 10 tys. użytkowników, 26 tys. pytań. **73% uznało go za przydatny, 64% jest zadowolonych. Trafność wzrosła z 76% do 90%**; „nietrafne” odpowiedzi to najczęściej odpowiedzi częściowe. Wszystkie 508 prób jailbreaku zablokowano. Działa na Amazon Bedrock i modelach Claude. Dzięki **pytaniom doprecyzowującym** odsetek odpowiedzi na pytania z zakresu wzrósł do 88%. **Część użytkowników chciała rozmawiać z doradcą, który ma dostęp do ich danych**, dlatego planowane jest przekazanie rozmowy do działu obsługi w tym samym interfejsie. Średni czas odpowiedzi to 10,7 s, a przy symulowanych szybszych odpowiedziach zadowolenie rosło (rozważany streaming) ([GDS, 16.03.2026](https://insidegovuk.blog.gov.uk/2026/03/16/5-things-we-learned-testing-gov-uk-chat-an-ai-assistant-for-government/)).
- Start 14.05.2026 (miękki start 26.03): pytania głównie o podatki, prowadzenie pojazdów i świadczenia. Najbardziej pomaga w „momentach życiowych”: nowy rodzic, zakup domu, emerytura. Użytkownicy cenią prosty język, „punkt startowy bez przytłoczenia” i linki do źródeł. Zabezpieczenia: wskazuje, kiedy sprawdzić oryginał, nie doradza, jest monitorowany, filtruje dane osobowe ([GDS, 14.05.2026](https://gds.blog.gov.uk/2026/05/14/gov-uk-chat-launches/)).
- Projekt w aplikacji ([GDS, 19.08.2026](https://insidegovuk.blog.gov.uk/2026/08/19/designing-gov-uk-chat-for-the-gov-uk-app/)):
  - **3 ekrany onboardingu**: zakres; „AI może się mylić, sprawdzaj w podanych źródłach”; zgoda i wyjaśnienie, jak używane są dane z rozmowy;
  - trzy komunikaty wstępne z wersji web skrócone do jednego;
  - bez awatara; wiadomości rozróżnione kolorem i kontrastem; tryb ciemny;
  - pole wpisywania działa przy powiększonym tekście; czytniki ekranu ogłaszają limit znaków;
  - widoczny stan ładowania;
  - **nie zawyżać możliwości**: użytkownicy uznali czat za „bardziej zdolny, niż się spodziewali po rządowym czatbocie”;
  - kolejny krok: pomoc w zadaniu pierwszego pytania osobom z małym doświadczeniem z AI.
- GOV.UK Design System, przydatne wzorce: **Check answers** (sprawdź dane przed wysłaniem), **Confirmation pages**, **Complete multiple tasks** (lista zadań ze statusem i kolejnością), **Interruption pages**, **Contact a department or service team** ([lista wzorców](https://design-system.service.gov.uk/patterns/), [check answers](https://design-system.service.gov.uk/patterns/check-answers/), [task list](https://design-system.service.gov.uk/patterns/complete-multiple-tasks/)). Karta potwierdzenia w prototypie (`core.js`, `confirmCard`) to odpowiednik „Check answers”. Brakuje odpowiedników „Confirmation page” z numerem sprawy i dalszymi krokami w trwałym miejscu oraz „task list” dla spraw od A do Z.

### 6.2 Diia / Diia.AI (Ukraina)
- Agent działa na rejestrach (LangGraph, Gemini 2.0 Flash, rejestry podłączone przez MCP). Ma **czterostopniową ochronę PII**: model widzi znaczniki zamiast identyfikatorów, a backend wstawia dane z powrotem po wygenerowaniu odpowiedzi. **System cytowań łączy każdą odpowiedź z dokumentem źródłowym.** Zespół zaczął od analizy 20 najczęściej żądanych usług i wybrał te o największej liczbie zgłoszeń; agent wystartował w otwartej becie. Platforma ma ponad 150 usług. Nagroda SEMIC 2025 ([Interoperable Europe](https://interoperable-europe.ec.europa.eu/collection/public-sector-tech-watch/diiaai-ukraines-national-ai-agent-government-services)).
- Agent w aplikacji Diia (maj 2026) miał ponad 1 mln użytkowników w pierwszym tygodniu. Hasło ministra: nie trzeba już szukać usług w menu ([Mezha, 23.05.2026](https://mezha.net/eng/news/a729849f_diia-ai_reached_one/)).
- **Lekcja:** agentowość jest możliwa i popularna, ale stoi na trzech filarach: anonimizacji PII, cytowaniu źródeł i wąskim, zmierzonym zakresie. Prototyp ma zakres (scenariusze), ale nie ma cytowania (tylko etykieta „źródło: rejestr”) ani widocznej polityki PII.

### 6.3 Estonia: Bürokratt
- Bürokratt to sieć czatbotów instytucji z LLM/RAG (2025). Od 2026 r. rozwija się w stronę agentów poszczególnych instytucji, które współpracują i wykonują czynności (wniosek, rezerwacja). Wizja: kontakt z państwem „tak łatwy jak z przyjacielem”, bez przechodzenia przez portale ([kratid.ee](https://www.kratid.ee/en/burokratt)).
- **Lekcja:** jeden punkt wejścia, ale każda czynność należy do konkretnej instytucji. W UI warto pokazywać, która instytucja wykonuje sprawę.

### 6.4 Singapur: Singpass i Myinfo
- Użytkownik widzi w aplikacji swoje dane i **historię ich wcześniejszego użycia**. Dane udostępnia po zgodzie na ekranie zgody (Myinfo), który pokazuje dokładnie, co zostanie przekazane ([Singpass Developer Docs](https://docs.developer.singpass.gov.sg/docs/products/singpass-myinfo)).
- **Lekcja:** przy przekazywaniu danych przez znak mObywatela (`prototyp/mockup/znak.js`, `komputer.html`) pokazywać listę pól i historię, czyli „kto, kiedy, co”.

### 6.5 Dania: MitID i Digital Post
- Do Digital Post zapisanych jest 4 880 886 osób (95,6%), a **225 120 (4,4%) jest zwolnionych**. 81% obywateli jest zadowolonych ([digst.dk, II półrocze 2026](https://digst.dk/it-loesninger/digital-post/om-loesningen/tal-og-statistik/)).
- Zwolnienie przysługuje m.in. przy ograniczeniu psychicznym lub fizycznym, braku urządzenia w domu albo nieznajomości duńskiego. Oznacza papierową korespondencję i zwolnienie z obowiązkowej samoobsługi cyfrowej. Można wrócić w każdej chwili ([borger.dk](https://www.borger.dk/hjaelp-og-vejledning/hvad-har-du-brug-for-hjaelp-til/digital-post/fritagelse-fra-digital-post)).
- **Lekcja:** nawet w najbardziej scyfryzowanym kraju około 1 na 20 osób potrzebuje ścieżki bez aplikacji. Prototyp powinien pokazywać „załatw w urzędzie / przez bliską osobę” jako pełnoprawną opcję, a nie porażkę.

### 6.6 Holandia: DigiD Machtigen
- Można upoważnić członka rodziny albo pracownika socjalnego **do konkretnej sprawy na określony czas**. Komunikat ostrzega: „nigdy nie dawaj nikomu swoich danych logowania DigiD”. Upoważnienie można złożyć telefonicznie, bez DigiD, a kod przychodzi listem. Pomoc dają filmy instruktażowe, punkty „Informatiepunt Digitale Overheid” w bibliotekach i infolinia ([digid.nl/machtigen](https://www.digid.nl/aanvragen-en-activeren/machtigen), [digid.nl/hulp](https://www.digid.nl/hulp)).
- **Lekcja:** motyw konkursu „pomoc bliskiej osoby” ma gotowy wzorzec: zakres, czas, cofnięcie i log. U Ewy w prototypie to sugestia „Jakie recepty ma moja mama? (upoważnienie od mamy w IKP)”, która w trybie skryptowym kończy się komunikatem „Tego w tej wersji jeszcze nie załatwię” (§8.3).

---

## 7. AI w usługach publicznych: ryzyka i dobre wzorce

### 7.1 Ryzyka udokumentowane
- **Halucynacje z realnym skutkiem:** miejski czatbot NYC MyCity (Microsoft, 2023) radził firmom działania niezgodne z prawem, np. zabieranie części napiwków pracowników. Nowy burmistrz zapowiedział jego wyłączenie (01.2026) jako „bezużytecznego” ([The Markup](https://themarkup.org/artificial-intelligence/2026/01/30/mamdani-to-kill-the-nyc-ai-chatbot-we-caught-telling-businesses-to-break-the-law)).
- **Odpowiedzialność:** w sprawie Moffatt v. Air Canada (2024) trybunał odrzucił argument, że czatbot jest „odrębnym podmiotem”: firma odpowiada za wszystkie informacje w swoim serwisie, także te z czatbota ([ABA](https://www.americanbar.org/groups/business_law/resources/business-law-today/2024-february/bc-tribunal-confirms-companies-remain-liable-information-provided-ai-chatbot/)). W państwowej aplikacji ten problem jest jeszcze poważniejszy: obywatel uzna odpowiedź za stanowisko urzędu.
- **Granice trafności:** nawet najlepszy publiczny czat (GOV.UK) ma 90% trafności po 2 latach pracy, a „nietrafność” to najczęściej odpowiedź niepełna ([GDS](https://insidegovuk.blog.gov.uk/2026/03/16/5-things-we-learned-testing-gov-uk-chat-an-ai-assistant-for-government/)). Twórcy asystenta mObywatela mówią wprost, że 100% zgodności z faktami jest niewykonalne ([PAP](https://wszystkoconajwazniejsze.pl/pepites/asystent-ai-w-mobywatelu-i-zagrozenie-halucynacja/)).
- **Bezpieczeństwo:** 508 prób jailbreaku w pilotażu GOV.UK ([GDS](https://insidegovuk.blog.gov.uk/2026/03/16/5-things-we-learned-testing-gov-uk-chat-an-ai-assistant-for-government/)). Asystent z dostępem do rejestrów i możliwością składania wniosków to dużo większa powierzchnia ataku niż czat informacyjny.
- **Prywatność:** GOV.UK filtruje dane osobowe w rozmowie, Diia zastępuje je znacznikami, oficjalny asystent mObywatela prosi, by ich nie wpisywać (§2.2, §6.1, §6.2). Prototyp loguje wiadomości i rozpoznany tekst głosu w `serwer/agent.log` i wysyła rozmowę do zewnętrznego dostawcy (`prototyp/README.md`, „Bezpieczeństwo i prywatność”). W pokazie to w porządku, ale UI powinien to ujawniać (onboarding GOV.UK, ekran 3).
- **Opóźnienie:** ok. 10,7 s na odpowiedź w GOV.UK; szybciej oznacza większe zadowolenie ([GDS](https://insidegovuk.blog.gov.uk/2026/03/16/5-things-we-learned-testing-gov-uk-chat-an-ai-assistant-for-government/)). Przy okazywaniu dokumentu każda sekunda czatu to koszt.
- **Wykluczenie:** 9% osób w wieku 65–74 używa AI, 39% dorosłych ma trudności z tekstem (§4).

### 7.2 Wzorce konwersacyjnego UX (zebrane z GOV.UK, Diia, NN/g, oficjalnego asystenta)
1. **Ujawnienie AI na starcie i stała etykieta** (art. 50; onboarding GOV.UK).
2. **Zakres i ograniczenia w jednym zdaniu** („pomagam w sprawach X, nie udzielam porad prawnych”); nie obiecywać więcej, niż asystent umie (GOV.UK).
3. **Źródło przy każdej odpowiedzi** jako klikalny link do karty gov.pl lub nazwy rejestru wraz z datą danych (GOV.UK, Diia, oficjalny asystent).
4. **Pytania doprecyzowujące zamiast zgadywania** (GOV.UK: 88% odpowiedzi na pytania z zakresu).
5. **Kontrolki zamiast prozy:** chipy, wybór wielokrotny, sugestie następnych kroków ([NN/g](https://www.nngroup.com/articles/prompt-controls-genai/)). Prototyp robi to dobrze (`core.js`: `chips`, `multi`).
6. **Sprawdź dane przed wysłaniem** (GOV.UK Check answers), z pełnymi danymi, organem, opłatą i skutkiem prawnym. Prototyp: `confirmCard`.
7. **Potwierdzenie z numerem sprawy i dalszymi krokami w trwałym miejscu** (GOV.UK Confirmation pages). Prototyp ma tylko kartę w czacie, a „Twoje sprawy”, do których się odwołuje, nie istnieją.
8. **Przekazanie do człowieka** w tym samym interfejsie (plan GOV.UK) oraz pomoc w stałym miejscu (WCAG 3.2.6).
9. **Uczciwy fallback:** „nie wiem, oto gdzie to załatwisz” z linkiem do usługi lub urzędu (oficjalny asystent kieruje do usług). Prototyp: „Tego w tej wersji jeszcze nie załatwię” oraz 3 stałe chipy.
10. **AI przygotowuje, organ decyduje** (zał. III 5a), co widać w treści karty.
11. **Minimalizacja PII** (Diia, GOV.UK) i informacja, dokąd idą dane.
12. **Ocena rozmowy bez natręctwa:** jedno kliknięcie na końcu, bez wyskakujących okien. Natarczywe prośby o ocenę to temat nr 1 w skargach (§3.1).

### 7.3 Polskie modele (stan XI 2026)
- **Bielik 11B v3.1** (10.11.2026, SpeakLeash i Cyfronet AGH): 56 języków (wszystkie urzędowe UE oraz m.in. arabski, chiński, japoński, koreański, ormiański, azerski, gruziński); +500 mld tokenów treningu; **wywoływanie funkcji, ustrukturyzowane wyjście i tryb rozumowania**; testowany na τ²-bench (wieloetapowe zadania z narzędziami); towarzyszą mu modele decyzyjne i szybki model draftowy Bielik DFlash ([Cyfronet](https://www.cyfronet.pl/pl/news/2026/premiera-bielika-3-1)). Uwaga: komunikat nie wymienia wprost ukraińskiego (nie jest językiem urzędowym UE), a to ważny język dla mieszkańców Polski. Przed obietnicą obsługi po ukraińsku trzeba to sprawdzić w karcie modelu.
- Bielik-PL-11B-v3.0-Instruct i Minitron-7B z polskim tokenizerem (04.2026) ([SpeakLeash](https://speakleash.org/blog/premiera-dwoch-nowych-modeli-bielik-z-polskim-tokenizerem-na-konferencji-kukdm-2026-15-04-2026/)).
- **PLLuM:** konsorcjum pod wodzą NASK (HIVE AI). W maju 2026 udostępniono 11 modeli 4B/8B/12B/70B na otwartych licencjach, dostrojonych na 80 tys. polskich instrukcji, z dokumentacją pod AI Act i wariantami pod RAG. Od 31.12.2025 działa jako asystent w mObywatelu ([aiport](https://aiport.pl/co-nowego-w-ai/wirtualny-asystent-w-mobywatelu-dziala-na-polskim-modelu-pllum-nie-ma-dostepu-do-rejestrow-i-nie-odpowie-na-pytanie-o-twoja-sprawe/), [promptowy.com](https://promptowy.com/pllum/), komunikat MC: [ai.gov.pl, 26.05.2026](https://ai.gov.pl/aktualnosci/nowe-modele-pllum)).
- **Wniosek dla zgłoszenia** (motyw „Polskie modele” jest „szczególnie mile widziany”, [mobywatel.ai](https://mobywatel.ai)): podział ról, w którym PLLuM odpowiada na pytania informacyjne (RAG gov.pl, tak jak w oficjalnej aplikacji), a Bielik 3.1 obsługuje rozpoznawanie intencji i wywołania narzędzi (function calling). Do tego anonimizacja PII przed modelem (wzorzec Diia). Prototyp ma już `PROVIDER=zgodny` (`prototyp/README.md`; `serwer/agent.py`), ale README ostrzega, że prompty dopracowano pod modele OpenAI i Anthropic, a opisy narzędzi zajmują kilkanaście tysięcy tokenów. **Dla demonstracji w przeglądarce realniejsze jest pokazanie w UI, który model odpowiada, i deterministyczny tryb skryptowy niż pełny agent na Bieliku.**

---

## 8. Ocena koncepcji „AI-chat-first” (oficjalny prototyp)

### 8.1 Co jest dobre i warto zachować
- **Dokumenty na pierwszym planie** (stos kart, `core.js`, `renderStack`), domyślnie widoczne tylko zdjęcie i imię, a reszta po „Pokaż dane” (`PRIV`/`REVEAL`). Odpowiada to najczęstszemu zadaniu (§2.1) i prywatności w miejscach publicznych.
- **Karta potwierdzenia przed każdą czynnością** z wierszami danych, źródłem (rejestrem) i przyciskami Anuluj/Potwierdź; po anulowaniu komunikat „Nic nie zostało wysłane” (`core.js`, `confirmCard`). To wzorzec GOV.UK Check answers.
- **Kontrolki zamiast pisania:** chipy i wybór wielokrotny (`chips`, `multi`), sugestie na pustym ekranie (`emptyState`, `OS.sugg`).
- **Proaktywne terminy:** kafelek „Do załatwienia” (`osoby.js`, `tiles`; `core.js`, `openTodo`) odpowiada na prośbę z recenzji o przypomnienia o terminach (§3.1).
- **Treść scenariuszy jest merytorycznie mocna:** rozróżnienie zastrzec / zablokować / unieważnić, 21 dni na zgłoszenie urodzenia, PCC 2%, phishing z Listą Ostrzeżeń CERT (`scenarios.js`).
- **15 języków interfejsu** (`serwer/i18n/`), co pomaga cudzoziemcom, którzy w recenzjach skarżą się na wykluczenie (§3.1).
- **Głos jako opcja** (`index.html`, sekcja `#voice`; „Pisz zamiast mówić”) może pomóc osobom z trudnościami w pisaniu.

### 8.2 Dla kogo koncepcja działa
- Osoby 16–44 swobodnie korzystające z AI (48–72% używa AI, §4.1) i z dużą liczbą „momentów życiowych” (dziecko, auto, przeprowadzka), czyli persony Marta, Jan i Kacper. GOV.UK potwierdza, że czat najbardziej pomaga właśnie przy złożonych momentach życiowych (§6.1).
- Ludzie, którzy nie wiedzą, jak nazywa się procedura („zgubiłam portfel” zamiast „zastrzeżenie dokumentu w SDZ”). Język naturalny realnie obniża tu próg wejścia (GOV.UK: „punkt startowy bez przytłoczenia”).

### 8.3 Gdzie zawodzi: dowody z testów (lokalnie i na żywo, 21.11.2026)

**A. Wiarygodność danych (krytyczne):** scenariusze skryptowe mają wpisane na sztywno dane Marty (`scenarios.js`: `S.renew` → „Marta Kowalska”, „Urząd Dzielnicy Mokotów”; `S.oc` → Toyota WX 4521K; `S.pay` → 210 zł, Apple Pay, Urząd m.st. Warszawy; `S.letter` → US Mokotów; `S.dowodWaz` → „ważny do 20.05.2031”; `S.punkty` → 5 pkt). Kafelki w `osoby.js` wskazują te funkcje przez pole `k`. Wyniki:

| Osoba | Kafelek (z `osoby.js`) | Co pokazuje karta |
|---|---|---|
| Ewa (57, Lublin) | Dowód traci ważność 05.12.2026 | „Wnioskodawczyni **Marta Kowalska**… Urząd Dzielnicy **Mokotów**” + przycisk „Podpisz i wyślij” |
| Ewa | Badanie techniczne Pandy | „OC: **Toyota Corolla, WX 4521K**” |
| Ewa | Podatek 164 zł | „Kwota **210,00 zł**… Apple Pay… Urząd m.st. Warszawy” + „Zapłać 210 zł” |
| Ewa | Informacja z ZUS o emeryturze | Wezwanie z US w sprawie ulgi termomodernizacyjnej |
| Jan | 4 kafelki (VAT, OC Transportera, ZUS 1 926,76 zł, podatek 186 zł) | Pismo Marty, Toyota Marty, „210 zł” ×2 |
| Kacper | 4 kafelki (mandat 200 zł, punkty 3/20, stypendium, głosowanie) | „210 zł podatek”, Toyota, pismo US, lista spraw Marty |

Sugestie z pustego ekranu: Ewa: „Mój dowód traci ważność” → „Twój dowód jest ważny do 20.05.2031” (sprzeczne z kafelkiem); „Ile będę miała emerytury?” i „Jakie recepty ma moja mama?” → „Tego w tej wersji jeszcze nie załatwię”. Jan: 3 z 5 sugestii kończy się tym samym komunikatem. Kacper: „ile mam punktów?” → „Punkty karne: 5” (kafelek mówi 3); głosowanie → komunikat o braku obsługi. Fallback proponuje „Zgubiłam portfel” w formie żeńskiej także mężczyznom (`scenarios.js:179`).
To błąd pokazu, nie koncepcji (w trybie agenta dane idą z `serwer/dane.py`), ale **jury będzie klikać właśnie wersję skryptową**. Pokazuje też systemowe ryzyko czatu: karta potwierdzenia jest bezpieczna tylko wtedy, gdy dane na niej są prawdziwe (por. Air Canada, §7.1).

**B. Odkrywalność:** ekran główny zawiera dokumenty, jeden pasek „Do załatwienia” i pole „Co chcesz załatwić?” (`index.html`: `#reminders`, `#composer`). Nie ma katalogu spraw ani wyszukiwarki usług. Wszystko poza 5 sugestiami trzeba wymyślić i napisać. Motywy konkursu „Jedna sprawa od A do Z” (meldunek, nowy dowód, rejestracja auta, 800+) są w skryptach niedostępne z ekranu: „Chcę się zameldować”, „Jak złożyć wniosek o 800 plus?”, „Chcę zarejestrować auto”, „Kto sprawdzał moje dane?” → wszystkie dają fallback (test lokalny). Bariera artykulacji (§4.4) i 39% osób z trudnościami w czytaniu przemawiają za GUI z katalogiem. Oficjalny mObywatel też trzyma asystenta jako dodatek (§2.2), a Diia zaczęła od 20 najczęstszych usług (§6.2).

**C. Seniorzy (65+, 75+):** tylko 9% osób w wieku 65–74 używa AI, a osoby 75+ są poza statystyką (§4). W prototypie 33 z 75 widocznych węzłów tekstowych ma poniżej 14 px (minimum 9,7 px); przyciski ikon w nagłówku mają 38–40 px, czyli spełniają WCAG 2.2 (24 px), ale są poniżej zaleceń platform (44 pt w iOS, 48 dp w Androidzie). Nagłówek ma 5 ikon bez podpisów (`index.html`: `#histBtn`, `#newBtn`, `#qrBtn`, `#mailBtn`, `#bellBtn`). Nie ma trybu prostego ani dużego tekstu. Nie ma pomocy bliskiej osoby (sugestia Ewy o recepty mamy kończy się fallbackiem). Recenzje: „stary człowiek jest pogubiony”. Szczegółowy audyt dostępności jest w raporcie 03; tu tylko dowody popytu.

**D. Zaufanie i ujawnienie AI:** pusty ekran czatu mówi „Załatwię sprawę urzędową, sprawdzę dane w rejestrach… Zanim cokolwiek wyślę, poproszę o potwierdzenie” (`core.js`, `emptyState`). **Słowo „AI” ani informacja, że to model językowy, który może się mylić, nie pojawia się w UI** (grep `mockup/`: występuje tylko w komentarzu w `agent.js:1`). Od 2.08.2026 art. 50 wymaga takiej informacji od pierwszej interakcji (§5). Brak linku do źródła (karta gov.pl) przy odpowiedziach informacyjnych: jest tylko etykieta rejestru (`srcH`). Brak informacji o przetwarzaniu rozmowy (README: log i zewnętrzny dostawca). Wszystkie wnioski i płatności są w czacie, więc nie widać, „kto decyduje”: dla 800+ karta mówi „Wyślij do ZUS”, i to dobrze, ale nie ma ogólnej zasady.

**E. Błędy i ścieżki awaryjne:** przy błędzie API agent po cichu przełącza się na skrypt (`agent.js:34`: `await scriptRoute(t)`). W połączeniu z punktem A użytkownik innej osoby może dostać dane Marty bez żadnego ostrzeżenia. Face ID w karcie potwierdzenia zawsze się udaje, nie ma PIN-u ani obsługi porażki (`core.js:161`, `faceid`), a WCAG 3.3.8 i realne problemy z biometrią z recenzji wymagają alternatywy. Brak „Porozmawiaj z konsultantem / zadzwoń” (WCAG 3.2.6, GOV.UK). Wyniki spraw odsyłają do „Twoich spraw” (`scenarios.js`, np. `S.renew`, `S.dz2`), których nie ma w UI.

**F. Offline i słaby zasięg:** dokumenty prototypu działają lokalnie, ale główne wejście (czat agenta) wymaga sieci i serwera. Nie ma wskaźnika offline ani kolejkowania (brak `navigator.onLine` w `mockup/`). Na wsi 52,8% osób korzysta z e-administracji (§4.1), a krytyczne momenty z recenzji (konduktor, kontrola) zdarzają się poza zasięgiem.

**G. Dostępność czatu dla czytników ekranu:** cała sekcja czatu ma `aria-live="polite"` (`index.html:43`), więc karty, chipy i potwierdzenia będą odczytywane w całości przy każdej zmianie. Brak `role="log"` i struktury nagłówków w wiadomościach. Szczegóły w raporcie o dostępności (03).

### 8.4 Bilans: koncepcja a segmenty

| Segment (udział) | Czat-first pomaga? | Główna bariera |
|---|---|---|
| 16–34, biegli w AI (62–72% używa AI) | Tak, przy złożonych sprawach | Wolniej niż jedno dotknięcie przy prostych zadaniach |
| 35–54, rodzice i przedsiębiorcy | Częściowo | Zaufanie do danych, potrzeba listy spraw i statusów |
| 55–64, opiekunowie rodziców (49% z podstawowymi umiejętnościami) | Słabo | Brak pełnomocnictwa i działania w imieniu bliskiej osoby |
| 65–74 (22,8% z podstawowymi umiejętnościami, 9% AI) | Nie | Czytanie i pisanie, mały tekst, ikony bez podpisów |
| 75+ (ok. 3,2 mln, brak danych GUS) | Nie | Jak wyżej plus potrzeba osoby pomagającej |
| Osoby niewidome (czytnik ekranu) | Potencjalnie tak (głos, tekst) | Region czatu na żywo, Face ID bez alternatywy |
| Osoby z niskimi umiejętnościami czytania (39%) | Głos tak, tekst nie | Bariera artykulacji, długie odpowiedzi |
| Wieś, słaby zasięg | Nie | Zależność od sieci |

---

## 9. Persony oparte na dowodach (z najważniejszymi zadaniami, JTBD)

Persony uzupełniają osoby z prototypu (`osoby.js`: marta, jan, ewa, kacper) o segmenty, których prototyp nie pokrywa: 75+ i osoby z niepełnosprawnością.

### P1. Halina, 77 lat, wdowa, gmina wiejska w świętokrzyskim (segment 75+, wieś)
- Dowody: 75+ to ok. 3,2 mln osób poza badaniem GUS; 65–74: 22,8% z podstawowymi umiejętnościami, 9% używa AI; ubóstwo na wsi i w grupie 80+ (§4.2); świętokrzyskie ma najwyższy udział seniorów (GUS); recenzje „stary człowiek pogubiony” (§3.1); Dania: 4,4% zwolnionych z cyfry (§6.5).
- Telefon kupiła córka, ma duży tekst w systemie. Używa mDowodu i legitymacji emeryta, resztę załatwia córka.
- JTBD:
  1. „Kiedy w przychodni albo na poczcie proszą o dowód, chcę go pokazać jednym dotknięciem, nawet bez internetu”.
  2. „Kiedy kończy się ważność dowodu, chcę wiedzieć z wyprzedzeniem, co zrobić i gdzie pójść, prostymi słowami”.
  3. „Chcę, żeby córka mogła załatwić coś za mnie, bez podawania jej mojego hasła” (DigiD Machtigen, §6.6).
  4. „Kiedy dostaję dziwnego SMS-a, chcę jednym przyciskiem sprawdzić, czy to oszustwo”.
- Potrzebuje: trybu prostego (duży tekst, 3–4 duże kafle z podpisami), pomocy bliskiej osoby, telefonu do człowieka, przypomnień z konkretem.

### P2. Ewa, 57 lat, nauczycielka w Lublinie, opiekuje się mamą (55–64, opiekunka „pokolenia kanapki”)
- Dowody: 55–64 to 49,1% z podstawowymi umiejętnościami, +16,8 p.p. w rok (§4.1); w prototypie jej sugestie „recepty mamy” i „emerytura” kończą się fallbackiem, a jej kafelki pokazują dane Marty (§8.3).
- JTBD:
  1. „Kiedy mama potrzebuje recept lub zaświadczenia, chcę je załatwić w jej imieniu legalnie i widzieć, co robię jako ona”.
  2. „Kiedy zbliża się kilka terminów naraz (dowód, przegląd Pandy, podatek), chcę jednej listy z datami i kolejnością”.
  3. „Kiedy płacę albo podpisuję, chcę mieć pewność, że na karcie są moje dane i właściwa kwota”.
  4. „Chcę wiedzieć, ile będę miała emerytury i kiedy złożyć wniosek” (ZUS).
- Potrzebuje: przełącznika „ja / mama” z widocznym kontekstem, listy terminów, karty potwierdzenia z poprawnymi danymi i źródłem.

### P3. Marta, 35 lat, Warszawa, mama trójki dzieci (25–44, momenty życiowe)
- Dowody: 25–34: 82,6% z umiejętnościami, 62,1% używa AI (§4.1); GOV.UK: czat najlepiej działa przy momentach życiowych (§6.1); wnioski o świadczenia na wsi i w mieście po ok. 19% (§4.1).
- JTBD:
  1. „Kiedy rodzi się dziecko, chcę w jednym ciągu zgłosić urodzenie, złożyć 800+ i dodać KDR, wiedząc, co już zrobione, a co czeka” (lista zadań, GOV.UK).
  2. „Kiedy przychodzi pismo z urzędu, chcę zrozumieć, czego chcą i do kiedy, i odpowiedzieć z telefonu” (e-Doręczenia, §2.3).
  3. „Kiedy kupuję używane auto, chcę sprawdzić historię i przebieg” (Historia pojazdu: 10 mln+ użyć, §2.1).
- Potrzebuje: asystenta jako skrótu z kartami potwierdzeń i ekranu „Moje sprawy” ze statusami.

### P4. Kacper, 20 lat, student w Gdańsku, prawo jazdy od stycznia (16–24, AI-natywny kierowca)
- Dowody: 72,5% osób 16–24 używa AI (§4.1); punkty karne to najczęściej oglądana usługa (31 mln, §2.1); recenzje: legitymacja wywala aplikację, aktywacja po zmianie telefonu, konduktor czeka (§3.1).
- JTBD:
  1. „Kiedy dostanę mandat, chcę w sekundę zobaczyć, ile mam punktów do limitu 20”.
  2. „W pociągu chcę pokazać mLegitymację natychmiast, nawet offline i bez ponownego logowania”.
  3. „Chcę zagłosować tam, gdzie studiuję” (zmiana obwodu).
  4. „Zapytam asystenta, gdy nie wiem, jak coś się nazywa”.
- Potrzebuje: punktów karnych na ekranie głównym (nie tylko w czacie), szybkiego dokumentu, czatu jako opcji.

### P5. Tomasz, 46 lat, niewidomy, Poznań, pracuje z VoiceOverem (osoby z niepełnosprawnością)
- Dowody: 5,4 mln osób z niepełnosprawnościami (§4.3); recenzja VoiceOver (§3.1); WCAG 2.2: 3.3.8 i 3.2.6 (§5); oficjalna deklaracja: tylko częściowa zgodność (§2.4).
- JTBD:
  1. „Kiedy przychodzi pismo, chcę je przeczytać czytnikiem ekranu i odpowiedzieć bez pomocy osoby widzącej”.
  2. „Kiedy potwierdzam czynność, chcę wiedzieć, co dokładnie podpisuję, w logicznej kolejności czytania, i potwierdzić PIN-em, jeśli Face ID nie działa”.
  3. „Chcę mówić do asystenta zamiast szukać ikon”.
- Potrzebuje: semantycznego czatu (`role="log"`, nagłówki w kartach), podpisanych przycisków, alternatywy dla biometrii, głosu jako pełnoprawnej ścieżki.

Segment poboczny (bez osobnej persony): **cudzoziemcy z kartą pobytu**, którzy w recenzjach piszą, że nie mogą korzystać z aplikacji (§3.1). Prototyp ma 15 języków (`serwer/i18n/`), co warto pokazać w zgłoszeniu jako „komu to pomaga”.

---

## 10. Zasady projektowe wynikające z dowodów (wejście do propozycji)

1. **Sprawa najpierw, AI jako skrót.** Ekran główny: dokumenty, „Do załatwienia” (z konkretem i źródłem), katalog spraw według zdarzeń życiowych i wyszukiwarka. Asystent jest jednym z wejść (§8.3 B, §4.4, §6.2).
2. **Każda liczba i nazwisko na karcie potwierdzenia pochodzi z danych osoby** (`osoby.js` → `OS`). W karcie: organ, który zdecyduje, opłata, termin, „co dalej”, możliwość cofnięcia (§8.3 A, §5 zał. III, §6.1).
3. **Ujawnienie AI i źródła:** etykieta „Asystent AI”, jednorazowy ekran wprowadzenia (zakres, może się mylić, gdzie idą dane), link do źródła pod odpowiedzią informacyjną (§5 art. 50, §6.1).
4. **Ścieżka do człowieka i poza aplikację:** „Zadzwoń / umów wizytę / załatw przez bliską osobę” w stałym miejscu (WCAG 3.2.6, Dania, DigiD).
5. **Tryb prosty dla 65+:** duży tekst w rem, przyciski ≥48 px z podpisami, 4 najważniejsze zadania, prosty język (§4.2, §8.3 C).
6. **Pomoc bliskiej osoby:** upoważnienie z zakresem i czasem, widoczny kontekst „działasz jako: mama” i dziennik (§6.6, motyw konkursu).
7. **Przypomnienia, którym można ufać:** czego dotyczą, źródło i data danych, akcje „już załatwione” i „wyłącz”, bez natręctwa (§3.1, §3.2).
8. **Prywatność jako ekran:** „Kto i kiedy sprawdzał moje dane” i lista przekazanych pól (eIDAS 5a, Singpass, §2.3, §6.4).
9. **Uczciwe błędy:** wskaźnik offline, brak cichego przełączenia na skrypt, PIN jako alternatywa dla Face ID, fallback z linkiem do usługi lub urzędu (§8.3 E, F).
10. **Polskie modele z sensem:** PLLuM do odpowiedzi informacyjnych (RAG), Bielik 3.1 do intencji i narzędzi, anonimizacja PII; w UI informacja, który model odpowiada (§7.3).

---

## 11. Źródła (wszystkie odczytane 21.11.2026)

mObywatel i administracja
- https://www.gov.pl/web/cyfryzacja/12-milionow-mobywateli-cyfrowe-uslugi-zmieniaja-polske
- https://www.gov.pl/web/cyfryzacja/nowa-usluga-w-mobywatelu-wirtualny-asystent-ulatwi-korzystanie-z-uslug-publicznych
- https://aiport.pl/co-nowego-w-ai/wirtualny-asystent-w-mobywatelu-dziala-na-polskim-modelu-pllum-nie-ma-dostepu-do-rejestrow-i-nie-odpowie-na-pytanie-o-twoja-sprawe/
- https://android.com.pl/tech/1009487-wirtualny-asystent-mobywatel-bledy/
- https://wszystkoconajwazniejsze.pl/pepites/asystent-ai-w-mobywatelu-i-zagrozenie-halucynacja/
- https://www.gov.pl/web/cyfryzacja/rzad-przyjal-projekt-ustawy-o-europejskim-portfelu-tozsamosci-cyfrowej
- https://www.biometricupdate.com/202611/poland-approves-draft-eudi-wallet-law-building-on-mobywatel
- https://ceo.com.pl/en/poland-eu-digital-identity-wallet-mobywatel-2026/
- https://idtechwire.com/poland-plans-age-checks-via-mobywatel-the-eu-digital-identity-wallet-or-platform-tools-for-under-15-social-media-ban/
- https://www.gov.pl/web/cyfryzacja/milowy-krok-w-cyfrowych-uslugach-e-doreczenia-w-mobywatelu
- https://www.gov.pl/web/cyfryzacja/juz-8-milionow-polakow-ma-swoj-mdowod-w-aplikacji-mobywatel
- https://www.chip.pl/2026/10/mobywatel-aplikacja-nowy-interfejs-co-nowego
- https://info.mobywatel.gov.pl/aktualnosci/nowy-ekran-logowania-i-sekcja-co-nowego
- https://moto.pl/MotoPL/7,88389,33134103,od-wtorku-mobywatel-moze-juz-niedzialac-zamieszanie-probuja.html
- https://www.gov.pl/web/mobywatel-w-aplikacji/deklaracja ; https://www.gov.pl/web/mobywatel-w-aplikacji/dostepnosc
- https://www.nik.gov.pl/plik/id,23781,vp,26519.pdf
- https://mobywatel.ai ; https://mobywatel.ai/aplikacja?osoba=ewa (oraz jan, kacper)

Recenzje
- https://itunes.apple.com/pl/rss/customerreviews/page=1/id=1339613469/sortby=mostrecent/json (strony 1–10)
- https://apps.apple.com/pl/app/mobywatel/id1339613469
- https://play.google.com/store/apps/details?id=pl.nask.mobywatel&hl=pl

Dane społeczne
- https://stat.gov.pl/obszary-tematyczne/nauka-i-technika-spoleczenstwo-informacyjne/spoleczenstwo-informacyjne/spoleczenstwo-informacyjne-w-polsce-w-2026-r-,2,16.html
- https://stat.gov.pl/download/gfx/portalinformacyjny/pl/defaultaktualnosci/5497/2/16/1/spoleczenstwo_informacyjne_w_polsce_w_2026.pdf
- https://new.stat.gov.pl/dla-mediow/informacje-prasowe/ponad-10-milionow-polakow-ma-juz-60-lat-gus-ujawnia-jak-naprawde-zyja-seniorzy
- https://www.gov.pl/attachment/30217ef2-77cd-4fcf-a208-88e3b41fdbea
- https://www.gov.pl/web/cyfryzacja/mlodzi-ucza-seniorow-seniorzy-inspiruja-mlodych-final-szkoly-miedzypokoleniowej
- https://niepelnosprawni.gov.pl/baza-wiedzy/niepelnosprawnosc-w-liczbach/dane-demograficzne/
- https://ibe.edu.pl/images/Badania%20midzynarodowe/Publikacje/Raport-PIAAC-2023.pdf
- https://digital-strategy.ec.europa.eu/en/factpages/poland-2025-digital-decade-country-report
- https://kpmg.com/pl/pl/wiedza/technologia/sztuczna-inteligencja-w-polsce.html

Prawo
- https://www.gov.pl/web/dostepnosc-cyfrowa/jakie-akty-prawne-dotycza-dostepnosci-cyfrowej
- https://www.biznes.gov.pl/pl/portal/005142
- https://www.w3.org/TR/WCAG22/
- https://digital-strategy.ec.europa.eu/en/faqs/transparency-obligations-under-article-50-ai-act
- https://www.winstontaylor.com/insights/ai-act-rules-on-high-risk-ai-delayed-as-ai-digital-omnibus-agreed
- https://artificialintelligenceact.eu/annex/3/
- https://www.european-digital-identity-regulation.com/Article_5a_(Regulation_EU_2024_1183).html

Benchmarki i AI
- https://insidegovuk.blog.gov.uk/2026/03/16/5-things-we-learned-testing-gov-uk-chat-an-ai-assistant-for-government/
- https://gds.blog.gov.uk/2026/05/14/gov-uk-chat-launches/
- https://insidegovuk.blog.gov.uk/2026/08/19/designing-gov-uk-chat-for-the-gov-uk-app/
- https://design-system.service.gov.uk/patterns/ ; /patterns/check-answers/ ; /patterns/complete-multiple-tasks/
- https://interoperable-europe.ec.europa.eu/collection/public-sector-tech-watch/diiaai-ukraines-national-ai-agent-government-services
- https://mezha.net/eng/news/a729849f_diia-ai_reached_one/
- https://www.kratid.ee/en/burokratt
- https://docs.developer.singpass.gov.sg/docs/products/singpass-myinfo
- https://digst.dk/it-loesninger/digital-post/om-loesningen/tal-og-statistik/
- https://www.borger.dk/hjaelp-og-vejledning/hvad-har-du-brug-for-hjaelp-til/digital-post/fritagelse-fra-digital-post
- https://www.digid.nl/aanvragen-en-activeren/machtigen ; https://www.digid.nl/hulp
- https://www.nngroup.com/articles/ai-paradigm/ ; https://www.nngroup.com/articles/prompt-controls-genai/ ; https://www.nngroup.com/articles/ai-articulation-barrier/
- https://themarkup.org/artificial-intelligence/2026/01/30/mamdani-to-kill-the-nyc-ai-chatbot-we-caught-telling-businesses-to-break-the-law
- https://www.americanbar.org/groups/business_law/resources/business-law-today/2024-february/bc-tribunal-confirms-companies-remain-liable-information-provided-ai-chatbot/
- https://www.cyfronet.pl/pl/news/2026/premiera-bielika-3-1
- https://speakleash.org/blog/premiera-dwoch-nowych-modeli-bielik-z-polskim-tokenizerem-na-konferencji-kukdm-2026-15-04-2026/
- https://promptowy.com/pllum/ ; https://ai.gov.pl/aktualnosci/nowe-modele-pllum
