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
  if(k==='pay')return t.dane?{rodzaj:'zaplac',etykieta:'Zapłać'}:{rodzaj:'jakZaplacic',etykieta:'Jak zapłacić'};
  if(k==='letter'&&!t.dane?.informacyjne)return {rodzaj:'odpowiedz',etykieta:'Odpowiedz'};
  if(t.i==='mail')return {rodzaj:'otworz',etykieta:'Otwórz'};
  if(k==='renew')return {rodzaj:'wniosek-dowod',etykieta:'Złóż wniosek'};
  return {rodzaj:'otworz',etykieta:'Zapytaj'};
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
    akcja:Object.assign(rodzajAkcji(t),{q:t.q||t.h,scenariusz:t.k,sprawa:t.sprawa}),pilna:!!t.u,kwota:kwota(t),typ:t.i==='mail'?'pismo':'',ikona:t.i};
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
 const chipH=s=>{const c=chip(s);return c?`<span class="chip ${c.ton}">${h(c.tekst)} · ${c.data}</span>`:''};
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
     cofnij:()=>{przywroc(s);return say('Cofnąłem zlecenie. OC dalej czeka na Twoją decyzję.')},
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
  odpowiedz(s){
   startTopic(s.akcja.q||'Odpowiedz na pismo',async()=>{
    await say('Mogę przygotować szkic odpowiedzi z Twoich plików. Najpierw potrzebuję Twojej zgody na ich odczyt.');
    await confirmCard({icon:'mail',title:'Odpowiedź na pismo',source:'e-Doręczenia, stan na '+stanNa(),
     streszczenie:'Przygotuję szkic odpowiedzi z Twoich plików. Nic nie wyślę bez Twojej zgody.',
     skutek:s.termin?'Termin na odpowiedź mija '+Stan.pl(s.termin)+'. Po terminie urząd może rozstrzygnąć sprawę bez Twoich wyjaśnień.':'',
     rows:[['Pismo',s.tytul],['Z czego skorzystam','pliki w aplikacji: faktury i umowy'],['Wysyłka','dopiero po Twoim podpisie']],
     decyduje:'urząd, który wysłał pismo',oplata:'bezpłatnie',odwracalne:true,
     label:'Przygotuj szkic',labelAnuluj:'Nie przygotowuj',
     then:()=>{if(typeof S!=='undefined'&&S.letter)return S.letter();return say('Szkic odpowiedzi przygotuję po wybraniu załączników.')}});
   });
  },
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
 function uruchom(id){
  const s=Stan.sprawa(id);if(!s)return;
  const rodzaj=s.akcja?.rodzaj||s.akcja?.klucz||'otworz';
  if(typeof closeTodo==='function')closeTodo();
  setTimeout(()=>(AKCJE[rodzaj]||AKCJE.otworz)(Object.assign({akcja:{}},s)),typeof closeTodo==='function'?180:0);
 }
 function uruchomRodzaj(r,s){if(typeof closeTodo==='function')closeTodo();setTimeout(()=>(AKCJE[r]||AKCJE.otworz)(Object.assign({akcja:{}},s)),0)}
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

 /* ---------- karta „Dziś” na ekranie głównym ---------- */
 function renderDzis(){
  const box=document.getElementById('dzis'),rs=document.getElementById('tiles');if(!box)return;
  const a=aktywne(),s=a[0];
  if(!s){box.innerHTML='';box.hidden=true}
  else{
   box.hidden=false;
   box.innerHTML=`<section class="dzis-card" aria-labelledby="dzisH"><div class="dzis-top"><span class="dzis-tag" id="dzisH">Dziś</span>${chipH(s)}</div>
    <b class="dzis-t">${h(s.tytul)}</b>
    <p class="dzis-d">${h(s.dotyczy||s.nastepnyKrok||'')}</p>
    <div class="dzis-a"><button type="button" class="btn primary" data-a="go">${h(etykieta(s))}</button><button type="button" class="btn ghost" data-a="wiecej">Szczegóły</button></div>
    <p class="dzis-z">${zrodloH(s)}</p></section>`;
   box.querySelector('[data-a=go]').onclick=()=>uruchom(s.id);
   box.querySelector('[data-a=wiecej]').onclick=()=>openTodo();
  }
  if(rs){
   const n=a.length,reszta=n-1;
   rs.innerHTML=`<button class="rsum" aria-label="Do załatwienia: ${n}"><span class="rdot">${n}</span><span class="tx"><b>${n?'Do załatwienia':'Nic do załatwienia'}</b><small>${n?(reszta>0?'jeszcze '+reszta+' '+(reszta===1?'sprawa':reszta<5?'sprawy':'spraw'):'tylko ta jedna sprawa'):'Brak spraw z terminem'}</small></span>${svg('chev')}</button>`;
   rs.querySelector('.rsum').onclick=openTodo;
  }
  if(typeof layout==='function')layout();
 }

 /* ---------- lista w arkuszu „Do załatwienia” ---------- */
 function karta(s,opcje={}){
  const c=chipH(s);
  return `<article class="zad" data-id="${h(s.id)}"><div class="zad-h"><span class="ti">${svg(s.ikona||'bell')}</span><b>${h(s.tytul)}</b>${c}</div>
   ${s.dotyczy?`<p class="zad-d">${h(s.dotyczy)}</p>`:''}${s.nastepnyKrok&&opcje.krok&&s.nastepnyKrok!==s.dotyczy?`<p class="zad-k">${h(s.nastepnyKrok)}</p>`:''}
   ${typeof s.przypomnienie==='string'?`<p class="zad-k"><span>Przypomnienie:</span> ${h(Stan.pl(s.przypomnienie))}</p>`:''}
   <p class="zad-z">${zrodloH(s)}</p>
   <div class="zad-a">${opcje.bezAkcji?'':`<button type="button" class="btn primary" data-a="go">${h(etykieta(s))}</button>`}</div>
   <div class="zad-b">${s.status!=='zakonczona'?'<button type="button" data-a="zal">Już załatwione</button>':''}${opcje.wlacz?'<button type="button" data-a="wlacz">Włącz przypomnienia</button>':'<button type="button" data-a="nie">Nie przypominaj</button>'}${s.termin?'<button type="button" data-a="ics">Dodaj do kalendarza</button>':''}</div></article>`;
 }
 function podepnijKarty(root){
  root.querySelectorAll('.zad').forEach(el=>{
   const id=el.dataset.id;
   el.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{
    const a=b.dataset.a;
    if(a==='go')uruchom(id);else if(a==='zal')zalatwione(id);else if(a==='nie')niePrzypominaj(id);else if(a==='wlacz')wlaczPrzypomnienia(id);else if(a==='ics')pobierzIcs(id);
   });
  });
 }
 let listaEl=null;
 function renderujListe(el){
  if(el)listaEl=el;if(!listaEl)return;
  const a=aktywne();
  listaEl.classList.add('zadlista');
  listaEl.innerHTML=a.length?a.map(s=>karta(s)).join(''):'<p class="zad-pusto">Nic nie czeka na Twoją decyzję. Gdy pojawi się nowy termin, zobaczysz go tutaj i na ekranie głównym.</p>';
  podepnijKarty(listaEl);
 }

 window.Dzis={seed,aktywne,chip,chipH,karta,podepnijKarty,uruchom,uruchomRodzaj,otworz:AKCJE.otworz,zalatwione,niePrzypominaj,renderujListe,renderDzis,icsTekst,pobierzIcs,etykieta,zrodloH,stanNa,dni};

 seed();renderDzis();
 Stan.on('zmiana',e=>{
  renderDzis();
  if(typeof app!=='undefined'&&app.classList.contains('todo'))renderujListe();
 });
})();
