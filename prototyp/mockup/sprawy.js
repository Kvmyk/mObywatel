/* ---------- zakładka Sprawy: Moje sprawy + Katalog spraw; zakładka Skrzynka ----------
   window.KatalogSpraw: tablica {kategoria,tytul,opis,s,q?}; s to klucz scenariusza w S (scenarios.js).
   Pozycje, których S[s] nie istnieje, są ukryte (część scenariuszy dopisują inne zespoły). */
(function(){
 const h=t=>String(t==null?'':t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const plain=t=>String(t||'').toLowerCase().replace(/ł/g,'l').normalize('NFD').replace(/[̀-ͯ]/g,'');

 window.KatalogSpraw=[
  {kategoria:'Utracone dokumenty i dowód',tytul:'Zgubiony portfel',opis:'Zastrzeż dokumenty, zablokuj dowód, dowiedz się o kartach',s:'portfel',q:'Zgubiony portfel'},
  {kategoria:'Utracone dokumenty i dowód',tytul:'Zastrzeż PESEL',opis:'Banki sprawdzą zastrzeżenie przed kredytem',s:'pesel',q:'Zastrzeż mój PESEL'},
  {kategoria:'Utracone dokumenty i dowód',tytul:'Znaleziony portfel',opis:'Odblokuj dowód i cofnij zastrzeżenie',s:'znaleziony',q:'Znalazł się mój portfel'},
  {kategoria:'Utracone dokumenty i dowód',tytul:'Nowy dowód osobisty',opis:'Wniosek online, odciski palców w urzędzie',s:'renew',q:'Chcę nowy dowód osobisty'},
  {kategoria:'Utracone dokumenty i dowód',tytul:'Kiedy mój dowód traci ważność',opis:'Sprawdź datę i ustaw przypomnienie',s:'dowodWaz',q:'Kiedy mój dowód traci ważność?'},
  {kategoria:'Auto i jazda',tytul:'Używane auto: sprawdzenie i kupno',opis:'Historia pojazdu, OC, PCC i umowa',s:'auto',q:'Kupuję używane auto'},
  {kategoria:'Auto i jazda',tytul:'Rejestracja auta',opis:'Co zrobić po kupnie i w jakim terminie',s:'rejestracjaAuta',q:'Chcę zarejestrować auto'},
  {kategoria:'Auto i jazda',tytul:'OC: kiedy się kończy',opis:'Sprawdź polisę i ustaw przypomnienie',s:'oc',q:'Kiedy kończy się moje OC?'},
  {kategoria:'Auto i jazda',tytul:'Badanie techniczne',opis:'Termin badania i przypomnienie',s:'badanie',q:'Kiedy mam badanie techniczne auta?'},
  {kategoria:'Auto i jazda',tytul:'Punkty karne',opis:'Ile masz punktów i kiedy wygasną',s:'punkty',q:'Ile mam punktów karnych?'},
  {kategoria:'Auto i jazda',tytul:'Stłuczka drogowa',opis:'Oświadczenie bez druku, zgłoszenie szkody',s:'stluczka',q:'Stłuczka drogowa'},
  {kategoria:'Dziecko i rodzina',tytul:'Urodziło się dziecko',opis:'Zgłoszenie do USC, PESEL, odpis aktu',s:'dziecko',q:'Urodziło nam się dziecko'},
  {kategoria:'Dziecko i rodzina',tytul:'Wniosek o 800 plus',opis:'Złóż wniosek albo wznów świadczenie',s:'wznow800',q:'Wznów 800 plus'},
  {kategoria:'Dziecko i rodzina',tytul:'Karta Dużej Rodziny',opis:'Ulgi i partnerzy w okolicy',s:'kdr',q:'Gdzie mogę użyć Karty Dużej Rodziny?'},
  {kategoria:'Przeprowadzka',tytul:'Zameldowanie',opis:'Zameldowanie na pobyt stały lub czasowy',s:'zameldowanie',q:'Chcę się zameldować'},
  {kategoria:'Płatności i pisma z urzędu',tytul:'Podatek od nieruchomości',opis:'Sprawdź należność i zapłać',s:'pay',q:'Chcę zapłacić podatek od nieruchomości'},
  {kategoria:'Płatności i pisma z urzędu',tytul:'Pismo z urzędu',opis:'Przeczytaj, zobacz termin, przygotuj odpowiedź',s:'letter',q:'Co jest w piśmie z urzędu?'},
  {kategoria:'Płatności i pisma z urzędu',tytul:'Co mam do załatwienia',opis:'Wszystkie terminy w jednym miejscu',s:'todo',q:'Co mam do załatwienia?'},
  {kategoria:'Oszustwa i podejrzane wiadomości',tytul:'Podejrzany SMS lub e-mail',opis:'Sprawdzę wiadomość i zgłoszę ją do CERT Polska',s:'sms',q:'Dostałem dziwnego SMS-a'}
 ];
 const dostepne=()=>window.KatalogSpraw.filter(x=>typeof S!=='undefined'&&S&&typeof S[x.s]==='function');
 function otworzSprawe(x){
  startTopic(typeof x.q==='function'?x.q():(x.q||x.tytul),()=>S[x.s]());
 }

 /* ---------- Katalog ---------- */
 const POPULARNE=['renew','portfel','rejestracjaAuta','oc','wznow800','zameldowanie'];
 const listaKatalogu=pozycje=>`<ul class="kat-l">${pozycje.map(x=>`<li><button type="button" class="kat-b" data-s="${h(x.s)}"><span class="kt"><b>${h(x.tytul)}</b><small>${h(x.opis)}</small></span>${svg('chev')}</button></li>`).join('')}</ul>`;
 function grupyKatalogu(pozycje){
  const grupy=new Map();
  pozycje.forEach(x=>{if(!grupy.has(x.kategoria))grupy.set(x.kategoria,[]);grupy.get(x.kategoria).push(x)});
  return [...grupy].map(([k,l])=>`<section class="kat" aria-labelledby="k-${h(Stan.slug(k))}"><h2 class="kat-h" id="k-${h(Stan.slug(k))}">${h(k)}</h2>${listaKatalogu(l)}</section>`).join('');
 }
 function katalogH(zapytanie,pozycje){
  const q=plain(zapytanie).trim();
  if(q){
   const pasujace=pozycje.filter(x=>plain(x.tytul+' '+x.opis+' '+x.kategoria).includes(q));
   return pasujace.length?grupyKatalogu(pasujace):`<p class="spr-pusto">Nie ma takiej sprawy w katalogu.</p><button type="button" class="btn primary spr-pytaj" data-q="${h(zapytanie)}">Zapytaj asystenta</button>`;
  }
  const glowne=POPULARNE.map(s=>pozycje.find(x=>x.s===s)).filter(Boolean);
  const reszta=pozycje.filter(x=>!POPULARNE.includes(x.s));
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

 window.Sprawy={render:renderSprawy,renderSkrzynka,liczbaNieprzeczytanych:()=>nieprzeczytane().length,
  liczbaPilnych:()=>Dzis.aktywne().filter(s=>{const c=Dzis.chip(s);return c&&c.ton==='red'}).length};
 Stan.on('zmiana',()=>{
  if(typeof app!=='undefined'&&app.dataset.tab==='sprawy'&&widok==='moje'){
   const panel=document.getElementById('sprawy-panel');if(panel)renderMoje(panel);
  }
  if(typeof app!=='undefined'&&app.dataset.tab==='skrzynka')renderSkrzynka();
 });
})();
