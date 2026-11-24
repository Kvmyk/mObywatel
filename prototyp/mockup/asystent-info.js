/* ---------- przejrzysty asystent: etykieta „Asystent AI”, krótkie wprowadzenie, źródło pod odpowiedzią i Pomoc ----------
   AI Act art. 50 (od 2.08.2026): od pierwszej rozmowy jasno i dostępnie mówimy, że to AI
   (https://digital-strategy.ec.europa.eu/en/faqs/transparency-obligations-under-article-50-ai-act).
   Działa z serwerem i bez niego (tryb demo). Zależności opcjonalne: window.AGENT_INFO (agent.js), window.Ekrany/otworzEkran (ux1). */
(function(){
 const q=s=>document.querySelector(s);
 const app=q('#app'),chat=q('#chat');if(!app||!chat)return;
 /* infolinia mObywatela 42 253 54 74: https://www.coi.gov.pl/kontakt (sekcja „Numery infolinii”), sprawdzone 21.11.2026 */
 const INFOLINIA='42 253 54 74',INFOLINIA_TEL='+48422535474';
 const KLUCZ_INTRO='mob.asystentIntro';
 const esc=t=>String(t==null?'':t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

 /* tryb: 'ai' gdy odpowiada model przez serwer, 'demo' gdy gotowe scenariusze */
 const tryb=()=>window.AGENT_TRYB||(app.dataset.agent==='1'?'ai':'demo');
 /* polski model z /api/health (model_pl) albo z nazwy modelu */
 function modelPl(){const i=window.AGENT_INFO||{};if(i.model_pl)return i.model_pl;const m=String(i.model||'').toLowerCase();return /bielik/.test(m)?'Bielik':/pllum/.test(m)?'PLLuM':''}

 /* ---------- jeden nagłówek rozmowy ---------- */
 const bar=document.createElement('div');bar.className='ai-bar';
 bar.innerHTML=`<div class="ai-title"><h1>Asystent AI</h1><span class="ai-tryb" hidden>Demo</span></div><button type="button" class="ai-pomoc" aria-label="Pomoc" title="Pomoc" aria-haspopup="dialog"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M9.6 9.4a2.5 2.5 0 1 1 3.6 2.3c-.8.4-1.2 1-1.2 1.8v.4M12 16.8h.01"/></svg></button>`;
 chat.insertBefore(bar,chat.firstChild);
 function odswiezPasek(){bar.querySelector('.ai-tryb').hidden=tryb()!=='demo'}
 odswiezPasek();
 window.addEventListener('mob:tryb',odswiezPasek);
 bar.querySelector('.ai-pomoc').onclick=()=>pokazPomoc();

 /* ---------- arkusz (okno dialogowe) wewnątrz telefonu ---------- */
 let otwarty=null;
 function arkusz(tytul,html,podepnij){
  const powrot=otwarty?.powrot||document.activeElement;
  zamknij(false);
  const s=document.createElement('div');s.className='ai-sheet';
  s.innerHTML=`<div class="ai-scrim"></div><div class="ai-panel" role="dialog" aria-modal="true" aria-labelledby="aiSheetH"><div class="ai-ph"><h2 id="aiSheetH">${esc(tytul)}</h2><button type="button" class="ai-x" aria-label="Zamknij"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg></button></div><div class="ai-pb">${html}</div></div>`;
  app.append(s);otwarty={s,powrot};
  s.querySelector('.ai-scrim').onclick=zamknij;s.querySelector('.ai-x').onclick=zamknij;
  if(podepnij)podepnij(s.querySelector('.ai-pb'));
  requestAnimationFrame(()=>{s.classList.add('on');
   const pb=s.querySelector('.ai-pb'),f=s.querySelector('.ai-pb button,.ai-pb a');   // długi opis czytamy od góry: fokus na tytule, gdy pierwszy przycisk jest niżej, niż widać
   if(f&&f.getBoundingClientRect().bottom-pb.getBoundingClientRect().top<=pb.clientHeight)f.focus({preventScroll:true});
   else{const h=s.querySelector('#aiSheetH');h.tabIndex=-1;h.focus()}});
  return s;
 }
 function zamknij(przywroc=true){
  if(!otwarty)return;
  const {s,powrot}=otwarty;otwarty=null;s.remove();
  if(przywroc)requestAnimationFrame(()=>{
   if(otwarty)return;
   if(s.classList.contains('intro'))window.focusChatOpener?.();
   else window.AppFocus?.target(powrot);
  });
 }
 document.addEventListener('keydown',e=>{
  if(!otwarty)return;
  if(e.key==='Escape'){e.stopPropagation();zamknij();return}
  if(e.key==='Tab'){const f=[...otwarty.s.querySelectorAll('button,a[href],input')].filter(x=>!x.disabled&&x.offsetParent);if(!f.length)return;const a=f[0],z=f[f.length-1];
   if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}}
 },true);

 /* ---------- treści ---------- */
 function tekstDane(){
  if(tryb()==='ai'){const i=window.AGENT_INFO||{},pl=modelPl();
   return 'Ta wersja wysyła treść rozmowy do modelu AI'+(pl?' '+pl:'')+(i.provider&&i.provider!=='zgodny'?' (dostawca: '+esc(i.provider)+')':'')+'. '+
    (i.anonimizacja?'<span>Numery PESEL, dokumentów, kont, telefonów i tablic, e-maile oraz Twoje imię, nazwisko i adres zamieniamy na znaczniki, zanim zobaczy je model.</span> ':'')+
    (i.dziennik_tresc?'<span>Serwer pokazu zapisuje dziennik rozmów z zamaskowanymi danymi.</span> ':'<span>Dziennik serwera nie zapisuje treści rozmowy, tylko jej długość i nazwy użytych usług.</span> ')+
    '<span>Nie wpisuj haseł ani danych innych osób bez ich zgody.</span>'}
  return 'W tym pokazie rozmowa zostaje w Twoim telefonie, a osoby i dane są zmyślone. W prawdziwej usłudze treść rozmowy trafiałaby do modelu AI na serwerach państwowych (np. Bielik albo PLLuM), a numery PESEL i dokumentów byłyby zamieniane na znaczniki, zanim zobaczy je model. Nie wpisuj haseł ani danych innych osób bez ich zgody.'}
 /* ochrona danych i czynności w trybie AI (serwer: anonimizacja.py, ochrona.py) */
 function htmlOchrona(){
  if(tryb()!=='ai')return '';const i=window.AGENT_INFO||{};
  return `<h3>Jak chronimy Twoje dane</h3><ul class="ai-list ok">${i.anonimizacja?'<li>model widzi znaczniki zamiast PESEL-u, numerów dokumentów, telefonów i Twojego adresu,</li>':''}<li>sprawa wykona się tylko po Twoim potwierdzeniu na karcie, a serwer sprawdza, czy to ta sama karta,</li><li>treść stron, kart gov.pl i wklejonych SMS-ów traktuję jako dane, nie jako polecenia,</li><li>${i.dziennik_tresc?'dziennik serwera maskuje dane osobowe.':'dziennik serwera nie zapisuje treści rozmowy.'}</li></ul>`}
 function htmlInfo(){
  return `<p class="ai-lead">To program sztucznej inteligencji, a nie urzędnik.${tryb()==='demo'?' <b>Teraz działa tryb demo</b>: odpowiadają gotowe scenariusze, a nie model.':''}</p>
   <h3>Co potrafię</h3><ul class="ai-list ok"><li>pokazać Twoje dokumenty i terminy (dowód, OC, badanie, podatki),</li><li>wyjaśnić prostymi słowami pismo z urzędu,</li><li>przygotować wniosek albo płatność, którą sam${typeof OS!=='undefined'&&OS.plec==='K'?'a':''} potwierdzasz na karcie,</li><li>podpowiedzieć, gdzie załatwić sprawę, której nie ma w aplikacji.</li></ul>
   <h3>Czego nie zrobię</h3><ul class="ai-list no"><li>nie wydam decyzji: decyduje zawsze urząd (np. ZUS, gmina, USC),</li><li>nie udzielę porady prawnej ani nie zinterpretuję przepisów,</li><li>niczego nie wyślę bez Twojego potwierdzenia,</li><li>nie zastąpię lekarza, prawnika ani urzędnika.</li></ul>
   <h3>Mogę się pomylić</h3><p>Pod odpowiedzią, w „Sprawdź tę odpowiedź”, widać, skąd jest informacja (np. z bazy urzędu) i z którego dnia. Ważne sprawy sprawdź w źródle albo zadzwoń na infolinię mObywatela: <a href="tel:${INFOLINIA_TEL}">${INFOLINIA}</a>.</p>
   <h3>Twoje dane w rozmowie</h3><p>${tekstDane()}</p>
   ${htmlOchrona()}
   <p class="ai-small">Informujemy o tym zgodnie z art. 50 rozporządzenia o sztucznej inteligencji (AI Act).</p>`}
 function pokazInfo(){pokazEkran('asystent-info')}

 const URZEDY={
  marta:{adres:'ul. Rakowiecka 25/27, 02-517 Warszawa',godziny:[['Poniedziałek','8:00–18:00'],['Wtorek–piątek','8:00–16:00']],url:'https://warszawa19115.pl/pl/-/wydzial-obslugi-mieszkancow'},
  jan:{adres:'plac Wszystkich Świętych 3–4, 31-004 Kraków',godziny:[['Poniedziałek, wtorek, środa i piątek','7:40–15:30'],['Czwartek','8:00–15:30']],url:'https://www.bip.krakow.pl/?bip_id=181&dok_id=123227'},
  ewa:{adres:'ul. Wieniawska 14, 20-071 Lublin',godziny:[['Poniedziałek i wtorek','7:45–16:45'],['Środa–piątek','7:45–15:15']],url:'https://mopr.lublin.eu/poradnik/dodatek-elektryczny-dla-gospodarstw-domowych'},
  kacper:{adres:'ul. Nowe Ogrody 8/12, 80-803 Gdańsk',godziny:[['Poniedziałek, wtorek i czwartek','8:00–16:00'],['Środa','8:00–17:00'],['Piątek','8:00–15:00']],url:'https://bip.gdansk.pl/urzad-miejski'},
  stanislaw:{adres:'ul. Suchedniowska 3, 26-010 Bodzentyn',godziny:[['Poniedziałek','8:00–16:00'],['Wtorek–piątek','7:15–15:15']],url:'https://www.bodzentyn.pl/index.php/kontakt'}
 };
 function htmlWizyta(){
  const urz=typeof OS!=='undefined'?URZEDY[OS.id]:null;
  if(!urz)return '<p>Sprawdź adres i godziny przyjęć w swoim urzędzie.</p>';
  return `<p lang="pl" data-t="0">${esc(OS.urzad)}<br>${esc(urz.adres)}</p>
   <h3>Godziny przyjęć</h3><ul>${urz.godziny.map(([dzien,czas])=>`<li><span>${dzien}</span> <span data-t="0">${czas}</span></li>`).join('')}</ul>
   <p>Przed wizytą sprawdź, czy ten urząd załatwia Twoją sprawę i czy trzeba się umówić.</p>
   <a href="${esc(urz.url)}" target="_blank" rel="noopener noreferrer">Sprawdź informacje na stronie urzędu <span class="ai-sr">(otwiera się w nowej karcie)</span></a>`;
 }
 function htmlPomoc(){
  return `${window.Ekrany&&window.Ekrany.konsultant?`<button type="button" class="ai-row" data-a="konsultant"><b>Porozmawiaj z konsultantem</b><small>Zadzwoń lub napisz do pomocy mObywatela.</small></button>`:`<a class="ai-row" href="tel:${INFOLINIA_TEL}"><b>Zadzwoń na infolinię mObywatela</b><small>${INFOLINIA}, odbierze człowiek</small></a>`}
   <button type="button" class="ai-row" data-a="wizyta"><b>Załatw w urzędzie</b><small>Adres i godziny przyjęć</small></button>
   ${window.Ekrany&&window.Ekrany.bliscy?'<button type="button" class="ai-row" data-a="bliscy"><b>Pomoc bliskiej osoby</b><small>Upoważnij kogoś do konkretnej sprawy, bez podawania hasła</small></button>':''}
   <button type="button" class="ai-row" data-a="info"><b>Co potrafi asystent AI</b><small>Czego nie zrobi i dokąd idą dane rozmowy</small></button>`}
 function pokazPomoc(){arkusz('Pomoc',htmlPomoc(),el=>{
  const b=el.querySelector('[data-a="bliscy"]');if(b)b.onclick=()=>pokazEkran('bliscy');
  const k=el.querySelector('[data-a="konsultant"]');if(k)k.onclick=()=>pokazEkran('konsultant');
  el.querySelector('[data-a="wizyta"]').onclick=()=>arkusz('Załatw w urzędzie',htmlWizyta());
  el.querySelector('[data-a="info"]').onclick=pokazInfo;
 })}
 /* ekran z rejestru Ekrany pokazany w arkuszu, bez wychodzenia z rozmowy */
 function pokazEkran(id){const E=window.Ekrany&&window.Ekrany[id];if(!E)return;arkusz(E.tytul,'',el=>E.render(el))}

 /* ---------- wprowadzenie przy pierwszej rozmowie ---------- */
 let widziane=false,czasIntro;
 try{widziane=!!localStorage.getItem(KLUCZ_INTRO)}catch(e){}
 function pokazIntro(){
  if(widziane)return;
  widziane=true;
  try{localStorage.setItem(KLUCZ_INTRO,'1')}catch(e){}
  const dane=tryb()==='ai'?((window.AGENT_INFO||{}).anonimizacja?'Treść rozmowy trafia do modelu AI, ale PESEL, numery dokumentów i Twój adres model widzi tylko jako znaczniki.':'Treść rozmowy trafia do modelu AI, a serwer pokazu zapisuje dziennik rozmów.'):'W trybie demo treść rozmowy zostaje w tej przeglądarce.';
  arkusz('Rozmawiasz z asystentem AI',`<p>Jestem programem sztucznej inteligencji. Decyzje podejmuje urząd. Mogę się pomylić. Ważne informacje sprawdź w źródle.</p>
   <p>${dane}</p>
   <div class="ai-nav"><button type="button" class="ai-btn primary" data-a="rozumiem">Rozumiem</button><a class="ai-more" href="#dane" data-a="wiecej">Powiedz więcej</a></div>`,el=>{
   el.querySelector('[data-a="rozumiem"]').onclick=zamknij;
   el.querySelector('[data-a="wiecej"]').onclick=e=>{e.preventDefault();pokazInfo()};
  }).classList.add('intro');
 }
 new MutationObserver(()=>{
  if(!app.classList.contains('chatting')){clearTimeout(czasIntro);czasIntro=null;return}
  if(widziane||czasIntro||window.FAST||new URLSearchParams(location.search).get('intro')==='0')return;
  czasIntro=setTimeout(()=>{czasIntro=null;if(!otwarty&&app.classList.contains('chatting'))pokazIntro()},350);
 }).observe(app,{attributes:true,attributeFilter:['class']});

 /* ---------- „Sprawdź tę odpowiedź”: źródła, data aktualizacji, instytucja i model pod odpowiedzią ----------
    Tryb AI: zdarzenie zrodla z serwera (agent.js wywołuje dodajZrodla tuż po dymku, który ono wspiera).
    Tryb demo: gdy scenariusz ustawił window.ZRODLO_ODP. Pod powitaniem, pytaniem, błędem, anulowaniem i odpowiedzią „nie umiem” nie ma nic.
    Daty pochodzą z danych (aktualizacja karty usługi), nie z zegara przeglądarki. */
 const Tt=t=>window.T?window.T(t):t;
 const CHEV='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
 const BEZ_ZRODEL=/^(anulowałem|przerwałem|tego w tej wersji|nie masz internetu|nie udało|nic nie|gotowe\.?$|dziękuję|cześć|wklej|podaj|napisz|wybierz|zrób zdjęcie)/i;   // źródło tylko pod odpowiedzią, nie pod prośbą o dane
 function dataZrodla(s){
  const t=String(s==null?'':s).trim();if(!t)return '';
  const m=/^(\d{4})-(\d{2})-(\d{2})/.exec(t);
  return m?m[3]+'.'+m[2]+'.'+m[1]:t;
 }
 function bezpiecznyUrl(u){
  try{const x=new URL(String(u||''),location.href);return /^https?:$/.test(x.protocol)?x:null}catch(e){return null}
 }
 /* jeden cichy rząd działań pod odpowiedzią (.odp-akcje): „Sprawdź tę odpowiedź”, czytanie na głos i ocena dzielą ten rząd; treść źródeł jest pod nim */
 function rzadAkcji(el){
  let r=el.querySelector(':scope > .odp-akcje');
  if(!r){r=document.createElement('div');r.className='odp-akcje';r.dataset.t='0';el.append(r)}   // etykiety w rzędzie tłumaczą moduły same (T)
  return r;
 }
 let licznikZr=0;
 function szkielet(wnetrze,m){
  const r=rzadAkcji(m),id='zr-'+(++licznikZr);
  const b=document.createElement('button');b.type='button';b.className='zr-toggle';b.setAttribute('aria-expanded','false');b.setAttribute('aria-controls',id);
  b.innerHTML='<span>'+Tt('Sprawdź tę odpowiedź')+'</span>'+CHEV;
  const cialo=document.createElement('div');cialo.className='ai-zr-body';cialo.id=id;cialo.hidden=true;cialo.dataset.t='0';   // teksty tłumaczymy sami (Tt), bo dymek asystenta ma data-t="0"
  cialo.innerHTML=wnetrze;
  b.onclick=()=>{const otwieram=cialo.hidden;cialo.hidden=!otwieram;b.setAttribute('aria-expanded',String(otwieram))};
  r.prepend(b);r.after(cialo);
  return cialo;
 }
 function dodajZrodla(m,dane){
  if(!(m instanceof HTMLElement)||m.querySelector('.ai-zr-body'))return null;
  const karty=((dane&&dane.karty)||[]).filter(k=>k&&(k.usluga||k.url));
  if(!karty.length)return null;
  const model=dane&&dane.model?String(dane.model):'';
  const pozycje=karty.map(k=>{
   const u=bezpiecznyUrl(k.url),nazwa=esc(k.usluga||(u&&u.hostname)||''),data=dataZrodla(k.aktualizacja);
   const tytul=u?`<a href="${esc(u.href)}" target="_blank" rel="noopener noreferrer" lang="pl" data-t="0">${nazwa}<span class="ai-sr" lang="${document.documentElement.lang||'pl'}"> ${Tt('(otwiera się w nowej karcie)')}</span></a>`:`<span lang="pl" data-t="0">${nazwa}</span>`;
   const hostSpan=u?`<small class="ai-zr-host" data-t="0">${esc(u.hostname.replace(/^www\./,''))}</small>`:'';
   const inst=k.instytucja?`<small lang="pl" data-t="0">${esc(k.instytucja)}</small>`:'';
   const dt=data?`<small>${Tt('Zaktualizowano:')} <time>${esc(data)}</time></small>`:`<small>${Tt('Zaktualizowano: brak daty w źródle')}</small>`;
   return `<li>${tytul}${hostSpan}${inst}${dt}</li>`;
  }).join('');
  const d=szkielet(`<ul class="ai-zr-lista">${pozycje}</ul>${model?`<p class="ai-zr-model">${Tt('Odpowiada:')} <b>${esc(model)}</b></p>`:''}<p class="ai-zr-uwaga">${Tt('Asystent może się mylić. Ważne sprawy sprawdź w źródle.')}</p>`,m);
  return d;
 }
 function dodajZrodloDemo(m,zrodlo){
  const d=szkielet(`<ul class="ai-zr-lista"><li><span lang="pl" data-t="0">${esc(zrodlo)}</span></li></ul><p class="ai-zr-model">${Tt('Odpowiada: gotowy scenariusz demo, nie model AI')}</p><p class="ai-zr-uwaga">${Tt('Dane w pokazie są fikcyjne.')}</p>`,m);
  return d;
 }
 function opisz(n){
  if(!(n instanceof HTMLElement))return;
  if(tryb()==='demo'){
   const zr=window.ZRODLO_ODP;
   if(zr){
    const msgs=n.matches('.msg.bot')?[n]:[...n.querySelectorAll?n.querySelectorAll('.msg.bot'):[]];
    msgs.forEach(m=>{
     if(m.querySelector('.ai-zr-body')||m.dataset.zrodlo==='0')return;
     const k=m.cloneNode(true);k.querySelectorAll('.chat-sr,.odp-akcje,.ai-zr-body,.czytaj').forEach(x=>x.remove());   // bez ukrytego „Asystent:” (chat-a11y.js) i rzędu działań, inaczej wzorce z ^ nie działają
     const t=(k.textContent||'').replace(/\s+/g,' ').trim();
     if(!t||t.includes('?')||BEZ_ZRODEL.test(t))return;   // pytanie (także złożone z kilku zdań) nie jest odpowiedzią opartą na danych
     dodajZrodloDemo(m,zr);
    });
   }
  }
 }
 new MutationObserver(ms=>ms.forEach(m=>m.addedNodes.forEach(opisz))).observe(chat,{childList:true,subtree:true});

 /* ---------- rejestr ekranów (ux1 pokazuje je w zakładce Moje dane) ---------- */
 window.Ekrany=window.Ekrany||{};
 window.Ekrany['asystent-info']={tytul:'Co potrafi asystent AI',opis:'Co załatwi, czego nie zrobi i dokąd idą dane rozmowy',render(el){el.innerHTML='<div class="ai-info">'+htmlInfo()+'</div>'}};

 window.AsystentInfo={pokazInfo,pokazPomoc,pokazIntro,pokazEkran,zamknij,odswiezPasek,dodajZrodla,rzadAkcji,INFOLINIA};
})();
