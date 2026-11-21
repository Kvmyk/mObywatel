# Kompleksowy Raport Audytu Dostępności Cyfrowej (WCAG 2.2 AA) oraz Analizy Potrzeb Seniorów dla Prototypu mObywatel 2.0 (mObywatel Challenge)

**Obszar:** Dostępność cyfrowa (WCAG 2.2 AA), UX osób starszych (seniors 65+), Plain Language, Tryb Prosty  
**Przedmiot audytu:** Pliki prototypu front-endowego: `prototyp/mockup/index.html`, `style.css`, `core.js`, `agent.js`, `scenarios.js`, `variants.js`, `znak.js`  
**Data badania:** Listopad 2026 r.  

---

## 1. Wprowadzenie i Kontekst Badania

Konkurs **mObywatel Challenge** (organizator: Klub Parlamentarny Rozwój Plus, finał w Sejmie RP) stawia za cel opracowanie nowej, przełomowej koncepcji aplikacji mObywatel, opartej na asystencie AI („AI-first”), która w sposób namacalny przewyższy prototyp przygotowany przez byłego ministra cyfryzacji Janusza Cieszyńskiego (to prototyp autorski, nie rządowy). Jedną z kluczowych osi konkursowych jest **„Dla seniorów i dostępność”** (duży tekst, czytniki ekranu, prosty język, przeciwdziałanie wykluczeniu cyfrowemu).

Niniejszy raport stanowi dogłębny audyt ekspercki kodu źródłowego oficjalnego prototypu pod kątem międzynarodowego standardu **WCAG 2.2 (Web Content Accessibility Guidelines)** na poziomie AA, wymogów polskiego prawa o dostępności cyfrowej, Europejskiego Aktu o Dostępności (EAA), wytycznych badawczych Nielsen Norman Group (NN/g), konsorcjum W3C WAI oraz oficjalnych danych GUS i Standardu Prostego Języka.

---

## 2. Seniorzy a Technologie Cyfrowe w Polsce – Twarde Dane i Bariery

