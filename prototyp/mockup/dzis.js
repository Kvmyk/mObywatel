/* ---------- Dziś i przypomnienia ----------
   Przypomnienia to sprawy „do załatwienia” w Stanie (zasiane z kafelków osoby, plus te, które powstały z kart wyniku, np. blokada dowodu).
   Karta „Dziś” na ekranie głównym pokazuje jedną, najpilniejszą sprawę z przyciskiem, który prowadzi prosto do karty potwierdzenia.
   Lista w arkuszu „Do załatwienia”: termin, czego dotyczy, źródło danych, „Już załatwione”, „Nie przypominaj”, „Dodaj do kalendarza” (.ics). */
(function(){
 if(typeof Stan==='undefined'||typeof OS==='undefined')return;
 const h=t=>String(t==null?'':t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const ZRODLA={letter:'e-Doręczenia',oc:'CEPiK',badanie:'CEPiK',punkty:'CEPiK',pay:'ePłatności',renew:'Rejestr Dowodów Osobistych',glosowanie:'Centralny Rejestr Wyborców',emerytura:'ZUS',recepty:'Internetowe Konto Pacjenta'};
 const KAT={letter:'pisma',oc:'auto',badanie:'auto',punkty:'auto',pay:'pieniadze',renew:'dokumenty'};
 const dni=n=>n===1?'1 dzień':(n%10>=2&&n%10<=4&&(n%100<10||n%100>=20))?n+' dni':n+' dni';

 /* ---------- kafelek osoby -> sprawa ---------- */
 const tablica=t=>{const m=String(t).match(/\b[A-Z]{2,3}\s?\d[A-Z0-9]{3,4}\b/);return m?m[0]:''};
 function dotyczy(t){
  const auto=OS.docs.find(d=>d.id==='auto');
  const k=t.k0||t.k;
  if(k==='oc'||k==='badanie'){
   if(t.dane?.pojazd&&t.dane?.nr)return 'Pojazd: '+t.dane.pojazd+', '+t.dane.nr;
   const pl=tablica(t.s)||(auto&&auto.plate)||'';
   let model=auto?(auto.who||auto.holder):'';
   if(auto&&auto.more&&auto.more[0]&&pl&&pl===auto.more[0].plate)model=auto.more[0].model;
   else if(auto&&auto.plate&&pl&&pl!==auto.plate)model='';
   return 'Pojazd: '+(model?model+', ':'')+pl;
  }
  if(k==='renew'){const dw=OS.docs.find(d=>d.id==='dowod');const r=dw&&dw.rows.find(x=>/dowód osobisty/i.test(x[0]));return 'mDowód'+(r?', '+r[1].split(',')[0]:'')}
  return t.s||'';
 }
 function rodzajAkcji(t){
  const k=t.k0||t.k;
  if(k==='oc')return /leasing/i.test(t.dane?.uwaga||'')?{rodzaj:'otworz',etykieta:'Sprawdź OC'}:{rodzaj:'oc',etykieta:'Przedłuż OC'};
  if(k==='badanie')return {rodzaj:'badanie',etykieta:'Sprawdź badanie'};
  if(k==='punkty')return {rodzaj:'punkty',etykieta:'Sprawdź punkty'};
  if(k==='pay')return t.dane?{rodzaj:'zaplac',etykieta:'Zapłać '+(t.dane.kwotaKr||t.dane.kwota||kwota(t))}:{rodzaj:'jakZaplacic',etykieta:'Jak zapłacić'};
  if(k==='letter'&&!t.dane?.informacyjne)return {rodzaj:'odpowiedz',etykieta:'Odpowiedz'};
  if(k==='recepty')return {rodzaj:'recepty',etykieta:'Pokaż recepty'};
  if(k==='letter'&&/decyzj/i.test(t.dane?.tytul||t.h))return {rodzaj:'otworz',etykieta:'Przeczytaj decyzję'};
  if(t.i==='mail')return {rodzaj:'otworz',etykieta:'Otwórz'};
  if(k==='renew')return {rodzaj:'wniosek-dowod',etykieta:'Złóż wniosek'};
  return {rodzaj:'otworz',etykieta:'Otwórz'};
 }
 const kwota=t=>{const m=String(t.d).match(/(\d[\d\s]*(?:,\d{2})?)\s*zł/);return m?m[1].trim()+' zł':''};
 function seed(){
  const ids=[];
  OS.tiles.forEach((t,i)=>{
   if(t.sprawa&&Stan.sprawa(t.sprawa))return;
   const k=t.k0||t.k;
   const id='kafelek-'+i;ids.push(id);
   const ex=Stan.sprawa(id);
   const d={id,tytul:t.h,termin:t.termin||Stan.izDaty(t.d),opisTerminu:t.d,nastepnyKrok:t.s||'',kategoria:KAT[k]||'inne',dotyczy:dotyczy(t),zrodlo:ZRODLA[k]||'',
    akcja:Object.assign(rodzajAkcji(t),{q:t.q||t.h,scenariusz:t.k,sprawa:t.sprawa}),pilna:!!t.u,kwota:kwota(t),typ:t.i==='mail'?'pismo':'',ikona:t.i,rodzajTerminu:k,informacyjne:!!t.dane?.informacyjne};
   if(!ex)d.status='do-zalatwienia';
   Stan.dodajSprawe(d);
  });
  Stan.sprawy().forEach(s=>{if(/^kafelek-/.test(s.id)&&ids.indexOf(s.id)<0)Stan.usunSprawe(s.id)});
 }

 /* ---------- terminy ---------- */
 function chip(s){
  const n=Stan.dniDo(s.termin);if(n==null)return null;
  const data=Stan.pl(s.termin).slice(0,5);
  let tekst,ton;
  if(n<0){tekst='po terminie o '+dni(-n);ton='red'}
  else if(n===0){tekst='dziś';ton='red'}
  else if(n===1){tekst='jutro';ton='red'}
  else{tekst='za '+dni(n);ton=n<=3?'red':n<=14?'amber':'gray'}
  return {tekst,data,ton,n};
 }
 /* czasownik przy dacie mówi, co trzeba zrobić do tego dnia („za 24 dni · 18.12” wyglądało jak obowiązek także przy decyzji, w której nic nie trzeba robić) */
 function coDoTerminu(s){
  const k=s.rodzajTerminu||String(s.akcja?.scenariusz||'').replace(/_\d+$/,'');
  if(k==='letter')return s.informacyjne?'Odwołanie do':'Odpowiedź do';
  if(k==='pay')return 'Zapłać do';
  if(k==='oc')return 'OC ważne do';
  if(k==='badanie')return 'Badanie ważne do';
  if(k==='renew')return 'Dowód ważny do';
  if(k==='recepty')return 'Recepta ważna do';
  if(k==='punkty'){const p=OS.docs.find(d=>d.id==='pj')?.punkty;return p?'Limit '+p.limit+' pkt do':'Termin'}
  return 'Termin';
 }
 /* dwa osobne teksty (czynność z datą i odległość), żeby każdy miał własne tłumaczenie; wspólne opakowanie trzyma spacje wokół kropki w elastycznym .chip */
 const chipH=s=>{const c=chip(s);return c?`<span class="chip ${c.ton}"><span><span>${h(coDoTerminu(s))} ${c.data}</span> · <span>${h(c.tekst)}</span></span></span>`:''};
 const aktywne=()=>Stan.sprawy().filter(s=>s.status==='do-zalatwienia'&&!s.ukryta).sort((a,b)=>{
  const x=a.termin?Stan.dniDo(a.termin):1e6,y=b.termin?Stan.dniDo(b.termin):1e6;
  return x-y||(b.pilna?1:0)-(a.pilna?1:0);
 });
 const stanNa=()=>Stan.pl(Stan.iso(Stan.dzis()));
 const zrodloH=s=>s.zrodlo?`Źródło: ${h(s.zrodlo)}, stan na ${stanNa()}`:'';

 /* ---------- akcje: każda kończy się kartą potwierdzenia ---------- */
 const nr=p=>p+'/'+Stan.dzis().getFullYear()+'/'+(100+Math.floor(Math.random()*899))+' '+(100+Math.floor(Math.random()*899));
 const ubezp=t=>{const m=String(t).match(/\b(Warta|Allianz|PZU|Link4|Ergo Hestia|Generali|Compensa|Uniqa|TUZ)\b/);return m?m[1]:''};
 function przywroc(s){const x=Stan.sprawa(s.id)||s;Stan.aktualizujSprawe(s.id,{status:'do-zalatwienia',numer:'',cofnijKlucz:'',nastepnyKrok:x.nastepnyKrokPrzed||s.nastepnyKrok})}
 const AKCJE={
  oc(s){
   const ub=ubezp(s.nastepnyKrok),kon=s.termin?Stan.pl(s.termin):'',numer=nr('OC');
   startTopic('Przedłuż OC',async()=>{
    await say('Mam dane polisy z CEPiK i UFG. Złożę zlecenie przedłużenia, a Ty zdecydujesz o ofercie przed zapłatą.');
    await confirmCard({icon:'car',title:'Przedłużenie OC',source:'CEPiK, UFG, stan na '+stanNa(),
     streszczenie:'Zlecę przedłużenie OC'+(s.dotyczy?' ('+s.dotyczy.replace(/^Pojazd:\s*/,'')+')':'')+'. Nic nie zapłacisz, dopóki nie zobaczysz oferty.',
     skutek:kon?'Obecne OC kończy się '+kon+'. Bez ważnej polisy grozi kara od UFG.':'Bez ważnej polisy OC grozi kara od UFG.',
     rows:[['Pojazd',(s.dotyczy||'').replace(/^Pojazd:\s*/,'')||'z portfela'],['Ubezpieczyciel teraz',ub||'z CEPiK'],['Nowy okres','12 miesięcy po końcu obecnej umowy']],
     decyduje:'ubezpieczyciel (potwierdzi zlecenie)',oplata:'kwotę zobaczysz w ofercie, przed płatnością',odwracalne:true,
     label:'Przedłuż OC',labelAnuluj:'Nie przedłużaj',
     cofnij:()=>przywroc(s),
     then:()=>result({title:'Zlecenie przedłużenia OC wysłane',source:'CEPiK, UFG, godz. '+now(),
      rows:[['Numer zlecenia',numer],['Teraz','ubezpieczyciel potwierdzi zlecenie i prześle ofertę'],['Termin',kon||'bez terminu']],
      sprawa:{id:s.id,status:'w-toku',numer,nastepnyKrok:'Poczekaj na ofertę ubezpieczyciela i potwierdź ją.',cofnijKlucz:'przywroc',nastepnyKrokPrzed:s.nastepnyKrok}})});
   });
  },
  zaplac(s){
   const dane=OS.tiles.find(t=>t.k===s.akcja.scenariusz)?.dane;
   const numer=nr('EP'),kw=dane?.kwotaKr||s.kwota||'kwotę z ePłatności',odb=dane?.organ||'urząd z ePłatności';
   startTopic(s.akcja.q||'Zapłać',async()=>{
    await say('Sprawdziłem należność w ePłatnościach. Zanim zapłacę, potwierdź dane.');
    await confirmCard({icon:'coin',title:s.tytul,source:'ePłatności, stan na '+stanNa(),
     streszczenie:'Zapłacę '+kw+' z Twojego konta. Płatność wykonam od razu.',
     skutek:'Po potwierdzeniu płatności nie da się wycofać. Zwrot możliwy tylko przez urząd.',
     rows:[['Za co',s.tytul],['Kwota',kw],['Termin',s.termin?Stan.pl(s.termin):'brak'],['Odbiorca',odb]],
     note:dane?.uwaga||'',decyduje:dane?.decyduje||odb,oplata:'prowizja: brak',odwracalne:false,
     label:'Zapłać '+kw,labelAnuluj:'Nie płać',
     then:()=>result({title:'Zapłacono',source:'ePłatności, godz. '+now(),rows:[['Kwota',kw],['Potwierdzenie',numer],['Prowizja','brak']],
      sprawa:{id:s.id,status:'zakonczona',numer,nastepnyKrok:'Zapłacone, nic więcej nie trzeba.'}})});
   });
  },
  jakZaplacic(s){
   startTopic(s.akcja.q||'Jak zapłacić',()=>say('Tego nie zapłacę w tej aplikacji. Użyj rachunku i tytułu płatności z dokumentu albo aplikacji instytucji, która wystawiła należność. Mogę Ci przypomnieć o terminie.'));
  },
  odpowiedz(s){startTopic(s.akcja.q||'Odpowiedz na pismo',()=>S.letter())},
  recepty(s){startTopic(s.tytul,()=>S.recepty())},
  'wniosek-dowod'(s){startTopic(s.akcja.q||'Złóż wniosek o dowód',()=>{if(typeof S!=='undefined'&&S.renew)return S.renew('waznosc');return say('Wniosek o dowód złożysz tutaj, a odciski palców oddasz w urzędzie.')})},
  punkty(s){startTopic(s.akcja.q||'Punkty karne',()=>{if(typeof S!=='undefined'&&S.punkty)return S.punkty();return route(s.akcja.q)})},
  badanie(s){startTopic(s.akcja.q||'Badanie techniczne',()=>{if(typeof S!=='undefined'&&S.badanie)return S.badanie();return route(s.akcja.q)})},
  'odblokuj-dowod'(){startTopic(rodz('Znalazłam portfel','Znalazłem portfel'),()=>{if(typeof S!=='undefined'&&S.znaleziony)return S.znaleziony();return say('Dowód odblokujesz tutaj po potwierdzeniu.')})},
  przywroc(s){przywroc(s);startTopic('Cofnij: '+s.tytul,()=>say('Cofnąłem zlecenie. Sprawa wróciła do „Do załatwienia”.'))},
  otworz(s){
   const k=s.akcja?.scenariusz;
   startTopic(s.akcja?.q||s.tytul,typeof S[k]==='function'?()=>S[k]():undefined);
  }
 };
 /* ukryty kontekst dla asystenta AI (agent.js, startTopic): co dokładnie stuknął użytkownik, bez zgadywania z samego tytułu */
 function kontekstSprawy(s){
  const c=['Kafel „Do załatwienia” w aplikacji. Tytuł: '+s.tytul];
  if(s.termin)c.push('termin: '+Stan.pl(s.termin));else if(s.opisTerminu)c.push('termin: '+s.opisTerminu);
  if(s.dotyczy)c.push('dotyczy: '+s.dotyczy);
  if(s.kwota)c.push('kwota: '+s.kwota);
  if(s.nastepnyKrok)c.push('następny krok: '+s.nastepnyKrok);
  if(s.zrodlo)c.push('źródło: '+s.zrodlo);
  return c.join('; ')+'. Przycisk: „'+etykieta(s)+'”. Zacznij od odczytu danych z rejestrów i przygotuj czynność do potwierdzenia, jeśli to ma sens.';
 }
 function uruchom(id){
  const s=Stan.sprawa(id);if(!s)return;
  const rodzaj=s.akcja?.rodzaj||s.akcja?.klucz||'otworz';
  if(typeof closeTodo==='function')closeTodo();
  setTimeout(()=>{window.KONTEKST_TEMATU=kontekstSprawy(s);(AKCJE[rodzaj]||AKCJE.otworz)(Object.assign({akcja:{}},s));window.KONTEKST_TEMATU=null},typeof closeTodo==='function'?180:0);
 }
 function uruchomRodzaj(r,s){if(typeof closeTodo==='function')closeTodo();setTimeout(()=>{window.KONTEKST_TEMATU=kontekstSprawy(s);(AKCJE[r]||AKCJE.otworz)(Object.assign({akcja:{}},s));window.KONTEKST_TEMATU=null},0)}
 const etykieta=s=>(s.akcja&&s.akcja.etykieta)||'Otwórz';

 /* ---------- „Już załatwione”, „Nie przypominaj” (z 10 s na cofnięcie) ---------- */
 function zalatwione(id){
  const s=Stan.sprawa(id);if(!s)return;const przed=s.status;
  Stan.aktualizujSprawe(id,{status:'zakonczona',nastepnyKrok:'Oznaczone jako załatwione.'});
  pokazCofnij({tekst:'Oznaczone jako załatwione.',cofnij:()=>Stan.aktualizujSprawe(id,{status:przed,nastepnyKrok:s.nastepnyKrok})});
 }
 function niePrzypominaj(id){
  const s=Stan.sprawa(id);if(!s)return;
  Stan.aktualizujSprawe(id,{ukryta:true});
  pokazCofnij({tekst:'Nie będę przypominać o tej sprawie.',cofnij:()=>Stan.aktualizujSprawe(id,{ukryta:false})});
 }
 const wlaczPrzypomnienia=id=>Stan.aktualizujSprawe(id,{ukryta:false});

 /* ---------- kalendarz: plik .ics (RFC 5545), budowany w przeglądarce ---------- */
 const escIcs=t=>String(t==null?'':t).replace(/\\/g,'\\\\').replace(/;/g,'\\;').replace(/,/g,'\\,').replace(/\r?\n/g,'\\n');
 function zwin(linia){   // linia nie dłuższa niż 75 bajtów UTF-8, kontynuacja zaczyna się spacją
  const enc=new TextEncoder();if(enc.encode(linia).length<=75)return linia;
  const out=[];let cur='',len=0,limit=75;
  for(const ch of linia){const b=enc.encode(ch).length;if(len+b>limit){out.push(cur);cur=' ';len=1;limit=75}cur+=ch;len+=b}
  out.push(cur);return out.join('\r\n');
 }
 const utc=d=>d.getUTCFullYear()+String(d.getUTCMonth()+1).padStart(2,'0')+String(d.getUTCDate()).padStart(2,'0')+'T'+String(d.getUTCHours()).padStart(2,'0')+String(d.getUTCMinutes()).padStart(2,'0')+String(d.getUTCSeconds()).padStart(2,'0')+'Z';
 function icsTekst(s){
  if(!s||!s.termin)return '';
  const d0=s.termin.replace(/-/g,''),nast=new Date(s.termin+'T12:00:00');nast.setDate(nast.getDate()+1);
  const d1=Stan.iso(nast).replace(/-/g,'');
  const opis=[s.dotyczy,s.nastepnyKrok,zrodloH(s).replace(/&amp;/g,'&')].filter(Boolean).join('\n');
  const L=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//mObywatel.ai//prototyp//PL','CALSCALE:GREGORIAN','METHOD:PUBLISH',
   'BEGIN:VEVENT','UID:'+escIcs(s.id)+'-'+d0+'@mobywatel.ai','DTSTAMP:'+utc(new Date()),'DTSTART;VALUE=DATE:'+d0,'DTEND;VALUE=DATE:'+d1,
   'SUMMARY:'+escIcs(s.tytul),'DESCRIPTION:'+escIcs(opis),'CATEGORIES:mObywatel',
   'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+escIcs('Termin: '+s.tytul),'TRIGGER:-P3D','END:VALARM',
   'END:VEVENT','END:VCALENDAR'];
  return L.map(zwin).join('\r\n')+'\r\n';
 }
 function pobierzIcs(id){
  const s=Stan.sprawa(id);const t=icsTekst(s);if(!t)return false;
  const blob=new Blob([t],{type:'text/calendar;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');
  a.href=url;a.download='termin-'+Stan.slug(s.tytul)+'.ics';document.body.appendChild(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),2000);return true;
 }

 /* ---------- wspólne menu przypomnień ---------- */
 let menuId=0,otwarte=null;
 const opcjePrzypomnienia=s=>[
  ['zal','Już załatwione'],
  s.ukryta?['wlacz','Włącz przypomnienia']:['nie','Nie przypominaj'],
  ...(s.termin?[['ics','Dodaj do kalendarza']]:[])
 ];
 function menuH(s,opcje=opcjePrzypomnienia(s)){
  const zrodlo=zrodloH(s);
  if(!opcje.length)return zrodlo?`<details class="zad-source"><summary>Pokaż źródło</summary><p class="zad-z">${zrodlo}</p></details>`:'';
  const id='zad-menu-'+ ++menuId;
  return `<div class="zad-more"><button type="button" data-a="more" class="zad-more-btn" aria-label="Więcej opcji" aria-haspopup="menu" aria-expanded="false" aria-controls="${id}">${svg('dots')}</button>
   <div id="${id}" class="zad-menu" role="menu" aria-label="Opcje sprawy"${zrodlo?` aria-describedby="${id}-src"`:''} hidden>
   ${opcje.map(([a,t])=>`<button type="button" role="menuitem" tabindex="-1" data-a="${a}">${t}</button>`).join('')}
   ${zrodlo?`<p class="zad-z" id="${id}-src" role="none">${zrodlo}</p>`:''}</div></div>`;
 }
 function zamknijMenu(powrot=false){
  if(!otwarte)return;
  const {przycisk,panel}=otwarte;
  otwarte=null;
  przycisk.setAttribute('aria-expanded','false');
  panel.hidden=true;
  if(powrot)przycisk.focus({preventScroll:true});
 }
 function przelaczMenu(przycisk,odKonca=false){
  if(otwarte?.przycisk===przycisk){zamknijMenu(true);return}
  zamknijMenu();
  const panel=document.getElementById(przycisk.getAttribute('aria-controls'));
  const pozycje=[...panel.querySelectorAll('[role=menuitem]')];
  otwarte={przycisk,panel,pozycje};
  przycisk.setAttribute('aria-expanded','true');
  panel.hidden=false;
  (odKonca?pozycje.at(-1):pozycje[0]).focus();
 }
 window.addEventListener('keydown',e=>{
  const cel=e.target;
  if(cel.matches?.('.zad-more-btn')&&['ArrowDown','ArrowUp'].includes(e.key)&&otwarte?.przycisk!==cel){
   e.preventDefault();przelaczMenu(cel,e.key==='ArrowUp');return;
  }
  if(!otwarte||!otwarte.przycisk.parentElement.contains(cel))return;
  if(e.key==='Escape'){e.preventDefault();e.stopPropagation();zamknijMenu(true);return}
  if(!['ArrowDown','ArrowUp','Home','End'].includes(e.key))return;
  const {pozycje}=otwarte,i=pozycje.indexOf(cel),n=pozycje.length;
  e.preventDefault();
  pozycje[e.key==='Home'?0:e.key==='End'?n-1:i<0?(e.key==='ArrowUp'?n-1:0):(i+n+(e.key==='ArrowUp'?-1:1))%n].focus();
 },true);
 const zamknijPoza=e=>{if(otwarte&&!otwarte.przycisk.parentElement.contains(e.target))zamknijMenu()};
 document.addEventListener('click',zamknijPoza,true);
 document.addEventListener('focusin',zamknijPoza);

 function zachowajFokus(root,fallback){
  const el=document.activeElement,previous=el?.closest('.zad,.dzis-card');
  if(otwarte&&root.contains(otwarte.panel))zamknijMenu();
  if(!previous||!root.contains(previous))return ()=>{};
  const id=previous.dataset.id,akcja=el.dataset.a;
  return ()=>{
   const karta=[...root.querySelectorAll('.zad,.dzis-card')].find(k=>k.dataset.id===id);
   const next=karta?.querySelector(akcja?`[data-a="${CSS.escape(akcja)}"]`:'.zad-source summary');
   (next||karta?.querySelector('.zad-more-btn,.zad-source summary')||root.querySelector('.zad-more-btn')||fallback)?.focus({preventScroll:true});
  };
 }

 /* ---------- karta „Dziś” na ekranie głównym ---------- */
 function renderDzis(){
  const box=document.getElementById('dzis');if(!box)return;
  const fokus=zachowajFokus(box,document.getElementById('prompt'));
  const a=aktywne(),s=a[0];
  if(!s){box.innerHTML='';box.hidden=true}
  else{
   box.hidden=false;
   box.innerHTML=`<section class="dzis-card" data-id="${h(s.id)}" aria-labelledby="dzisH"><div class="dzis-top"><span class="dzis-tag" id="dzisH">Dziś</span>${chipH(s)}</div>
    <b class="dzis-t">${h(s.tytul)}</b>
    <p class="dzis-d">${h(s.dotyczy||s.nastepnyKrok||'')}</p>
    <div class="dzis-a"><button type="button" class="btn primary" data-a="go">${h(etykieta(s))}</button>${menuH(s)}</div></section>`;
   podepnijKarty(box);
  }
  if(typeof layout==='function')layout();
  fokus();
 }

 /* ---------- lista w arkuszu „Do załatwienia” ---------- */
 function karta(s,opcje={}){
  const c=chipH(s);
  return `<article class="zad" data-id="${h(s.id)}"><div class="zad-h"><span class="ti">${svg(s.ikona||'bell')}</span><b>${h(s.tytul)}</b>${c}</div>
   ${s.dotyczy?`<p class="zad-d">${h(s.dotyczy)}</p>`:''}${s.nastepnyKrok&&opcje.krok&&s.nastepnyKrok!==s.dotyczy?`<p class="zad-k">${h(s.nastepnyKrok)}</p>`:''}
   ${s.informacyjne&&s.status==='do-zalatwienia'?'<p class="zad-k">Nic nie musisz robić. Odwołanie składasz tylko wtedy, gdy się nie zgadzasz.</p>':''}
   ${typeof s.przypomnienie==='string'?`<p class="zad-k"><span>Przypomnienie:</span> ${h(Stan.pl(s.przypomnienie))}</p>`:''}
   <div class="zad-a"><button type="button" class="btn primary" data-a="go">${h(etykieta(s))}</button>${menuH(s)}</div></article>`;
 }
 function podepnijKarty(root,dodatkowa){
  root.querySelectorAll('.zad,.dzis-card').forEach(el=>{
   const id=el.dataset.id;
   el.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{
    const a=b.dataset.a;
    if(a==='more'){przelaczMenu(b);return}
    if(b.matches('[role=menuitem]'))zamknijMenu(true);
    if(a==='go')uruchom(id);else if(a==='zal')zalatwione(id);else if(a==='nie')niePrzypominaj(id);else if(a==='wlacz')wlaczPrzypomnienia(id);else if(a==='ics')pobierzIcs(id);else dodatkowa?.(a,id);
   });
  });
 }
 let listaEl=null;
 function renderujListe(el){
  if(el)listaEl=el;if(!listaEl)return;
  const fokus=zachowajFokus(listaEl,document.getElementById('todoClose'));
  const a=aktywne();
  listaEl.classList.add('zadlista');
  listaEl.innerHTML=a.length?a.map(s=>karta(s)).join(''):'<p class="zad-pusto">Nic nie czeka na Twoją decyzję. Gdy pojawi się nowy termin, zobaczysz go tutaj i na ekranie głównym.</p>';
  podepnijKarty(listaEl);
  fokus();
 }

 window.Dzis={seed,aktywne,chip,chipH,karta,menuH,podepnijKarty,zachowajFokus,uruchom,uruchomRodzaj,otworz:AKCJE.otworz,zalatwione,niePrzypominaj,renderujListe,renderDzis,icsTekst,pobierzIcs,etykieta,zrodloH,stanNa,dni};

 seed();renderDzis();
 Stan.on('zmiana',e=>{
  renderDzis();
  if(typeof app!=='undefined'&&app.classList.contains('todo'))renderujListe();
 });
})();
