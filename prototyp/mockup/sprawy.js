/* ---------- zakładka Sprawy: Moje sprawy + Katalog spraw; zakładka Skrzynka ----------
   window.KatalogSpraw: tablica {kategoria,tytul,opis,s,q?,slowa?}; s wskazuje scenariusz lub ekran. */
(function(){
 const h=t=>String(t==null?'':t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const plain=t=>String(t||'').toLowerCase().replace(/ł/g,'l').normalize('NFD').replace(/[̀-ͯ]/g,'');

 window.KatalogSpraw=[
  {kategoria:'Utracone dokumenty i dowód',tytul:'Zgubiony portfel',opis:'Zastrzeż dokumenty, zablokuj dowód, dowiedz się o kartach',s:'portfel',q:'Zgubiony portfel'},
  {kategoria:'Utracone dokumenty i dowód',tytul:'Zastrzeż PESEL',opis:'Banki sprawdzą zastrzeżenie przed kredytem',s:'pesel',q:'Zastrzeż mój PESEL'},
  {kategoria:'Utracone dokumenty i dowód',tytul:'Znaleziony portfel',opis:'Odblokuj dowód i cofnij zastrzeżenie',s:'znaleziony',q:'Znalazł się mój portfel'},
  {kategoria:'Utracone dokumenty i dowód',tytul:'Nowy dowód osobisty',opis:'Wniosek online, odciski palców w urzędzie',s:'renew',q:'Chcę nowy dowód osobisty',slowa:'dowud wymiana'},
  {kategoria:'Utracone dokumenty i dowód',tytul:'Kiedy mój dowód traci ważność',opis:'Sprawdź datę i ustaw przypomnienie',s:'dowodWaz',q:'Kiedy mój dowód traci ważność?',slowa:'dowud wygasa'},
  {kategoria:'Auto i jazda',tytul:'Używane auto: sprawdzenie i kupno',opis:'Historia pojazdu, OC, PCC i umowa',s:'auto',q:'Kupuję używane auto',slowa:'samochód zakup'},
  {kategoria:'Auto i jazda',tytul:'Rejestracja auta',opis:'Co zrobić po kupnie i w jakim terminie',s:'rejestracjaAuta',q:'Chcę zarejestrować auto',slowa:'przerejestrowanie samochód'},
  {kategoria:'Auto i jazda',tytul:'OC: kiedy się kończy',opis:'Sprawdź polisę i ustaw przypomnienie',s:'oc',q:'Kiedy kończy się moje OC?',slowa:'ubezpieczenie samochód'},
  {kategoria:'Auto i jazda',tytul:'Badanie techniczne',opis:'Termin badania i przypomnienie',s:'badanie',q:'Kiedy mam badanie techniczne auta?',slowa:'przegląd samochód'},
  {kategoria:'Auto i jazda',tytul:'Punkty karne',opis:'Ile masz punktów i kiedy wygasną',s:'punkty',q:'Ile mam punktów karnych?'},
  {kategoria:'Auto i jazda',tytul:'Stłuczka drogowa',opis:'Oświadczenie bez druku, zgłoszenie szkody',s:'stluczka',q:'Stłuczka drogowa',slowa:'kolizja wypadek'},
  {kategoria:'Dziecko i rodzina',tytul:'Urodziło się dziecko',opis:'Zgłoszenie do USC, PESEL, odpis aktu',s:'dziecko',q:'Urodziło nam się dziecko'},
  {kategoria:'Dziecko i rodzina',tytul:'Wniosek o 800 plus',opis:'Złóż wniosek albo wznów świadczenie',s:'wznow800',q:'Wznów 800 plus',slowa:'500 osiemset'},
  {kategoria:'Dziecko i rodzina',tytul:'Karta Dużej Rodziny',opis:'Ulgi i partnerzy w okolicy',s:'kdr',q:'Gdzie mogę użyć Karty Dużej Rodziny?'},
  {kategoria:'Dziecko i rodzina',tytul:'Legitymacja szkolna dziecka',opis:'Jak dodać dokument dziecka z kodem z ZPE',s:'legitymacjaSzkolna',slowa:'rodzic opiekun mLegitymacja Junior QR UUID'},
  {kategoria:'Przeprowadzka',tytul:'Zameldowanie',opis:'Zameldowanie na pobyt stały lub czasowy',s:'zameldowanie',q:'Chcę się zameldować',slowa:'meldunek zameldowac zameldownie'},
  {kategoria:'Płatności i pisma z urzędu',tytul:'Podatek od nieruchomości',opis:'Sprawdź należność i zapłać',s:'pay',q:'Chcę zapłacić podatek od nieruchomości',platnosc:/^Podatek/},
  {kategoria:'Płatności i pisma z urzędu',tytul:'Mandat do zapłaty',opis:'Sprawdź kwotę i termin',s:'mandat',q:'Chcę zapłacić mandat',platnosc:/^Mandat/,slowa:'mandad grzywna'},
  {kategoria:'Płatności i pisma z urzędu',tytul:'Pismo z urzędu',opis:'Przeczytaj, zobacz termin, przygotuj odpowiedź',s:'letter',q:'Co jest w piśmie z urzędu?'},
  {kategoria:'Płatności i pisma z urzędu',tytul:'Co mam do załatwienia',opis:'Wszystkie terminy w jednym miejscu',s:'todo',q:'Co mam do załatwienia?'},
  {kategoria:'Oszustwa i podejrzane wiadomości',tytul:'Podejrzany SMS lub e-mail',opis:'Sprawdzę wiadomość i zgłoszę ją do CERT Polska',s:'sms',q:'Dostałem dziwnego SMS-a',slowa:'phishing oszustwo'},
  {kategoria:'Zdrowie',tytul:'Recepty',opis:'Kody do apteki i terminy ważności',s:'recepty',q:'Jakie mam recepty?',slowa:'recepta erecepta recepra leki'},
  {kategoria:'Świadczenia',tytul:'Emerytura',opis:'Prognoza z ZUS i termin złożenia wniosku',s:'emerytura',q:'Jak sprawdzić prognozę emerytury?',slowa:'emerytura emeryture'},
  {kategoria:'Podróże',tytul:'Wyjazd do Egiptu i paszport',opis:'Sprawdź wymagania i paszporty dzieci',s:'wyjazd',q:'Czy potrzebuję paszportu do Egiptu?',slowa:'podróż wakacje pasport paszpot'},
  {kategoria:'Wybory',tytul:'Głosowanie',opis:'Sprawdź, gdzie głosować i jak zmienić obwód',s:'glosowanie',q:'Gdzie mogę głosować?',slowa:'głos rejestr wyborców głosowac'},
  {kategoria:'Dziecko i rodzina',tytul:'Pomoc bliskiej osobie',opis:'Upoważnienia do wybranych spraw',s:'bliscy',slowa:'upoważnienie pełnomocnictwo pomóc recepta'}
 ];
 const dostepne=()=>window.KatalogSpraw.filter(x=>x.s==='bliscy'?window.Ekrany?.bliscy:x.s==='legitymacjaSzkolna'||typeof S[x.platnosc?'pay':x.s]==='function');
 const danePlatnosci=x=>TILES.find(t=>(t.k0||t.k)==='pay'&&x.platnosc.test(t.dane?.tytul))?.dane;
 function pasujeDoOsoby(x){
  if(x.platnosc)return !!danePlatnosci(x);
  switch(x.s){
   case 'auto': case 'rejestracjaAuta': case 'oc': case 'badanie': case 'stluczka': return !!POJ();
   case 'punkty': return !!DOC('pj')?.punkty;
   case 'wznow800': return OS.id==='marta'||!!OS.dzieci?.length;
   case 'kdr': return !!DOC('kdr');
   case 'recepty': case 'emerytura': case 'letter': return !!daneKafla(x.s);
   default: return true;
  }
 }
 function pokazLegitymacje(backLabel){
  openDetail('Legitymacja szkolna dziecka',`<section class="ui direct-detail">
   <p>Jako rodzic lub opiekun możesz dodać dokument dziecka w swojej aplikacji mObywatel.</p>
   <ol><li>Znajdź kod legitymacji dziecka na Zintegrowanej Platformie Edukacyjnej (ZPE), gdy szkoła udostępni dokument.</li>
   <li>W aplikacji wybierz dodanie dokumentu i „Legitymacja szkolna”.</li>
   <li>Zeskanuj kod QR lub wpisz kod UUID z ZPE.</li></ol>
   <p>W tym pokazie możesz przeczytać instrukcję. Dodawanie dokumentu jest dostępne w oficjalnej aplikacji.</p>
   <p><a href="https://info.mobywatel.gov.pl/dokumenty/legitymacja-szkolna" target="_blank" rel="noopener">Oficjalna instrukcja mObywatela</a></p>
  </section>`,{backLabel});
 }
 /* Scenariusze rozmowy i sprawy otwierane w osobnych widokach. */
 function uruchomSprawe(x){
  if(x.s==='bliscy'){window.otworzEkran('bliscy');return}
  if(x.s==='legitymacjaSzkolna')return pokazLegitymacje('Wróć do asystenta');
  if(!x.platnosc)return S[x.s]();
  const d=danePlatnosci(x);
  if(d)return S.pay(d);
  window.ZRODLO_ODP='ePłatności';
  return say('Nie widzę tej należności w ePłatnościach.');
 }
 function otworzSprawe(x){
  if(x.s==='bliscy'){window.otworzEkran('bliscy');return}
  if(x.s==='legitymacjaSzkolna')return pokazLegitymacje('Wróć do katalogu spraw');
  if(x.s==='pesel')return openPesel(undefined,'Wróć do katalogu spraw');
  window.KONTEKST_TEMATU='Katalog spraw w aplikacji. Wybrana sprawa: '+x.tytul+(x.opis?'. '+x.opis:'')+'.';
  startTopic(typeof x.q==='function'?x.q():(x.q||x.tytul),()=>uruchomSprawe(x));
 }

 /* ---------- wyszukiwanie spraw dla asystenta: window.SzukajSpraw(tekst,n) ----------
    Zdanie zamiast hasła: pomijamy słowa bez znaczenia, a odmianę i literówki łapie wspólny początek słowa
    (5 liter) albo jedna litera różnicy. Wynik: do n spraw z największą liczbą pasujących słów, [{tytul,opis,s,uruchom}]. */
 const POMIJANE=new Set(('a i o u w z ze na do od po za ja ty mi mnie moj moja moje mojego mojej moim jak gdzie co czy ile kiedy jest sa sie to ten ta te tego '+
  'dla chce chcialbym chcialabym chcialem chcialam mam musze moge mozna prosze potrzebuje zalatwic zalatwienia sprawa sprawe sprawy sprawie '+
  'pomoc pomoz pomozesz jaki jaka jakie ktory ktora nie tak juz jeszcze bardzo albo lub oraz przez trzeba')
  .split(' '));
 function jednaLitera(a,b){
  if(Math.abs(a.length-b.length)>1)return false;
  let i=0,j=0,r=0;
  while(i<a.length&&j<b.length){
   if(a[i]===b[j]){i++;j++;continue}
   if(++r>1)return false;
   if(a.length>b.length)i++;else if(b.length>a.length)j++;else{i++;j++}
  }
  return r+(a.length-i)+(b.length-j)<=1;
 }
 function pasujeSlowo(w,haslo){
  if(w.length<4)return w===haslo;
  if(haslo.startsWith(w)||(haslo.length>=4&&w.startsWith(haslo)))return true;
  if(w.length>=5&&haslo.length>=5&&w.slice(0,5)===haslo.slice(0,5))return true;
  return w.length>=5&&jednaLitera(w,haslo);
 }
 /* wspólne dla asystenta i katalogu: liczba pasujących słów, tylko najlepiej pasujące sprawy.
    wpisywane: pole wyszukiwania katalogu, gdzie ostatnie słowo bywa niedokończone (3 litery wystarczą jako początek). */
 function najlepsze(tekst,pozycje,{kategoria=false,wpisywane=false}={}){
  const slowa=t=>plain(t).match(/[\p{L}\p{N}]+/gu)||[];
  const q=[...new Set(slowa(tekst).filter(w=>(w.length>2||w==='oc')&&!POMIJANE.has(w)))];
  if(!q.length)return [];
  const T_=window.T||(s=>s);
  const pasuje=(w,haslo)=>pasujeSlowo(w,haslo)||(wpisywane&&w.length>2&&haslo.startsWith(w));
  return pozycje.map((x,i)=>{
   const hasla=slowa([x.tytul,T_(x.tytul),x.opis,kategoria?x.kategoria:'',x.slowa,typeof x.q==='string'?x.q:''].join(' '));
   return {x,i,pkt:q.filter(w=>hasla.some(haslo=>pasuje(w,haslo))).length};
  }).filter(r=>r.pkt>0).sort((a,b)=>b.pkt-a.pkt||a.i-b.i).filter((r,_,l)=>r.pkt===l[0].pkt).map(r=>r.x);
 }
 function szukajSpraw(tekst,n=3){
  return najlepsze(tekst,dostepne().filter(pasujeDoOsoby)).slice(0,n)
   .map(x=>({tytul:x.tytul,opis:x.opis,s:x.s,uruchom:()=>uruchomSprawe(x)}));
 }
 window.SzukajSpraw=szukajSpraw;

 /* ---------- Katalog ---------- */
 /* najczęściej używane usługi mObywatela: punkty karne (31 mln wyświetleń) i Zastrzeż PESEL (ponad 8 mln osób), gov.pl 26.05.2026 */
 const POPULARNE=['punkty','pesel','portfel','oc','renew','wznow800'];
 const listaKatalogu=pozycje=>`<ul class="kat-l">${pozycje.map(x=>`<li><button type="button" class="kat-b" data-s="${h(x.s)}"><span class="kt"><b>${h(x.tytul)}</b><small>${h(x.opis)}</small></span>${svg('chev')}</button></li>`).join('')}</ul>`;
 function grupyKatalogu(pozycje){
  const grupy=new Map();
  pozycje.forEach(x=>{if(!grupy.has(x.kategoria))grupy.set(x.kategoria,[]);grupy.get(x.kategoria).push(x)});
  return [...grupy].map(([k,l])=>`<section class="kat" aria-labelledby="k-${h(Stan.slug(k))}"><h2 class="kat-h" id="k-${h(Stan.slug(k))}">${h(k)}</h2>${listaKatalogu(l)}</section>`).join('');
 }
 function katalogH(zapytanie,pozycje){
  const dlaOsoby=pozycje.filter(pasujeDoOsoby);
  if(zapytanie.trim()){
   const pasujace=najlepsze(zapytanie,dlaOsoby,{kategoria:true,wpisywane:true});
   return pasujace.length?grupyKatalogu(pasujace):`<p class="spr-pusto">Nie ma takiej sprawy w katalogu.</p><button type="button" class="btn primary spr-pytaj" data-q="${h(zapytanie)}">Zapytaj asystenta</button>`;
  }
  const glowne=POPULARNE.map(s=>dlaOsoby.find(x=>x.s===s)).filter(Boolean);
  const reszta=pozycje.filter(x=>!glowne.includes(x));
  return (glowne.length?listaKatalogu(glowne):'')+(reszta.length?`<details class="kat-wszystkie"><summary>Wszystkie sprawy</summary>${grupyKatalogu(reszta)}</details>`:'');
 }
 function renderKatalog(box){
  box.innerHTML=`<label class="spr-szukaj"><span class="sr">Szukaj sprawy</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/></svg><input type="search" id="katSzukaj" placeholder="Szukaj: dowód, auto, 800 plus" autocomplete="off" enterkeyhint="search"></label><div id="katWynik" aria-live="polite"></div>`;
  const wynik=box.querySelector('#katWynik'),inp=box.querySelector('#katSzukaj');
  const rysuj=()=>{
   const pozycje=dostepne();
   wynik.innerHTML=katalogH(inp.value,pozycje);
   wynik.querySelectorAll('.kat-b').forEach(b=>b.onclick=()=>otworzSprawe(pozycje.find(x=>x.s===b.dataset.s)));
   const p=wynik.querySelector('.spr-pytaj');if(p)p.onclick=()=>startTopic(p.dataset.q||'Potrzebuję pomocy z inną sprawą');
  };
  inp.oninput=rysuj;rysuj();
 }

 /* ---------- Moje sprawy ---------- */
 const SEKCJE=[['do-zalatwienia','Do załatwienia'],['w-toku','W toku'],['zakonczona','Zakończone']];
 function sprawaH(s){
  if(s.status==='do-zalatwienia')return Dzis.karta(s,{krok:true});
  const c=Dzis.chipH(s);
  const wToku=s.status==='w-toku',opcje=[];
  if(wToku&&s.cofnijKlucz)opcje.push(['cofnij','Cofnij']);
  if(wToku&&s.termin&&!s.przypomnienie)opcje.push(['przyp','Przypomnij']);
  if(wToku&&s.termin)opcje.push(['ics','Dodaj do kalendarza']);
  const menu=Dzis.menuH(s,opcje);
  return `<article class="zad" data-id="${h(s.id)}"><div class="zad-h"><span class="ti">${svg(s.ikona||(s.status==='zakonczona'?'check':'clock'))}</span><b>${h(s.tytul)}</b>${c}</div>
   ${s.numer?`<p class="zad-d">Numer: <b>${h(s.numer)}</b></p>`:''}${s.nastepnyKrok?`<p class="zad-k"><span>Następny krok:</span> ${h(s.nastepnyKrok)}</p>`:''}
   ${wToku||menu?`<div class="zad-a">${wToku?'<button type="button" class="btn primary" data-a="zmien">Zmień</button>':''}${menu}</div>`:''}</article>`;
 }
 function podepnij(box){
  Dzis.podepnijKarty(box,(a,id)=>{
    const s=Stan.sprawa(id);if(!s)return;
    if(a==='cofnij')Dzis.uruchomRodzaj(s.cofnijKlucz,s);
    else if(a==='zmien')startTopic('Chcę zmienić: '+s.tytul);
    else{Stan.aktualizujSprawe(id,{przypomnienie:true});pokazCofnij({tekst:'Przypomnę o tej sprawie 3 dni przed terminem.',cofnij:()=>Stan.aktualizujSprawe(id,{przypomnienie:false})})}
  });
 }
 function renderMoje(box){
  const wsz=Stan.sprawy();
  const fokus=Dzis.zachowajFokus(box,document.getElementById('sw-moje'));
  box.innerHTML=SEKCJE.map(([k,nazwa])=>{
   const l=wsz.filter(s=>s.status===k);
   if(!l.length)return '';
   if(k==='do-zalatwienia')l.sort((a,b)=>(a.ukryta?1:0)-(b.ukryta?1:0)||(a.termin?Stan.dniDo(a.termin):1e6)-(b.termin?Stan.dniDo(b.termin):1e6));
   return `<section class="mojs" aria-labelledby="ms-${k}"><h2 class="kat-h" id="ms-${k}">${nazwa} <span class="cnt">${l.length}</span></h2>${l.map(sprawaH).join('')}</section>`;
  }).join('')||'<p class="spr-pusto">Nie masz jeszcze żadnych spraw.</p>';
  podepnij(box);
  fokus();
 }

 /* ---------- zakładka Sprawy ---------- */
 let widok='moje';
 function renderSprawy(){
  const box=document.getElementById('sprawy-body');if(!box)return;
  box.innerHTML=`<div class="seg" role="tablist" aria-label="Widok spraw"><button type="button" role="tab" id="sw-moje" aria-selected="${widok==='moje'}" tabindex="${widok==='moje'?0:-1}" aria-controls="sprawy-panel" data-w="moje">Moje sprawy</button><button type="button" role="tab" id="sw-katalog" aria-selected="${widok==='katalog'}" tabindex="${widok==='katalog'?0:-1}" aria-controls="sprawy-panel" data-w="katalog">Katalog spraw</button></div>
   <div id="sprawy-panel" role="tabpanel" aria-labelledby="sw-${widok}"></div>`;
  const wybierz=w=>{if(w===widok)return;widok=w;renderSprawy();document.getElementById('sw-'+widok).focus()};
  box.querySelectorAll('[role=tab]').forEach(b=>b.onclick=()=>wybierz(b.dataset.w));
  box.querySelector('[role=tablist]').onkeydown=e=>{
   if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
   e.preventDefault();wybierz(e.key==='Home'?'moje':e.key==='End'?'katalog':widok==='moje'?'katalog':'moje');
  };
  const panel=box.querySelector('#sprawy-panel');
  if(widok==='moje')renderMoje(panel);else renderKatalog(panel);
 }

 /* ---------- zakładka Skrzynka ---------- */
 const przeczytane=()=>Stan.get('przeczytane')||[];
 const pisma=()=>Stan.sprawy().filter(s=>s.typ==='pismo');
 const nieprzeczytane=()=>pisma().filter(s=>s.status==='do-zalatwienia'&&przeczytane().indexOf(s.id)<0);
 function renderSkrzynka(){
  const box=document.getElementById('skrzynka-body');if(!box)return;
  const l=pisma();
  box.innerHTML=(l.length?`<ul class="skr-l">${l.map(s=>{
   const nowe=s.status==='do-zalatwienia'&&przeczytane().indexOf(s.id)<0;
   return `<li><button type="button" class="skr-b${nowe?' nowe':''}" data-id="${h(s.id)}"><span class="skr-dot" aria-hidden="true"></span><span class="kt"><b>${h(s.tytul)}${nowe?'<span class="sr"> (nowe)</span>':''}</b><small>${h(s.zrodlo||'e-Doręczenia')}${s.nastepnyKrok?' · '+h(s.nastepnyKrok):''}</small></span>${Dzis.chipH(s)}</button></li>`}).join('')}</ul>`
   :'<p class="spr-pusto">Skrzynka jest pusta. Pisma z urzędów będą tu trafiać z terminem odpowiedzi.</p>')+
   `<button type="button" class="spr-asyst" id="skrAsyst">${svg('dots')}<span>Zapytaj asystenta o moje pisma</span></button>`;
  box.querySelectorAll('.skr-b').forEach(b=>b.onclick=()=>{
   const id=b.dataset.id,p=przeczytane().slice();if(p.indexOf(id)<0){p.push(id);Stan.set('przeczytane',p)}
   const s=Stan.sprawa(id);if(s)Dzis.otworz(s);
  });
  box.querySelector('#skrAsyst').onclick=()=>startTopic('Co mam w skrzynce?');
 }

 /* katalog spraw w zakładce Sprawy (np. z podpowiedzi asystenta „Pokaż wszystkie sprawy”) */
 function pokazKatalog(){widok='katalog';if(window.Nawigacja)window.Nawigacja.idz('sprawy');else renderSprawy()}
 window.Sprawy={render:renderSprawy,renderSkrzynka,pokazKatalog,liczbaNieprzeczytanych:()=>nieprzeczytane().length,
  liczbaPilnych:()=>Dzis.aktywne().filter(s=>{const c=Dzis.chip(s);return c&&c.ton==='red'}).length};
 Stan.on('zmiana',()=>{
  if(typeof app!=='undefined'&&app.dataset.tab==='sprawy'&&widok==='moje'){
   const panel=document.getElementById('sprawy-panel');if(panel)renderMoje(panel);
  }
  if(typeof app!=='undefined'&&app.dataset.tab==='skrzynka')renderSkrzynka();
 });
})();
