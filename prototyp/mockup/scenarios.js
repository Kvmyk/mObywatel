/* tryb skryptowy (bez serwera): zastrzec = w bankach (SDZ), zablokować = zawieszenie e-dowodu na 14 dni, unieważnić = na stałe.
   Wszystkie dane (imię, urząd, kwoty, pojazdy, terminy, punkty) bierzemy z bieżącej osoby (OS, osoby.js), terminy liczymy od dzisiaj (dPlus).
   Karty potwierdzenia dostają pola v2 (streszczenie, skutek, decyduje, oplata, odwracalne, cofnij), a złożona sprawa trafia do window.Stan (Moje sprawy). */
const OFF={zastrz:false,zab:false,uniew:false,pesel:!!window.Stan?.get('dostep')?.pesel||OS.id==='jan',...window.Stan?.get('blokadySkryptowe')};
/* Jan zaczyna z zastrzeżonym PESEL (tak jak na serwerze asystenta), więc „odblokuj PESEL na chwilę” ma sens */
function zapiszBlokady(zmiany){Object.assign(OFF,zmiany);window.Stan?.set('blokadySkryptowe',OFF)}
const DOC=id=>DOCS.find(d=>d.id===id);
const POJ=()=>DOC('auto');
const imieNazw=()=>OS.imie+' '+OS.nazwisko;
/* „w Gdańsku” zamiast „w mieście Gdańsk”: miejscownik dla miast z danych demo, dla innych bezpieczna forma opisowa */
const MIEJSCOWNIK={'Elbląg':'w Elblągu','Gdańsk':'w Gdańsku','Warszawa':'w Warszawie','Kraków':'w Krakowie','Lublin':'w Lublinie','Bodzentyn':'w Bodzentynie'};
const wMiejscu=m=>MIEJSCOWNIK[m]||'w miejscowości '+m;
const maskPesel=p=>p.slice(0,6)+'•••'+p.slice(9);
/* dane kafelka danej osoby dla scenariusza k (pierwszy pasujący); scisle: bez dopasowania do słowa n zwraca null zamiast pierwszego kafelka */
function daneKafla(k,n,scisle){const t=TILES.filter(x=>(x.k0||x.k)===k&&x.dane);if(n&&(scisle||t.length>1)){const m=t.find(x=>norm(x.dane.tytul||'').split(/\s+/).some(w=>w.length>=3&&n.includes(w.slice(0,5))));if(m||scisle)return m?m.dane:null}return t.length?t[0].dane:null}
/* sprawa w Stanie zasiana z kafelka (dzis.js: id „kafelek-<numer>”) */
const sprawaKafla=d=>{const i=TILES.findIndex(t=>t.dane===d);return i<0?null:window.Stan?.sprawa('kafelek-'+i)||null};
/* nieopłacony mandat tej osoby albo null */
const mandatDoZaplaty=()=>{const d=daneKafla('pay','mandat',true);return d&&sprawaKafla(d)?.status!=='zakonczona'?d:null};
/* dd.mm.rrrr -> RRRR-MM-DD */
const isoZ=s=>{const m=/(\d{2})\.(\d{2})\.(\d{4})/.exec(s||'');return m?m[3]+'-'+m[2]+'-'+m[1]:''};
const dniDo=s=>{const i=isoZ(s);if(!i)return null;const t=new Date();t.setHours(0,0,0,0);return Math.round((new Date(i+'T00:00:00')-t)/864e5)};
/* termin odpowiedzi na wezwanie: 7 dni od odebrania pisma (bez daty odebrania: d.dni od dzisiaj) */
const terminPisma=d=>{const n=dniDo(d.odebrane);return n==null?dPlus(d.dni):dPlus(n+7)};
let SEQ=0;
const idSpr=p=>p+'-'+OS.id+'-'+Date.now().toString(36)+(++SEQ);
const nrSpr=p=>p+'/'+ROK_BIEZ+'/'+(100+Math.floor(Math.random()*900))+' '+(100+Math.floor(Math.random()*900));
/* Moje sprawy (stan.js, ux1); bez stan.js nic się nie dzieje */
function zapiszSprawe(o){try{window.Stan&&window.Stan.dodajSprawe(Object.assign({status:'w-toku',kategoria:'inne'},o))}catch(e){console.warn('Stan:',e)}}
function cofnietaSprawa(id,tytul){zapiszSprawe({id,tytul,status:'zakonczona',nastepnyKrok:'Cofnięte. Nic nie zostało wysłane.'})}
const peselZastrzezony=()=>Boolean((OFF.uniew||OFF.pesel)&&!(OFF.peselDo>Date.now()));
const peselTytul='Zastrzeżenie numeru PESEL';
const peselCofniecieTytul='Czasowe cofnięcie zastrzeżenia PESEL';
function ustawZastrzezeniePesel(dni=0){
 const doKiedy=new Date();
 doKiedy.setDate(doKiedy.getDate()+dni);
 zapiszBlokady({pesel:true,peselDo:dni?doKiedy.getTime():null});
}
function zapiszSprawePesel(id,dni=0){
 if(dni)zapiszSprawe({id,tytul:peselCofniecieTytul,status:'w-toku',termin:dIso(dni),nastepnyKrok:'PESEL zastrzeże się znowu sam '+dPlus(dni),kategoria:'bezpieczenstwo'});
 else zapiszSprawe({id,tytul:peselTytul,status:'zakonczona',nastepnyKrok:'Przed kredytem cofnij zastrzeżenie na kilka dni',kategoria:'bezpieczenstwo'});
}
/* punkty karne: te same dane w czacie (S.punkty) i na ekranie z karty prawa jazdy (openPunkty) */
function punktyKarta(p){
 return {rows:[['Ostatnie wykroczenie',p.wykroczenie],['Wygasają',mandatDoZaplaty()?'rok po opłaceniu mandatu':p.wygasaja],['Limit',p.limit+' pkt'+(p.limitDo?' do '+p.limitDo:'')]],
  note:(p.proba?p.proba+' ':'')+'Punkty wygasają po roku od opłacenia mandatu.'};
}
function openPunkty(back,backLabel){
 const p=DOC('pj')?.punkty;if(!p)return;
 const k=punktyKarta(p),m=p.ile?mandatDoZaplaty():null;
 const det=openDetail('Punkty karne',`<section class="ui direct-detail">${hd('clock',p.ile?'Punkty karne: '+p.ile+' z '+p.limit:'Nie masz punktów karnych')}
  <div class="rows">${rowsH(p.ile?k.rows:[['Limit',p.limit+' pkt']])}</div>${p.ile?`<div class="note">${k.note}</div>`:''}${srcH('CEPiK, stan na '+today())}
  <div class="actions">${m?`<button type="button" class="btn primary" data-a="mandat">Zapłać mandat ${m.kwotaKr}</button>`:''}<button type="button" class="btn ghost" data-a="ask">Zapytaj asystenta</button></div>
 </section>`,{back,backLabel});
 const zamknij=()=>det.classList.remove('on');
 det.querySelector('[data-a="mandat"]')?.addEventListener('click',()=>{if(!document.documentElement.classList.contains('tryb-prosty'))zamknij();zaplacNaleznosc(m,'Chcę zapłacić mandat')});
 det.querySelector('[data-a="ask"]').onclick=()=>{zamknij();startTopic('Ile mam punktów karnych?',()=>S.punkty())};
}
/* ---------- pismo z e-Doręczeń: najpierw treść i termin, potem „Odpowiedz” albo „Wyjaśnij z asystentem” ---------- */
const prosty=()=>document.documentElement.classList.contains('tryb-prosty');
function oznaczPrzeczytane(d){
 const s=sprawaKafla(d);if(!s||!window.Stan)return;
 const p=Stan.get('przeczytane')||[];if(p.indexOf(s.id)<0)Stan.set('przeczytane',p.concat(s.id));
}
function openPismo(d){
 oznaczPrzeczytane(d);
 const kafel=TILES.find(t=>t.dane===d);
 const wiersze=[['Nadawca',d.nadawca],...(d.odebrane?[['Odebrane',d.odebrane]]:[]),...(!d.informacyjne&&d.dni?[['Odpowiedź do',terminPisma(d)]]:[])];
 const pouczenie=d.informacyjne?`<p class="pismo-nic">${svg('check')}<span>${d.odwolanie||'To informacja. Nic nie musisz robić.'}</span></p>`:'';
 const akcje=(d.informacyjne?'<button type="button" class="btn primary" data-a="gotowe">Gotowe</button>':'<button type="button" class="btn primary" data-a="odpowiedz">Odpowiedz</button>')+
  (prosty()?'':'<button type="button" class="btn ghost" data-a="wyjasnij">Wyjaśnij z asystentem</button>');
 const det=openDetail('Pismo',`<section class="ui direct-detail pismo">${hd('mail',d.tytul)}
  <div class="rows">${rowsH(wiersze)}</div>
  <div class="body"><p>${d.tresc}</p></div>${pouczenie}
  <button type="button" class="btn ghost pismo-or" data-a="oryginal">${svg('doc')}Pokaż oryginał pisma</button>
  <div class="actions">${akcje}</div>
  ${srcH('e-Doręczenia, skrzynka w mObywatelu')}
 </section>`);
 const zamknij=det.querySelector('#dclose').onclick;
 const doRozmowy=(q,fn)=>{zamknij();window.KONTEKST_TEMATU='Ekran pisma z e-Doręczeń. Nadawca: '+d.nadawca+'. Tytuł: '+d.tytul+(d.odebrane?'. Odebrane: '+d.odebrane:'')+'.';startTopic(q,fn);window.KONTEKST_TEMATU=null};
 det.querySelector('[data-a="gotowe"]')?.addEventListener('click',zamknij);
 det.querySelector('[data-a="odpowiedz"]')?.addEventListener('click',()=>doRozmowy('Chcę odpowiedzieć na pismo',()=>S.letter(d,{odpowiedz:true})));
 det.querySelector('[data-a="wyjasnij"]')?.addEventListener('click',()=>doRozmowy(kafel?.q||'Co jest w tym piśmie?',()=>S.letter(d)));
 det.querySelector('[data-a="oryginal"]').onclick=()=>pokazOryginal(d);
}
/* oryginał: w pokazie odtworzenie treści pisma; w usłudze plik PDF z e-Doręczeń */
function pokazOryginal(d){
 openDetail('Oryginał pisma',`<article class="oryginal">
  <p class="or-nad"><b>${d.nadawca}</b></p>${d.odebrane?`<p class="or-data">${d.odebrane}</p>`:''}
  <p class="or-adr">${imieNazw()}<br>${OS.moje?.adres||''}</p>
  <h3>${d.tytul}</h3><p>${d.tresc}</p>${d.odwolanie?`<p><b>Pouczenie</b></p><p>${d.odwolanie}</p>`:''}
  <p class="or-podp">Dokument podpisany elektronicznie</p></article>
  <p class="or-uwaga">To prototyp: odtworzenie treści pisma. W usłudze tu otworzy się plik PDF z e-Doręczeń.</p>`,{back:()=>openPismo(d),backLabel:'Wróć do pisma'});
}
/* załączniki odpowiedzi: lista plików ze szkicu, każdy z podglądem, możliwość odznaczenia i dodania własnego pliku */
const zalacznikiZeSzkicu=d=>{const m=/Załączniki:\s*([^<]*?)\.?\s*$/.exec(d.szkic||'');return m?m[1].split(/,\s*/).filter(Boolean):[]};
function podgladPliku(nazwa){
 openDetail('Podgląd pliku',`<article class="oryginal"><p class="or-nad"><b>${esc(nazwa)}</b></p>
  <p><span>Plik:</span> <b>${esc(nazwa)}.pdf</b></p><p><span>Skąd:</span> <b>pliki na telefonie</b></p></article>
  <p class="or-uwaga">To prototyp: przykładowy podgląd. W usłudze zobaczysz tu cały plik.</p>`,{backLabel:'Wróć do rozmowy'});
}
async function wyborZalacznikow(d){
 const pliki=zalacznikiZeSzkicu(d);
 const li=(nazwa,i)=>`<li><label><input type="checkbox" checked data-plik="${i}"><span>${esc(nazwa)}</span></label><button type="button" class="zal-pod" data-pod="${i}">Podgląd</button></li>`;
 const c=await card(`<div class="ui zal" data-bez-oceny>${hd('doc','Załączniki do odpowiedzi')}
  <p class="zal-z">Pliki z telefonu. Zaznacz te, które chcesz wysłać.</p>
  <ul class="zal-l">${pliki.map(li).join('')}</ul>
  <label class="btn ghost zal-dodaj">Dodaj plik z telefonu<input type="file" multiple accept="application/pdf,image/*"></label>
  <div class="actions"><button type="button" class="btn primary" data-a="dalej">Dalej</button></div></div>`);
 const lista=c.querySelector('.zal-l'),nazwy=pliki.slice(),url={};
 const podepnij=()=>lista.querySelectorAll('[data-pod]').forEach(b=>b.onclick=()=>{const i=+b.dataset.pod;if(url[i])window.open(url[i],'_blank','noopener');else podgladPliku(nazwy[i])});
 podepnij();
 c.querySelector('input[type=file]').onchange=e=>{
  [...e.target.files].forEach(f=>{const i=nazwy.length;nazwy.push(f.name);url[i]=URL.createObjectURL(f);lista.insertAdjacentHTML('beforeend',li(f.name,i))});
  e.target.value='';podepnij();
 };
 c.querySelector('[data-a="dalej"]').onclick=()=>{
  const wybrane=[...lista.querySelectorAll('[data-plik]')].filter(x=>x.checked).map(x=>nazwy[+x.dataset.plik]);
  lista.querySelectorAll('input').forEach(x=>x.disabled=true);
  c.querySelector('.zal-dodaj').hidden=true;c.querySelector('.actions').remove();
  act(()=>S.letterWyslij(d,wybrane));
 };
}
/* ---------- płatność (ePłatności): ta sama treść w czacie (S.pay) i na ekranie Widoku prostego (openPlatnosc) ----------
   Najpierw kwota, odbiorca i tytuł (jak w aplikacji banku), potem wybór metody: BLIK, karta, Apple Pay, Google Pay (gov.pl, 03.11.2026). */
