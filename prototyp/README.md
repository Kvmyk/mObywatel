# mObywatel.ai: pełna wersja prototypu do uruchomienia u siebie

To klikalny prototyp aplikacji, w którym sprawy i dokumenty są dostępne z interfejsu, a asystent AI jest dodatkowym sposobem ich obsługi. Każdy element ma jedną główną akcję i menu „⋯”; karta potwierdzenia pokazuje najważniejsze informacje, a szczegóły można rozwinąć.
Tryb skryptowy z gotowymi scenariuszami działa bez kluczy API; po ich dodaniu można włączyć asystenta, rozpoznawanie i syntezę mowy. Aplikacja ma katalog 6 najczęstszych spraw z wyszukiwaniem synonimów i literówek, jedną kartę „Dziś”, Widok prosty z 4 kafelkami oraz panel pokazu poza ekranem telefonu.

**Ważne:** to prototyp z fikcyjnymi danymi (osoby, numery PESEL, dokumenty, pojazdy i płatności są zmyślone).
To nie jest usługa administracji publicznej ani aplikacja mObywatel, nie łączy się z żadnym rejestrem państwowym
i nie wolno w nim wpisywać prawdziwych danych osobowych. Teksty z kart usług gov.pl i biznes.gov.pl w katalogu
`serwer/wiedza/` to kopia publicznych stron z dnia ich pobrania, mogą być nieaktualne.

## Co jest w paczce

- `serwer/`: serwer HTTP w Pythonie (sama biblioteka standardowa, bez `pip install`), asystent, narzędzia, fikcyjne dane.
  - `serwer/i18n/`: słowniki interfejsu; prototyp udostępnia polski, angielski i ukraiński,
  - `serwer/glosariusz/`: słowniczek dla tłumaczenia rozmowy z asystentem,
  - `serwer/wiedza/`: baza wiedzy z kart usług gov.pl (wyszukiwanie lokalne, bez sieci).
- `mockup/`: front aplikacji (HTML, CSS, JavaScript, grafiki).
- `Dockerfile`, `docker-compose.yml`, `.env.example`.

Interfejs obsługuje klawiaturę i czytniki ekranu z zarządzaniem fokusem, duży tekst, szerokość ekranu od 320 px oraz tryb ciemny. Przełączanie osoby i układu dokumentów odbywa się w panelu „Pokaż prototyp” poza ekranem telefonu.

## Wymagania

- Python 3.9 lub nowszy (Linux, macOS albo Windows), bez dodatkowych bibliotek, albo Docker.
- Przeglądarka. Głos wymaga dostępu do mikrofonu, a przeglądarki dają go tylko pod adresem `localhost`/`127.0.0.1` albo przez HTTPS.
- Klucze API (patrz niżej). Wywołania modeli są płatne według cennika dostawcy i obciążają Twoje konto.

## Klucze API: co jest obowiązkowe, a co opcjonalne

| Zmienna | Czy potrzebna | Do czego |
|---|---|---|
| `OPENAI_API_KEY` | opcjonalna | asystent (`PROVIDER=openai`), rozpoznawanie i synteza mowy, tłumaczenie rozmowy na inne języki |
| `ELEVENLABS_API_KEY` | opcjonalna | lepszy polski głos i rozpoznawanie mowy; bez klucza albo po błędzie serwer używa OpenAI |
| `ANTHROPIC_API_KEY` | opcjonalna | asystent na modelu Claude (`PROVIDER=anthropic`) |
| `MODEL_API_KEY` | opcjonalna | klucz do API zgodnego z OpenAI (`PROVIDER=zgodny`), jeśli serwer modelu go wymaga |

Co działa bez kluczy:

- **Bez żadnego klucza** aplikacja uruchamia się w trybie skryptowym: gotowe scenariusze bez połączenia z modelem i bez głosu. To ustawienie domyślne.
- **Tylko `OPENAI_API_KEY`**: wszystko (asystent, głos, tłumaczenie rozmowy).
- **Tylko `ANTHROPIC_API_KEY` z `PROVIDER=anthropic`**: asystent działa po polsku, ale bez głosu i bez tłumaczenia rozmowy na inne języki (interfejs dalej jest tłumaczony ze słowników).
- **Tylko model zgodny z OpenAI (`PROVIDER=zgodny`)**: jak wyżej, asystent tak, głos i tłumaczenie rozmowy nie.

