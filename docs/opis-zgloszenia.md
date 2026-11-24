Najpierw sprawa, AI jako skrót: mObywatel dla każdego, także dla osób, które nie wiedzą, jak napisać pytanie do czatu.

Oryginalny prototyp stawia rozmowę z asystentem w centrum. Tymczasem 39% dorosłych Polaków ma poważne trudności z rozumieniem tekstu (PIAAC 2023), a z narzędzi AI korzysta 72% osób w wieku 16–24, ale tylko 9% w wieku 65–74 (GUS 2026). W 500 najnowszych recenzjach mObywatela w App Store asystent AI pojawia się raz. Dlatego uprościliśmy interfejs: każda pozycja ma jedną główną akcję, a dodatkowe czynności są w menu „⋯”.

Co działa lepiej:
1. Prawdziwe dane w scenariuszach. W oryginale 12 z 12 kafelków u Ewy, Jana i Kacpra otwierało dane Marty. Teraz informacje i terminy odpowiadają wybranej osobie.
2. Sprawy bez pisania. Katalog pokazuje 6 najczęstszych spraw, ma wyszukiwanie z synonimami i literówkami oraz dobiera zestaw do wybranej osoby. Pozostałe sprawy można znaleźć przez wyszukiwarkę.
3. Ekran główny pokazuje dokumenty i jedną kartę „Dziś”, bez powielonych terminów. Puste sekcje są ukryte.
4. Karta potwierdzenia pokazuje najważniejsze informacje, a szczegóły są zwinięte. „Cofnij” pozostaje na karcie wyniku; rutynowe działania nie wymagają dodatkowych potwierdzeń. Przed podpisaniem pisma użytkownik widzi jedną kartę z projektem odpowiedzi.
5. Asystent ma jeden nagłówek i krótkie wprowadzenie na jednym ekranie. Odpowiedzi pokazują źródło. Pomoc jest dostępna w rozmowie, a w Widoku prostym można wybrać „Zadzwoń po pomoc”. Awaria modelu jest jasno opisana, a tryb skryptowy działa bez kluczy API.
6. Widok prosty ma 4 duże kafelki i nie ma dolnego paska. Stanisław, 72-letni emeryt z województwa świętokrzyskiego, ma e-recepty, legitymację emeryta i decyzję z ZUS.
7. Ewa może pomagać mamie w sprawach recept i ZUS. Przełączenie z powrotem na własny profil resetuje pomoc bliskiej osobie.
8. Zakładka „Ustawienia” (dawniej „Moje dane”) zaczyna się od karty osoby i skrótu „Kto sprawdzał moje dane”, a infolinia jest w grupie „Pomoc i kontakt”. Panel „Pokaż prototyp” poza ekranem telefonu pozwala przełączać osoby i układ dokumentów.
9. Interfejs ma polskie, angielskie i ukraińskie tłumaczenia, obsługuje klawiaturę i czytniki ekranu z właściwym fokusem, duży tekst, ekrany od 320 px i tryb ciemny.

Prototyp działa w przeglądarce bez logowania i bez kluczy API, dla pięciu osób. Docker uruchamia się poleceniem `docker compose up --build` w katalogu głównym; aplikacja jest dostępna pod `http://localhost:2115/`. Przy skonfigurowanych kluczach API port należy ograniczyć do `127.0.0.1:2115`.

Każdą decyzję opisują cztery raporty z badań ze źródłami (GUS, IBE, KE, W3C, GDS i recenzje sklepów) w katalogu docs/research. Polskie modele Bielik i PLLuM są opcjonalnym zestawem; dane osobowe są anonimizowane przed wysłaniem do modelu.