const METODY_PLATNOSCI=['BLIK','Karta płatnicza','Apple Pay','Google Pay'];
const platnoscH=d=>`<strong>Zapłacisz ${d.kwotaKr}</strong><span class="cc-odb"><span>Odbiorca:</span> <span>${d.organ}</span></span><span class="cc-odb"><span>Za co:</span> <span>${d.tytul}</span></span>`;
const metodyH=dom=>{const id='metoda-'+ ++SEQ;return `<label class="cc-wybor" for="${id}"><span>Metoda płatności</span><select id="${id}" data-metoda>${METODY_PLATNOSCI.map(m=>`<option value="${m}"${m===dom?' selected':''}>${m}</option>`).join('')}</select></label>`};
const wierszePlatnosci=d=>[['Za co',d.tytul],...(d.rata?[['Szczegóły',d.rata]]:[]),['Kwota',d.kwota],['Termin',dPlus(d.dni)],['Odbiorca',d.organ]];
/* zapis wyniku: sprawa z kafelka (jeśli jest) przechodzi do „Zakończone” z numerem potwierdzenia */
function zaplacono(d,metoda){
 const s=sprawaKafla(d),nr=nrSpr('EP'),m=metoda||d.metoda||'BLIK';
 return {nr,rows:[['Kwota',d.kwota],['Odbiorca',d.organ],['Metoda',m],['Potwierdzenie',nr],['Prowizja','brak']],
  sprawa:{id:s?.id||idSpr('platnosc'),tytul:s?.tytul||d.tytul+': zapłacono',status:'zakonczona',numer:nr,nastepnyKrok:'Zapłacone, nic więcej nie trzeba.',kategoria:s?.kategoria||'platnosci'}};
}
/* Widok prosty: płatność jako zwykły ekran, bez czatu i bez wprowadzenia o asystencie AI */
function openPlatnosc(d,back,backLabel){
 const det=openDetail('Płatność',`<section class="ui direct-detail cc platnosc">${hd('coin',d.tytul)}
  <p class="cc-sum">${platnoscH(d)}</p>
  <div class="rows">${rowsH(wierszePlatnosci(d).filter(r=>!['Za co','Odbiorca','Kwota'].includes(r[0])))}</div>${d.uwaga?`<div class="note">${d.uwaga}</div>`:''}
  <div class="cc-eff">${svg('alert')}<span>Po zapłacie nie da się jej cofnąć. Zwrot możliwy tylko przez urząd.</span></div>
  ${metodyH(d.metoda)}
  <div class="actions"><button type="button" class="btn primary" data-a="zaplac">Zapłać ${d.kwotaKr}</button><button type="button" class="btn ghost" data-a="nie">Nie płać</button></div>
  ${srcH('ePłatności, stan na '+today())}
 </section>`,{back,backLabel});
 const zamknij=det.querySelector('#dclose').onclick;
 det.querySelector('[data-a="nie"]').onclick=zamknij;
 const ok=det.querySelector('[data-a="zaplac"]');
 ok.onclick=async()=>{
  ok.disabled=true;
  if(!await faceid({anuluj:true})){ok.disabled=false;ok.focus();return}
  const p=zaplacono(d,det.querySelector('[data-metoda]').value);
  window.Stan?.dodajSprawe(p.sprawa);
  const box=det.querySelector('.platnosc');
  box.innerHTML=`${hd('check','Zapłacono')}<p class="pesel-status ok" role="status">${svg('check')}<b>Zapłacono ${d.kwotaKr}</b></p><div class="rows">${rowsH(p.rows)}</div>${srcH('ePłatności, godz. '+now())}
   <div class="actions"><button type="button" class="btn primary" data-a="gotowe">Gotowe</button></div>`;
  const g=box.querySelector('[data-a="gotowe"]');g.onclick=zamknij;g.focus({preventScroll:true});
 };
}
/* jedno wejście do płatności z kart i ekranów: Widok prosty -> ekran, poza nim -> karta w rozmowie */
function zaplacNaleznosc(d,q){
 if(document.documentElement.classList.contains('tryb-prosty'))return openPlatnosc(d);
 startTopic(q||'Chcę zapłacić: '+d.tytul,()=>S.pay(d));
}
/* ekran Zastrzeż PESEL. Stany: niezastrzeżony (Zastrzeż), zastrzeżony (status i „Muszę wziąć kredyt”), cofanie (wybór czasu).
   o.sukces: właśnie się udało, więc główną akcją jest „Gotowe”; o.cofnij: od razu wybór czasu cofnięcia. */
function openPesel(back,backLabel,feedback='',o={}){
 const reserved=peselZastrzezony();
 const temporary=OFF.peselDo>Date.now();
 const cofanie=reserved&&!!o.cofnij;
 const status=reserved?(OFF.uniew?'Zastrzeżony z urzędu':'Zastrzeżony'):'Niezastrzeżony';
 const until=temporary?new Date(OFF.peselDo).toLocaleString('pl-PL',{dateStyle:'short',timeStyle:'short'}):'';
 const tytul=cofanie?'Cofnij zastrzeżenie PESEL':reserved?'PESEL zastrzeżony':'Zastrzeż PESEL';
 const opis=cofanie?`<label for="pesel-days">Na jak długo cofnąć zastrzeżenie?</label>
  <select id="pesel-days"><option value="">Wybierz czas</option><option value="1">1 dzień</option><option value="3">3 dni</option><option value="7">Tydzień</option></select>
  <p>W wybranym czasie bank może udzielić kredytu na Twój PESEL. Potem numer zastrzeże się sam.</p>`
  :reserved?'<p>Nikt nie weźmie kredytu ani pożyczki na Twój numer PESEL. Przed własnym kredytem cofniesz zastrzeżenie na kilka dni.</p>'
  :'<p>Zastrzeżenie chroni przed wykorzystaniem Twojego numeru PESEL do wzięcia kredytu lub pożyczki. Możesz je później cofnąć.</p>';
 const akcje=cofanie?'<button type="button" class="btn primary" data-pesel-confirm disabled>Cofnij zastrzeżenie czasowo</button><button type="button" class="btn ghost" data-pesel-back>Anuluj</button>'
  :reserved?'<button type="button" class="btn primary" data-pesel-done>Gotowe</button><button type="button" class="btn ghost" data-pesel-credit>Muszę wziąć kredyt</button>'
  :o.sukces?'<button type="button" class="btn primary" data-pesel-done>Gotowe</button><button type="button" class="btn ghost" data-pesel-confirm>Zastrzeż PESEL</button>'
  :'<button type="button" class="btn primary" data-pesel-confirm>Zastrzeż PESEL</button><button type="button" class="btn ghost" data-pesel-done>Anuluj</button>';
 const det=openDetail(tytul,`<section class="ui direct-detail">
  <p>Tryb demonstracyjny. Pokaz korzysta z przykładowych danych w tej przeglądarce.</p>
  ${feedback?`<p role="status" class="pesel-status${o.sukces?' ok':''}">${o.sukces?svg('check'):''}<b>${feedback}</b></p>`:''}
  <div class="rows">${rowsH([['Status PESEL',status],['PESEL',maskPesel(OS.moje.pesel)],...(until?[['Ponowne zastrzeżenie',until]]:[])])}</div>
  ${opis}
  <div class="actions">${akcje}</div>
  <button type="button" class="btn ghost" data-pesel-help>Zapytaj asystenta o zastrzeżenie PESEL</button>
 </section>`,{back,backLabel});
 const days=det.querySelector('#pesel-days'),confirm=det.querySelector('[data-pesel-confirm]'),zamknij=det.querySelector('#dclose').onclick;
 if(days)days.onchange=()=>{confirm.disabled=!days.value};
 det.querySelector('[data-pesel-done]')?.addEventListener('click',zamknij);
 det.querySelector('[data-pesel-credit]')?.addEventListener('click',()=>{openPesel(back,backLabel,'',{cofnij:true});det.querySelector('#pesel-days')?.focus()});
 det.querySelector('[data-pesel-back]')?.addEventListener('click',()=>openPesel(back,backLabel));
 if(o.sukces)det.querySelector('[data-pesel-done]')?.focus({preventScroll:true});
 det.querySelector('[data-pesel-help]').onclick=()=>{
  det.classList.remove('on');
  startTopic('Co daje zastrzeżenie PESEL?',()=>say('Zastrzeżenie chroni przed wykorzystaniem Twojego numeru do wzięcia kredytu lub pożyczki. Nadal możesz korzystać z opieki zdrowotnej i załatwiać sprawy urzędowe. Aby zmienić status, wróć do usługi Zastrzeż PESEL.'));
 };
 if(!confirm)return;
 confirm.onclick=async()=>{
  confirm.disabled=true;
  const duration=Number(days?.value||0);
  if(!await faceid({anuluj:true})){
   confirm.disabled=false;
   confirm.focus();
   return;
  }
  if(reserved===peselZastrzezony()){
   ustawZastrzezeniePesel(duration);
   zapiszSprawePesel(idSpr(duration?'peselodb':'pesel'),duration);
   openPesel(back,backLabel,duration?'Zastrzeżenie cofnięte czasowo.':'PESEL zastrzeżony.',{sukces:true});
  }else openPesel(back,backLabel,'Status PESEL się zmienił. Sprawdź go przed podjęciem decyzji.');
 };
}
const przypomnienie=(kiedy,o)=>{
 const id=o?.id||idSpr('przyp');
 zapiszSprawe({status:'do-zalatwienia',tytul:'Przypomnienie: '+kiedy,...o,id});
 return result({title:'Przypomnienie ustawione',sprawa:false,rows:[['Kiedy',kiedy]],cofnij:()=>window.Stan?.usunSprawe(id)});
};