Na macOS, gdy zmiennej nie ma, serwer próbuje jeszcze odczytać klucz z pęku kluczy (pozycje `openai_api_key`,
`elevenlabs_api_key`, `anthropic_api_key`). Na Linuksie i w Dockerze liczą się tylko zmienne środowiskowe.

## Uruchomienie lokalne

```bash
cd mobywatel-ai
export OPENAI_API_KEY="..."          # Twój klucz; pozostałe zmienne opcjonalnie
python3 serwer/server.py             # albo: python3 serwer/server.py 8080
```

Otwórz http://127.0.0.1:8790/aplikacja (adres `/` też pokazuje aplikację, `/komputer` to ekran „komputera” do przekazywania danych znakiem).

Możesz też trzymać ustawienia w pliku: `cp .env.example .env`, uzupełnij i uruchom `set -a; . ./.env; set +a; python3 serwer/server.py`.

## Uruchomienie w Dockerze

Uruchom polecenie w katalogu głównym repozytorium.

```bash
docker compose up --build
```

Otwórz [http://localhost:2115/aplikacja](http://localhost:2115/aplikacja). Do trybu demo wystarczy samo polecenie powyżej. Jeśli potrzebujesz AI, skopiuj `prototyp/.env.example` do `prototyp/.env`, uzupełnij klucze i ustaw `MOBYWATEL_PORT=127.0.0.1:2115` przed uruchomieniem.

## Ustawienia (zmienne środowiskowe)

| Zmienna | Domyślnie | Opis |
|---|---|---|
| `PROVIDER` | `openai` | dostawca modelu rozmowy: `openai`, `anthropic` albo `zgodny` |
| `OPENAI_MODEL` | `gpt-6-luna` | model asystenta przy `PROVIDER=openai` (API Responses) |
| `OPENAI_TIER`, `OPENAI_EFFORT` | `fast`, `low` | poziom usługi i wysiłek rozumowania; gdy konto ich nie obsługuje, serwer ponawia zapytanie bez nich |
| `MODEL` | | model asystenta przy `PROVIDER=zgodny` (wymagany) albo pierwszy model do wypróbowania przy `PROVIDER=anthropic` |
| `OPENAI_BASE_URL` | `https://api.openai.com/v1` | adres API zgodnego z OpenAI przy `PROVIDER=zgodny` |
| `MODEL_MAX_TOKENS`, `MODEL_TIMEOUT` | `1500`, `120` | limit długości odpowiedzi i czas oczekiwania (s) przy `PROVIDER=zgodny` |
| `TLUMACZ_MODEL` | `gpt-6-luna` | model OpenAI do tłumaczenia rozmowy na język interfejsu |
| `STT_MODEL`, `TTS_MODEL`, `TTS_VOICE` | `gpt-4o-mini-transcribe`, `gpt-4o-mini-tts`, `coral` | mowa przez OpenAI |
| `EL_VOICE`, `EL_TTS_MODEL`, `EL_STT_MODEL` | głos z biblioteki ElevenLabs, `eleven_flash_v2_5`, `scribe_v2` | mowa przez ElevenLabs; wybrany głos może wymagać płatnego planu, wtedy ustaw własny `EL_VOICE` |
| `HOST`, `PORT` | `127.0.0.1`, `8790` | adres i port serwera (w Dockerze `HOST=0.0.0.0`) |
| `AGENT_LOG` | `serwer/agent.log` | plik dziennika |

Nazwy modeli mogą się zmieniać u dostawców: jeśli domyślny model nie jest dostępny na Twoim koncie, ustaw własny.

## Polskie modele (Bielik, PLLuM i inne)

Asystenta można podpiąć do dowolnego API zgodnego z OpenAI Chat Completions (`/v1/chat/completions`), na przykład
do polskiego modelu uruchomionego lokalnie (vLLM, Ollama) albo u dostawcy chmurowego:

```bash
export PROVIDER=zgodny
export OPENAI_BASE_URL="http://127.0.0.1:8000/v1"   # adres serwera modelu (wzór; vLLM domyślnie: port 8000, Ollama: http://127.0.0.1:11434/v1)
export MODEL="<nazwa-modelu-na-tym-serwerze>"
export MODEL_API_KEY="..."                         # tylko jeśli serwer wymaga klucza
python3 serwer/server.py
```

W Dockerze serwer modelu działający na Twoim komputerze jest pod adresem `http://host.docker.internal:<port>/v1`.

Zastrzeżenia, zanim zaczniesz:

- Asystent działa przez **wywoływanie narzędzi** (tool calling): ma do dyspozycji kilkadziesiąt narzędzi i sam decyduje, które wywołać.
  Model i serwer muszą to obsługiwać (w vLLM trzeba włączyć automatyczny wybór narzędzi i parser wywołań właściwy dla modelu, zgodnie z dokumentacją).
  Model bez tej obsługi będzie tylko rozmawiał, bez sprawdzania danych i bez załatwiania spraw.
- Opisy narzędzi i instrukcje zajmują sporo kontekstu (kilkanaście tysięcy tokenów), więc model potrzebuje odpowiednio dużego okna kontekstu.
- Instrukcje i narzędzia były dopracowywane pod modele OpenAI i Anthropic. Na innych modelach jakość rozmów,
  trafność wyboru narzędzi i polszczyzna mogą być wyraźnie inne, w obie strony.
- Przy `PROVIDER=zgodny` przez wskazane API idzie tylko rozmowa z asystentem. Głos i tłumaczenie rozmowy dalej korzystają z OpenAI,
  jeśli podasz `OPENAI_API_KEY`, a bez tego klucza są wyłączone.

### Gotowy zestaw: PLLuM odpowiada z kart gov.pl, Bielik wywołuje narzędzia

Podział ról odpowiada temu, co każdy model robi najlepiej:

- **Bielik 11B v3.1** prowadzi rozmowę i wywołuje narzędzia. Ta wersja ma wywoływanie funkcji, ustrukturyzowane wyjście i tryb rozumowania, a w zadaniach z narzędziami sprawdzano ją na τ²-bench ([Cyfronet AGH, 10.11.2026](https://www.cyfronet.pl/pl/news/2026/premiera-bielika-3-1); model: [speakleash/Bielik-11B-v3.1-Instruct](https://huggingface.co/speakleash/Bielik-11B-v3.1-Instruct), licencja Apache 2.0).
- **PLLuM** odpowiada na pytania „jak to załatwić” wyłącznie na podstawie kart usług z gov.pl (RAG), tak jak oficjalny Wirtualny asystent w mObywatelu ([gov.pl, 30.12.2025](https://www.gov.pl/web/cyfryzacja/nowa-usluga-w-mobywatelu-wirtualny-asystent-ulatwi-korzystanie-z-uslug-publicznych); model: [CYFRAGOVPL/PLLuM-12B-chat-2512](https://huggingface.co/CYFRAGOVPL/PLLuM-12B-chat-2512)).
  Gdy Bielik wywoła narzędzie `karta_uslugi`, serwer znajduje karty w lokalnej bazie wiedzy, PLLuM streszcza je w kilku zdaniach, a Bielik dostaje to streszczenie razem z kartami (`serwer/dane.py`, `serwer/agent.py`: `odpowiedz_z_wiedzy`).

```bash
# 1. Bielik: rozmowa i narzędzia (vLLM, port 8000). Parser wywołań narzędzi dobierz według karty modelu i dokumentacji vLLM.
vllm serve speakleash/Bielik-11B-v3.1-Instruct --port 8000 --enable-auto-tool-choice --tool-call-parser <parser>
# 2. PLLuM: odpowiedzi z kart gov.pl (bez narzędzi, port 8001)
vllm serve CYFRAGOVPL/PLLuM-12B-chat-2512 --port 8001

# 3. Serwer prototypu
export PROVIDER=zgodny
export OPENAI_BASE_URL="http://127.0.0.1:8000/v1"
export MODEL="speakleash/Bielik-11B-v3.1-Instruct"
export WIEDZA_MODEL="CYFRAGOVPL/PLLuM-12B-chat-2512"
export WIEDZA_BASE_URL="http://127.0.0.1:8001/v1"   # bez tej zmiennej PLLuM jest szukany pod adresem z OPENAI_BASE_URL
python3 serwer/server.py
```

| Zmienna | Domyślnie | Opis |
|---|---|---|
| `WIEDZA_MODEL` | (brak) | model, który streszcza karty gov.pl dla głównego modelu; bez tej zmiennej główny model czyta karty sam |
| `WIEDZA_BASE_URL`, `WIEDZA_API_KEY` | `OPENAI_BASE_URL`, `MODEL_API_KEY` | adres i klucz API zgodnego z OpenAI dla `WIEDZA_MODEL` |
| `ANONIMIZUJ` | `1` przy `PROVIDER=zgodny` | zamiana danych osobowych na znaczniki przed wysłaniem do modelu (patrz niżej) |

Co widać w aplikacji: `/api/health` zwraca `model_pl` i `wiedza_model_pl` („Bielik”, „PLLuM”), a źródło pod odpowiedzią wskazuje model, który jej udzielił (`mockup/asystent-info.js`). Etykieta jest też wymogiem przejrzystości: od 2.08.2026 art. 50 AI Act
wymaga, żeby od pierwszej rozmowy było jasne, że odpowiada AI ([Komisja Europejska, FAQ](https://digital-strategy.ec.europa.eu/en/faqs/transparency-obligations-under-article-50-ai-act)).

### Anonimizacja danych osobowych przed modelem

Przy `PROVIDER=zgodny` (domyślnie `ANONIMIZUJ=1`) serwer, zanim wyśle rozmowę do modelu, zamienia numery PESEL, numery dowodów, kont bankowych,
telefonów i adresy e-mail na znaczniki (`[PESEL_1]`, `[DOWOD_1]`…). Po odpowiedzi wstawia prawdziwe wartości z powrotem, także w argumentach
wywołań narzędzi, więc rejestry dostają prawdziwy PESEL, a model go nie widzi (`serwer/agent.py`: `anonimizuj`, `przywroc`). Tak samo robi
ukraiński asystent Diia.AI: model pracuje na znacznikach, a dane wstawia z powrotem bezpieczny backend
([Interoperable Europe, opis Diia.AI](https://interoperable-europe.ec.europa.eu/collection/public-sector-tech-watch/diiaai-ukraines-national-ai-agent-government-services)).
Ograniczenia: wzorce łapią numery w typowym zapisie. Imion, nazwisk i adresów serwer nie maskuje, bo asystent musi ich używać. Dziennik `serwer/agent.log`
zapisuje rozmowę w postaci sprzed anonimizacji.

## Bezpieczeństwo i prywatność

- Serwer nie ma logowania ani limitów. Każdy, kto dostanie się do jego adresu, korzysta z Twoich kluczy API.
  Przy uruchomieniu bez Dockera serwer domyślnie słucha na `127.0.0.1`. W Docker Compose z kluczami API publikuj port tylko lokalnie, ustawiając `MOBYWATEL_PORT=127.0.0.1:2115`.
- Serwer zapisuje dziennik (`serwer/agent.log`): wiadomości wpisane do asystenta, rozpoznany tekst nagrań, użyte narzędzia i czasy odpowiedzi.
  Nagrania głosu nie są zapisywane na dysku, ale trafiają do dostawcy rozpoznawania mowy.
- Treść rozmów trafia do wybranego dostawcy modelu na jego zasadach.

## Licencja

Kod prototypu (pliki `.py`, `.js`, `.html`, `.css`, słowniki interfejsu i pliki konfiguracyjne) jest udostępniony na licencji MIT.
Pełny tekst jest w pliku `LICENSE`. Możesz go używać, zmieniać i rozpowszechniać, także komercyjnie,
pod warunkiem zachowania informacji o autorze i treści licencji.

Licencja MIT nie obejmuje:
- godła Rzeczypospolitej Polskiej, nazwy, logo i oznaczeń mObywatela ani wyglądu dokumentów
  (m.in. `mockup/assets/icon-mobywatel.svg`, `logo-mobywatel*`, `card-*`, `strip-*`, `mdowod-ekran.png`).
  Są w prototypie wyłącznie w celach pokazowych, a ich użycie podlega odrębnym przepisom i prawom ich właścicieli;
- zdjęć osób z pokazu (`mockup/assets/foto-*.jpg`);
- opisów usług w `serwer/wiedza/`, które pochodzą z serwisu gov.pl. Przy ich ponownym wykorzystaniu sprawdź warunki podane na gov.pl.

Osoby i dane w prototypie są fikcyjne. Projekt nie jest usługą administracji publicznej ani oficjalną aplikacją mObywatel.
