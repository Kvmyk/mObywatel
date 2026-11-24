/* ---------- osoby demonstracyjne (fikcyjne): dokumenty w portfelu, przypomnienia i dane do przekazania ----------
   Wybór: ?osoba=jan w adresie albo w menu „Układ dokumentów”. Zapamiętywane w tej przeglądarce.
   Terminy liczymy od dzisiaj (dPlus), żeby pokaz zawsze wyglądał aktualnie.
   Kafelek (tiles): k = nazwa scenariusza w scenarios.js (S[k]), dane = dane tej osoby dla scenariusza, termin = data ISO (RRRR-MM-DD). */
function dPlus(n){const d=new Date();d.setDate(d.getDate()+n);return d.toLocaleDateString('pl-PL',{day:'2-digit',month:'2-digit',year:'numeric'})}
function dIso(n){const d=new Date();d.setDate(d.getDate()+n);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
const dKr=n=>dPlus(n).slice(0,5);
const zaDni=n=>n<=0?'dziś':n===1?'jutro':'za '+n+' dni';
const ROK_BIEZ=new Date().getFullYear();
const MIES_POPRZ=['grudzień','styczeń','luty','marzec','kwiecień','maj','czerwiec','lipiec','sierpień','wrzesień','październik','listopad'][new Date().getMonth()];

const OSOBY={
 marta:{id:'marta',plec:'K',imie:'Marta',nazwisko:'Kowalska',wolacz:'Marto',opis:'Warszawa, 35 lat, mama trójki dzieci',
  miasto:'Warszawa',urzad:'Urząd Dzielnicy Mokotów',partner:'Tomasz Kowalski',
  docs:[
   {id:'dowod',name:'mDowód',img:'assets/card-mdowod-bez.png',strip:'assets/strip-mdowod.png',sub:'Dowód ważny do 20.05.2031',photo:1,holder:'MARTA KOWALSKA',line:'PESEL 91071427765',f:[['PESEL','91071427765'],['Data urodzenia','14.07.1991'],['Dowód osobisty','ABC 123456'],['Dowód ważny do','20.05.2031']],rows:[['Imię','Marta'],['Nazwisko','Kowalska'],['PESEL','91071427765'],['Data urodzenia','14.07.1991'],['Dowód osobisty','ABC 123456, ważny do 20.05.2031']],screen:'assets/mdowod-ekran.png',wazny:'20.05.2031'},
   {id:'kdr',name:'Karta Dużej Rodziny',img:'assets/card-kdr-bez.png',strip:'assets/strip-kdr.png',sub:'Ważna bezterminowo',photo:1,holder:'MARTA KOWALSKA',line:'Nr KDR 2024/118 554',f:[['Nr karty','2024/118 554'],['Ważna','bezterminowo'],['PESEL','91071427765']],rows:[['Posiadaczka','Marta Kowalska'],['PESEL','91071427765'],['Numer karty','KDR 2024/118 554'],['Ważna','bezterminowo (rodzic)']]},
   {id:'pj',name:'mPrawo jazdy',img:'assets/card-prawo-jazdy-bez.png',strip:'assets/strip-prawo-jazdy.png',sub:'Kat. B, 5 pkt karnych',photo:1,holder:'MARTA KOWALSKA',line:'Kategoria B, nr 01234/20/1465',f:[['Kategorie','B'],['Ważne do','30.06.2035'],['Nr blankietu','01234/20/1465'],['Punkty karne','5']],rows:[['Numer blankietu','01234/20/1465'],['Kategorie','B'],['Ważne do','30.06.2035'],['Punkty karne','5']],
    punkty:{ile:5,limit:24,wykroczenie:'prędkość +21–25 km/h, '+dPlus(-190),wygasaja:dPlus(175)}},
   {id:'auto',name:'Moje pojazdy',img:'assets/card-pojazdy-bez.png',strip:'assets/strip-pojazdy.png',sub:'Toyota Corolla, WX 4521K',alert:'OC '+zaDni(11),plate:'WX 4521K',model:'Toyota Corolla',kolor:'srebrny',holder:'TOYOTA COROLLA 1.8 HYBRID',who:'Toyota Corolla 1.8 Hybrid',line:'OC do '+dPlus(11)+', badanie do '+dPlus(170),f:[['OC do',dPlus(11)],['Badanie do',dPlus(170)]],rows:[['Pojazd','Toyota Corolla 1.8 Hybrid, 2021'],['Nr rejestracyjny','WX 4521K'],['Kolor','srebrny'],['OC','Warta, do '+dPlus(11)],['Badanie techniczne','do '+dPlus(170)],['Ostatni odczyt licznika','58 210 km']]}
  ],
  tiles:[
   {i:'mail',h:'Pismo z Urzędu Skarbowego',d:'Odpowiedź do '+dKr(5),k:'letter',u:1,termin:dIso(5),s:'Wezwanie do wyjaśnień w sprawie ulgi termomodernizacyjnej',q:'Co jest w piśmie z Urzędu Skarbowego?',
    dane:{nadawca:'Urząd Skarbowy Warszawa-Mokotów',tytul:'Wezwanie do złożenia wyjaśnień',odebrane:dPlus(-2),dni:5,
     tresc:'Urząd prosi o faktury, które potwierdzają ulgę termomodernizacyjną z zeznania PIT-37 za '+(ROK_BIEZ-1)+' r. za dom przy ul. Kwiatowej 12.',
     pliki:'3 faktury za docieplenie z '+(ROK_BIEZ-1)+' r.',zalaczniki:'3 faktury (PDF)',
     szkic:'W odpowiedzi na wezwanie z dnia '+dPlus(-3)+' przekazuję faktury za termomodernizację domu przy ul. Kwiatowej 12, objęte ulgą w zeznaniu PIT-37 za '+(ROK_BIEZ-1)+' r.<br><br>Załączniki: FV '+(ROK_BIEZ-1)+'/03/118, FV '+(ROK_BIEZ-1)+'/04/022, FV '+(ROK_BIEZ-1)+'/05/301.'}},
   {i:'car',h:'Koniec okresu OC Toyoty',d:zaDni(11)+', '+dKr(11),k:'oc',u:1,termin:dIso(11),s:'Warta, umowa zwykle przedłuża się sama, jeśli jej nie wypowiesz',q:'Kiedy kończy się OC Toyoty i co mam zrobić?',
    dane:{pojazd:'Toyota Corolla',nr:'WX 4521K',kolor:'srebrny',ubezp:'Warta',dni:11}},
   {i:'coin',h:'Podatek od nieruchomości',d:'210 zł do '+dKr(25),k:'pay',termin:dIso(25),s:'Ostatnia rata za '+ROK_BIEZ+', Urząd m.st. Warszawy',q:'Chcę zapłacić podatek od nieruchomości',
    dane:{tytul:'Podatek od nieruchomości',rata:'ostatnia rata za '+ROK_BIEZ,kwota:'210,00 zł',kwotaKr:'210 zł',dni:25,organ:'Urząd m.st. Warszawy',metoda:'Apple Pay'}}
  ],
  moje:{imie_nazwisko:'Marta Kowalska',data_urodzenia:'14.07.1991',pesel:'91071427765',dowod:'ABC 123456, ważny do 20.05.2031',nr_dowodu:'ABC 123456',
   pelnoletnosc:'tak, ukończone 18 lat',prawo_jazdy:'kat. B, ważne do 30.06.2035',pojazd:'Toyota Corolla, WX 4521K',pojazd_model:'Toyota Corolla',pojazd_kolor:'srebrny',oc:'Warta, polisa 908 123 456 789',adres:'ul. Kwiatowa 12, Warszawa'},
  sugg:[['Zgubiłam portfel','zastrzeżenie dokumentów'],['Miałam stłuczkę','oświadczenie bez druku'],['Kupuję używane auto','historia, OC i umowa'],['Urodziło nam się dziecko','zgłoszenie do USC'],['Dostałam dziwnego SMS-a','sprawdzę i zgłoszę']],
  ask:{dowod:'Kiedy mój dowód traci ważność?',pj:'Ile mam punktów karnych?',auto:'Kiedy kończy się OC?',kdr:'Gdzie mogę użyć Karty Dużej Rodziny?'}
 },
 jan:{id:'jan',plec:'M',imie:'Jan',nazwisko:'Wiśniewski',wolacz:'Janie',opis:'Kraków, 43 lata, własna firma, troje dzieci',
  miasto:'Kraków',urzad:'Urząd Miasta Krakowa',partner:'Anna Wiśniewska',
  dzieci:[{imie:'Igor',wiek:9,paszport:dPlus(40)},{imie:'Ola',wiek:12,paszport:dPlus(1400)},{imie:'Staś',wiek:4,paszport:null}],
  docs:[
   {id:'dowod',name:'mDowód',img:'assets/card-mdowod-bez.png',strip:'assets/strip-mdowod.png',sub:'Dowód ważny do 20.05.2030',photo:1,holder:'JAN WIŚNIEWSKI',line:'PESEL 83051203455',f:[['PESEL','83051203455'],['Data urodzenia','12.05.1983'],['Dowód osobisty','CDE 778812'],['Dowód ważny do','20.05.2030']],rows:[['Imię','Jan'],['Nazwisko','Wiśniewski'],['PESEL','83051203455'],['Data urodzenia','12.05.1983'],['Dowód osobisty','CDE 778812, ważny do 20.05.2030']],wazny:'20.05.2030'},
   {id:'kdr',name:'Karta Dużej Rodziny',img:'assets/card-kdr-bez.png',strip:'assets/strip-kdr.png',sub:'Ważna bezterminowo',photo:1,holder:'JAN WIŚNIEWSKI',line:'Nr KDR 2021/044 117',f:[['Nr karty','2021/044 117'],['Ważna','bezterminowo'],['PESEL','83051203455']],rows:[['Posiadacz','Jan Wiśniewski'],['PESEL','83051203455'],['Numer karty','KDR 2021/044 117'],['Ważna','bezterminowo (rodzic)']]},
   {id:'pj',name:'mPrawo jazdy',img:'assets/card-prawo-jazdy-bez.png',strip:'assets/strip-prawo-jazdy.png',sub:'Kat. B, C, bez punktów',photo:1,holder:'JAN WIŚNIEWSKI',line:'Kategorie B, C, nr 00871/12/1261',f:[['Kategorie','B, C'],['Ważne do','30.09.2033'],['Nr blankietu','00871/12/1261'],['Punkty karne','0']],rows:[['Numer blankietu','00871/12/1261'],['Kategorie','B, C'],['Ważne do','30.09.2033'],['Punkty karne','0']],
    punkty:{ile:0,limit:24}},
   {id:'auto',name:'Moje pojazdy',img:'assets/card-pojazdy-bez.png',strip:'assets/strip-pojazdy.png',sub:'Skoda Octavia i VW Transporter',alert:'OC Transportera '+zaDni(16),plate:'KR 7G210',model:'Skoda Octavia Combi',kolor:'granatowy',holder:'SKODA OCTAVIA COMBI 2.0 TDI',who:'Skoda Octavia Combi, VW Transporter',line:'2 pojazdy, OC Transportera do '+dPlus(16),f:[['OC do',dPlus(120)],['Badanie do',dPlus(60)]],
    more:[{plate:'KR 2M884',model:'Volkswagen Transporter',kolor:'biały',holder:'VOLKSWAGEN TRANSPORTER T6.1',
     f:[['OC do',dPlus(16)],['Badanie','Brak danych']],
     rows:[['Pojazd','Volkswagen Transporter T6.1'],['Nr rejestracyjny','KR 2M884'],['Użytkowanie','Leasing'],['OC','Allianz, do '+dPlus(16)],['Badanie techniczne','Brak danych w pokazie']]}],
    rows:[['Pojazd','Skoda Octavia Combi 2.0 TDI, 2020'],['Nr rejestracyjny','KR 7G210'],['OC','PZU, do '+dPlus(120)],['Badanie techniczne','do '+dPlus(60)]]}
  ],
  tiles:[
   {i:'mail',h:'Wyjaśnienia VAT dla urzędu',d:'Odpowiedź do '+dKr(7),k:'letter',u:1,termin:dIso(7),s:'Czynności sprawdzające JPK_V7M, US Kraków-Podgórze',q:'Co chce ode mnie Urząd Skarbowy?',
    dane:{nadawca:'Urząd Skarbowy Kraków-Podgórze',tytul:'Czynności sprawdzające JPK_V7M',odebrane:dPlus(-7),dni:7,
     tresc:'Urząd prosi o wyjaśnienie różnicy w podatku naliczonym w pliku JPK_V7M za '+MIES_POPRZ+' i o kopie 2 faktur zakupowych od firmy Bud-Mat z Wieliczki.',
     pliki:'2 faktury zakupowe od Bud-Mat',zalaczniki:'2 faktury (PDF)',
     szkic:'W odpowiedzi na pismo w sprawie JPK_V7M za '+MIES_POPRZ+' wyjaśniam, że różnica wynika z faktury korygującej od Bud-Mat. Przekazuję kopie obu faktur.<br><br>Załączniki: FV 412/'+ROK_BIEZ+', FK 18/'+ROK_BIEZ+'.'}},
   {i:'car',h:'Koniec okresu OC Transportera',d:zaDni(16)+', '+dKr(16),k:'oc',u:1,termin:dIso(16),s:'Allianz, auto w leasingu, OC uzgodnij z VW Leasing',q:'Kończy się OC Transportera, co mam zrobić?',
    dane:{pojazd:'Volkswagen Transporter',nr:'KR 2M884',kolor:'biały',ubezp:'Allianz',dni:16,
     uwaga:'Transporter jest w leasingu. OC zwykle zawiera leasingodawca (VW Leasing). Zapytaj go o przedłużenie, zanim kupisz polisę sam.'}},
   {i:'coin',h:'Składki ZUS za '+MIES_POPRZ,d:'1 926,76 zł do '+dKr(9),k:'pay',termin:dIso(9),s:'Składki społeczne i zdrowotna, mikrorachunek składkowy',q:'Ile mam do zapłaty w ZUS i kiedy?',
    dane:{tytul:'Składki ZUS za '+MIES_POPRZ,rata:'społeczne i zdrowotna',kwota:'1 926,76 zł',kwotaKr:'1 926,76 zł',dni:9,organ:'ZUS, Twój mikrorachunek składkowy',metoda:'BLIK',decyduje:'ZUS'}},
   {i:'coin',h:'Podatek od nieruchomości',d:'186 zł do '+dKr(25),k:'pay',termin:dIso(25),s:'Ostatnia rata za '+ROK_BIEZ+', Urząd Miasta Krakowa',q:'Jak zapłacić podatek od nieruchomości?',
    dane:{tytul:'Podatek od nieruchomości',rata:'ostatnia rata za '+ROK_BIEZ,kwota:'186,00 zł',kwotaKr:'186 zł',dni:25,organ:'Urząd Miasta Krakowa',metoda:'BLIK'}}
  ],
  moje:{imie_nazwisko:'Jan Wiśniewski',data_urodzenia:'12.05.1983',pesel:'83051203455',dowod:'CDE 778812, ważny do 20.05.2030',nr_dowodu:'CDE 778812',
   pelnoletnosc:'tak, ukończone 18 lat',prawo_jazdy:'kat. B, C, ważne do 30.09.2033',pojazd:'Skoda Octavia Combi, KR 7G210',pojazd_model:'Skoda Octavia Combi',pojazd_kolor:'granatowy',oc:'PZU, polisa 1021 448 120',adres:'ul. Wielicka 28 m. 15, Kraków'},
  sugg:[['Zgubiłem portfel','zastrzeżenie dokumentów'],['Co chce ode mnie Urząd Skarbowy?','pismo w sprawie VAT'],['Chcę na chwilę odblokować PESEL','kredyt na nowe auto'],['Jedziemy z dziećmi do Egiptu','paszport Igora i ostrzeżenia MSZ'],['Miałem stłuczkę','oświadczenie bez druku']],
  ask:{dowod:'Kiedy mój dowód traci ważność?',pj:'Ile mam punktów karnych?',auto:'Kiedy kończy się OC moich aut?',kdr:'Gdzie mogę użyć Karty Dużej Rodziny?'}
 },
 ewa:{id:'ewa',plec:'K',imie:'Ewa',nazwisko:'Nowak',wolacz:'Ewo',opis:'Lublin, 57 lat, nauczycielka, opiekuje się mamą',
  miasto:'Lublin',urzad:'Urząd Miasta Lublin',
  /* podopieczna: upoważnienie i dane mamy w bliscy.js */
  podopieczni:[{id:'mama',relacja:'mama',imie:'Halina',nazwisko:'Lis',plec:'K',wiek:81,pesel:'45011508424',adres:'ul. Zana 9 m. 12, Lublin',
   recepty:[{lek:'Polpril 5 mg, 28 tabletek',wazna:dPlus(18),kod:'5102',s:1},{lek:'Atoris 20 mg, 30 tabletek',wazna:dPlus(44),kod:'7741',s:1},{lek:'Nebilet 5 mg, 28 tabletek',wazna:dPlus(6),kod:'3390',s:0}],
   zus:{swiadczenie:'emerytura',kwota:'2 874,30 zł brutto',dodatek:'dodatek pielęgnacyjny 348,22 zł (przyznany po 75. urodzinach)',wyplata:'25. dnia miesiąca'}}],
  docs:[
   {id:'dowod',name:'mDowód',img:'assets/card-mdowod-bez.png',strip:'assets/strip-mdowod.png',sub:'Dowód ważny do '+dPlus(48),alert:'Ważny jeszcze 48 dni',photo:1,holder:'EWA NOWAK',line:'PESEL 69020312845',f:[['PESEL','69020312845'],['Data urodzenia','03.02.1969'],['Dowód osobisty','AXK 552190'],['Dowód ważny do',dPlus(48)]],rows:[['Imię','Ewa'],['Nazwisko','Nowak'],['PESEL','69020312845'],['Data urodzenia','03.02.1969'],['Dowód osobisty','AXK 552190, ważny do '+dPlus(48)]],wazny:dPlus(48),waznyDni:48},
   {id:'kdr',name:'Karta Dużej Rodziny',img:'assets/card-kdr-bez.png',strip:'assets/strip-kdr.png',sub:'Ważna bezterminowo',photo:1,holder:'EWA NOWAK',line:'Nr KDR 2019/302 881',f:[['Nr karty','2019/302 881'],['Ważna','bezterminowo'],['PESEL','69020312845']],rows:[['Posiadaczka','Ewa Nowak'],['PESEL','69020312845'],['Numer karty','KDR 2019/302 881'],['Ważna','bezterminowo (rodzic)']]},
   {id:'pj',name:'mPrawo jazdy',img:'assets/card-prawo-jazdy-bez.png',strip:'assets/strip-prawo-jazdy.png',sub:'Kat. B, bezterminowe',photo:1,holder:'EWA NOWAK',line:'Kategoria B, nr 03311/98/0663',f:[['Kategorie','B'],['Ważne','bezterminowo'],['Nr blankietu','03311/98/0663'],['Punkty karne','0']],rows:[['Numer blankietu','03311/98/0663'],['Kategorie','B'],['Ważne','bezterminowo, wymiana do 19.01.2033'],['Punkty karne','0']],
    punkty:{ile:0,limit:24},wymiana:'19.01.2033'},
   {id:'auto',name:'Moje pojazdy',img:'assets/card-pojazdy-bez.png',strip:'assets/strip-pojazdy.png',sub:'Fiat Panda, LU 5521P',alert:'Badanie '+zaDni(21),plate:'LU 5521P',model:'Fiat Panda',kolor:'czerwony',holder:'FIAT PANDA 1.2',who:'Fiat Panda 1.2',line:'Badanie do '+dPlus(21)+', OC do '+dPlus(205),f:[['OC do',dPlus(205)],['Badanie do',dPlus(21)]],rows:[['Pojazd','Fiat Panda 1.2, 2016'],['Nr rejestracyjny','LU 5521P'],['Kolor','czerwony'],['OC','Link4, do '+dPlus(205)],['Badanie techniczne','do '+dPlus(21)],['Ostatni odczyt licznika','88 140 km']]}
  ],
  tiles:[
   {i:'id',h:'Dowód traci ważność',d:dKr(48)+', '+zaDni(48),k:'renew',u:1,termin:dIso(48),s:'Wniosek złożysz tutaj, potem odciski palców w urzędzie do 30 dni',q:'Mój dowód traci ważność, co mam zrobić?',
    dane:{urzad:'Urząd Miasta Lublin',powod:'kończy się ważność'}},
   {i:'car',h:'Badanie techniczne Pandy',d:'Do '+dKr(21)+', '+zaDni(21),k:'badanie',u:1,termin:dIso(21),s:'Dowolna stacja kontroli pojazdów',q:'Kiedy mam badanie techniczne auta?',
    dane:{pojazd:'Fiat Panda',nr:'LU 5521P',kolor:'czerwony',dni:21,lpg:false}},
   {i:'coin',h:'Podatek od nieruchomości',d:'164 zł do '+dKr(25),k:'pay',termin:dIso(25),s:'Ostatnia rata za '+ROK_BIEZ+', Urząd Miasta Lublin, BLIK',q:'Chcę zapłacić podatek od nieruchomości',
    dane:{tytul:'Podatek od nieruchomości',rata:'ostatnia rata za '+ROK_BIEZ,kwota:'164,00 zł',kwotaKr:'164 zł',dni:25,organ:'Urząd Miasta Lublin',metoda:'BLIK'}},
   {i:'mail',h:'Informacja z ZUS o emeryturze',d:'Nowa wiadomość',k:'emerytura',s:'Wiek emerytalny 03.02.2029, wniosek złożysz od 04.01.2029',q:'Ile będę miała emerytury?',
    dane:{wiek:'03.02.2029',wniosekOd:'04.01.2029',prognoza:'ok. 3 050 zł brutto',stan:'stan konta na koniec '+(ROK_BIEZ-1)+' r.'}}
  ],
  moje:{imie_nazwisko:'Ewa Nowak',data_urodzenia:'03.02.1969',pesel:'69020312845',dowod:'AXK 552190, ważny do '+dPlus(48),nr_dowodu:'AXK 552190',
   pelnoletnosc:'tak, ukończone 18 lat',prawo_jazdy:'kat. B, bezterminowe',pojazd:'Fiat Panda, LU 5521P',pojazd_model:'Fiat Panda',pojazd_kolor:'czerwony',oc:'Link4, polisa L4 0071 226 908',adres:'ul. Narutowicza 18 m. 3, Lublin'},
  sugg:[['Mój dowód traci ważność','wniosek tutaj, odciski w urzędzie'],['Ile będę miała emerytury?','prognoza z ZUS'],['Jakie recepty ma moja mama?','pomoc bliskiej osobie, z jej zgodą'],['Dostałam dziwnego SMS-a','sprawdzę i zgłoszę'],['Zgubiłam portfel','zastrzeżenie dokumentów']],
  ask:{dowod:'Mój dowód traci ważność, co mam zrobić?',pj:'Kiedy muszę wymienić prawo jazdy?',auto:'Kiedy mam badanie techniczne?',kdr:'Gdzie mogę użyć Karty Dużej Rodziny?'}
 },
 kacper:{id:'kacper',plec:'M',imie:'Kacper',nazwisko:'Zieliński',wolacz:'Kacprze',opis:'Gdańsk, 20 lat, student, prawo jazdy od stycznia',
  miasto:'Gdańsk',urzad:'Urząd Miejski w Gdańsku',zameldowany:'Elbląg',
  docs:[
   {id:'dowod',name:'mDowód',img:'assets/card-mdowod-bez.png',strip:'assets/strip-mdowod.png',sub:'Dowód ważny do 02.04.2034',photo:1,holder:'KACPER ZIELIŃSKI',line:'PESEL 06232141719',f:[['PESEL','06232141719'],['Data urodzenia','21.03.2006'],['Dowód osobisty','DFT 220419'],['Dowód ważny do','02.04.2034']],rows:[['Imię','Kacper'],['Nazwisko','Zieliński'],['PESEL','06232141719'],['Data urodzenia','21.03.2006'],['Dowód osobisty','DFT 220419, ważny do 02.04.2034']],wazny:'02.04.2034'},
   {id:'leg',name:'mLegitymacja studencka',img:'assets/card-legitymacja-bez.png',strip:'assets/strip-legitymacja.png',sub:'Ważna do 31.03.'+(ROK_BIEZ+1),photo:1,holder:'KACPER ZIELIŃSKI',line:'Politechnika Gdańska, nr albumu 198442',f:[['Nr albumu','198442'],['Ważna do','31.03.'+(ROK_BIEZ+1)],['Uczelnia','PG'],['Ulga PKP','51%']],rows:[['Uczelnia','Politechnika Gdańska'],['Wydział','Elektroniki, Telekomunikacji i Informatyki'],['Numer albumu','198442'],['Ważna do','31.03.'+(ROK_BIEZ+1)]]},
   {id:'pj',name:'mPrawo jazdy',img:'assets/card-prawo-jazdy-bez.png',strip:'assets/strip-prawo-jazdy.png',sub:'Kat. B, okres próbny, 3 pkt',alert:'3 z 20 pkt',photo:1,holder:'KACPER ZIELIŃSKI',line:'Kategoria B, okres próbny do 14.01.2028',f:[['Kategorie','B'],['Okres próbny','do 14.01.2028'],['Nr blankietu','00512/26/2861'],['Punkty karne','3']],rows:[['Numer blankietu','00512/26/2861'],['Kategorie','B'],['Wydane','14.01.2026'],['Ważne do','Brak daty w pokazie'],['Okres próbny','do 14.01.2028'],['Limit punktów','20 do 14.01.2027, potem 24'],['Punkty karne','3']],
    punkty:{ile:3,limit:20,limitDo:'14.01.2027',wykroczenie:'prędkość +18 km/h, '+dPlus(-6),wygasaja:dPlus(359),proba:'W pierwszym roku po przekroczeniu 20 pkt starosta cofnie uprawnienia.'}},
   {id:'auto',name:'Moje pojazdy',img:'assets/card-pojazdy-bez.png',strip:'assets/strip-pojazdy.png',sub:'Volkswagen Golf, GD 8K113',plate:'GD 8K113',model:'Volkswagen Golf IV',kolor:'czarny',holder:'VOLKSWAGEN GOLF IV 1.4',who:'Volkswagen Golf IV 1.4',line:'OC do '+dPlus(72)+', badanie do '+dPlus(60),f:[['OC do',dPlus(72)],['Badanie do',dPlus(60)]],rows:[['Pojazd','Volkswagen Golf IV 1.4, 2003'],['Nr rejestracyjny','GD 8K113'],['Kolor','czarny'],['OC','Ergo Hestia, do '+dPlus(72)],['Badanie techniczne','do '+dPlus(60)],['Ostatni odczyt licznika','251 300 km']]}
  ],
  tiles:[
   {i:'coin',h:'Mandat do zapłaty',d:'200 zł do '+dKr(7),k:'pay',u:1,termin:dIso(7),s:'Prędkość +18 km/h, 3 punkty karne',q:'Jak zapłacić mandat?',
    dane:{tytul:'Mandat karny',rata:'prędkość +18 km/h, '+dPlus(-6),kwota:'200,00 zł',kwotaKr:'200 zł',dni:7,organ:'Pomorski Urząd Wojewódzki',metoda:'BLIK',
     uwaga:'Punkty karne (3) są już wpisane do CEPiK. Zapłata mandatu ich nie usuwa.'}},
   {i:'clock',h:'Punkty karne: 3 z 20',d:'Limit 20 pkt do 14.01.2027',k:'punkty',u:1,s:'W pierwszym roku po przekroczeniu 20 pkt starosta cofnie uprawnienia',q:'Ile mam punktów karnych i kiedy wygasną?'},
   {i:'mail',h:'Stypendium rektora',d:'Nowa decyzja',k:'letter',s:'1 100 zł miesięcznie od października',q:'Co jest w decyzji z Politechniki?',
    dane:{nadawca:'Politechnika Gdańska',tytul:'Decyzja o przyznaniu stypendium rektora',odebrane:dPlus(-1),informacyjne:true,
     tresc:'Uczelnia przyznała Ci stypendium rektora: 1 100 zł miesięcznie od października do czerwca. Pieniądze przyjdą na konto podane w systemie uczelni.',
     odwolanie:'Nic nie musisz robić. Jeśli się nie zgadzasz, możesz złożyć wniosek o ponowne rozpatrzenie w ciągu 14 dni.'}},
   {i:'doc',h:'Głosowanie w Gdańsku',d:'Wybory '+(ROK_BIEZ+1),k:'glosowanie',s:'Możesz na stałe przepisać się do obwodu w Gdańsku',q:'Jak zagłosować w Gdańsku, skoro jestem zameldowany w Elblągu?',
    dane:{miasto:'Gdańsk',zameldowany:'Elbląg',organ:'Prezydent Miasta Gdańska'}}
  ],
  moje:{imie_nazwisko:'Kacper Zieliński',data_urodzenia:'21.03.2006',pesel:'06232141719',dowod:'DFT 220419, ważny do 02.04.2034',nr_dowodu:'DFT 220419',
   pelnoletnosc:'tak, ukończone 18 lat',prawo_jazdy:'kat. B, okres próbny do 14.01.2028',pojazd:'Volkswagen Golf IV, GD 8K113',pojazd_model:'Volkswagen Golf IV',pojazd_kolor:'czarny',oc:'Ergo Hestia, polisa EH 330 128 774',adres:'ul. Grunwaldzka 102 m. 7, Gdańsk'},
  sugg:[['Dostałem mandat, ile mam punktów?','pierwszy rok, limit 20 pkt'],['Kupuję używane auto','historia, OC i umowa'],['Chcę głosować w Gdańsku','zmiana stałego obwodu'],['Zgubiłem portfel','zastrzeżenie dokumentów'],['Dostałem dziwnego SMS-a','sprawdzę i zgłoszę']],
  ask:{dowod:'Kiedy mój dowód traci ważność?',pj:'Ile mam punktów karnych?',auto:'Kiedy kończy się OC Golfa?',leg:'Jaką zniżkę na pociąg daje mi legitymacja?'}
 },
 /* senior: 72 lata, gmina wiejska w świętokrzyskim (najwyższy udział seniorów, GUS 2025); sylwetka zamiast zdjęcia */
 stanislaw:{id:'stanislaw',plec:'M',imie:'Stanisław',nazwisko:'Wójcik',wolacz:'Stanisławie',opis:'Bodzentyn, 72 lata, emeryt, wdowiec',
  miasto:'Bodzentyn',urzad:'Urząd Miasta i Gminy Bodzentyn',sylwetka:1,
  docs:[
   {id:'dowod',name:'mDowód',img:'assets/card-mdowod-bez.png',strip:'assets/strip-mdowod.png',sub:'Dowód ważny do 14.06.2029',photo:1,holder:'STANISŁAW WÓJCIK',line:'PESEL 54030812359',f:[['PESEL','54030812359'],['Data urodzenia','08.03.1954'],['Dowód osobisty','CAX 413208'],['Dowód ważny do','14.06.2029']],rows:[['Imię','Stanisław'],['Nazwisko','Wójcik'],['PESEL','54030812359'],['Data urodzenia','08.03.1954'],['Dowód osobisty','CAX 413208, ważny do 14.06.2029']],wazny:'14.06.2029'},
   {id:'emeryt',name:'mLegitymacja emeryta-rencisty',img:'assets/card-legitymacja-bez.png',strip:'assets/strip-legitymacja.png',sub:'Ważna bezterminowo',photo:1,holder:'STANISŁAW WÓJCIK',line:'ZUS, nr świadczenia 0 512 884',f:[['Świadczenie','emerytura'],['Wydał','ZUS'],['Nr świadczenia','0 512 884'],['Ważna','bezterminowo']],rows:[['Rodzaj świadczenia','emerytura'],['Organ','ZUS Oddział w Kielcach'],['Numer świadczenia','0 512 884'],['Ważna','bezterminowo'],['Ulga PKP','37% na 2 przejazdy w roku']]},
   {id:'pj',name:'mPrawo jazdy',img:'assets/card-prawo-jazdy-bez.png',strip:'assets/strip-prawo-jazdy.png',sub:'Kat. B, bezterminowe',photo:1,holder:'STANISŁAW WÓJCIK',line:'Kategoria B, nr 00128/79/0261',f:[['Kategorie','B'],['Ważne','bezterminowo'],['Nr blankietu','00128/79/0261'],['Punkty karne','0']],rows:[['Numer blankietu','00128/79/0261'],['Kategorie','B'],['Ważne','bezterminowo, wymiana do 19.01.2033'],['Punkty karne','0']],
    punkty:{ile:0,limit:24},wymiana:'19.01.2033'}
  ],
  tiles:[
   {i:'mail',h:'Decyzja z ZUS: nowa wysokość emerytury',d:'Odwołanie do '+dKr(24),k:'letter',u:1,termin:dIso(24),s:'ZUS przeliczył emeryturę, dostaniesz więcej',q:'Co jest w piśmie z ZUS?',
    dane:{nadawca:'ZUS Oddział w Kielcach',tytul:'Decyzja o ponownym ustaleniu wysokości emerytury',odebrane:dPlus(-6),informacyjne:true,
     tresc:'ZUS przeliczył emeryturę po doliczeniu zaświadczenia o zarobkach z lat 1985–1990. Od następnej wypłaty dostaniesz 3 412,60 zł brutto zamiast 3 288,15 zł. Wyrównanie 373,35 zł przyjdzie razem z wypłatą.',
     odwolanie:'Jeśli się nie zgadzasz, odwołanie do sądu składasz przez ZUS, w ciągu miesiąca od doręczenia, czyli do '+dPlus(24)+'. Jeśli się zgadzasz, nic nie musisz robić.'}},
   {i:'doc',h:'3 recepty do wykupienia',d:'Pierwsza ważna do '+dKr(9),k:'recepty',u:1,termin:dIso(9),s:'Kody do apteki są tutaj, nie trzeba drukować',q:'Jakie mam recepty?',
    dane:{lista:[{lek:'Metformax 500 mg, 60 tabletek',wazna:dPlus(9),kod:'2265',s:1},{lek:'Polpril 5 mg, 28 tabletek',wazna:dPlus(20),kod:'4417',s:1},{lek:'Bisocard 5 mg, 30 tabletek',wazna:dPlus(55),kod:'9032',s:1}]}},
   {i:'coin',h:'Podatek od nieruchomości i rolny',d:'312 zł do '+dKr(25),k:'pay',termin:dIso(25),s:'Ostatnia rata za '+ROK_BIEZ+', Urząd Miasta i Gminy Bodzentyn',q:'Chcę zapłacić podatek',
    dane:{tytul:'Podatek od nieruchomości i rolny',rata:'ostatnia rata za '+ROK_BIEZ,kwota:'312,00 zł',kwotaKr:'312 zł',dni:25,organ:'Urząd Miasta i Gminy Bodzentyn',metoda:'BLIK'}}
  ],
  moje:{imie_nazwisko:'Stanisław Wójcik',data_urodzenia:'08.03.1954',pesel:'54030812359',dowod:'CAX 413208, ważny do 14.06.2029',nr_dowodu:'CAX 413208',
   pelnoletnosc:'tak, ukończone 18 lat',prawo_jazdy:'kat. B, bezterminowe',pojazd:'brak pojazdu',pojazd_model:'',pojazd_kolor:'',oc:'brak',adres:'ul. Świętokrzyska 4, Bodzentyn'},
  sugg:[['Jakie mam recepty?','kody do apteki'],['Co jest w piśmie z ZUS?','wyjaśnię prostymi słowami'],['Dostałem dziwnego SMS-a','sprawdzę, czy to oszustwo'],['Zgubiłem portfel','zastrzeżenie dokumentów'],['Kiedy mój dowód traci ważność?','termin i co zrobić']],
  ask:{dowod:'Kiedy mój dowód traci ważność?',emeryt:'Do czego przyda mi się legitymacja emeryta?',pj:'Kiedy muszę wymienić prawo jazdy?'}
 }
};
const OSOBA_ID=(()=>{let q=null;try{q=new URLSearchParams(location.search).get('osoba')}catch(e){}
 if(q&&OSOBY[q]){try{localStorage.setItem('mobOsoba',q)}catch(e){}return q}
 try{const s=localStorage.getItem('mobOsoba');if(s&&OSOBY[s])return s}catch(e){}return 'marta'})();
const OS=OSOBY[OSOBA_ID];
const rodz=(k,m)=>OS.plec==='K'?k:m;
/* zdjęcia osób z pokazu (foto-*.jpg); senior ma sylwetkę zamiast zdjęcia (assets/foto-stanislaw.jpg, rysunek bez twarzy) */
document.documentElement.style.setProperty('--foto',`url(assets/foto-${OS.id}.jpg)`);
function zmienOsobe(id){if(!OSOBY[id]||id===OSOBA_ID)return;try{localStorage.setItem('mobOsoba',id)}catch(e){}const u=new URL(location.href);u.searchParams.set('osoba',id);location.replace(u.toString())}