const S={
 /* ---------- zgubiony portfel ---------- */
 async portfel(){
  await say('Przykro mi. Najpierw zadbajmy, żeby nikt nie użył Twoich dokumentów. Co było w portfelu?');
  const opcje=['Dowód osobisty'].concat(DOC('pj')?['Prawo jazdy']:[],['Karty płatnicze'],DOC('kdr')?['Karta Dużej Rodziny']:[],DOC('leg')?['Legitymacja studencka']:[],DOC('emeryt')?['Legitymacja emeryta']:[]);
  multi(opcje,async sel=>{
   const has=x=>sel.includes(x);
   S.reszta={pj:has('Prawo jazdy'),kdr:has('Karta Dużej Rodziny'),cards:has('Karty płatnicze'),leg:has('Legitymacja studencka'),emeryt:has('Legitymacja emeryta')};
   if(!has('Dowód osobisty')){await S.reszty();await S.koniec();return}
   await S.zastrzez();
  });
 },
 async zastrzez(){
  const id='blokada-dowodu',T='Zastrzeżenie i blokada dowodu';
  const przed={zastrz:OFF.zastrz,zab:OFF.zab},plakietka=window.Stan?.status('dowod'),sprawa=window.Stan?.sprawa(id);
  await confirmCard({icon:'shield',title:T,source:'System Dokumenty Zastrzeżone (ZBP), Rejestr Dowodów Osobistych',rows:[['Dowód osobisty',OS.moje.nr_dowodu],['Zastrzeżenie','w bankach'],['Blokada','do '+dPlus(14)]],
   note:'Jeśli w ciągu 14 dni nie odblokujesz dowodu, zostanie unieważniony.',label:'Zastrzeż i zablokuj',
   streszczenie:'Banki zobaczą, że Twój dowód jest zastrzeżony, a sam dowód będzie zablokowany na 14 dni.',
   skutek:'Nikt nie weźmie na niego kredytu ani nie założy konta. Ty też nie użyjesz tego dowodu, dopóki go nie odblokujesz.',
   decyduje:'System Dokumenty Zastrzeżone i Rejestr Dowodów Osobistych',oplata:'bezpłatnie',odwracalne:true,
   cofnij:()=>{
    zapiszBlokady(przed);window.Stan?.status('dowod',plakietka||null);
    if(sprawa)window.Stan?.dodajSprawe(sprawa);else window.Stan?.usunSprawe(id);
   },
   then:async()=>{
    zapiszBlokady({zastrz:true,zab:true});
    await result({title:'Dowód zastrzeżony i zablokowany',source:'godz. '+now(),rows:[['Zastrzeżenie','w bankach'],['Blokada','do '+dPlus(14)]]});
    await S.reszty();
    await S.koniec();
   }});
 },
 async reszty(){
  const r=S.reszta||{};S.reszta=null;
  if(r.pj)await say('Prawa jazdy nie zastrzeżesz w aplikacji. Utratę zgłosisz razem z wnioskiem o wtórnik przez ePUAP albo w wydziale komunikacji, opłata 100 zł.');
  if(r.kdr)await say('Karta Dużej Rodziny w telefonie działa dalej. Duplikat karty plastikowej zamówisz w gminie za 16 zł.');
  if(r.leg)await say('mLegitymacja w telefonie działa dalej. Zgubioną plastikową legitymację zgłoś w dziekanacie, tam zamówisz duplikat.');
  if(r.emeryt)await say('Legitymacja emeryta w telefonie działa dalej. Duplikat plastikowej zamówisz w ZUS.');
  if(r.cards)await S.cards();
 },
 async koniec(){
  if(OFF.uniew){
   await say('Co dalej?');
   chips([{label:'Wniosek o nowy dowód',go:()=>S.renew('utrata')},{label:'Na razie wystarczy',go:()=>say('Gotowe. Zaświadczenie o utracie znajdziesz w skrzynce e-Doręczeń.')}]);
   return;
  }
  if(!OFF.zab){await say('Gotowe.');return}
  if(OFF.pesel&&!(OFF.peselDo>Date.now())){await say('Twój PESEL też jest już zastrzeżony, więc nikt nie weźmie kredytu na Twoje dane.');await S.koniec2();return}
  await say('Blokada nie zastrzega PESEL. Chcesz zastrzec go osobno?');
  chips([{label:'Zastrzeż PESEL',go:()=>S.pesel(S.koniec2)},{label:'Unieważnij dowód na stałe',go:S.uniewaznij},{label:'Na razie wystarczy',go:S.koniec2}]);
 },
 async koniec2(){await say('Gotowe. Jeśli portfel się nie znajdzie, unieważnię dowód i złożysz wniosek o nowy. Jeśli się znajdzie, napisz „'+rodz('znalazłam','znalazłem')+' portfel”.')},
 async uniewaznij(){
  await say('Unieważnię dowód na stałe. Tego nie da się cofnąć, a PESEL zastrzeże się wtedy sam.');
  await confirmCard({icon:'shield',title:'Unieważnienie dowodu',source:'Rejestr Dowodów Osobistych',rows:[['Dowód osobisty',OS.moje.nr_dowodu],['Unieważnienie','na stałe']],
   note:'Zaświadczenie o utracie przyjdzie do skrzynki e-Doręczeń. Jest ważne do 2 miesięcy, ale nie jest dokumentem tożsamości.',label:'Unieważnij',
   streszczenie:'Twój dowód przestanie działać na zawsze, nawet jeśli się znajdzie.',
   skutek:'PESEL zastrzeże się automatycznie. Żeby mieć dowód, złożysz wniosek o nowy.',
   decyduje:'Rejestr Dowodów Osobistych (urząd gminy)',oplata:'bezpłatnie',odwracalne:false,
   then:async()=>{
    zapiszBlokady({uniew:true,zab:false});
    await result({title:'Dowód unieważniony',source:'Rejestr Dowodów Osobistych, godz. '+now(),rows:[['Dowód osobisty','unieważniony'],['PESEL','zastrzeżony z urzędu']]});
    zapiszSprawe({id:idSpr('uniew'),tytul:'Unieważnienie dowodu',status:'zakonczona',nastepnyKrok:'Złóż wniosek o nowy dowód',kategoria:'dokumenty'});
    await say('Jeśli ktoś go ukradł, zgłoś kradzież na policji.');
    await S.koniec();
   }});
 },
 async znaleziony(){
  if(OFF.uniew){await say('Ten dowód jest już unieważniony i nie da się go przywrócić. Oddaj go w dowolnym urzędzie gminy. Nowy wniosek złożysz tutaj.');chips([{label:'Wniosek o nowy dowód',go:()=>S.renew('utrata')}]);return}
  if(!OFF.zastrz&&!OFF.zab){await say('Świetnie. Dowód nie był zastrzeżony ani zablokowany, więc nic nie trzeba cofać.');return}
  const przed={zastrz:OFF.zastrz,zab:OFF.zab},plakietka=window.Stan?.status('dowod'),sprawa=window.Stan?.sprawa('blokada-dowodu');
  await confirmCard({icon:'shield',title:'Odblokowanie dowodu',source:'System Dokumenty Zastrzeżone, Rejestr Dowodów Osobistych',rows:[['Dowód osobisty',OS.moje.nr_dowodu]].concat(OFF.zastrz?[['Zastrzeżenie w bankach','cofnę']]:[]).concat(OFF.zab?[['Blokada','cofnę']]:[]),
   note:'Cofniesz tylko zastrzeżenie zrobione w aplikacji. Zastrzeżenie z banku cofniesz w banku.',label:'Odblokuj dowód',
   streszczenie:'Twój dowód znowu będzie działał w banku i w urzędzie.',skutek:'Banki przestaną widzieć zastrzeżenie.',
   decyduje:'System Dokumenty Zastrzeżone i Rejestr Dowodów Osobistych',oplata:'bezpłatnie',odwracalne:true,
   cofnij:()=>{
    zapiszBlokady(przed);window.Stan?.status('dowod',plakietka||null);
    if(sprawa)window.Stan?.dodajSprawe(sprawa);
   },
   then:async()=>{
    zapiszBlokady({zastrz:false,zab:false});
    await result({title:'Dowód odblokowany',source:'godz. '+now(),rows:[['Dowód osobisty','ważny, możesz go używać']]});
   }});
 },
 async cards(after){await say((after?'Zostały karty płatnicze. ':'')+'Kart nie zastrzegę za Ciebie, zrobi to bank. Najszybciej w aplikacji banku albo pod numerem <b>+48 828 828 828</b>, jeśli Twój bank jest w systemie Zastrzegam.pl. Zastrzeżonej karty nie da się odblokować, bank wyda nową.')},
 async pesel(next){
  if(OFF.uniew&&!(OFF.peselDo>Date.now())){await say('Twój PESEL jest już zastrzeżony z urzędu, bo dowód został unieważniony.');return}
  if(OFF.pesel&&!(OFF.peselDo>Date.now())){await say('Twój PESEL jest już zastrzeżony. Gdy będziesz chcieć wziąć kredyt, cofnę zastrzeżenie na kilka dni.');chips([{label:'Cofnij zastrzeżenie na chwilę',go:S.peselOdblokuj},{label:'Dobrze'}]);return}
  const id=idSpr('pesel'),T=peselTytul;
  const przed={pesel:OFF.pesel,peselDo:OFF.peselDo};
  await confirmCard({icon:'shield',title:T,source:'Rejestr Zastrzeżeń PESEL',rows:[['PESEL',maskPesel(OS.moje.pesel)],['Od','teraz'],['Do','do odwołania']],
   note:'Do lekarza, apteki czy urzędu pójdziesz jak dotąd.',label:'Zastrzeż PESEL',
   streszczenie:'Bank ani firma pożyczkowa nie dadzą nikomu kredytu na Twój PESEL.',
   skutek:'Przed kredytem musisz sam'+rodz('a','')+' na chwilę cofnąć zastrzeżenie. Zrobisz to tutaj w kilka sekund.',
   decyduje:'Rejestr Zastrzeżeń PESEL',oplata:'bezpłatnie',odwracalne:true,
   cofnij:()=>{zapiszBlokady(przed);cofnietaSprawa(id,T)},
   then:async()=>{
    ustawZastrzezeniePesel();
    await result({title:'PESEL zastrzeżony',sprawa:false,source:'Rejestr Zastrzeżeń PESEL',rows:[['Status','zastrzeżony od '+now()],['Historia sprawdzeń','zobaczysz tutaj, kto i kiedy sprawdzał']]});
    zapiszSprawePesel(id);
    if(typeof next==='function')await next();
   }});
 },
 async peselOdblokuj(){
  if(!(OFF.uniew||OFF.pesel)||OFF.peselDo>Date.now()){
  await say('Twój PESEL jest teraz niezastrzeżony, więc bank może go sprawdzić bez żadnych kroków z Twojej strony. Zastrzeżenie chroni przed kredytem wziętym na Twoje dane. Zastrzec go teraz?');
  chips([{label:'Zastrzeż PESEL',go:()=>S.pesel()},{label:'Po co to?',go:()=>say('Zastrzeżony PESEL blokuje kredyty i chwilówki na Twoje dane: bank musi najpierw zobaczyć, że Ty sam'+rodz('a','')+' cofn'+rodz('ęłaś','ąłeś')+' zastrzeżenie. Lekarza, apteki i urzędu to nie dotyczy. Gdy sam'+rodz('a','')+' chcesz wziąć kredyt, cofniesz zastrzeżenie na 1 dzień, 3 dni albo tydzień, a potem zastrzeże się samo.')},{label:'Na razie nie'}]);
  return}
  await say('Na ile dni mam cofnąć zastrzeżenie PESEL? Potem zastrzeże się znowu samo.');
  const dalej=async n=>{
   const id=idSpr('peselodb'),T=peselCofniecieTytul;
   const przed={pesel:OFF.pesel,peselDo:OFF.peselDo};
   await confirmCard({icon:'shield',title:T,source:'Rejestr Zastrzeżeń PESEL',rows:[['PESEL',maskPesel(OS.moje.pesel)],['Od','teraz'],['Do',dPlus(n)+', '+now()]],
    label:'Cofnij zastrzeżenie na '+(n===1?'1 dzień':n+' dni'),
    streszczenie:'Bank będzie mógł sprawdzić Twój PESEL i udzielić kredytu do '+dPlus(n)+'.',
    skutek:'W tym czasie kredyt na Twój PESEL może wziąć każdy, kto ma Twoje dane. Po '+dPlus(n)+' PESEL zastrzeże się sam.',
    decyduje:'Rejestr Zastrzeżeń PESEL',oplata:'bezpłatnie',odwracalne:true,cofnij:()=>{zapiszBlokady(przed);cofnietaSprawa(id,T)},
    then:async()=>{
     ustawZastrzezeniePesel(n);
     await result({title:'Zastrzeżenie cofnięte czasowo',sprawa:false,source:'Rejestr Zastrzeżeń PESEL, godz. '+now(),rows:[['Do',dPlus(n)],['Potem','PESEL zastrzeże się sam']]});
     zapiszSprawePesel(id,n);
    }});
  };
  chips([{label:'Na 1 dzień',go:()=>dalej(1)},{label:'Na 3 dni',go:()=>dalej(3)},{label:'Na tydzień',go:()=>dalej(7)}]);
 },
 /* ---------- nowy dowód ---------- */
 async renew(arg){
  const d=(arg&&typeof arg==='object'?arg:null)||daneKafla('renew')||{urzad:OS.urzad,powod:'kończy się ważność'};
  const pw=arg==='utrata'?'utrata dowodu':(d.powod||'kończy się ważność'),urz=d.urzad||OS.urzad;
  const id=idSpr('dowod'),T='Wniosek o dowód osobisty';
  await confirmCard({icon:'id',title:T,source:'Rejestr PESEL, Rejestr Dowodów Osobistych',
   rows:[[rodz('Wnioskodawczyni','Wnioskodawca'),imieNazw()],['Powód',pw],['Zdjęcie','z aparatu, urząd może poprosić o inne'],['Urząd',urz],['Wizyta w urzędzie','do '+dPlus(30)+', odciski palców i podpis'],['Opłata','bezpłatnie']],
   label:'Podpisz i wyślij',
   streszczenie:'Wyślesz wniosek o nowy dowód do: '+urz+'.',
   skutek:'Masz 30 dni na wizytę w urzędzie (odciski palców i podpis). Dowód będzie gotowy do 30 dni od wizyty.',
   decyduje:urz,oplata:'bezpłatnie',odwracalne:true,cofnij:()=>cofnietaSprawa(id,T),
   then:async()=>{
    const nr=nrSpr('DO');
    await result({title:'Wniosek złożony',source:'Moje sprawy',rows:[['Numer wniosku',nr],['Teraz','idź do urzędu do '+dKr(30)+', odciski palców i podpis'],['Gotowy','do 30 dni od wizyty'],['Odbiór','osobiście w tym samym urzędzie']]});
    zapiszSprawe({id,tytul:T,status:'w-toku',numer:nr,termin:dIso(30),nastepnyKrok:'Idź do urzędu ('+urz+') na odciski palców i podpis',kategoria:'dokumenty'});
    await say('Przypomnieć Ci o wizycie w urzędzie?');
    chips([{label:'Przypomnij '+dKr(23)+', 9:00',go:()=>przypomnienie(dPlus(23)+', 9:00')},{label:'Na razie nie'}]);
   }});
 },
 /* ---------- stłuczka ---------- */
 async stluczka(){
  if(!POJ()){await say('Nie masz pojazdu w Moich pojazdach. mStłuczka działa, gdy auto jest zarejestrowane w Polsce i widać je w aplikacji. Jeśli prowadzisz cudze auto, spiszcie oświadczenie na papierze albo wezwij policję: <b>112</b>.');return}
  await say('Najpierw najważniejsze: czy ktoś jest ranny?');
  chips([{label:'Tak',go:S.ranni},
   {label:'Nie, nikt nie jest ranny',go:S.stl2}]);
 },
 /* ranni: jeden jasny krok (połączenie z 112), bez oceny i bez dalszych pytań */
 async ranni(){
  const c=await info({icon:'alert',tone:'warn',title:'Zadzwoń pod 112',body:'Przy rannych nie spisujemy oświadczenia. Zadbaj o bezpieczeństwo, włącz światła awaryjne i ustaw trójkąt.'});
  if(!c)return;
  c.dataset.bezOceny='1';c.dataset.trzyma='1';
  c.insertAdjacentHTML('beforeend','<div class="actions"><a class="btn primary" href="tel:112">Zadzwoń pod 112</a></div>');
 },
 async stl2(){
  const a=POJ(),moj=a.model+', '+a.plate+', OC '+(OS.moje.oc||'').split(',')[0];
  const miejsce={marta:'ul. Puławska 145, Warszawa',jan:'ul. Kamieńskiego 11, Kraków',ewa:'ul. Zana 38, Lublin',kacper:'ul. Grunwaldzka 141, Gdańsk'}[OS.id]||'parking, '+OS.miasto;
  S.miejsce=miejsce;
  await say('Dobrze. mStłuczka zadziała, jeśli oboje macie mObywatela, oba auta mają polską rejestrację i zgadzacie się, kto zawinił. Pokażę Twój znak, a drugi kierowca zeskanuje go w swoim mObywatelu i przekaże Ci swoje dane.');
  await sleep(500);
  const pokaz=async(dane,przyklad=false)=>{
   const sprawca=[dane.Kierowca,dane.Pojazd].filter(Boolean).join(', ');
   const drugi=[sprawca,dane.OC&&'OC '+dane.OC].filter(Boolean).join(', ');
   await say('Mam dane obu kierowców.');
   await info({icon:'car',title:'Uczestnicy zdarzenia',source:(przyklad?'Dane przykładowe':'Znak mObywatela')+', lokalizacja: '+miejsce,rows:[['Ty',moj],['Drugi kierowca',esc(drugi)]]});
   await say('Kto spowodował zdarzenie?');
   chips([{label:'Drugi kierowca',go:()=>S.stl3(esc(sprawca),true)},{label:'Ja',go:()=>S.stl3(imieNazw()+', '+a.plate,false)},{label:'Nie jesteśmy zgodni',go:()=>say('Wtedy mStłuczka nie zadziała. Wezwij policję pod numer <b>112</b>.')}]);
  };
  const odbior=typeof przyjmijFlow==='function'?await przyjmijFlow({cel:'mstluczka'}):null;
  const dane=odbior?.wynik?.dane;
  if(odbior?.ok&&dane?.Kierowca&&dane.Pojazd&&!/^brak/i.test(dane.Pojazd))return pokaz(dane);
  await say('Brakuje danych kierowcy lub pojazdu. Pokaż znak ponownie albo wypróbuj scenariusz na przykładowych danych.');
  chips([{label:'Przyjmij dane',go:S.stl2},{label:'Użyj danych przykładowych',go:()=>pokaz({Kierowca:'Piotr Nowak',Pojazd:'Skoda Octavia, WPI 22R31',OC:'PZU'},true)}]);
 },
 async stl3(sprawca,poszkodowany){
  await say('Co się stało? Wybierz albo opisz własnymi słowami.');
  const fin=async opis=>{await say('Dodaj zdjęcia uszkodzeń, dołączę je do oświadczenia.');
   chips([{label:'Dodaj 3 zdjęcia',say:'📷 3 zdjęcia',go:async()=>{
    await confirmCard({icon:'doc',title:'Oświadczenie o zdarzeniu drogowym',source:'mStłuczka, CEPiK, rejestr PESEL',
     rows:[['Data',today()+', '+now()],['Miejsce',S.miejsce||OS.miasto],['Sprawca',sprawca],['Okoliczności',opis],['Zdjęcia','3'],['Potwierdzenie','obie strony w mObywatelu']],
     note:'Dostaniecie oboje PDF z pieczęcią elektroniczną ministra cyfryzacji.',label:'Potwierdź oświadczenie',
     streszczenie:'Potwierdzasz wspólne oświadczenie o stłuczce, takie samo jak papierowe.',
     skutek:'Na tej podstawie ubezpieczyciel sprawcy wypłaci odszkodowanie. Drugi kierowca też musi potwierdzić.',
     decyduje:'ubezpieczyciel sprawcy',oplata:'bezpłatnie',odwracalne:false,
     then:async()=>{
      const nr=nrSpr('mS');
      await result({title:'Oświadczenie potwierdzone',source:'Zapisane w mStłuczce',rows:[['Numer',nr],['PDF','u obu kierowców']]});
      zapiszSprawe({id:idSpr('stl'),tytul:'Oświadczenie o stłuczce',status:'zakonczona',numer:nr,kategoria:'pojazdy'});
      if(!poszkodowany){await say('Szkodę zgłosi drugi kierowca do Twojego ubezpieczyciela. Oświadczenie już ma.');return}
      await say('Zgłosić szkodę do ubezpieczyciela sprawcy? Przekażę oświadczenie i zdjęcia.');
      chips([{label:'Zgłoś szkodę',go:async()=>{const ns=nrSpr('SZ');await result({title:'Szkoda zgłoszona',source:'Przekazane do ubezpieczyciela',rows:[['Numer szkody',ns],['Dalej','ubezpieczyciel potwierdzi i zacznie likwidację w 7 dni'],['Wypłata','zwykle do 30 dni']]});
       zapiszSprawe({id:idSpr('szkoda'),tytul:'Szkoda z OC sprawcy',status:'w-toku',numer:ns,termin:dIso(30),nastepnyKrok:'Ubezpieczyciel odezwie się w ciągu 7 dni',kategoria:'pojazdy'})}},{label:'Nie teraz'}]);
     }});
   }}]);
  };
  chips(['Cofał z miejsca parkingowego','Nie zachował odstępu','Wymusił pierwszeństwo'].map(o=>({label:o,go:()=>fin(o)})));
  pending=t=>fin(t);
 },
 /* ---------- używane auto ---------- */
 async auto(){
  await say('Sprawdzę historię auta, OC i badania. Potrzebuję numeru rejestracyjnego, VIN i daty pierwszej rejestracji. Najprościej zrób zdjęcie dowodu rejestracyjnego.');
  chips([{label:'Zrób zdjęcie dowodu rejestracyjnego',say:'📷 zdjęcie dowodu rejestracyjnego',go:S.auto2},{label:'WE 4K221',go:S.autoNr}]);
  pending=()=>S.autoNr();
 },
 async autoNr(){
  await say('Do historii pojazdu potrzebuję jeszcze VIN i daty pierwszej rejestracji. Poproś sprzedającego o zdjęcie dowodu rejestracyjnego.');
  chips([{label:'Mam zdjęcie dowodu rejestracyjnego',say:'📷 zdjęcie dowodu rejestracyjnego',go:S.auto2}]);
 },
 async auto2(){
  await say('Odczytałem: <b>WE 4K221</b>, VIN WVWZZZAUZKW118204, pierwsza rejestracja 14.03.2019. Sprawdzam historię pojazdu i bazę UFG.');
  await info({icon:'car',title:'Volkswagen Golf 1.5 TSI, 2019',source:'Historia pojazdu (CEPiK), UFG, stan na '+today(),rows:[['Właściciele','3, ostatnia zmiana '+dPlus(-95).slice(3)],['OC','ważne do '+dPlus(100).slice(3)],['Badanie techniczne','ważne do '+dPlus(190).slice(3)],['Szkoda istotna','1 (2022), zgłosił ubezpieczyciel'],['Kradzież, wyrejestrowanie','brak']],
   flag:'Przebieg się nie zgadza: w '+(ROK_BIEZ-2)+' r. 112 300 km, w '+(ROK_BIEZ-1)+' r. 87 400 km. Możliwe cofnięcie licznika.'});
  await say('Zapytaj sprzedającego o różnicę w przebiegu. Coś jeszcze?');
  const umowa=async()=>{await say('Przygotuję umowę. Podpiszecie ją oboje w mObywatelu, podpisem zaufanym albo osobistym. Potem złożysz tutaj PCC-3, a auto zarejestrujesz w wydziale komunikacji w ciągu 30 dni.');
    const id=idSpr('umowa'),T='Zakup auta: VW Golf, WE 4K221';
    await confirmCard({icon:'doc',title:'Umowa kupna-sprzedaży pojazdu',source:'CEPiK, rejestr PESEL',rows:[['Pojazd','VW Golf, WE 4K221'],['Sprzedający','Marek Zieliński'],[rodz('Kupująca','Kupujący'),imieNazw()],['Cena','62 000 zł'],['Podpis','podpis zaufany lub osobisty, Twój i sprzedającego']],
     label:'Wyślij do podpisu',
     streszczenie:'Wyślesz sprzedającemu umowę do podpisu. Umowa zacznie obowiązywać, gdy oboje podpiszecie.',
     skutek:'Po podpisie masz 14 dni na PCC-3 (1 240 zł) i 30 dni na rejestrację auta.',
     decyduje:'Ty i sprzedający (umowa cywilna)',oplata:'bezpłatnie, potem PCC 2%',odwracalne:true,cofnij:()=>cofnietaSprawa(id,T),
     then:async()=>{
      await result({title:'Umowa wysłana do sprzedającego',source:'Czeka na podpis sprzedającego',rows:[['Dalej','PCC-3 w 14 dni, tutaj'],['Rejestracja','w wydziale komunikacji w 30 dni']]});
      zapiszSprawe({id,tytul:T,status:'w-toku',termin:dIso(14),nastepnyKrok:'Czeka na podpis sprzedającego. Potem PCC-3 w 14 dni i rejestracja w 30 dni',kategoria:'pojazdy'});
      if(typeof S.rejestracjaAuta==='function')chips([{label:'Zarejestruj auto',go:()=>S.rejestracjaAuta()},{label:'Później'}]);
     }});
   };
  chips([{label:'Ile zapłacę PCC?',go:async()=>{await say('Podatek PCC to 2% wartości rynkowej auta. Przy wartości 62 000 zł wyjdzie <b>1 240 zł</b>, płatne w 14 dni od umowy. Nie płacisz go, gdy kupujesz od firmy na fakturę. PCC-3 złożę tutaj, w e-Urzędzie Skarbowym.');chips([{label:'Przygotuj umowę kupna-sprzedaży',go:umowa}])}},
   {label:'Przygotuj umowę kupna-sprzedaży',go:umowa}]);
 },
 /* ---------- narodziny dziecka ---------- */
 async dziecko(){
  await say('Gratulacje! Na zgłoszenie urodzenia masz 21 dni od wystawienia karty urodzenia. Zrobimy to teraz. Jak dziecko będzie miało na imię?');
  chips([{label:'Helena',go:()=>S.dz2('Helena')},{label:'Ignacy',go:()=>S.dz2('Ignacy')},{label:rodz('Wpiszę sama','Wpiszę sam'),go:async()=>{await say('Napisz imię poniżej. Najwyżej dwa imiona, w pełnej formie, nie zdrobnienie.');pending=t=>S.dz2(t.trim());input.focus()}}]);
  pending=t=>S.dz2(t.trim());
 },
 async dz2(name){
  const nm=name.charAt(0).toUpperCase()+name.slice(1),fem=/a$/i.test(nm);
  const nz=OS.nazwisko.replace(/(sk|ck|dzk)(a|i)$/,(m,a)=>a+(fem?'a':'i'));
  await say('Sprawdź dane. Szpital przekazuje kartę urodzenia prosto do USC.');
  const szpital=OS.id==='marta'?'Szpital Bielański, Warszawa':'szpital, '+OS.miasto;
  await confirmCard({icon:'baby',title:'Zgłoszenie urodzenia dziecka',source:'Rejestr PESEL, USC',rows:[['Dziecko',nm+' '+nz],['Data urodzenia',dPlus(-5)],['Miejsce',szpital],['Drugi rodzic',OS.partner||'uzupełnisz w USC'],['Zameldowanie',OS.moje.adres],['Odpis aktu','elektronicznie, do skrzynki'],['Termin','do '+dPlus(16)],['Opłata','bezpłatnie']],
   label:'Podpisz i wyślij',
   streszczenie:'Zgłosisz urodzenie dziecka do urzędu stanu cywilnego.',
   skutek:'USC sporządzi akt urodzenia i nada PESEL, zwykle następnego dnia roboczego.',
   decyduje:'Urząd Stanu Cywilnego, '+OS.miasto,oplata:'bezpłatnie',odwracalne:false,
   then:async()=>{
    const nr=nrSpr('USC');
    await result({title:'Zgłoszenie wysłane do USC',source:'Moje sprawy',rows:[['Status','zgłoszenie wysłane do USC'],['PESEL i akt','zwykle następnego dnia roboczego'],['Odpis skrócony aktu','bezpłatnie, do Twojej skrzynki'],['Ubezpieczenie zdrowotne','zgłosi pracodawca (ZUS ZCNA), przekaż mu PESEL dziecka w ciągu 7 dni']]});
    zapiszSprawe({id:idSpr('usc'),tytul:'Zgłoszenie urodzenia: '+nm,status:'w-toku',numer:nr,termin:dIso(1),nastepnyKrok:'Czekasz na PESEL i akt urodzenia',kategoria:'rodzina'});
    await say('Mogę też złożyć wniosek o 800+'+(DOC('kdr')?' i o Kartę Dużej Rodziny dla '+(fem?'córki':'syna'):'')+'.');
    const do800='31.05.'+(new Date().getMonth()>=5?ROK_BIEZ+1:ROK_BIEZ);
    chips([{label:'Złóż wniosek o 800+',go:()=>{const id=idSpr('800'),T='Wniosek o 800+: '+nm;confirmCard({icon:'coin',title:'Wniosek o świadczenie 800+',source:'ZUS, rejestr PESEL',rows:[['Dziecko',nm],['Kwota','800 zł miesięcznie'],['Od kiedy','od dnia urodzenia, jeśli wyślesz w ciągu 3 miesięcy'],['Okres','do '+do800+', potem nowy wniosek od 1 lutego'],['Konto do wypłaty','PL •• 4412']],label:'Wyślij do ZUS',
      streszczenie:'Wyślesz do ZUS wniosek o 800 zł miesięcznie dla '+(fem?'córki':'syna')+'.',skutek:'Decyzję wyda ZUS, zwykle w ciągu miesiąca. Pieniądze przyjdą z wyrównaniem od dnia urodzenia.',
      decyduje:'ZUS',oplata:'bezpłatnie',odwracalne:true,cofnij:()=>cofnietaSprawa(id,T),
      then:()=>{result({title:'Wniosek wysłany do ZUS',rows:[['Odpowiedź','na Twoje konto w eZUS, zwykle w ciągu miesiąca'],['Wypłata','z wyrównaniem od dnia urodzenia']]});
       zapiszSprawe({id,tytul:T,status:'w-toku',numer:nrSpr('800'),termin:dIso(30),nastepnyKrok:'Czekasz na decyzję ZUS',kategoria:'rodzina'})}})}}]
     .concat(DOC('kdr')?[{label:'Karta Dużej Rodziny',go:()=>{const id=idSpr('kdr'),T='Karta Dużej Rodziny: '+nm;confirmCard({icon:'doc',title:'Wniosek o Kartę Dużej Rodziny',source:'Emp@tia, '+OS.urzad,rows:[['Dla',nm],['Rodzaj','karta w mObywatelu'],['Karty dzieci w Twoim mObywatelu','tak'],['Opłata','bezpłatnie']],label:'Podpisz i wyślij',
      streszczenie:'Wyślesz do gminy wniosek o Kartę Dużej Rodziny dla '+nm+'.',skutek:'Gmina przyzna kartę, a ta pojawi się w Twoim portfelu.',
      decyduje:'gmina ('+OS.urzad+')',oplata:'bezpłatnie',odwracalne:true,cofnij:()=>cofnietaSprawa(id,T),
      then:()=>{result({title:'Wniosek wysłany do gminy',source:'Emp@tia',rows:[['Karta dziecka','w portfelu po przyznaniu przez gminę'],['Karta plastikowa','odbiór w urzędzie, dostaniesz SMS']]});
       zapiszSprawe({id,tytul:T,status:'w-toku',termin:dIso(30),nastepnyKrok:'Czekasz na decyzję gminy',kategoria:'rodzina'})}})}}]:[]));
   }});
 },
 /* ---------- lista spraw: zawsze z kafelków bieżącej osoby ---------- */
 async todo(){
  if(window.Dzis){
   const sprawy=window.Dzis.aktywne();
   if(!sprawy.length){await say('Nie masz teraz spraw do załatwienia.');return}
   await say('Oto, co czeka na Ciebie:');
   const c=await card(`<div class="ui list">${hd('bell','Do załatwienia')}
    ${sprawy.map((s,i)=>`<button class="it" data-i="${i}"><span class="pip"></span><span class="x"><b>${esc(s.tytul)}</b><small>${esc(s.termin?window.Stan.pl(s.termin):(s.opisTerminu||''))}</small></span><span class="go">${esc(window.Dzis.etykieta(s))}</span></button>`).join('')}</div>`);
   c.querySelectorAll('.it').forEach(b=>b.onclick=()=>window.Dzis.uruchom(sprawy[+b.dataset.i].id));
   return;
  }
  await say('Oto, co czeka na Ciebie:');
  const go={mail:'Otwórz',car:'Sprawdź',id:'Złóż wniosek'};
  const c=await card(`<div class="ui list">${hd('bell','Do załatwienia')}
   ${TILES.map((x,i)=>`<button class="it" data-i="${i}"><span class="pip"></span><span class="x"><b>${x.h}</b><small>${x.d}</small></span><span class="go">${x.dane?.kwotaKr?'Zapłać '+x.dane.kwotaKr:go[x.i]||'Otwórz'}</span></button>`).join('')}${srcH('Skrzynka, ePłatności, CEPiK, stan na '+today())}</div>`);
  c.querySelectorAll('.it').forEach(b=>b.onclick=()=>act(()=>{const x=TILES[+b.dataset.i];addUser(x.h);S[x.k]()}));
 },
 /* ---------- pisma z urzędu ---------- */
 /* o.odpowiedz: użytkownik przeczytał już pismo na ekranie (openPismo), więc od razu szkic i załączniki */
 async letter(dane,o={}){
  const d=dane||daneKafla('letter');
  if(!d){await say('W skrzynce nie masz nowych pism z urzędów.');return}
  window.ZRODLO_ODP=d.nadawca+', skrzynka e-Doręczeń';
  if(!o.odpowiedz)await info({icon:'mail',title:d.tytul,source:d.nadawca+(d.odebrane?', odebrane '+d.odebrane:''),body:d.tresc+(d.dni&&!d.informacyjne?' Termin: <b>7 dni od odebrania, czyli do '+terminPisma(d)+'</b>.':'')});
  if(d.informacyjne){
   await say(d.odwolanie||'To informacja. Nic nie musisz robić.');
   const n=dniDo((/do (\d{2}\.\d{2}\.\d{4})/.exec(d.odwolanie||'')||[])[1]);
   chips((n&&n>3?[{label:'Przypomnij '+dKr(n-3),go:()=>przypomnienie(dPlus(n-3)+', 9:00')}]:[]).concat([{label:'Dziękuję'}]));
   return;
  }
  await say('Przygotowałem szkic odpowiedzi. Najpierw sprawdź, które pliki dołączyć.');
  await wyborZalacznikow(d);
 },
 /* wysyłka po wyborze załączników: szkic z listą wybranych plików */
 async letterWyslij(d,pliki){
  const id=idSpr('pismo');
  const szkic=d.szkic.replace(/<br><br>Załączniki:[^<]*$/,'')+(pliki.length?'<br><br>Załączniki: '+pliki.map(esc).join(', ')+'.':'');
  await confirmCard({icon:'mail',title:'Wysyłka przez e-Doręczenia',source:'Do: '+d.nadawca,rows:[['Załączniki',pliki.length?pliki.map(esc).join(', '):'brak'],['Podpis','podpis zaufany']],label:'Podpisz i wyślij',
   streszczenie:'<strong>Szkic odpowiedzi</strong><br><span style="display:-webkit-box;-webkit-line-clamp:4;-webkit-box-orient:vertical;overflow:hidden">'+szkic+'</span>',body:szkic,
   skutek:'Urząd dostanie pismo od razu, a Ty dowód doręczenia. Termin będzie dotrzymany.',
   oplata:'bezpłatnie',odwracalne:false,
   then:()=>{result({title:'Pismo doręczone',source:'e-Doręczenia, dowód otrzymania',rows:[['Dowód otrzymania','godz. '+now()],['Sprawa','w Moich sprawach']]});
    zapiszSprawe({id,tytul:'Odpowiedź: '+d.tytul,status:'w-toku',numer:nrSpr('ED'),nastepnyKrok:'Czekasz na odpowiedź urzędu',kategoria:'podatki'})}});
 },
 /* ---------- pojazdy ---------- */
 async oc(dane){
  const d=dane||daneKafla('oc');
  if(!d){const a=POJ();if(!a){await say('Nie masz pojazdu w Moich pojazdach.');return}await info({icon:'car',title:'OC: '+a.model+', '+a.plate,source:'UFG, CEPiK, stan na '+today(),rows:[['OC',(a.rows.find(r=>r[0]==='OC')||['',''])[1]]]});return}
  await info({icon:'car',title:'OC: '+d.pojazd+', '+d.nr,source:'UFG, CEPiK, stan na '+today(),pojazd:{model:d.pojazd,kolor:d.kolor,nr:d.nr},rows:[['Ubezpieczyciel',d.ubezp],['Koniec okresu',dPlus(d.dni)+' ('+zaDni(d.dni)+')']],
   note:d.uwaga||'Umowa OC zwykle przedłuża się sama na kolejny rok, jeśli jej nie wypowiesz. Sprawdź to u ubezpieczyciela.'});
  await say('Przypomnieć Ci kilka dni przed terminem?');
  chips([{label:'Przypomnij '+dKr(Math.max(1,d.dni-4)),go:()=>przypomnienie(dPlus(Math.max(1,d.dni-4))+', 9:00',{id:idSpr('oc'),tytul:'OC: '+d.pojazd+', '+d.nr,termin:dIso(d.dni),nastepnyKrok:'Sprawdź, czy umowa się przedłużyła',kategoria:'pojazdy'})},{label:'Nie trzeba'}]);
 },
 async badanie(dane){
  let d=dane||daneKafla('badanie');
  if(!d){const a=POJ();if(!a){await say('Nie masz pojazdu w Moich pojazdach.');return}
   const r=(a.rows.find(x=>x[0]==='Badanie techniczne')||['',''])[1];d={pojazd:a.model,nr:a.plate,kolor:a.kolor,dni:dniDo(r)||0}}
  /* opłata za okresowe badanie samochodu osobowego: 98 zł, z instalacją gazową 161 zł (rozporządzenie w sprawie opłat za badania techniczne pojazdów) */
  await info({icon:'car',title:'Badanie techniczne: '+d.pojazd+', '+d.nr,source:'CEPiK, stan na '+today(),pojazd:{model:d.pojazd,kolor:d.kolor,nr:d.nr},
   rows:[['Ważne do',dPlus(d.dni)+' ('+zaDni(d.dni)+')'],['Gdzie','dowolna stacja kontroli pojazdów (SKP) w Polsce, bez zapisów'],['Opłata',d.lpg?'161 zł (auto z instalacją gazową)':'98 zł (samochód osobowy)'],['Czas','zwykle około 30 minut']],
   note:'Wynik stacja wpisze do CEPiK, zobaczysz go tutaj. Bez ważnego badania policja może zatrzymać dowód rejestracyjny.'});
  await say('Przypomnieć Ci tydzień przed terminem?');
  chips([{label:'Przypomnij '+dKr(Math.max(1,d.dni-7))+', 9:00',go:()=>przypomnienie(dPlus(Math.max(1,d.dni-7))+', 9:00',{id:idSpr('badanie'),tytul:'Badanie techniczne: '+d.pojazd,termin:dIso(d.dni),nastepnyKrok:'Jedź do dowolnej stacji kontroli pojazdów, opłata '+(d.lpg?'161':'98')+' zł',kategoria:'pojazdy'})},{label:'Nie trzeba'}]);
 },
 /* ---------- płatności ---------- */
 async pay(dane,n){
  const scisle=n==='mandat',d=dane||daneKafla('pay',n,scisle);
  if(!d){await say(scisle?'Nie widzę nieopłaconego mandatu w ePłatnościach.':'Nie widzę teraz żadnych płatności do zrobienia.');return}
  await say('Sprawdziłem należność w ePłatnościach. Wybierz metodę i potwierdź płatność.');
  await confirmCard({icon:'coin',title:d.tytul,source:'ePłatności, stan na '+today(),rows:wierszePlatnosci(d),note:d.uwaga||'',
   label:'Zapłać '+d.kwotaKr,labelAnuluj:'Nie płać',streszczenie:platnoscH(d),dodatek:metodyH(d.metoda),
   skutek:'Po zapłacie nie da się jej cofnąć. Zwrot możliwy tylko przez urząd.',
   oplata:'prowizja: brak',odwracalne:false,
   then:c=>{const p=zaplacono(d,c?.querySelector('[data-metoda]')?.value);result({title:'Zapłacono',source:'ePłatności, godz. '+now(),rows:p.rows,sprawa:p.sprawa})}});
 },
 /* ---------- podejrzany SMS ---------- */
 async oszust(){
  await say('Nie podawaj nikomu przez telefon danych, kodów ani haseł. Bank, policja i urząd nie proszą o nie. Zastrzeż PESEL, żeby nikt nie wziął kredytu na Twoje dane.');
  chips([{label:'Zastrzeż PESEL',go:S.pesel},{label:'Sprawdź SMS',go:S.sms}]);
 },
 async sms(){
  await say('Wklej treść albo zrzut ekranu wiadomości.');
  chips([{label:'Wklej z SMS-a',say:'„Poczta: paczka zatrzymana z powodu braku opłaty 1,20 zł. Opłać: poczta-dostawa24.top/pl”',go:S.sms2}]);
  pending=()=>S.sms2();
 },
 async sms2(){
  await info({icon:'alert',tone:'warn',title:'To oszustwo (phishing)',source:'Lista Ostrzeżeń CERT Polska',rows:[['Domena','poczta-dostawa24.top'],['Zarejestrowana','3 dni temu'],['Na Liście Ostrzeżeń','tak, od wczoraj'],['Wzorzec','fałszywa dopłata do przesyłki']]});
  await say('Nie otwieraj linku. Czy '+rodz('podałaś','podałeś')+' na tej stronie dane karty albo logowania do banku?');
  chips([{label:rodz('Nie, tylko przeczytałam','Nie, tylko przeczytałem'),go:S.cert},{label:rodz('Tak, podałam dane karty','Tak, podałem dane karty'),go:async()=>{await S.cards();await S.cert()}}]);
 },
 async cert(){
  await confirmCard({icon:'shield',title:'Zgłoszenie do CERT Polska',source:'Bezpiecznie w sieci',rows:[['Kategoria','Złośliwa strona internetowa'],['Adres','poczta-dostawa24.top'],['Skąd','link z SMS-a']],label:'Wyślij zgłoszenie',
   streszczenie:'Zgłosisz fałszywą stronę do CERT Polska.',skutek:'CERT sprawdzi stronę i może dodać ją do Listy Ostrzeżeń, wtedy operatorzy ją zablokują.',
   decyduje:'CERT Polska',oplata:'bezpłatnie',odwracalne:false,
   then:async()=>{await result({title:'Zgłoszenie wysłane',source:'Bezpiecznie w sieci',rows:[['Status','przekazane do CERT Polska'],['SMS','prześlij go jeszcze na bezpłatny numer 8080']]});
    zapiszSprawe({id:idSpr('cert'),tytul:'Zgłoszenie oszustwa do CERT',status:'zakonczona',kategoria:'bezpieczenstwo'});
    await say('Zgłosiłem stronę do CERT Polska. Prześlij jeszcze tego SMS-a na bezpłatny numer <b>8080</b>, wtedy operatorzy szybciej zablokują nadawcę.')}});
 },
 /* ---------- kierowca ---------- */
 async wiek(){
  await say('Pokaż ekran „Tylko wiek (18+)”: zdjęcie, imię i informację, że masz ukończone 18 lat. Bez PESEL-u, daty urodzenia i numeru dowodu.');
  chips([{label:'Pokaż tylko wiek (18+)',go:()=>{exitChat();openWiek()}}]);
 },
 async punkty(){
  const pj=DOC('pj'),p=pj&&pj.punkty;
  if(!p){await say('Nie masz prawa jazdy w mObywatelu, więc nie widzę punktów karnych.');return}
  if(!p.ile){await info({icon:'clock',tone:'ok',title:'Nie masz punktów karnych',source:'CEPiK, stan na '+today(),rows:[['Limit',p.limit+' pkt']]});return}
  const k=punktyKarta(p);
  await info({icon:'clock',title:'Punkty karne: '+p.ile+' z '+p.limit,source:'CEPiK, stan na '+today(),rows:k.rows,note:k.note});
  if(mandatDoZaplaty()){
   await say('Punkty są już wpisane. Mandat jest jeszcze nieopłacony. Zapłacić go teraz?');
   chips([{label:'Zapłać mandat',go:()=>S.pay(null,'mandat')},{label:'Nie teraz'}]);
  }
 },
 async docShow(id){
  const d=DOCS.find(x=>x.id===id)||DOCS[0];
  const c=await card(`<div class="ui"><div style="padding:12px 12px 0"><div class="bigcard" style="background-image:url(${d.img});box-shadow:none">${faceHTML(d)}</div></div><div class="rows" style="padding-top:6px">${rowsH(d.rows)}</div><div class="actions"><button class="btn primary">Przekaż swoje dane</button></div></div>`);
  c.querySelector('.btn').onclick=()=>typeof qrFlow==='function'&&qrFlow({doc:id});
 },
 async dowodWaz(){
  const d=DOC('dowod'),n=d.waznyDni!=null?d.waznyDni:dniDo(d.wazny);
  if(n!=null&&n<=90){
   await say('Twój dowód traci ważność <b>'+d.wazny+'</b>, czyli '+zaDni(n)+'. Wniosek o nowy złożysz tutaj, a potem pójdziesz do urzędu na odciski palców. Nowy dowód jest bezpłatny.');
   chips([{label:'Złóż wniosek o nowy dowód',go:()=>S.renew()},{label:'Przypomnij za tydzień',go:()=>przypomnienie(dPlus(7)+', 9:00')}]);
   return;
  }
  const przyp=(()=>{const i=isoZ(d.wazny);if(!i)return null;const t=new Date(i+'T09:00:00');t.setMonth(t.getMonth()-2);return t.toLocaleDateString('pl-PL',{day:'2-digit',month:'2-digit',year:'numeric'})})();
  await say('Twój dowód jest ważny do <b>'+d.wazny+'</b>. Na nowy wniosek masz jeszcze czas, przypomnę Ci o nim wcześniej.');
  chips((przyp?[{label:'Przypomnij '+przyp,go:()=>przypomnienie(przyp+', 9:00')}]:[]).concat([{label:'Nie trzeba'}]));
 },
 async kdr(){
  if(!DOC('kdr')){await say('Nie masz Karty Dużej Rodziny. Dostaje ją rodzina z co najmniej trojgiem dzieci. Wniosek składa się w gminie albo przez Emp@tię.');return}
  await say('Z Kartą Dużej Rodziny masz ulgę 37% na pociągi (49% na bilet miesięczny), bezpłatny wstęp do parków narodowych i zniżki u partnerów. Pokazać partnerów w Twojej okolicy?');
  chips([{label:'Pokaż w okolicy',go:()=>info({icon:'doc',title:'Partnerzy KDR w pobliżu: '+OS.miasto,source:'Wyszukiwarka partnerów KDR (empatia.gov.pl)',rows:[['Muzeum w okolicy','zniżka na bilet rodzinny'],['Basen miejski','zniżka na wejście'],['Stacje paliw partnera','zniżka na litrze paliwa']]})}]);
 },
 /* ---------- emerytura, recepty, legitymacja emeryta ---------- */
 async emerytura(dane){
  const d=dane||daneKafla('emerytura');
  if(!d){await say('Prognozę emerytury pokazuje ZUS w informacji o stanie konta, na Twoim koncie w eZUS. Wniosek o emeryturę składa się w ZUS najwcześniej 30 dni przed osiągnięciem wieku emerytalnego.');return}
  await info({icon:'coin',title:'Informacja z ZUS o emeryturze',source:'ZUS, '+d.stan,rows:[['Wiek emerytalny',d.wiek],['Wniosek złożysz od',d.wniosekOd],['Prognoza',d.prognoza]],note:'To prognoza, a nie decyzja. Dokładną kwotę ZUS wyliczy dopiero po złożeniu wniosku.'});
  await say('Przypomnieć Ci o złożeniu wniosku, gdy przyjdzie czas?');
  chips([{label:'Przypomnij '+d.wniosekOd,go:()=>przypomnienie(d.wniosekOd+', 9:00',{id:idSpr('emer'),tytul:'Wniosek o emeryturę',termin:isoZ(d.wniosekOd),nastepnyKrok:'Złóż wniosek w ZUS (eZUS albo placówka)',kategoria:'zus'})},{label:'Nie trzeba'}]);
 },
 async recepty(dane){
  const d=dane||daneKafla('recepty');
  if(!d){await say('Nie widzę teraz Twoich recept. Recepty od lekarza pojawią się tutaj same. Jeśli chcesz sprawdzić recepty bliskiej osoby, potrzebujesz jej upoważnienia.');
   if(OS.podopieczni)chips([{label:'Recepty mamy',go:()=>S.receptyMamy()}]);return}
  const senior=+(OS.moje.data_urodzenia||'').slice(6)<=ROK_BIEZ-65;
  await info({icon:'doc',title:'Twoje recepty ('+d.lista.length+')',source:'Internetowe Konto Pacjenta, stan na '+today(),
   rows:d.lista.map(r=>[r.lek,'kod <b>'+r.kod+'</b>, ważna do '+r.wazna+(senior&&r.s?', bezpłatna (65+)':'')]),
   note:'W aptece podaj PESEL i 4-cyfrowy kod albo pokaż ten ekran. Nie trzeba niczego drukować.'});
  const pierwsza=d.lista.map(r=>dniDo(r.wazna)).filter(x=>x!=null).sort((a,b)=>a-b)[0];
  if(pierwsza!=null&&pierwsza<=14){await say('Pierwsza recepta traci ważność '+zaDni(pierwsza)+'. Przypomnieć Ci?');
   chips([{label:'Przypomnij jutro, 9:00',go:()=>przypomnienie(dPlus(1)+', 9:00')},{label:'Nie trzeba'}])}
 },
 async receptyMamy(){
  if(window.Bliscy&&typeof window.Bliscy.wCzacie==='function')return window.Bliscy.wCzacie('recepty');
  await say('Recepty innej osoby zobaczysz tylko z jej upoważnieniem. Upoważnienie daje się w Internetowym Koncie Pacjenta albo w przychodni.');
 },
 async legitymacja(){
  const d=DOC('emeryt')||DOC('leg');if(!d){await say('Nie masz legitymacji w mObywatelu.');return}
  if(d.id==='emeryt')await say('Legitymacją emeryta potwierdzisz, że masz prawo do ulg, na przykład 37% zniżki na 2 przejazdy pociągiem w roku. Pokażesz ją w telefonie zamiast plastikowej.');
  else await say('Z mLegitymacją masz 51% zniżki na pociągi i komunikację miejską w wielu miastach. Pokażesz ją konduktorowi w telefonie, także bez internetu.');
  await S.docShow(d.id);
 },
 /* ---------- wybory ---------- */
 async glosowanie(dane){
  const d=dane||daneKafla('glosowanie')||{miasto:OS.miasto,organ:'wójt, burmistrz albo prezydent miasta'};
  if(!d.zameldowany){await say('Głosujesz tam, gdzie jesteś wpisan'+rodz('a','y')+' do rejestru wyborców. Zwykle to adres zameldowania. Twój obwód sprawdzisz na stronie gminy albo w PKW.');return}
  await say('Teraz głosujesz '+wMiejscu(d.zameldowany)+', bo tam masz zameldowanie na pobyt stały. Jeśli na stałe mieszkasz '+wMiejscu(d.miasto)+', możesz się tam wpisać do rejestru wyborców. Zameldowanie się nie zmieni.');
  const id=idSpr('wybory'),T='Wpis do rejestru wyborców: '+d.miasto;
  await confirmCard({icon:'doc',title:'Wniosek o wpisanie do rejestru wyborców',source:'Centralny Rejestr Wyborców',rows:[['Gmina',d.miasto],['Adres zamieszkania',OS.moje.adres],['Podstawa','stałe zamieszkanie bez zameldowania'],['Decyzja','w ciągu 3 dni']],
   label:'Podpisz i wyślij',
   streszczenie:'Poprosisz o wpisanie do rejestru wyborców '+wMiejscu(d.miasto)+'.',
   skutek:'Będziesz głosować '+wMiejscu(d.miasto)+' we wszystkich wyborach. '+wMiejscu(d.zameldowany).replace(/^w/,'W')+' zostaniesz skreślon'+rodz('a','y')+' z rejestru.',
   decyduje:d.organ,oplata:'bezpłatnie',odwracalne:true,cofnij:()=>cofnietaSprawa(id,T),
   then:()=>{const nr=nrSpr('CRW');result({title:'Wniosek wysłany',source:'Centralny Rejestr Wyborców',rows:[['Numer',nr],['Decyzja','do '+dPlus(3)+', przyjdzie do skrzynki']]});
    zapiszSprawe({id,tytul:T,status:'w-toku',numer:nr,termin:dIso(3),nastepnyKrok:'Czekasz na decyzję: '+d.organ,kategoria:'wybory'})}});
 },
 /* ---------- wyjazd za granicę z dziećmi ---------- */
 async wyjazd(){
  await say('Do Egiptu każdy, także dziecko, potrzebuje paszportu ważnego co najmniej 6 miesięcy od dnia wjazdu. Dowód osobisty nie wystarczy. Wizę turystyczną kupisz po przylocie albo wcześniej przez internet.');
  const dz=OS.dzieci||[];
  if(dz.length){
   const st=k=>!k.paszport?'brak paszportu':(dniDo(k.paszport)<200?'ważny do '+k.paszport+', za krótko':'ważny do '+k.paszport+', w porządku');
   await info({icon:'id',title:'Paszporty dzieci',source:'Rejestr Dokumentów Paszportowych, stan na '+today(),rows:dz.map(k=>[k.imie+', '+k.wiek+' l.',st(k)])});
   const brak=dz.filter(k=>!k.paszport||dniDo(k.paszport)<200);
   if(brak.length){
    await say('Paszport dla dziecka do 13 lat kosztuje 30 zł. Wniosek składa się w punkcie paszportowym, z dzieckiem i zgodą obojga rodziców. Na paszport czeka się zwykle do 30 dni.');
    const id=idSpr('pasz'),imiona=brak.map(k=>k.imie).join(' i '),T='Paszporty: '+imiona;
    chips([{label:'Umów wizytę w punkcie paszportowym',go:()=>confirmCard({icon:'id',title:'Wizyta w punkcie paszportowym',source:'Rezerwacja wizyt, urząd wojewódzki',rows:[['Gdzie','punkt paszportowy, '+OS.miasto],['Kiedy',dPlus(5)+', 10:20'],['Dla',imiona],['Zabierz','dzieci, zdjęcia 35×45 mm, zgodę drugiego rodzica']],label:'Zarezerwuj',
      streszczenie:'Zarezerwujesz wizytę w punkcie paszportowym dla: '+imiona+'.',skutek:'Na wizycie złożysz wnioski. Paszporty będą gotowe zwykle do 30 dni.',
      decyduje:'wojewoda (punkt paszportowy)',oplata:'30 zł za każde dziecko, w punkcie',odwracalne:true,cofnij:()=>cofnietaSprawa(id,T),
      then:()=>{result({title:'Wizyta zarezerwowana',rows:[['Kiedy',dPlus(5)+', 10:20'],['Gdzie','punkt paszportowy, '+OS.miasto]]});
       zapiszSprawe({id,tytul:T,status:'do-zalatwienia',termin:dIso(5),nastepnyKrok:'Wizyta w punkcie paszportowym '+dPlus(5)+', 10:20',kategoria:'dokumenty'})}})},
     {label:'Ostrzeżenia MSZ',go:()=>S.msz()}]);
    return;
   }
  }
  chips([{label:'Ostrzeżenia MSZ',go:()=>S.msz()}]);
 },
 async msz(){await say('Aktualne ostrzeżenia dla podróżujących publikuje MSZ na gov.pl w serwisie „Polak za granicą”. Zarejestruj też wyjazd w systemie Odyseusz. Wtedy konsul łatwiej Ci pomoże, gdyby coś się stało.')},
 /* nierozpoznany tekst: najpierw pasujące sprawy z katalogu (sprawy.js), potem cały katalog, infolinia na końcu */
 async fallback(t){
  const trafienia=t&&typeof window.SzukajSpraw==='function'?window.SzukajSpraw(t,3):[];
  const dalej=[{label:'Pokaż wszystkie sprawy',go:pokazWszystkieSprawy},window.Konsultant?{label:'Porozmawiaj z konsultantem',go:S.konsultant}:{label:'Infolinia mObywatela',go:()=>S.infolinia()}];
  if(trafienia.length){
   await say('Nie mam pewności, o co chodzi. Czy chodzi o:');bezOceny();
   chips(trafienia.map(x=>({label:x.tytul,go:x.uruchom})).concat(dalej));
   return;
  }
  await say('Tego w tej wersji jeszcze nie załatwię. Wybierz podpowiedź albo zobacz wszystkie sprawy.');bezOceny();
  chips([{label:'Co mam do załatwienia?',go:S.todo}].concat(OS.sugg.slice(0,2).map(([a])=>({label:a,go:()=>route(a)})),dalej));
 },
 async infolinia(){
  await say('Na infolinii mObywatela odbierze człowiek: 42 253 54 74. Przed telefonem przygotuję podsumowanie sprawy i kod rozmowy, żeby nie trzeba było opowiadać wszystkiego od nowa.');
  bezOceny();
  if(window.Konsultant)chips([{label:'Porozmawiaj z konsultantem',go:()=>window.Konsultant.pokaz()}]);
 },
 async konsultant(){
  await say('Podsumowanie sprawy i kod rozmowy są gotowe. Podaj kod konsultantowi na infolinii mObywatela.');
  bezOceny();
  window.Konsultant.pokaz();
 },
 /* naprawa po nieporozumieniu („nie o to chodziło”): przeprosiny, prośba o inne słowa i drogi wyjścia */
 async naprawa(){
  await say('Przepraszam, źle zrozumiałem. Napisz innymi słowami, co chcesz załatwić, albo wybierz sprawę.');bezOceny();
  chips(OS.sugg.slice(0,3).map(([a])=>({label:a,go:()=>route(a)})).concat([{label:'Pokaż wszystkie sprawy',go:pokazWszystkieSprawy}],window.Konsultant?[{label:'Porozmawiaj z konsultantem',go:S.konsultant}]:[]));
 },
 /* krótkie odpowiedzi: powitanie, podziękowanie, „co potrafisz” */
 async powitanie(){
  await say('Dzień dobry! Napisz albo powiedz, co chcesz załatwić. Na przykład:');bezOceny();
  chips(OS.sugg.slice(0,3).map(([a])=>({label:a,go:()=>route(a)})));
 },
 async podziekowanie(){
  await say('Proszę bardzo. Gdyby trzeba było załatwić coś jeszcze, jestem tutaj.');
  bezOceny();
 },
 async coPotrafie(){
  await say('Pokażę Twoje dokumenty i terminy, wyjaśnię pismo z urzędu i przygotuję wniosek albo płatność, które potwierdzasz na karcie. Nie wydaję decyzji i nie udzielam porad prawnych. Szczegóły są w opisie, który właśnie otwieram.');
  bezOceny();
  if(window.AsystentInfo)window.AsystentInfo.pokazInfo();
 }
};
/* odpowiedź bez pytania „Czy to pomogło?” (ocena.js): grzeczności i komunikaty pomocnicze */
function bezOceny(){const m=msgs.querySelectorAll('.msg.bot');if(m.length)m[m.length-1].dataset.bezOceny='1'}
function pokazWszystkieSprawy(){
 if(window.Sprawy&&typeof window.Sprawy.pokazKatalog==='function'){window.Sprawy.pokazKatalog();return}
 return say('Wszystkie sprawy znajdziesz w zakładce Sprawy, w części Katalog.');
}
/* krótka rozmowa rozpoznawana przed scenariuszami; dłuższe zdania („dziękuję, a jeszcze…”) idą dalej */
function rozmowka(n){
 const krotko=n.trim().split(/\s+/).length<=6;
 if(/\b(konsultant\w*|z (zywym )?czlowiekiem|z kims z infolinii)\b/.test(n)&&window.Konsultant)return S.konsultant();
 if(/\b(co (ty )?(potrafisz|umiesz|mozesz( zrobic)?)|w czym (mi )?(mozesz|pomozesz|pomagasz)|jak dzialasz|kim jestes|czym jestes)\b/.test(n))return S.coPotrafie();
 if(!krotko)return null;
 if(/^(dzien dobry|dobry wieczor|czesc|hej|witam|witaj|siema|halo|elo)\b/.test(n))return S.powitanie();
 if(/\b(dziekuje|dziekujemy|dziekuwa|dzieki|dzienki|podziekowania)\b|^(to wszystko|nic wiecej|do widzenia|do uslyszenia)\b/.test(n))return S.podziekowanie();
 return null;
}