### 2.1. Dane GUS: Skala wykluczenia i kompetencje cyfrowe osób 65+
Zgodnie z danymi Głównego Urzędu Statystycznego (GUS) z raportu *„Społeczeństwo informacyjne w Polsce w 2024 r.”* oraz *„Sytuacja osób starszych w Polsce”*:
* **Struktura demograficzna:** Osoby w wieku 65 lat i więcej stanowią już **ponad 21% ludności Polski** (ponad 8 mln obywateli), a grupa 60+ przekracza 9,8 mln (ok. 26% populacji) [Źródło: GUS / stat.gov.pl, https://stat.gov.pl/obszary-tematyczne/ludnosc/ludnosc/sytuacja-osob-starszych-w-polsce-w-2023-roku,37,4.html].
* **Dostęp do sieci a realne umiejętności:** Chociaż odsetek osób w wieku 65–74 lata regularnie korzystających z Internetu wzrósł do **56,8% w 2024 r.** (z 51,0% w 2023 r. i 45,9% w 2022 r.), to **zaledwie 13,7% seniorów w tej grupie posiada co najmniej podstawowe umiejętności cyfrowe** [Źródło: GUS *Społeczeństwo informacyjne w Polsce w 2024 r.*, https://stat.gov.pl/obszary-tematyczne/nauka-i-technika-spoleczenstwo-informacyjne/spoleczenstwo-informacyjne/spoleczenstwo-informacyjne-w-polsce-w-2024-roku,1,18.html]. Oznacza to, że aż **86,3% polskich seniorów napotyka bariery kompetencyjne** przy załatwianiu spraw urzędowych online.
* **Smartfony a telefony klawiszowe:** Badania Krajowego Instytutu Mediów (KIM) wskazują, że blisko połowa seniorów korzystających z telefonu komórkowego nadal preferuje tradycyjne telefony klawiszowe ze względu na lęk przed przypadkowym dotknięciem ekranu, skomplikowane menu i brak czytelnego potwierdzenia wykonanych operacji [Źródło: KIM, https://kim.gov.pl/].

### 2.2. Ograniczenia biopsychiczne starzenia (W3C WAI & Nielsen Norman Group)
Według wieloletnich badań Nielsen Norman Group (*Usability for Older Adults*) oraz projektu W3C WAI-AGE (*Web Accessibility for Older Users*):
1. **Wzrok:** Naturalne starzenie oka prowadzi do presbiopii (starczowzroczności), redukcji ostrości widzenia, zmniejszenia elastyczności źrenicy i drastycznego spadku czułości na kontrast (nawet 3-krotny spadek w wieku 70 lat). Teksty szare na jasnym tle stają się całkowicie niewidoczne [Źródło: NN/g, https://www.nngroup.com/articles/usability-for-senior-citizens/].
2. **Motoryka mała i drżenie rąk (tremor):** Zwyrodnienia stawów (artretyzm), choroba Parkinsona i spadek precyzji ruchowej powodują, że małe przyciski dotykowe umieszczone blisko siebie wywołują lawinę błędnych dotknięć (*mis-taps*). Seniorzy wykonują zadania dotykowe na smartfonach o **40–43% wolniej** niż młodsi dorośli [Źródło: NN/g, https://www.nngroup.com/articles/mobile-accessibility-for-older-adults/].
3. **Pamięć robocza i obciążenie poznawcze:** Złożona hierarchia menu, brak etykiet tekstowych pod ikonami i znikające komunikaty wywołują zagubienie. Seniorzy oczekują liniowości procesu i natychmiastowego poczucia bezpieczeństwa [Źródło: W3C WAI Older Users, https://www.w3.org/WAI/older-users/].

---

## 3. Ramy Prawne Dostępności Cyfrowej w Polsce

Projektowany mObywatel podlega rygorystycznym przepisom prawnym:
1. **Ustawa z dnia 4 kwietnia 2019 r. o dostępności cyfrowej stron internetowych i aplikacji mobilnych podmiotów publicznych (Dz.U. 2019 poz. 848, z późn. zm.):**
   * Art. 5 ust. 1 nakłada obowiązek spełniania wymagań określonych w załączniku do ustawy (standard WCAG 2.1 na poziomie AA) m.in. dla wszystkich aplikacji mobilnych sektora publicznego od 23 czerwca 2021 r.
   * Art. 10 wymaga sporządzenia i publikacji aktualizowanej corocznie **Deklaracji Dostępności** wraz z opisem alternatywnych dróg kontaktu [Źródło: https://isap.sejm.gov.pl/isap.nsf/DocDetails.xsp?id=WDU20190000848].
2. **Ustawa z dnia 26 kwietnia 2024 r. o zapewnianiu spełniania wymagań dostępności niektórych produktów i usług przez podmioty gospodarcze (PAD / EAA, Dz.U. 2024 poz. 731):**
   * Polska implementacja Dyrektywy Parlamentu Europejskiego i Rady (UE) 2019/882 (European Accessibility Act). Wymogi dostępności wchodzą w życie z dniem **28 czerwca 2025 r.**, nakładając wymogi uniwersalnego projektowania na usługi bankowe, identyfikacji elektronicznej i handlu [Źródło: https://isap.sejm.gov.pl/isap.nsf/DocDetails.xsp?id=WDU20240000731].
3. **Standard WCAG 2.2 (rekomendacja W3C z października 2023 r.):** Wprowadza kryterium **2.5.8 Target Size (Minimum)** wymagające minimalnego pola dotykowego 24x24 px (zalecane 44–48 px), wyostrza wymagania dotyczące widoczności fokusu (2.4.11, 2.4.12, 2.4.13) oraz dostępnego uwierzytelniania (3.3.8 Accessible Authentication) [Źródło: W3C WCAG 2.2, https://www.w3.org/TR/WCAG22/].

---

## 4. Szczegółowy Audyt Techniczny Kodu Prototypu

Audyt objął kod źródłowy katalogu `prototyp/mockup/`: `index.html`, `style.css`, `core.js`, `agent.js`, `scenarios.js`, `variants.js`, `znak.js` oraz zdefiniowane persony w `osoby.js`.

### 4.1. Kontrast kolorystyczny (WCAG SC 1.4.3 Poziom AA, SC 1.4.11 Poziom AA)

Zmienne kolorystyczne zdefiniowano w `:root` (`style.css:1-12`):
```css
--bg: #f2f3f7;
--surface: #ffffff;
--ink: #111216;
--ink2: #5f6270;
--ink3: #8b8e9a;
--hair: #e3e5eb;
--red: #dc143c;
--red-dark: #b30f30;
--red-wash: #fdecef;
--ok: #2e7d32;
--warn: #9a5a00;
```

#### Precyzyjne obliczenia współczynnika kontrastu (Contrast Ratio – CR):

| Element / Para kolorów | Wartości Hex | Rzeczywisty CR | Wymóg WCAG 2.2 AA | Wynik audytu |
| :--- | :--- | :--- | :--- | :--- |
| **Teksty pomocnicze `--ink3` na `--surface`** | `#8b8e9a` na `#ffffff` | **3,26:1** | Min. 4,5:1 (normalny tekst) | **BŁĄD (FAIL)** |
| **Teksty pomocnicze `--ink3` na `--bg`** | `#8b8e9a` na `#f2f3f7` | **2,94:1** | Min. 4,5:1 (tekst) / 3,0:1 (UI) | **BŁĄD (FAIL)** |
| **Czerwony akcent `--red` na `--red-wash`** | `#dc143c` na `#fdecef` | **4,38:1** | Min. 4,5:1 (normalny tekst) | **BŁĄD (FAIL)** |
| **Granice elementów `--hair` na `--surface`** | `#e3e5eb` na `#ffffff` | **1,26:1** | Min. 3,0:1 (komponenty UI) | **BŁĄD (FAIL)** |
| **Karty `--surface` na tle aplikacji `--bg`** | `#ffffff` na `#f2f3f7` | **1,11:1** | Min. 3,0:1 (kontury kontenerów) | **BŁĄD (FAIL)** |
| **Tekst podstawowy `--ink` na `--surface`** | `#111216` na `#ffffff` | **18,72:1** | Min. 4,5:1 | ZGODNY (PASS) |
| **Tekst drugorzędny `--ink2` na `--surface`** | `#5f6270` na `#ffffff` | **6,06:1** | Min. 4,5:1 | ZGODNY (PASS) |
| **Ciemna czerwień `--red-dark` na `--red-wash`** | `#b30f30` na `#fdecef` | **6,08:1** | Min. 4,5:1 | ZGODNY (PASS) |

#### Miejsca występowania błędów kontrastu w kodzie:
1. `style.css:83`: `.sugg button small { color: var(--ink3); font-size: 13px; }` -> Podpowiedzi asystenta mają kontrast **3,26:1** zamiast 4,5:1.
2. `style.css:138`: `.bar input::placeholder { color: var(--ink3); }` -> Tekst zachęty w polu wpisywania ("Co chcesz załatwić?") ma kontrast **3,26:1**; na słońcu i dla osób starszych pole wygląda na puste.
3. `style.css:110`: `.ui .src { ... font-size: 12px; color: var(--ink3); }` -> Oznaczenie źródła danych urzędowych (np. "Rejestr PESEL", "mObywatel") ma kontrast **3,26:1**.
4. `style.css:429`: `.tl em { font-size: 13px; color: var(--ink3); }` -> Dodatkowe informacje na liście spraw w to-do mają kontrast **3,26:1**.
5. `style.css:84, 404, 430, 450`: Ikony strzałek i chevronów w `.sugg svg`, `.rsum>svg`, `.tl button>svg`, `.qopt>svg` mają kolor `var(--ink3)`, co daje **2,94:1** na szarym tle, naruszając WCAG SC 1.4.11 (min. 3,0:1 dla ikon funkcjonalnych).
6. `style.css:333`: `.hmenu .hh button { font-size: 14px; color: var(--red); background: var(--red-wash); }` -> Przycisk "+ Nowa rozmowa" ma kontrast **4,38:1**, nie osiągając wymaganego 4,5:1 dla tekstu o rozmiarze 14px (tekst duży wg WCAG to min. 18,66px lub 14px pogrubione, tutaj brak wymaganego kontrastu).

---

### 4.2. Rozmiary obszarów dotykowych (Touch Target Sizes – SC 2.5.8 AA, 2.5.5 AAA)

WCAG 2.2 SC 2.5.8 wymaga, aby każdy interaktywny cel dotykowy miał rozmiar co najmniej **24x24 px CSS** (lub odpowiedni odstęp). Jednak rekomendacje branżowe dotyczące urządzeń mobilnych oraz osób starszych (Apple Human Interface Guidelines, Google Material Design oraz WCAG AAA 2.5.5) jednoznacznie zalecają **minimum 44x44 px (iOS) lub 48x48 px (Android)**.

#### Audyt elementów interaktywnych w prototypie:
1. **Górny pasek nawigacyjny (`style.css:36`):**
   * Klasa `.ico` ma sztywny wymiar: `width: 40px; height: 40px;`.
   * W nagłówku (`index.html:21-29`) w rzędzie umieszczono aż 6 przycisków (`#homeBtn`, `#histBtn`, `#newBtn`, `#qrBtn`, `#mailBtn`, `#bellBtn`).
   * Szerokość ekranu to 390px. Przyciski są ściśnięte z minimalnym odstępem (ok. 2–4px), co uniemożliwia bezbłędną obsługę przez seniora z drżeniem dłoni lub artretyzmem.
2. **Przyciski zamykania okien modalnych:**
   * `style.css:417`: `.tx-close { width: 34px; height: 34px; }` (zamknięcie panelu to-do). Cel 34px to zdecydowanie za mało dla kluczowej akcji wyjścia.
   * `style.css:440`: `.qclose { width: 36px; height: 36px; }` (zamknięcie skanera znaku).
3. **Przełącznik person (`style.css:579`):**
   * `.lmenu .mo button { padding: 8px 2px 7px; min-width: 0; }` – małe, stłoczone przyciski z mikroskopijnym paddingiem bocznym 2px.
4. **Pigułki i tagi (`style.css:244`):**
   * `.pill { font-size: 12px; line-height: 16px; padding: 4px 9px; }` – łączna wysokość wynosi 24px, balansując na krawędzi błędu 2.5.8 i uniemożliwiając wygodne tapnięcie.
5. **Przycisk nowej rozmowy w historii (`style.css:333`):**
   * `.hmenu .hh button { padding: 6px 10px; font-size: 14px; }` – wysokość całkowita ok. 28px.

---

### 4.3. Widoczność fokusu i nawigacja klawiaturą (SC 2.4.7 AA, 2.4.11 AA, 2.1.1 AA, 2.1.2 AA)

1. **Szczątkowe style fokusu:**
   * W całym `style.css` (53 KB) zdefiniowano jedynie dwie reguły fokusu (`style.css:13` oraz `style.css:470`):
     ```css
     button:focus-visible, input:focus-visible { outline: 2px solid var(--red); outline-offset: 2px; }
     .qcode:focus { box-shadow: inset 0 0 0 2px var(--red); }
     ```
   * Brak ostylowania fokusu dla odnośników `<a>`, elementów z `tabindex="0"`, kart dokumentów na ekranie głównym.
2. **Wyzerowanie fokusu na polu edycyjnym:**
   * `style.css:137`: `.bar input { ... outline: 0; ... }`.
   * Usunięcie domyślnego obrysu (`outline: 0`) bez zapewnienia alternatywnego widocznego wskaźnika w stanie skupienia uniemożliwia osobie korzystającej z klawiatury zewnętrznej (np. klawiatury Bluetooth na wózku lub podłączonej do telefonu) ustalenie, czy kursor znajduje się w oknie dialogowym asystenta.
3. **Brak zarządzania fokusem w oknach dialogowych (Focus Management):**
   * W `core.js:108` (`openDoc`), `core.js:220` (`openTodo`), `core.js:213` (`openHist`) oraz `znak.js:40` (`pMount` / `pScreen`) po otwarciu okna modalnego fokus **nie jest przenoszony** do wnętrza dialogu ani na pierwszy przycisk akcji/zamknięcia.
   * Po zamknięciu modala fokus **nie wraca** do elementu wywołującego (triggera), lecz gubi się w strukturze dokumentu (`document.body`).
   * Brak pułapki fokusu (focus trap): użytkownik nawigujący klawiszem Tab wychodzi z otwartego panelu bocznego i niewidocznie tabuje po elementach ukrytych pod maską (`scrim`), co łamie WCAG SC 2.1.2 No Keyboard Trap oraz SC 2.4.3 Focus Order.
4. **Zamykanie klawiszem Escape:**
   * Obsługa klawisza Escape jest chaotyczna i rozbita na pojedyncze pliki (`core.js:223`, `scenarios.js:199`, `znak.js:16`), brakuje jednolitego stosu modalnego.

---

### 4.4. Semantyka HTML, role ARIA i dostępność asystenta / czatu

#### A. Niedozwolone zagnieżdżenie elementów interaktywnych (Invalid Nested Interactive Controls)
W `core.js:56-59` funkcja `renderStack()` tworzy karty dokumentów jako elementy `<button class="card">`:
```javascript
const c = document.createElement('button');
c.className = 'card';
c.innerHTML = faceHTML(d);
```
Z kolei w `core.js:43-52` funkcja `faceHTML(d)` generuje wewnątrz tego przycisku:
```javascript
const LIVE = '<span class="live" role="button" aria-label="Mój znak mObywatela..."></span>';
const REVEAL = '<span class="reveal" role="button" tabindex="0" aria-label="Pokaż dane z mDowodu">...</span>';
```
**Naruszenie specyfikacji HTML5 oraz WCAG 4.1.2 (Name, Role, Value):**  
Element `<button>` nie może zawierać w swoim drzewie DOM elementów potomnych o charakterze interaktywnym (`<button>`, `<a>`, ani elementów z `role="button"` i `tabindex="0"`). W czytnikach ekranu (TalkBack na Androidzie, VoiceOver na iOS, NVDA) powoduje to zniekształcenie drzewa ułatwień dostępu – czytnik odczytuje przyciski podwójnie lub ignoruje wewnętrzne akcje szybkiego odsłaniania danych.

#### B. Brak etykiet dostępnych dla okien dialogowych
* `index.html:74`: `<div class="sheet" id="detail" role="dialog" aria-modal="true"></div>` – brak atrybutu `aria-labelledby` lub `aria-label`. Czytnik ekranu po otwarciu anonsuje „dialog”, nie informując użytkownika, jaki dokument jest wyświetlany.
* `znak.js:40`: `el('<div class="qrx" id="${id}" role="dialog" aria-modal="true"></div>')` – brak dostępnej nazwy dla procesu przekazywania tożsamości.

#### C. Zachowanie `aria-live` w oknie czatu i token streaming
W `index.html:43`:
```html
<section class="chat" id="chat" aria-live="polite">
  <div class="msgs" id="msgs"></div>
</section>
```
1. **Brak wzorca W3C ARIA Chatbot (`role="log"`):** Kontener `#chat` posiada jedynie `aria-live="polite"`, ale brakuje mu `role="log"`, `aria-atomic="false"` oraz `aria-relevant="additions"` [Źródło: MDN WAI-ARIA role="log", https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Roles/log_role].
2. **Zaśmiecanie syntezatora mowy wskaźnikiem pisania:** W `agent.js:12` podczas oczekiwania na odpowiedź bota dodawany jest element:
   ```javascript
   const ty = el('<div class="typing"><i></i><i></i><i></i></div>');
   c.el.append(ty);
   ```
   Ponieważ cały kontener ma `aria-live="polite"`, dodanie i usunięcie pustych elementów `<i>` powoduje, że niektóre czytniki anonsują puste grupy lub przerywają czytanie poprzedniej wiadomości.
3. **Brak bufora dla strumieniowania tekstu:** Zgodnie ze standardami dostępności AI (W3C APG), gdy model LLM strumieniuje odpowiedź token po tokenie, aktywny węzeł DOM nie może posiadać atrybutu live regionu, gdyż wywołuje to stuttering (jąkanie się) czytnika ekranu. Nowa treść powinna być anonsowana dopiero po ukończeniu generowania wypowiedzi.

#### D. mDowód jako niedostępny obraz (SC 1.1.1 Non-text Content, SC 1.4.5 Images of Text)
W `core.js:112`:
```javascript
const hero = id === 'dowod' && d.screen
  ? `<div class="idcard"><div class="crop"><img src="${d.screen}" alt="mDowód: ${OS.imie} ${OS.nazwisko}">...</div></div>`
  : `<div class="bigcard"...>${faceHTML(d)}</div><div class="ui"><div class="rows">${rowsH(d.rows)}</div></div>`;
```
Gdy użytkownik otwiera podgląd mDowodu, prototyp wstrzykuje statyczny plik graficzny `d.screen` z atrybutem `alt="mDowód: Marta Kowalska"`. Tekstowe wiersze danych (`d.rows`: numer dowodu, PESEL, data ważności, imiona rodziców) są renderowane **wyłącznie dla innych dokumentów**! Niewidomy lub słabowidzący senior korzystający z powiększalnika nie ma możliwości odczytania swoich danych tożsamości z mDowodu, co stanowi bezpośrednie naruszenie kryterium 1.1.1 oraz 1.4.5.

---

### 4.5. Skalowanie tekstu do 200% i sztywna ramka telefonu (SC 1.4.4 AA, SC 1.4.10 Reflow AA)

To jeden z najpoważniejszych mankamentów prototypu:
1. **Całkowity brak jednostek względnych w typografii (`rem`/`em`):**
   * W pliku `style.css` znaleziono **984 wystąpienia jednostki `px`** i **0 wystąpień jednostki `rem`**.
   * Rozmiary czcionek są zadeklarowane „na sztywno” (`font-size: 11px`, `12px`, `13px`, `14px`, `15px`, `16px`). Zmiana wielkości tekstu w preferencjach systemowych telefonu (np. czcionka „Bardzo duża” w ułatwieniach dostępu iOS/Android) nie przynosi żadnego skutku.
2. **Sztywna ramka `.phone` i ucinanie zawartości (`overflow: hidden`):**
   * W `style.css:15`:
     ```css
     .phone { position: relative; width: 390px; height: 844px; border-radius: 54px; overflow: hidden; ... }
     ```
   * Zamknięcie interfejsu w sztywnych wymiarach 390x844 px z `overflow: hidden` oznacza, że przy powiększeniu strony w przeglądarce (Ctrl + scroll do 200% wg SC 1.4.4):
     * Tekst w dymkach czatu wylewa się poza obszar widoczny i jest bezpowrotnie ucinany.
     * Dolny pasek wprowadzania tekstu (`.composer`) nakłada się na kafelki dokumentów.
     * Nie powstaje możliwość przewijania widoku w jednym wymiarze (naruszenie SC 1.4.10 Reflow).
   * Choć w `style.css:17` istnieje media-query `@media (max-width:520px) { .phone { width:100vw; height:100dvh; border-radius:0; } }`, to na ekranach komputerów stacjonarnych, tabletów oraz w widoku horyzontalnym sztywna ramka uniemożliwia dostosowanie interfejsu do potrzeb osób starszych korzystających z monitorów o wysokiej skali DPI.

---

### 4.6. Adaptacja preferencji użytkownika (`prefers-reduced-motion`, `prefers-color-scheme`)

1. **Brak obsługi trybu ciemnego i wysokiego kontrastu (SC 1.4.3):**
   * W całym arkuszu stylów **nie istnieje ani jedna reguła `@media (prefers-color-scheme: dark)`** ani wsparcie dla trybu wysokiego kontrastu (`@media (forced-colors: active)`).
   * Dla wielu seniorów cierpiących na zaćmę lub fotofobię (nadwrażliwość na światło) jaskrawo-białe tło (`--bg: #f2f3f7`, `--surface: #ffffff`) powoduje szybkie zmęczenie wzroku i ból oczu.
2. **Niepełna redukcja ruchu (`prefers-reduced-motion`):**
   * W `style.css:182` umieszczono wprawdzie:
     ```css
     @media (prefers-reduced-motion: reduce) {
       * { animation-duration: .01ms !important; transition-duration: .01ms !important; }
     }
     ```
   * Jest to deklaracja wyłącznie dla silnika CSS. Z kolei w skryptach JavaScript animacje przewijania czatu są wywoływane bez sprawdzenia preferencji użytkownika:
     * `core.js:133`: `msgs.scrollTo({ top: msgs.scrollHeight, behavior: FAST ? 'auto' : 'smooth' })`. Płynne przewijanie (`smooth`) u osób z zaburzeniami błędnika i chorobami neurologicznymi może wywoływać nudności i zawroty głowy [Źródło: W3C WCAG SC 2.3.3 Animation from Interactions].
     * W `znak.js` animacje obracającego się pierścienia kropek oraz pętla skanera działają nieprzerwanie bez sprawdzania flagi `window.matchMedia('(prefers-reduced-motion: reduce)')`.

---

### 4.7. Alternatywy dla interakcji głosowych i kamerowych (SC 1.1.1, SC 2.5.1)

1. **Tryb głosowy:**
   * Prototyp posiada przycisk wyjścia z rozmowy głosowej (`index.html:53`: `<button type="button" class="vkbd" id="vkbd">Pisz zamiast mówić</button>`), co jest dobrą praktyką.
   * Brakuje jednak wizualnej reprezentacji transkrypcji w czasie rzeczywistym dla osób niesłyszących (napisy na żywo z mowy asystenta).
2. **Kamera – Znak mObywatela (`znak.js`):**
   * W `znak.js:51` (`pScan`) weryfikacja tożsamości i przekazanie danych opiera się wyłącznie na skanowaniu dynamicznego znaku kamerą telefonu.
   * Jeśli kamera jest niedostępna (`catch(e) { hint('Brak dostępu do aparatu...'); return; }`), użytkownik zostaje zablokowany bez wyjścia awaryjnego.
   * **Bariera dla seniorów:** Wielu seniorów posiada zarysowane soczewki aparatów w tanich smartfonach, korzysta z etui z klapką utrudniającą kadrowanie lub ma zbyt silne drżenie rąk, by utrzymać okrągły celownik nad wirującymi kropkami. Brak alternatywnego, ręcznego wpisania prostego 6-cyfrowego kodu weryfikacyjnego (lub kodu SMS/PIN) stanowi barierę nie do pokonania.
3. **Kamera – Zgłoszenie dowodu rejestracyjnego (`agent.js:197`):**
   * Przycisk aparatu (`#cam`) na sztywno symuluje wykonanie zdjęcia (`addUser('📷 zdjęcie dowodu rejestracyjnego')`). W prototypie brakuje opcji „Wpisz dane z dowodu ręcznie (nr rejestracyjny i VIN)”.

---

### 4.8. Limity czasowe i rotacja żetonów (SC 2.2.1 Timing Adjustable AA)

W `znak.js:24-26`:
```javascript
function nowyToken() { TOKEN = Math.floor(Math.random() * 65536); TOKEN_T = Date.now(); rysujZnaki(); }
nowyToken();
setInterval(nowyToken, 30000);
```
* **Żeton weryfikacyjny wygasa i zmienia się samoczynnie co 30 sekund.**
* Naruszenie kryterium **WCAG 2.2.1 (Timing Adjustable)**: Użytkownik nie ma możliwości wyłączenia limitu czasu, wydłużenia go (przynajmniej 10-krotnie) ani otrzymania ostrzeżenia przed upływem terminu z możliwością przedłużenia prostym gestem (np. spacją lub przyciskiem „Przedłuż ważność”).
* Dla seniora okazanie telefonu urzędnikowi lub zbliżenie do drugiego ekranu w ciągu 30 sekund bywa niewykonalne. Zmiana tokena w ułamku sekundy przed skanem skutkuje frustrującym komunikatem o błędzie („Ten znak jest nieaktualny”).

---

### 4.9. Standard Prostego Języka i styl wypowiedzi asystenta (Plain Language)

W październiku 2024 r. ogłoszono oficjalny **Standard prostego języka w Polsce** (wypracowany m.in. przez Pracownię Prostej Polszczyzny, Fundację Języka Polskiego i twórców systemu Jasnopis) [Źródło: https://jasnopis.pl/ oraz https://www.gov.pl/web/prosty-jezyk].

#### Analiza językowa promptu systemowego i scenariuszy:
1. **Bariera infantylizacji seniora (Forma zwracania się):**
   * W `prototyp/serwer/agent.py` prompt systemowy asystenta nakazuje: `Zwracaj się na „Ty” w formie {forma}`.
   * W kulturze polskiej zwracanie się przez państwowego bota urzędowego bezpośrednio na „ty” do 70- czy 80-letniego obywatela („Zastrzeżesz dowód”, „Co u Ciebie?”) jest odbierane jako protekcjonalne, pouczające i naruszające godność (tzw. *elderspeak* / infantylizacja). Standardy gov.pl i bankowości dla seniorów zalecają formy grzecznościowe („Panie Stanisławie”, „Pani Danuto”) lub zwroty bezosobowe i partnerskie.
2. **Wskaźnik zwięzłości i trudności:**
   * Analiza 44 wypowiedzi asystenta w `scenarios.js` wykazała średnią długość 13,7 słowa na wypowiedź oraz 6,5 słowa na zdanie. To bardzo dobry, poprawny wynik (mieszczący się w regule do 15–20 słów na zdanie).
3. **Żargon urzędowy bez objaśnień:**
   * W scenariuszach pojawiają się terminy trudne dla mniej obeznanych cyfrowo obywateli:
     * `scenarios.js:14`: *„Utratę zgłosisz razem z wnioskiem o wtórnik przez ePUAP”* – pojęcia **„wtórnik”** oraz **„ePUAP”** nie są wyjaśnione. Senior nie wie, czym wtórnik różni się od duplikatu ani czym jest platforma ePUAP w relacji do mObywatela.
     * `scenarios.js:16`: *„Duplikat karty plastikowej...”*
4. **Brak reprezentacji seniora wśród person testowych:**
   * W pliku `osoby.js` zdefiniowano 4 persony: Marta (35 l.), Jan (43 l.), Ewa (57 l.), Kacper (20 l.).
   * **W prototypie nie ma ani jednego seniora (65+)!** Brakuje osoby pobierającej emeryturę, posiadającej mLegitymację emeryta-rencisty ZUS, leki na zniżkę czy recepty 65+.

---

## 5. Matryca Niezgodności z Kryteriami Sukcesu WCAG 2.2 AA

Poniższa tabela stanowi zwięzłe zestawienie wszystkich zidentyfikowanych w prototypie niezgodności ze standardem WCAG 2.2 AA:

| Kryterium WCAG | Poziom | Nazwa kryterium | Plik i linia kodu | Opis niezgodności w prototypie |
| :--- | :--- | :--- | :--- | :--- |
| **1.1.1** | A | Non-text Content | `core.js:112` | mDowód prezentowany jako płaski obrazek `d.screen` bez tekstu alternatywnego zawierającego dane dokumentu. |
| **1.4.3** | AA | Contrast (Minimum) | `style.css:83, 110, 138, 333, 429` | Kolor `--ink3` (`#8b8e9a`) ma kontrast 3,26:1 na bieli i 2,94:1 na szarym tle (wymóg: 4,5:1). `--red` na `--red-wash` to 4,38:1. |
| **1.4.4** | AA | Resize text | `style.css:1-620` | Wszystkie fonty zadeklarowane w `px` (0 jednostek `rem`). Brak skalowania tekstu przy zmianie ustawień w systemie. |
| **1.4.10** | AA | Reflow | `style.css:15` | Sztywny kontener `.phone` (390x844px) z `overflow: hidden` obcina treść przy powiększeniu do 200%. |
| **1.4.11** | AA | Non-text Contrast | `style.css:84, 404, 430, 450` | Ikony funkcjonalne i obramowania w kolorze `--ink3` (2,94:1) oraz `--hair` (1,26:1) nie osiągają wymaganego 3,0:1. |
| **2.1.1** | A | Keyboard | `znak.js:51`, `agent.js:197` | Weryfikacja tożsamości oraz dodanie dowodu rejestracyjnego wymagają kamery; brak obsługi klawiaturą. |
| **2.1.2** | A | No Keyboard Trap | `core.js:108, 220`, `znak.js:40` | Okna modalne nie więżą fokusu (brak focus trap) – klawisz Tab ucieka pod maskę modala. |
| **2.2.1** | A | Timing Adjustable | `znak.js:26` | Żeton Znaku mObywatela rotuje co 30 sekund bez opcji wstrzymania, wydłużenia ani ostrzeżenia. |
| **2.4.3** | A | Focus Order | `core.js:108, 220`, `agent.js` | Otwarcie i zamknięcie dialogów/kart nie przenosi ani nie przywraca fokusu logicznie. |
| **2.4.7** | AA | Focus Visible | `style.css:13, 137` | Brak widocznego fokusu dla linków i kart; `outline: 0` na polu wprowadzania wiadomości. |
| **2.5.8** | AA | Target Size (Minimum) | `style.css:36, 417, 440, 579` | Przyciski nawigacyjne 40px ściśnięte bez odstępu, przyciski zamykania 34–36px, persony w menu z paddingiem 2px. |
| **4.1.2** | A | Name, Role, Value | `core.js:43, 46, 56`, `index.html:74` | Niedozwolone zagnieżdżenie `role="button"` wewnątrz `<button class="card">`; brak `aria-label` w dialogu `#detail`. |
| **4.1.3** | AA | Status Messages | `index.html:43`, `agent.js:12` | Brak `role="log"` i właściwego buforowania w oknie czatu; zaśmiecanie czytnika kropkami pisania bota. |

---

## 6. Benchmark Rynkowy: Jak Najlepsze Aplikacje Projektują dla Seniora

W celu zaprojektowania wiarygodnego i skutecznego rozwiązania przeanalizowano wiodące wzorce rynkowe:

1. **Samsung One UI – Tryb Łatwy (Easy Mode):**
   * Automatyczne powiększenie elementów interfejsu i czcionek systemowych o 30–50%.
   * Zastąpienie wielopoziomowego menu siatką dużych kafelków z jednoznacznymi ikonami i podpisami.
   * Zwiększenie opóźnienia dotknięcia i przytrzymania (*touch and hold delay*) do 0,5–1,0 s, aby zapobiec przypadkowym kliknięciom przy drżeniu rąk [Źródło: Samsung Support, https://www.samsung.com/pl/support/mobile-devices/co-to-jest-tryb-prosty/].
2. **BIG Launcher (specjalistyczny interfejs dla seniorów na Androida):**
   * Wyraźne kafelki o wymiarach powyżej 60x60 px.
   * Kontrast przekraczający 10:1 (czysty czarny tekst na żółtym lub białym tle).
   * Brak skomplikowanych gestów machania (swiping) – nawigacja wyłącznie dużymi przyciskami „Dalej” / „Wstecz” [Źródło: BIG Launcher, https://biglauncher.com/].
3. **Aplikacje bankowości mobilnej w Polsce (PKO Bank Polski – IKO, Santander, mBank):**
   * **PKO BP (IKO):** Wprowadzenie uproszczonego widoku finansów z powiększoną czcionką, ukryciem skomplikowanych produktów inwestycyjnych i wyeksponowaniem najczęstszych akcji: „Przelew”, „BLIK”, „Historia”.
   * Dwuetapowe potwierdzanie każdej dyspozycji z czytelnym podsumowaniem w prostym języku i brakiem uciekających liczników czasu [Źródło: PKO BP, https://www.pkobp.pl/klient-indywidualny/bankowosc-elektroniczna/iko/].
4. **Oficjalny mObywatel 2.0 (mLegitymacja emeryta-rencisty):**
   * Najpopularniejszy dokument senioralny w Polsce (korzysta z niego ponad 800 tys. emerytów). Zawiera numer legitymacji, informację o rencie/emeryturze i kod QR do zniżek w PKP i komunikacji miejskiej. W oficjalnym prototypie ten kluczowy dokument został całkowicie pominięty [Źródło: ZUS, https://www.zus.pl/swiadczenia/emerytury/mlegitymacja-emeryta-i-rencisty].

---

## 7. Koncepcja „Trybu Prostego” (Senior Mode) dla Nowego mObywatela

Aby aplikacja mObywatel w konkursie mObywatel Challenge realnie wyróżniła się na tle konkurencji i odpowiedziała na potrzeby 8 milionów seniorów, proponujemy zintegrowany **„Tryb Prosty”**, który można łatwo wdrożyć w strukturze HTML/CSS/JS prototypu w ciągu 2–3 dni.

### 7.1. Trzy Filary Trybu Prostego:

```
+-------------------------------------------------------------------+
|                        TRYB PROSTY (SENIOR)                       |
+---------------------------------+---------------------------------+
| 1. UKŁAD I TYPOGRAFIA           | 2. ASYSTENT I JĘZYK             |
| - Siatka dużych kafli (min. 56px)| - Formy grzecznościowe (Pan/Pani) |
| - Fonty w rem (bazowy 18-20px)  | - Głosowe czytanie na głos (TTS)|
| - Kontrast tekstu min. 7:1      | - Zero żargonu, zdania do 15 słów|
+---------------------------------+---------------------------------+
| 3. BEZPIECZEŃSTWO I ALTERNATYWY                                   |
| - 6-cyfrowy kod zamiast skanera QR aparatem                       |
| - Licznik żetonu: 120 s + przycisk "Zatrzymaj / Przedłuż czas"    |
| - Potwierdzenie operacji z dużym podsumowaniem w ramce            |
+-------------------------------------------------------------------+
```

### 7.2. Architektura ekranu głównego w Trybie Prostym:
1. **Pasek górny:**
   * Zredukowanie 6 małych ikonek do 2 dużych przycisków: **„Powiększ tekst (A+)”** oraz **„Pomoc / Zadzwoń”**.
   * Przełącznik profilu z dodaną personą seniora: **Stanisław, 72 lata, emeryt z Warszawy** (mDowód, mLegitymacja emeryta, e-Recepty).
2. **Kafle Zadań Zamiast Stosu 3D:**
   * Zamiana nakładającego się stosu dokumentów na pionową siatkę 4 wielkich, wyraźnych przycisków (kafli) o minimalnej wysokości 64 px:
     1. 📄 **Mój Dowód (mDowód)** – podgląd danych w powiększeniu.
     2. 🎖️ **Legitymacja Emeryta** – natychmiastowy kod do ulgi na pociąg/autobus.
     3. 💊 **Moje Leki i Recepty** – lista z numerami kodów kreskowych i dawkowaniem.
     4. 💬 **Porozmawiaj z Asystentem** – duże pole mikrofonu z napisem „Naciśnij i powiedz, co chcesz załatwić”.
3. **Dostępny Asystent AI dla Seniora:**
   * **Automatyczny lektor (Read Aloud / TTS):** Każda odpowiedź asystenta posiada obok dymku wyraźną ikonę głośnika „Odsłuchaj wiadomość”.
   * **Etykieta i szacunek:** Zmiana promptu na formę grzecznościową: *„Dzień dobry Panie Stanisławie. W czym mogę pomóc?”*.
   * **Brak ukrytych działań:** Wyniki spraw urzędowych prezentowane są jako proste listy z dużymi obrysami, bez konieczności przewijania horyzontalnego.
4. **Dostępny Znak mObywatela i Alternatywy:**
   * Zwiększenie czasu ważności tokenu z 30 do **120 sekund** z widocznym, spokojnym paskiem postępu i przyciskiem **„Potrzebuję więcej czasu (+60 s)”**.
   * Wyraźny przycisk pod kamerą: **„Nie możesz zeskanować? Wpisz prosty kod 6-cyfrowy”**.

---

## 8. Bibliografia i Źródła

1. Główny Urząd Statystyczny (GUS), *Społeczeństwo informacyjne w Polsce w 2024 r.*, Warszawa 2024: https://stat.gov.pl/obszary-tematyczne/nauka-i-technika-spoleczenstwo-informacyjne/spoleczenstwo-informacyjne/spoleczenstwo-informacyjne-w-polsce-w-2024-roku,1,18.html
2. Główny Urząd Statystyczny (GUS), *Sytuacja osób starszych w Polsce w 2023 r.*, Warszawa 2024: https://stat.gov.pl/obszary-tematyczne/ludnosc/ludnosc/sytuacja-osob-starszych-w-polsce-w-2023-roku,37,4.html
3. Nielsen Norman Group (NN/g), *Usability for Senior Citizens*, Raluca Budiu: https://www.nngroup.com/articles/usability-for-senior-citizens/
4. Nielsen Norman Group (NN/g), *Mobile Usability for Older Adults*: https://www.nngroup.com/articles/mobile-accessibility-for-older-adults/
5. World Wide Web Consortium (W3C), *Web Content Accessibility Guidelines (WCAG) 2.2*, W3C Recommendation 05 October 2023: https://www.w3.org/TR/WCAG22/
6. World Wide Web Consortium (W3C WAI), *Older Users and Web Accessibility (WAI-AGE Project)*: https://www.w3.org/WAI/older-users/
7. World Wide Web Consortium (W3C WAI), *Guidance on Applying WCAG 2.2 to Mobile*: https://www.w3.org/WAI/standards-guidelines/mobile/
8. Sejm Rzeczypospolitej Polskiej, *Ustawa z dnia 4 kwietnia 2019 r. o dostępności cyfrowej stron internetowych i aplikacji mobilnych podmiotów publicznych* (Dz.U. 2019 poz. 848): https://isap.sejm.gov.pl/isap.nsf/DocDetails.xsp?id=WDU20190000848
9. Sejm Rzeczypospolitej Polskiej, *Ustawa z dnia 26 kwietnia 2024 r. o zapewnianiu spełniania wymagań dostępności niektórych produktów i usług przez podmioty gospodarcze* (Dz.U. 2024 poz. 731): https://isap.sejm.gov.pl/isap.nsf/DocDetails.xsp?id=WDU20240000731
10. Ministerstwo Cyfryzacji / Portal gov.pl, *Standardy dostępności cyfrowej i prostego języka*: https://www.gov.pl/web/dostepnosc-cyfrowa oraz https://www.gov.pl/web/prosty-jezyk
11. Pracownia Prostej Polszczyzny / Jasnopis, *Uniwersalny Standard Prostego Języka* (ogłoszony 29.10.2024): https://jasnopis.pl/
12. MDN Web Docs, *ARIA: log role & live regions*: https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Roles/log_role
13. W3C WAI-ARIA Authoring Practices Guide (APG), *Chatbot / Conversation Pattern*: https://www.w3.org/WAI/ARIA/apg/patterns/