const norm=t=>t.toLowerCase().replace(/ł/g,'l').normalize('NFD').replace(/[̀-ͯ]/g,'');
/* „nie o to chodziło”: naprawa działa zawsze, także gdy asystent czeka na odpowiedź (np. na treść SMS-a) */
const nieOTo=n=>/\b(nie o to\b.*\bchodz\w*|zle mnie zrozumial\w*|nie zrozumial(es|as)\b|nie to mial(em|am) na mysli)/.test(n);
function route(t){
 if(nieOTo(norm(t))){pending=null;return S.naprawa()}
 if(pending){const p=pending;pending=null;return p(t)}
 window.ZRODLO_ODP=null;
 const n=norm(t);
 const krotka=rozmowka(n);if(krotka)return krotka;
 const ekran=id=>typeof window.otworzEkran==='function'&&window.Ekrany&&window.Ekrany[id]?(window.otworzEkran(id),say('Otworzyłem ekran „'+window.Ekrany[id].tytul+'”.')):null;
 if(/pokaz.*(dowod|mdowod)/.test(n))return S.docShow('dowod');
 if(/pokaz.*(prawo|prawk)/.test(n))return S.docShow('pj');
 if(/pokaz.*(auto|pojazd|samoch)/.test(n)&&POJ())return S.docShow('auto');
 if(/pokaz.*(kdr|duzej rodziny)/.test(n)&&DOC('kdr'))return S.docShow('kdr');
 if(/legitymacj/.test(n))return S.legitymacja();
 if(/18 lat|pelnolet|osiemnast|\bwiek\b/.test(n)&&!/klient|kogos|czyj|przyjm/.test(n))return S.wiek();
 if(/dowod.*(waz|traci)|waznosc dowodu/.test(n))return S.dowodWaz();
 if(/odblok\w*.*pesel|pesel.*(odblok|na chwil)|cofn\w* zastrz/.test(n))return S.peselOdblokuj();
 if(/zastrz.*pesel/.test(n))return S.pesel();
 if(/znalaz|odblok\w* dowod/.test(n))return S.znaleziony();
 if(/portfel|zgubil|ukradl|ukradzi|zastrz/.test(n))return S.portfel();
 if(/stluczk|kolizj|wypadek|stluk|uderzyl|obtar/.test(n))return S.stluczka();
 if(/zamel/.test(n)&&!/glosow|wybor|obwod/.test(n)&&typeof S.zameldowanie==='function')return S.zameldowanie();
 if(/(zarejestr|rejestracj)\w*.*(auto|samoch|pojazd)/.test(n)&&typeof S.rejestracjaAuta==='function')return S.rejestracjaAuta();
 if(/kupuj|uzywan|historia pojazdu|sprawdz (auto|samoch)|kupic auto/.test(n))return S.auto();
 if(/urodzil|urodzi|noworod|urodzenie/.test(n))return S.dziecko();
 if(/800/.test(n)&&typeof S.wznow800==='function')return S.wznow800();
 /* „pesel” z literówką w czasowniku („zastszec pesel”) i telefon od oszusta: najpierw zastrzeżenie, nie analiza SMS-a */
 if(/\bpesel/.test(n)&&!/kto.*(sprawdz|weryfik)|histori/.test(n))return S.pesel();
 if(/oszust|dzwonil/.test(n)&&!/sms|wiadomosc|mail|link/.test(n))return S.oszust();
 if(/sms|phishing|oszust|dziwn|podejrzan/.test(n))return S.sms();
 if(/recept/.test(n))return /mam[aey]\b|mamy|matk|tat|ojc|bliski|podopieczn/.test(n)?S.receptyMamy():S.recepty();
 if(/pomoc blisk|upowazn|pelnomocn|bliskiej osob/.test(n))return ekran('bliscy')||S.receptyMamy();
 if(/kto.*(sprawdzal|weryfikowal)|moje dane|udostepni/.test(n))return ekran('dostep')||S.fallback();
 if(/ustawieni|motyw|ciemn\w* (tryb|motyw)|tryb ciemny|tryb nocny/.test(n))return ekran('wyglad')||S.fallback();
 if(/(zmien|zmiana|ustaw)\w* jezyk|jezyk aplikacji|zmien language/.test(n))return ekran('jezyk')||S.fallback();
 if(/powiadomieni/.test(n))return ekran('powiadomienia')||S.fallback();
 if(/emerytur/.test(n))return S.emerytura();
 if(/glosow|wybor|obwod/.test(n))return S.glosowanie();
 if(/egipt|wyjazd|wakacj|paszport|za granic/.test(n))return S.wyjazd();
 if(/badani|przeglad/.test(n))return S.badanie();
 if(/punkt/.test(n))return S.punkty();
 if(/mandat/.test(n))return S.pay(null,'mandat');
 if(/skrzynk|pismo|pismie|list z urzedu|e-doreczen|urzad skarbowy|skarbow|decyzj|stypendi/.test(n))return S.letter();
 if(/\boc\b|ubezpiecz/.test(n))return S.oc();
 if(/podatek|zaplac|oplac|oplat|skladk|\bzus\b/.test(n))return S.pay(null,n);
 if(/duzej rodziny|\bkdr\b/.test(n))return S.kdr();
 if(/do zalatwienia|co mam|zaleg|przypomn|sprawy|powiadom/.test(n))return S.todo();
 return S.fallback(t);
}

/* źródło odpowiedzi: asystent-info.js pokazuje je pod wiadomością asystenta (rejestr albo urząd i data danych) */
const ZRODLA={portfel:'System Dokumenty Zastrzeżone, Rejestr Dowodów Osobistych',zastrzez:'System Dokumenty Zastrzeżone, Rejestr Dowodów Osobistych',reszty:'gov.pl',
 znaleziony:'System Dokumenty Zastrzeżone, Rejestr Dowodów Osobistych',uniewaznij:'Rejestr Dowodów Osobistych',cards:'Zastrzegam.pl, banki',pesel:'Rejestr Zastrzeżeń PESEL',peselOdblokuj:'Rejestr Zastrzeżeń PESEL',
 renew:'Rejestr Dowodów Osobistych, gov.pl',dowodWaz:'Rejestr Dowodów Osobistych',stluczka:'CEPiK, mStłuczka',stl2:'CEPiK, rejestr PESEL',stl3:'mStłuczka',
 auto:'CEPiK (Historia pojazdu), UFG',auto2:'CEPiK (Historia pojazdu), UFG',dziecko:'Rejestr PESEL, USC, ZUS',dz2:'Rejestr PESEL, USC',todo:'Skrzynka, ePłatności, CEPiK',
 oc:'UFG, CEPiK',badanie:'CEPiK',pay:'ePłatności',sms:'Lista Ostrzeżeń CERT Polska',sms2:'Lista Ostrzeżeń CERT Polska',cert:'CERT Polska',punkty:'CEPiK',kdr:'Emp@tia',
 emerytura:'ZUS',recepty:'Internetowe Konto Pacjenta',receptyMamy:'Internetowe Konto Pacjenta',legitymacja:'mObywatel',glosowanie:'Centralny Rejestr Wyborców',
 wyjazd:'Rejestr Dokumentów Paszportowych, gov.pl (Polak za granicą)',msz:'gov.pl (Polak za granicą)'};
/* źródło tylko tam, gdzie scenariusz je zna: pytania, „nie umiem” i podsumowania zerują window.ZRODLO_ODP; letter i bliscy ustawiają własne w środku */
Object.keys(S).forEach(k=>{const f=S[k];if(typeof f!=='function')return;S[k]=function(...a){window.ZRODLO_ODP=ZRODLA[k]||null;return f.apply(this,a)}});

/* kafelki niosą dane danej osoby: S.pay_2 wywołuje S.pay(dane kafelka 2); core.js woła S[x.k]() bez argumentów */
TILES.forEach((x,i)=>{if(!x.dane||x.k0||typeof S[x.k]!=='function')return;const k=x.k,key=k+'_'+i;x.k0=k;S[key]=()=>S[k](x.dane);x.k=key});

$('#histBtn').onclick=()=>app.classList.contains('hist')?closeHist():openHist();
$('#newBtn').onclick=()=>{closeHist();newConv();input.focus()};
$('#hmenu .scrim').onclick=closeHist;
$('#hnew').onclick=()=>{closeHist();newConv();input.focus()};
$('#homeBtn').onclick=()=>{
 // na ekranie głównym orzełek prowadzi na stronę startową z bieżącymi parametrami adresu
 if(!app.classList.contains('chatting')&&!$('#detail').classList.contains('on')){
  const url=new URL(location.href);
  if(url.protocol!=='file:')url.pathname='/';
  url.hash='';
  location.href=url.href;
  return;
 }
 $('#detail').classList.remove('on');exitChat();$('#tiles').scrollTo({left:0,behavior:'smooth'})};
$('#mailBtn').onclick=()=>{closeHist();startTopic('Co mam w skrzynce?')};
$('#bellBtn').onclick=()=>{closeHist();startTopic('Co mam do załatwienia?')};
input.addEventListener('focus',enterChat);
$('#composer').onsubmit=e=>{e.preventDefault();const t=input.value.trim();input.value='';send(t)};
$('#mic').onclick=()=>{enterChat();if(window.GlosDemo)GlosDemo.sluchaj()};   // rozpoznawanie mowy w przeglądarce: glos-demo.js
$('#cam').onclick=()=>{enterChat();act(()=>{addUser('📷 zdjęcie dowodu rejestracyjnego');S.auto2()})};
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(app.classList.contains('hist')){closeHist();return}$('#detail').classList.remove('on');exitChat()}});
layout();
document.fonts&&document.fonts.ready.then(layout);
