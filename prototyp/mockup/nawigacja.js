/* ---------- nawigacja: dolny pasek z 5 pozycjami, czat jako arkusz, historia przeglądarki, ekrany „Ustawienia” ----------
   Ładowany jako ostatni skrypt. Nie zmienia kart dokumentów: plakietki statusu dodaje atrybutami data-status / data-ton.
   Publiczne API: Nawigacja.idz(zakladka), Nawigacja.asystent(), window.Ekrany[id]={tytul,opis,render(el)}, window.otworzEkran(id). */
(function(){
 const TABY=['dokumenty','sprawy','skrzynka','dane'];
 const KOL=['dokumenty','sprawy','asystent','skrzynka','dane'];   // kolejność na pasku: gest w bok i kierunek wjazdu obejmują też asystenta
 const EKRAN_ID={sprawy:'scr-sprawy',skrzynka:'scr-skrzynka',dane:'scr-dane'};
 const bnav=document.getElementById('bnav'),ekranEl=document.getElementById('ekran'),ekranBody=document.getElementById('ekran-body');
 const h=t=>String(t==null?'':t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const prosty=()=>document.documentElement.classList.contains('tryb-prosty');
 let tab='dokumenty',ekranId=null,zastosowuje=false,wraca=false,ord=[],wyjscieGestem=false;

 /* ---------- miejsce na pasek: layout() liczy wysokość z app.clientHeight, więc odejmujemy wysokość paska ---------- */
 const realCH=Object.getOwnPropertyDescriptor(Element.prototype,'clientHeight').get;
 Object.defineProperty(app,'clientHeight',{configurable:true,get(){return realCH.call(this)-(bnav?bnav.offsetHeight:0)}});
 const ukladDokumentow=layoutAlt;
 layoutAlt=(top,h,width)=>ukladDokumentow(top,Math.max(220,h),width);
 /* ---------- nagłówek arkusza czatu ---------- */
 {
  const chat=document.getElementById('chat');
  const hd=chat.querySelector('.ai-bar')||document.createElement('div');
  if(!hd.firstChild)hd.innerHTML='<b>Asystent AI</b>';
  hd.classList.add('sheethd');
  const help=hd.querySelector('.ai-pomoc');
  hd.insertAdjacentHTML('afterbegin','<span class="grab" aria-hidden="true"></span>');
  const tools=document.createElement('div');tools.className='sheet-tools';
  tools.append(document.getElementById('histBtn'),document.getElementById('newBtn'));
  hd.prepend(tools);
  const actions=document.createElement('div');actions.className='sheet-tools sheet-actions';
  if(help)actions.append(help);
  actions.insertAdjacentHTML('beforeend','<button type="button" class="sheetx" id="sheetX" aria-label="Wróć z asystenta"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg><span class="tp-label">Wróć</span></button>');
  hd.append(actions);
  if(!hd.isConnected)chat.insertBefore(hd,chat.firstChild);
  const close=document.getElementById('sheetX');
  close.onclick=()=>exitChat();
  document.getElementById('sheetscrim').onclick=()=>exitChat();
  const heading=hd.querySelector('.ai-title h1')||hd.querySelector(':scope > b');
  let opener,reminderSelector;
  const chatOpener=()=>opener?.isConnected?opener:reminderSelector&&document.querySelector(reminderSelector);
  const restore=()=>window.AppFocus.target(chatOpener());
  window.focusChatOpener=()=>restore()||window.AppFocus.target(heading);
  const exit=exitChat;
  exitChat=function(){
   exit();
   if(!wyjscieGestem)window.AppFocus.afterTransition(chatOpener(),bnav.querySelector('[data-tab="asystent"]'));   // po geście w bok fokus dostaje nowa sekcja (focusTab)
  };
  const enter=enterChat;
  enterChat=function(){
   const opening=!app.classList.contains('chatting');
   if(opening){
    opener=document.activeElement;
    const card=opener.closest('#dzis [data-id]');
    reminderSelector=card&&opener.dataset.a
     ? '#dzis [data-id="'+CSS.escape(card.dataset.id)+'"] [data-a="'+CSS.escape(opener.dataset.a)+'"]'
     : null;
   }
   if(ekranId!==null)bezZapisu(zamknijEkran);
   asystentGotowy(false);
   enter();
   if(opening)window.AppFocus.afterTransition(heading);
  };
 }

 /* ---------- przeciągnięcie za nagłówek zamyka arkusz tak jak jego przycisk Wróć ---------- */
 {
  const naglowki='.sheethd,#detail > .nav,#ekran > .ekran-nav,.tpanel > :is(.th,.grab),.qrx > .qtop,.ai-panel > .ai-ph,.tp-help > :is(header,h2),#hmenu .hh';
  const arkusze='.chat,#detail,#ekran,.tpanel,.qrx,.ai-panel,.tp-help,#hmenu .panel';
  const powroty='#sheetX,#dclose,#ekranBack,#todoClose,[data-close],.ai-x,#hclose';
  let gest=null,animacja=null;
  app.addEventListener('pointerdown',e=>{
   if(gest||animacja||!e.isPrimary||e.button!==0||e.target.closest?.('button,a,input,select,textarea,[role="button"],[contenteditable="true"]'))return;
   const naglowek=e.target.closest?.(naglowki),arkusz=naglowek?.closest(arkusze);
   const powrot=arkusz?.querySelector(powroty);
   if(!powrot||powrot.disabled)return;
   naglowek.setPointerCapture(e.pointerId);
   gest={id:e.pointerId,arkusz,powrot,naglowek,ekran:ekranId,x:e.clientX,y:e.clientY,start:e.clientY,czas:e.timeStamp,predkosc:0,odsuniecie:0,ruch:ruch()};
   arkusz.classList.add('sheet-pull');
  });
  app.addEventListener('pointermove',e=>{
   if(gest?.id!==e.pointerId)return;
   const dt=e.timeStamp-gest.czas;
   if(dt>0)gest.predkosc=(e.clientY-gest.y)/dt;
   gest.czas=e.timeStamp;gest.y=e.clientY;
   const dy=e.clientY-gest.start,dx=e.clientX-gest.x;
   gest.odsuniecie=dy>Math.abs(dx)?dy:0;
   if(gest.ruch)gest.arkusz.style.translate='0 '+gest.odsuniecie+'px';
  });
  function zakonczGest(e){
   if(gest?.id!==e.pointerId)return;
   const {arkusz,powrot,naglowek,ekran,x,start,czas,predkosc,odsuniecie,ruch}=gest;
   gest=null;
   const dy=e.clientY-start;
   const zamknac=e.type==='pointerup'&&dy>Math.abs(e.clientX-x)&&
    (dy>=Math.min(120,arkusz.offsetHeight/4)||(dy>20&&e.timeStamp-czas<100&&predkosc>.6));
   function zakoncz(zamknij){
    if(zamknij&&powrot.isConnected&&naglowek.isConnected&&ekran===ekranId&&
     !naglowek.closest('[hidden],[inert],[aria-hidden="true"]')&&getComputedStyle(naglowek).visibility==='visible'){
     powrot.click();
     void arkusz.offsetHeight;
    }
    arkusz.style.removeProperty('translate');
    arkusz.classList.remove('sheet-pull');
    animacja?.cancel();
    animacja=null;
   }
   if(!ruch||(!zamknac&&!odsuniecie)){zakoncz(zamknac);return}
   const dol=Math.max(odsuniecie,app.getBoundingClientRect().bottom-arkusz.getBoundingClientRect().top+odsuniecie);
   animacja=arkusz.animate({translate:['0 '+odsuniecie+'px','0 '+(zamknac?dol:0)+'px']},
    {duration:zamknac?220:180,easing:'ease-out',fill:'forwards'});
   animacja.finished.then(()=>zakoncz(zamknac),()=>zakoncz(false));
  }
  ['pointerup','pointercancel','lostpointercapture'].forEach(t=>document.addEventListener(t,zakonczGest));
 }

 /* ---------- zakładki ---------- */
 function pokazEkrany(){
  if(tab!=='dokumenty')app.classList.add('ukryte');
  Object.keys(EKRAN_ID).forEach(t=>{const e=document.getElementById(EKRAN_ID[t]);if(e)e.hidden=(t!==tab)});
  app.dataset.tab=tab;
 }
 function zaznacz(){
  const czat=app.classList.contains('chatting');
  bnav.querySelectorAll('button').forEach(b=>{
   const t=b.dataset.tab,aktywna=czat?t==='asystent':t===tab;
   if(aktywna)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');
   b.classList.toggle('on',aktywna);
  });
  ruszWskaznik();
 }
 /* ---------- przesuwane podświetlenie aktywnej zakładki (.bnav-ind nad .ic) ---------- */
 const ind=bnav.querySelector('.bnav-ind');
 const ruch=()=>!matchMedia('(prefers-reduced-motion: reduce)').matches;
 let wskazany=null;
 function pozIc(t){
  const b=bnav.querySelector('[data-tab="'+t+'"]'),ic=b&&b.querySelector('.ic');if(!ic)return null;
  // na asystencie podświetlenie jest kołem pod czerwoną ikoną (svg wystaje z .ic, więc mierzymy samo svg)
  const mid=b.classList.contains('mid'),cel=mid&&ic.querySelector('svg')||ic;
  const r=cel.getBoundingClientRect(),n=bnav.getBoundingClientRect(),k=(n.width/bnav.offsetWidth)||1;   // k: skala podglądu w ramce
  const p={x:(r.left-n.left)/k,y:(r.top-n.top)/k,w:r.width/k,h:r.height/k};
  p.r=mid?Math.min(p.w,p.h)/2:parseFloat(getComputedStyle(ic).borderTopLeftRadius)||0;
  return p;
 }
 function ustawWskaznik(p){
  const st=bnav.style;
  st.setProperty('--ind-x',p.x+'px');st.setProperty('--ind-y',p.y+'px');st.setProperty('--ind-w',p.w+'px');st.setProperty('--ind-h',p.h+'px');st.setProperty('--ind-r',p.r+'px');
 }
 function ruszWskaznik(wymus){
  if(!ind)return;
  const b=bnav.querySelector('button.on'),t=b&&b.dataset.tab;
  if(!wymus&&t===wskazany)return;
  const bylo=bnav.classList.contains('ind-on');wskazany=t;
  if(!t){if(bylo)bnav.classList.remove('ind-on');delete bnav.dataset.ind;return}
  const p=pozIc(t);if(!p)return;
  bnav.dataset.ind=t;
  if(!bylo||wymus===true)bnav.classList.add('bez-anim');
  ustawWskaznik(p);
  if(!bylo)bnav.classList.add('ind-on');
  if(bnav.classList.contains('bez-anim')){void ind.offsetWidth;bnav.classList.remove('bez-anim')}
 }
 /* w trakcie przesuwania palcem podświetlenie jedzie między zakładkami proporcjonalnie do ruchu */
 function wskaznikMiedzy(a,b,f){
  const p=pozIc(a),q=b&&pozIc(b);if(!p)return;
  if(!bnav.classList.contains('ciagnie'))bnav.classList.add('ciagnie');
  bnav.dataset.ind=q&&f>.5?b:a;
  ustawWskaznik(q?{x:p.x+(q.x-p.x)*f,y:p.y+(q.y-p.y)*f,w:p.w+(q.w-p.w)*f,h:p.h+(q.h-p.h)*f,r:p.r+(q.r-p.r)*f}:p);
 }
 /* tekst powiększony od 150% (rozmiar czcionki strony ≥ 24 px): pasek zostaje jednym rzędem samych ikon, etykiety zostają w drzewie dostępności (WCAG 1.4.4, 1.4.10) */
 function duzyTekst(){
  const d=parseFloat(getComputedStyle(document.documentElement).fontSize)>=24;
  if(bnav.classList.contains('duzy')===d)return;
  bnav.classList.toggle('duzy',d);
 }
 new ResizeObserver(()=>{duzyTekst();ruszWskaznik(true)}).observe(bnav);
 duzyTekst();
 /* ---------- „odpowiedź gotowa” na przycisku asystenta: API dla czatu (Nawigacja.asystentGotowy) ---------- */
 function asystentGotowy(on){
  const b=bnav.querySelector('.mid');if(!b)return;
  on=!!on&&!app.classList.contains('chatting');
  if(b.classList.contains('gotowe')===on)return;
  b.classList.toggle('gotowe',on);
  const ic=b.querySelector('.ic'),stara=ic&&ic.querySelector('.bdg');
  if(on&&ic&&!stara)ic.insertAdjacentHTML('beforeend','<i class="bdg ok" aria-hidden="true">1</i>');   // widoczny licznik, nie sam kolor (WCAG 1.4.1)
  else if(!on&&stara)stara.remove();
  if(on)b.setAttribute('aria-label','Asystent, odpowiedź gotowa');else b.removeAttribute('aria-label');
 }
 /* ---------- przejście między sekcjami: nowa sekcja wjeżdża z kierunku zgodnego z kolejnością zakładek ---------- */
 const ekranZakladki=t=>document.getElementById(t==='dokumenty'?'document-home':EKRAN_ID[t]);
 function wjazd(stara,nowa){
  if(stara===nowa||!ruch())return;
  const el=ekranZakladki(nowa);if(!el)return;
  el.classList.remove('wjazd-l','wjazd-p');void el.offsetWidth;
  el.classList.add(KOL.indexOf(nowa)>KOL.indexOf(stara)?'wjazd-p':'wjazd-l');
  const stop=e=>{if(e&&e.target!==el)return;el.removeEventListener('animationend',stop);el.classList.remove('wjazd-l','wjazd-p')};
  el.addEventListener('animationend',stop);setTimeout(stop,600);
 }
 function odswiezPlakietki(){
  if(!window.Sprawy)return;
  const dane={sprawy:Sprawy.liczbaPilnych(),skrzynka:Sprawy.liczbaNieprzeczytanych()};
  Object.keys(dane).forEach(t=>{
   const b=bnav.querySelector('[data-tab='+t+']'),i=b&&b.querySelector('.bdg'),n=dane[t];if(!i)return;
   i.hidden=!n;i.textContent=n>9?'9+':n;
   const nazwa={sprawy:'Sprawy',skrzynka:'Skrzynka'}[t];
   b.setAttribute('aria-label',n?nazwa+', '+n+(t==='sprawy'?' pilne':' nowe'):nazwa);
  });
 }
 function renderujZakladke(){
  if(tab==='sprawy'&&window.Sprawy)Sprawy.render();
  else if(tab==='skrzynka'&&window.Sprawy)Sprawy.renderSkrzynka();
  else if(tab==='dane')renderDane();
 }
 function focusTab(){
  const heading=document.querySelector(tab==='dokumenty'?'#title':'#'+EKRAN_ID[tab]+' .scrh');
  window.AppFocus.afterTransition(heading,home);
 }
 function idz(t){
  if(t==='asystent')return asystent();
  if(TABY.indexOf(t)<0)t='dokumenty';
  const stara=app.classList.contains('chatting')?'asystent':tab;   // z czatu sekcja wjeżdża z boku, po którym leży względem asystenta
  bezZapisu(zamknijWarstwy);
  const zmiana=t!==tab;tab=t;pokazEkrany();zaznacz();renderujZakladke();wjazd(stara,t);
  focusTab();
  const body=document.getElementById(EKRAN_ID[t]+'')&&document.querySelector('#'+EKRAN_ID[t]+' .scrb');if(body&&zmiana)body.scrollTop=0;
  if(t==='dokumenty')layout();
  sync();
 }
 function asystent(){
  const otwarty=app.classList.contains('chatting');
  bezZapisu(zamknijWarstwy);
  if(otwarty)sync();else enterChat();
 }
 bnav.querySelectorAll('button').forEach(b=>b.onclick=()=>idz(b.dataset.tab));

 /* Starsze skrypty używają tych znaczników podczas startu. Zakładki przejmują ich funkcje. */
 document.getElementById('mailBtn')?.remove();
 document.getElementById('tiles')?.remove();
 const home=document.getElementById('homeBtn');if(home)home.onclick=()=>{closeHist();idz('dokumenty');document.getElementById('document-home').scrollTop=0};

 /* ---------- ekrany szczegółowe (Ustawienia): window.Ekrany ---------- */
 window.Ekrany=window.Ekrany||{};
 function otworzEkran(id){
  const e=window.Ekrany[id];if(!e||typeof e.render!=='function')return false;
  ekranId=id;document.getElementById('ekran-h').textContent=e.tytul||id;
  ekranBody.innerHTML='';ekranBody.scrollTop=0;
  try{e.render(ekranBody)}catch(err){console.warn('Ekran '+id+':',err);ekranBody.innerHTML='<p class="spr-pusto">Nie udało się wyświetlić tego ekranu.</p>'}
  ekranEl.hidden=false;app.classList.add('ekran-on');
  const b=document.getElementById('ekranBack');if(b)try{b.focus({preventScroll:true})}catch(er){}
  sync();return true;
 }
 function zamknijEkran(){
  if(ekranId===null)return;ekranId=null;ekranEl.hidden=true;app.classList.remove('ekran-on');ekranBody.innerHTML='';
  if(tab==='dane')odswiezWartosci();
  sync();
 }
 window.otworzEkran=otworzEkran;window.zamknijEkran=zamknijEkran;
 document.getElementById('ekranBack').onclick=()=>zamknijEkran();

 /* ---------- ikony ustawień: dopisane do biblioteki ikon z core.js (to samo svg(), ta sama kreska) ---------- */
 if(typeof I!=='undefined'){
  if(!I.wyglad)I.wyglad='<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5a8.5 8.5 0 0 1 0 17z" fill="currentColor"/>';   // ikona motywu: koło pół na pół
  Object.assign(I,{
   ustawienia:'<path d="M10.3 3.8h3.4l.5 2.1 1.6.9 2-.7 1.7 3-1.5 1.5v1.8l1.5 1.5-1.7 3-2-.7-1.6.9-.5 2.1h-3.4l-.5-2.1-1.6-.9-2 .7-1.7-3 1.5-1.5v-1.8L4.5 9.1l1.7-3 2 .7 1.6-.9z"/><circle cx="12" cy="12" r="2.8"/>',
   aa:'<path d="M3.5 18 8 6.5 12.5 18M5.2 14h5.6M15 18l2.8-7 2.7 7M16 16h3.6"/>',
   globus:'<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.4 2.4 3.5 5.2 3.5 8.5s-1.1 6.1-3.5 8.5c-2.4-2.4-3.5-5.2-3.5-8.5S9.6 5.9 12 3.5z"/>',
   ludzie:'<circle cx="9" cy="9" r="3"/><path d="M3.5 19c.7-3 2.9-4.7 5.5-4.7s4.8 1.7 5.5 4.7M16 6.3a3 3 0 0 1 0 5.4M17.5 14.5c1.8.6 2.7 2 3 4.5"/>',
   czat:'<path d="M5 6.5A2.5 2.5 0 0 1 7.5 4h9A2.5 2.5 0 0 1 19 6.5v7a2.5 2.5 0 0 1-2.5 2.5H11l-4 3.5V16A2 2 0 0 1 5 14z"/>',
   info:'<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5M12 8h.01"/>'
  });
 }
 function rzadEkranu(id,e,ikona,tytul,podpis,war){
  return `<li><button type="button" class="dn-b" data-e="${h(id)}"><span class="ti">${svg(ikona)}</span><span class="kt"><b>${h(tytul||e.tytul||id)}</b>${podpis?`<small>${h(podpis)}</small>`:''}</span>${war?`<span class="dn-war" data-war="${h(id)}">${h(war)}</span>`:''}${svg('chev')}</button></li>`;
 }
 /* ustawienia zapamiętane na tym urządzeniu (nic nie jest wysyłane): powiadomienia */
 const POWIADOMIENIA=[['terminy','Terminy i sprawy','Przypomnienia o terminach dokumentów i spraw'],['pisma','Nowe pisma w Skrzynce','Informacja, gdy urząd wyśle pismo']];
 const wczytajPow=()=>{let v=null;try{v=JSON.parse(localStorage.getItem('mob-powiadomienia'))}catch(e){}return Object.assign({terminy:true,pisma:true,dokumenty:true},v&&typeof v==='object'?v:{})};
 const zapiszPow=v=>{try{localStorage.setItem('mob-powiadomienia',JSON.stringify(v))}catch(e){}};
 function przelacznikH(id,ikona,tytul,podpis,wl){
  return `<li><button type="button" role="switch" class="dn-b dn-sw" data-sw="${h(id)}" aria-checked="${wl?'true':'false'}" aria-labelledby="sw-${h(id)}-t"${podpis?` aria-describedby="sw-${h(id)}-p"`:''}><span class="ti">${svg(ikona)}</span><span class="kt"><b id="sw-${h(id)}-t">${h(tytul)}</b>${podpis?`<small id="sw-${h(id)}-p">${h(podpis)}</small>`:''}</span><span class="dn-stan">${wl?'Wł.':'Wył.'}</span><span class="dn-tor" aria-hidden="true"></span></button></li>`;
 }
 function ustawPrzelacznik(b,wl){b.setAttribute('aria-checked',wl?'true':'false');const t=b.querySelector('.dn-stan');if(t)t.textContent=wl?'Wł.':'Wył.'}
 const NAZWY_MOTYWU={system:'Jak w systemie',light:'Jasny',dark:'Ciemny'};
 const NAZWY_JEZYKA={pl:'Polski',en:'English',uk:'Українська'};
 const motywNazwa=()=>NAZWY_MOTYWU[window.Motyw&&window.Motyw.wybor()]||NAZWY_MOTYWU.system;
 const jezykNazwa=()=>NAZWY_JEZYKA[window.LANG]||String(window.LANG||'pl').toUpperCase();
 /* po powrocie z ekranu odświeżamy tylko podpisy z bieżącą wartością (bez przebudowy listy i bez skoku fokusu) */
 function odswiezWartosci(){
  const w=document.querySelector('#dane-body [data-war="wyglad"]');if(w)w.textContent=motywNazwa();
  const j=document.querySelector('#dane-body [data-war="jezyk"]');if(j)j.textContent=jezykNazwa();
  const p=document.querySelector('#dane-body [data-sw="prosty"]');if(p)ustawPrzelacznik(p,prosty());
 }
 function renderDane(){
  const box=document.getElementById('dane-body');if(!box)return;
  const E=window.Ekrany,jest=id=>!!(E[id]&&typeof E[id].render==='function');
  const m=(OS.moje&&OS.moje.pesel)||'';
  const pesel=m?'PESEL '+h(m.slice(0,6))+'•••'+h(m.slice(-2)):h(OS.opis);
  const foto=`<span class="oav" style="background-image:url(assets/foto-${OS.id}.jpg)" role="img" aria-label="Zdjęcie: ${h(OS.imie)} ${h(OS.nazwisko)}"></span>`;
  const pow=wczytajPow();
  const wiersz=(id,ikona,tytul,podpis,war)=>jest(id)?rzadEkranu(id,E[id],ikona,tytul,podpis,war):'';
  const grupa=(klasa,tytul,wiersze)=>{const w=wiersze.filter(Boolean).join('');return w?`<section class="dn-g ${klasa}" aria-labelledby="dn-h-${klasa}"><h2 class="kat-h" id="dn-h-${klasa}">${h(tytul)}</h2><ul class="dn-l">${w}</ul></section>`:''};
  const znane=['dostep','bliscy','asystent-info','tryb-prosty','wyglad','konsultant','jezyk','powiadomienia','o-aplikacji'];
  const inne=Object.keys(E).filter(id=>jest(id)&&znane.indexOf(id)<0);   // ekran dopisany później przez inny skrypt też zostaje osiągalny
  const infolinia=`<li><a class="dn-b" href="tel:+48422535474"><span class="ti" aria-hidden="true">${svg('telefon')}</span><span class="kt"><b>Zadzwoń do infolinii</b><small data-t="0">42 253 54 74</small></span>${svg('chev')}</a></li>`;
  box.innerHTML=
   (jest('dostep')?`<button type="button" class="dn-profil dn-prof-b" data-e="dostep">${foto}<span class="kt"><b>${h(OS.imie)} ${h(OS.nazwisko)}</b><small>${pesel}</small><span class="sr">${h(E.dostep.tytul)}</span></span>${svg('chev')}</button>`:`<div class="dn-profil">${foto}<div><b>${h(OS.imie)} ${h(OS.nazwisko)}</b><small>${pesel}</small></div></div>`)+
   ((jest('dostep')||jest('bliscy'))?`<div class="dn-skroty">${jest('dostep')?`<button type="button" class="dn-sk" data-e="dostep"><span class="ti">${svg('shield')}</span><b>Kto sprawdzał moje dane</b></button>`:''}${jest('bliscy')?`<button type="button" class="dn-sk" data-e="bliscy"><span class="ti">${svg('ludzie')}</span><b>Pomoc bliskiej osobie</b></button>`:''}</div>`:'')+
   grupa('wyglad','Wygląd i dostępność',[
    wiersz('wyglad','wyglad','Wygląd','',motywNazwa()),
    jest('tryb-prosty')?przelacznikH('prosty','aa','Widok prosty',E['tryb-prosty'].opis,prosty()):'',
    wiersz('jezyk','globus','Język','',jezykNazwa())])+
   grupa('powiadomienia','Powiadomienia',POWIADOMIENIA.map(([id,t,p],i)=>przelacznikH(id,i?'mail':'bell',t,p,pow[id]!==false)).concat(wiersz('powiadomienia','info','Więcej o powiadomieniach','Co i kiedy wysyłamy')))+
   grupa('pryw','Prywatność i bezpieczeństwo',[wiersz('dostep','shield','Blokady i zgody','Historia dostępu, PESEL, zgody'),wiersz('bliscy','ludzie','Pomoc bliskiej osobie','Upoważnienia i dziennik czynności')])+
   grupa('pomoc','Pomoc i kontakt',[infolinia,wiersz('konsultant','czat','Porozmawiaj z konsultantem','Podsumowanie sprawy i kod rozmowy'),wiersz('asystent-info','info','Co potrafi asystent AI','Co załatwi, czego nie zrobi')])+
   grupa('inne','Inne',inne.map(id=>wiersz(id,'doc',E[id].tytul,E[id].opis)))+
   grupa('o','O aplikacji',[wiersz('o-aplikacji','info','Wersja i informacje','Prototyp z fikcyjnymi danymi')]);
  box.querySelectorAll('[data-e]').forEach(b=>b.onclick=()=>otworzEkran(b.dataset.e));
  box.querySelectorAll('[data-sw]').forEach(b=>b.onclick=()=>{
   const id=b.dataset.sw;
   if(id==='prosty'){
    E['tryb-prosty'].ustaw(!prosty());ustawPrzelacznik(b,prosty());return;
   }
   const v=wczytajPow(),wl=b.getAttribute('aria-checked')!=='true';v[id]=wl;zapiszPow(v);ustawPrzelacznik(b,wl);
  });
 }

 /* ---------- ekrany „Powiadomienia” i „O aplikacji” (makiety: nic nie jest wysyłane, ustawienia zostają na tym urządzeniu) ---------- */
 window.Ekrany.powiadomienia={
  tytul:'Powiadomienia',
  opis:'Co i kiedy wysyłamy',
  render(el){
   const pow=wczytajPow();
   el.innerHTML=`<ul class="dn-l">${POWIADOMIENIA.map(([id,t,p],i)=>przelacznikH('e-'+id,i?'mail':'bell',t,p,pow[id]!==false)).join('')}${przelacznikH('e-dokumenty','id','Ważność dokumentów','Dowód, prawo jazdy i OC: przypomnienie z wyprzedzeniem',pow.dokumenty!==false)}</ul>
    <p class="dn-stopka">Powiadomienia nie zawierają numerów dokumentów ani PESEL. Treść widać dopiero po odblokowaniu aplikacji. W prototypie nic nie jest wysyłane, a wybór zapamiętujemy tylko na tym urządzeniu.</p>`;
   el.querySelectorAll('[data-sw]').forEach(b=>b.onclick=()=>{
    const id=b.dataset.sw.replace(/^e-/,''),v=wczytajPow(),wl=b.getAttribute('aria-checked')!=='true';
    v[id]=wl;zapiszPow(v);ustawPrzelacznik(b,wl);
   });
  }
 };
 window.Ekrany['o-aplikacji']={
  tytul:'Wersja i informacje',
  opis:'Prototyp z fikcyjnymi danymi',
  render(el){
   el.innerHTML=`<ul class="dn-l"><li class="dn-info"><b>Prototyp mObywatela</b><small>Wersja pokazowa na konkurs mObywatel Challenge</small></li><li class="dn-info"><b>Dane</b><small>Wszystkie dane osobowe, dokumenty i sprawy są fikcyjne. To nie jest usługa administracji publicznej.</small></li></ul>
    <h2 class="kat-h">Obsługa gestami</h2>
    <p class="dn-stopka dn-pierwszy">Na ekranie dotykowym przesuń palcem w bok, aby przejść do sąsiedniej sekcji, także do Asystenta i z powrotem. Na dolnym pasku możesz też przesuwać palcem podświetlenie i puścić je na wybranej sekcji. Przesuń palcem w górę od dolnego paska, aby wysunąć Asystenta. Wszystko da się też zrobić samymi przyciskami.</p>`;
  }
 };

 /* ---------- plakietki statusu na kartach dokumentów (atrybuty, bez zmiany znaczników kart) ---------- */
 window.odswiezStatusy=function(){
  if(typeof Stan==='undefined'||typeof DOCS==='undefined')return;
  const st=Stan.get('status')||{};
  DOCS.forEach(d=>{
   const s=st[d.id];
   const ustaw=(el,tekst,ton)=>{if(!el)return;if(tekst){el.setAttribute('data-status',tekst);el.setAttribute('data-ton',ton||'warn')}else{el.removeAttribute('data-status');el.removeAttribute('data-ton')}};
   ustaw(document.querySelector('#stack [data-id="'+d.id+'"]'),s?s.tekst:(d.alert||''),s?s.ton:'warn');
   document.querySelectorAll('#alt [data-id="'+d.id+'"]').forEach(e=>ustaw(e.classList.contains('gitem')?e.querySelector('.gmini'):e,s?s.tekst:'',s&&s.ton));
  });
 };

 /* ---------- historia przeglądarki: każda warstwa (czat, dokument, lista, ekran, skaner) i każda zakładka to wpis, więc „wstecz” działa ---------- */
 const czy=(id)=>{const e=document.getElementById(id);return !!(e&&e.classList.contains('on'))};
 function obecne(){
  const j=[];
  if(ekranId!==null)j.push('ekran:'+ekranId);
  if(czy('detail'))j.push('doc');
  if(app.classList.contains('todo'))j.push('todo');
  if(app.classList.contains('chatting'))j.push('chat');
  if(czy('qrx')||czy('zx'))j.push('skaner');
  ord=ord.filter(x=>j.indexOf(x)>=0);j.forEach(x=>{if(ord.indexOf(x)<0)ord.push(x)});
  return ord.slice();
 }
 const url=t=>{const u=new URL(location.href);u.hash=t&&t!=='dokumenty'?'#'+t:'';return u.pathname+u.search+u.hash};
 const stan=(t,w)=>({mob:1,tab:t,w:w.slice()});
 const rowne=(a,b)=>a.length===b.length&&a.every((x,i)=>x===b[i]);
 function sync(){
  if(zastosowuje||wraca)return;
  const teraz=obecne();
  if((teraz.length||prosty())&&!app.classList.contains('ukryte'))app.classList.add('ukryte');
  const st=(history.state&&history.state.mob)?history.state:stan('dokumenty',[]);
  const cur=st.w,zmianaZakladki=st.tab!==tab;
  try{
   if(zmianaZakladki){
    if(cur.length)history.replaceState(stan(st.tab,[]),'',url(st.tab));
    history.pushState(stan(tab,teraz),'',url(tab));
   }else if(rowne(teraz,cur))return;
   else if(teraz.length>cur.length&&cur.every((x,i)=>teraz[i]===x))history.pushState(stan(tab,teraz),'',url(tab));
   else if(teraz.length<cur.length&&teraz.every((x,i)=>cur[i]===x)){
    wraca=true;history.go(-(cur.length-teraz.length));
   }
   else history.replaceState(stan(tab,teraz),'',url(tab));
  }catch(e){wraca=false}
 }
 function zamknij(w){
  if(w==='chat'){if(typeof exitChat==='function')exitChat()}
  else if(w==='doc')document.getElementById('detail').classList.remove('on');
  else if(w==='todo'){if(typeof closeTodo==='function')closeTodo()}
  else if(w==='skaner'){try{if(typeof PS!=='undefined'&&PS)pFinish({ok:false});if(typeof ZS!=='undefined'&&ZS)zFinish({ok:false})}catch(e){}}
  else if(w.indexOf('ekran:')===0)zamknijEkran();
 }
 function zamknijWarstwy(){window.AsystentInfo?.zamknij(false);obecne().slice().reverse().forEach(zamknij)}
 function bezZapisu(fn){
  const poprzednie=zastosowuje;zastosowuje=true;
  try{fn()}finally{zastosowuje=poprzednie}
 }
 function zastosuj(st){
  const s=st?.mob&&(!prosty()||st.tab==='dokumenty')?st:stan('dokumenty',[]);
  zastosowuje=true;
  try{
   obecne().filter(w=>s.w.indexOf(w)<0).reverse().forEach(zamknij);
   if(s.tab!==tab){const stara=tab;tab=TABY.indexOf(s.tab)>=0?s.tab:'dokumenty';pokazEkrany();zaznacz();renderujZakladke();wjazd(stara,tab);focusTab();if(tab==='dokumenty')layout()}
  }finally{zastosowuje=false}
  const po=obecne();
  if(!rowne(po,s.w)||st?.tab!==tab){try{history.replaceState(stan(tab,po),'',url(tab))}catch(e){}}
 }
 window.addEventListener('popstate',e=>{wraca=false;zastosuj(e.state)});
 new MutationObserver(()=>{zaznacz();sync()}).observe(app,{attributes:true,attributeFilter:['class'],subtree:true,childList:true});

 /* ---------- Escape zamyka ekran szczegółowy ---------- */
 document.addEventListener('keydown',e=>{
  if(e.defaultPrevented||e.key!=='Escape')return;
  if(ekranId!==null)zamknijEkran();
  else if(obecne().at(-1)==='chat'&&!app.classList.contains('hist'))exitChat();
 });

 /* ---------- nowe wiadomości w czacie nie zdejmują przycisków z kart potwierdzenia (karta z data-trzyma) ---------- */
 if(typeof lockOld==='function'){
  lockOld=function(box){
   box.querySelectorAll('.ui:not([data-trzyma]) .actions, .chips').forEach(chatFocusAfterRemoval);
   box.querySelectorAll('.ui:not([data-trzyma]) .actions').forEach(x=>x.remove());
   box.querySelectorAll('.chips').forEach(x=>x.remove());
  };
 }

 /* ---------- przesuwanie palcem w bok zmienia sekcję, także na asystenta i z niego; w górę od dolnego paska wysuwa asystenta (tylko dotyk; przyciski paska pozostają główną drogą) ---------- */
 {
  const PROG=56,chat=document.getElementById('chat'),scrim=document.getElementById('sheetscrim');let s=null,zegar=0,poGescie=0;
  const czat=()=>app.classList.contains('chatting');
  const biez=()=>czat()?'asystent':tab;
  const naPasku=t=>!!t.closest?.('#bnav,.homebar');
  /* zwraca null (gest zablokowany) albo {scr}: scr to poziomo przewijana lista pod palcem; dostaje gest, dopóki może przewinąć się w stronę ruchu */
  function mozna(e){
   if(prosty()||app.classList.contains('todo')||app.classList.contains('voicing')||app.classList.contains('hist')||ekranId!==null||czy('detail'))return null;
   const t=e.target;
   // .sheethd należy do pionowego zamykania arkusza, .ai-sheet to okno „Co potrafię”
   if(!t.closest||t.closest('[data-noswipe],input,textarea,select,[contenteditable="true"],[role="slider"],.zad-menu,.sheethd,.ai-sheet,[role="dialog"]'))return null;
   let scr=null;
   for(let el=t;el&&el!==app;el=el.parentElement){
    if(el.scrollWidth>el.clientWidth+1&&/auto|scroll/.test(getComputedStyle(el).overflowX)){scr=el;break}
   }
   return {scr};
  }
  /* czy poziomo przewijana lista może jeszcze przewinąć się w stronę ruchu palca (dx>0: treść jedzie w prawo) */
  const listaPrzewija=(el,dx)=>dx>0?el.scrollLeft>0:el.scrollLeft<el.scrollWidth-el.clientWidth-1;
  function czyscCzat(){clearTimeout(zegar);chat.style.translate='';chat.style.transition='';chat.classList.remove('sheet-dragging')}
  function koniec(el){
   if(el===chat)czyscCzat();
   else{el.style.transform='';el.style.opacity='';el.style.transition=''}
   app.classList.remove('przesuwa');bnav.classList.remove('ciagnie');
  }
  /* arkusz czatu wjeżdża z boku, z którego przyszedł palec (z=1: z prawej) */
  function wejdzDoCzatu(z){
   if(!ruch()){asystent();return}
   czyscCzat();
   chat.style.transition='none';chat.style.translate=(z*40)+'% 0';void chat.offsetWidth;
   chat.style.transition='translate .38s var(--ease),opacity .3s,transform .45s var(--ease)';
   asystent();chat.style.translate='';
   zegar=setTimeout(czyscCzat,500);
  }
  /* z czatu do sąsiedniej sekcji: arkusz odjeżdża w stronę ruchu palca i znika, sekcja wjeżdża (wjazd) */
  function wyjdzZCzatu(cel,dx){
   if(ruch()){
    chat.classList.remove('sheet-dragging');
    chat.style.transition='translate .3s var(--ease),opacity .25s,transform .45s var(--ease)';
    chat.style.translate=(Math.sign(dx)*60)+'% 0';
   }
   wyjscieGestem=true;
   try{idz(cel)}finally{wyjscieGestem=false}
   clearTimeout(zegar);zegar=setTimeout(czyscCzat,ruch()?450:0);
  }
  /* ---------- w górę od paska: podgląd arkusza (.wyciaga) jedzie za palcem, asystent otwiera się dopiero po puszczeniu ---------- */
  function gornaKrawedz(){   // jak layout() w core.js: górny brzeg otwartego arkusza
   const st=document.querySelector('.status'),framed=st&&getComputedStyle(st).display!=='none';
   return framed?50:Math.max(parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sat'))||0,6);
  }
  function podglad(){
   czyscCzat();
   const T=gornaKrawedz(),H=app.clientHeight;
   chat.style.top=T+'px';chat.style.height=Math.max(0,H-T)+'px';
   chat.style.transition='none';chat.style.translate='0 100%';
   scrim.style.transition='none';scrim.style.opacity='0';
   app.classList.add('wyciaga');
   return chat.offsetHeight||1;
  }
  function zdejmijPodglad(){app.classList.remove('wyciaga');chat.style.translate='';chat.style.transition='';scrim.style.opacity='';scrim.style.transition='';layout()}
  function pociagnij(dy,h){
   const y=Math.max(0,h+dy);
   chat.style.translate='0 '+y+'px';
   scrim.style.opacity=String(Math.max(0,Math.min(1,1-y/h)));
  }
  function otworzZDolu(){
   chat.style.transition='translate .32s var(--ease)';
   scrim.style.transition='';scrim.style.opacity='';
   app.classList.remove('wyciaga');
   asystent();void chat.offsetWidth;
   chat.style.translate='';
   clearTimeout(zegar);zegar=setTimeout(czyscCzat,400);
  }
  function anulujZDolu(){
   chat.style.transition='translate .25s var(--ease)';chat.style.translate='0 100%';
   scrim.style.transition='opacity .25s';scrim.style.opacity='0';
   clearTimeout(zegar);zegar=setTimeout(zdejmijPodglad,260);
  }
  /* ---------- palec przesuwany wzdłuż paska prowadzi podświetlenie; po puszczeniu otwiera się zakładka pod palcem ---------- */
  function suwak(cx){
   const n=bnav.getBoundingClientRect(),k=(n.width/bnav.offsetWidth)||1,x=(cx-n.left)/k;
   const c=KOL.map(t=>{const p=pozIc(t);return p?p.x+p.w/2:NaN});
   if(c.some(isNaN))return s.pod;
   let i=0;while(i<KOL.length-2&&x>c[i+1])i++;
   const f=Math.max(0,Math.min(1,(x-c[i])/(c[i+1]-c[i]||1)));
   wskaznikMiedzy(KOL[i],KOL[i+1],f);
   const cel=KOL[f>.5?i+1:i];
   if(cel!==s.pod){
    bnav.querySelectorAll('button').forEach(b=>b.classList.toggle('pod',b.dataset.tab===cel));
    if(s.pod)try{navigator.vibrate?.(8)}catch(er){}
   }
   return cel;
  }
  function koniecSuwaka(){
   bnav.classList.remove('ciagnie','suwa');
   bnav.querySelectorAll('button.pod').forEach(b=>b.classList.remove('pod'));
  }
  app.addEventListener('touchstart',e=>{
   s=null;if(e.touches.length!==1)return;
   const t=e.target,pasek=naPasku(t);
   // na pasku przesuwanie podświetlenia działa też nad otwartym dokumentem lub ekranem (jak dotknięcie przycisku)
   let m=mozna(e),tylko=false;
   if(!m&&pasek&&!prosty()&&!app.classList.contains('voicing')){m={scr:null};tylko=true}
   if(!m)return;
   const el=czat()?chat:ekranZakladki(tab);if(!el)return;
   // poza samą sekcją gest zaczyna się też na dolnym pasku oraz (przy czacie) na tle nad arkuszem i przy polu wiadomości
   if(!el.contains(t)&&!pasek&&!(czat()&&t.closest('#sheetscrim,#composer')))return;
   if(app.classList.contains('wyciaga'))return;   // poprzedni podgląd jeszcze się chowa
   if(el===chat)czyscCzat();
   const p=e.touches[0];
   s={x:p.clientX,y:p.clientY,el,w:el.offsetWidth||1,dx:0,dy:0,tryb:null,cel:null,od:biez(),scr:m.scr,pasek,lx:p.clientX,ly:p.clientY,t:e.timeStamp,t0:e.timeStamp,vx:0,vy:0,h:1,pod:null,tylko};
  },{passive:true});
  app.addEventListener('touchmove',e=>{
   if(!s||e.touches.length!==1)return;
   const p=e.touches[0],dx=p.clientX-s.x,dy=p.clientY-s.y,dt=e.timeStamp-s.t;
   if(dt>0){s.vx=(p.clientX-s.lx)/dt;s.vy=(p.clientY-s.ly)/dt}
   s.lx=p.clientX;s.ly=p.clientY;s.t=e.timeStamp;s.dy=dy;
   if(!s.tryb){
    const ax=Math.abs(dx),ay=Math.abs(dy);
    if(ax>=8&&ax>1.15*ay)s.tryb=s.pasek?'suwak':s.scr&&listaPrzewija(s.scr,dx)?'lista':'x';
    else if(ay>=10)s.tryb=s.pasek&&!s.tylko&&!czat()&&dy<0&&ay>1.15*ax?(ruch()?'gora':'gora-bez'):'y';
    else return;
    if(s.tryb==='gora')s.h=podglad();
    if(s.tryb==='suwak')bnav.classList.add('suwa');
   }
   if(s.tryb==='suwak'){
    if(e.cancelable)e.preventDefault();
    s.pod=suwak(p.clientX);
    return;
   }
   if(s.tryb==='gora'||s.tryb==='gora-bez'){
    if(e.cancelable)e.preventDefault();
    if(s.tryb==='gora')pociagnij(dy,s.h);
    return;
   }
   if(s.tryb!=='x')return;
   if(e.cancelable)e.preventDefault();
   s.dx=dx;s.cel=KOL[KOL.indexOf(s.od)+(dx<0?1:-1)]||null;
   if(ruch()){
    if(!app.classList.contains('przesuwa'))app.classList.add('przesuwa');
    const x=(s.cel?dx:dx*.2)+'px';
    if(s.el===chat){chat.classList.add('sheet-dragging');chat.style.translate=x+' 0'}
    else{
     s.el.style.transform='translateX('+x+')';
     s.el.style.opacity=String(1-Math.min(.35,Math.abs(dx)/s.w*.6));
    }
   }
   wskaznikMiedzy(s.od,s.cel,Math.min(1,Math.abs(dx)/s.w));
  },{passive:false});
  const pusc=e=>{
   if(!s)return;const {el,dx,dy,cel,tryb,vx,vy,pasek,h,w,t0,pod,tylko,od}=s;s=null;
   const ms=e.timeStamp-t0;   // średnia prędkość całego ruchu: ostatni krok bywa zlany przez przeglądarkę
   if(pasek&&(tryb==='suwak'||tryb==='x'||tryb==='gora'||tryb==='gora-bez'))poGescie=Date.now();
   const puszczony=e.type==='touchend';
   if(tryb==='suwak'){   // podświetlenie dojeżdża do zakładki pod palcem (przejście z nawigacja.css), sekcja wjeżdża z właściwej strony
    koniecSuwaka();
    if(!puszczony||!pod||(pod===od&&!tylko)){ruszWskaznik(1);return}
    const zi=KOL.indexOf(od),di=KOL.indexOf(pod);
    if(pod===od)idz(pod);
    else if(czat())wyjdzZCzatu(pod,di>zi?-1:1);
    else if(pod==='asystent'&&!tylko)wejdzDoCzatu(di>zi?1:-1);
    else idz(pod);
    ruszWskaznik(1);
    return;
   }
   if(tryb==='gora'){
    if(puszczony&&(-dy>h*.2||(dy<-24&&(vy<-.5||(ms>0&&ms<300&&-dy/ms>.35)))))otworzZDolu();else anulujZDolu();
    return;
   }
   if(tryb==='gora-bez'){   // prefers-reduced-motion: bez podglądu, decyzja po puszczeniu
    if(puszczony&&(dy<-40||(dy<-24&&vy<-.5)))asystent();
    return;
   }
   if(tryb!=='x')return;
   // dłuższy ruch albo krótki szybki flick w tę samą stronę
   const dosc=Math.abs(dx)>=Math.min(PROG,w*.18)||(Math.abs(dx)>24&&((Math.abs(vx)>.45&&Math.sign(vx)===Math.sign(dx))||(ms>0&&ms<300&&Math.abs(dx)/ms>.3)));
   if(cel&&puszczony&&dosc){
    app.classList.remove('przesuwa');bnav.classList.remove('ciagnie');
    if(el===chat)wyjdzZCzatu(cel,dx);
    else{koniec(el);if(cel==='asystent')wejdzDoCzatu(dx<0?1:-1);else idz(cel)}
    return;
   }
   bnav.classList.remove('ciagnie');ruszWskaznik(1);
   if(el===chat){   // wraca na miejsce przejściem translate .18s z nawigacja.css
    chat.classList.remove('sheet-dragging');chat.style.translate='';app.classList.remove('przesuwa');return;
   }
   if(!ruch()||!dx){koniec(el);return}
   el.style.transition='transform .25s var(--ease),opacity .25s';
   requestAnimationFrame(()=>{el.style.transform='';el.style.opacity=''});
   setTimeout(()=>koniec(el),280);
  };
  app.addEventListener('touchend',pusc);app.addEventListener('touchcancel',pusc);
  /* po geście zaczętym na pasku przeglądarka może jeszcze wysłać „click” do przycisku pod palcem */
  bnav.addEventListener('click',e=>{if(Date.now()-poGescie<350){e.stopPropagation();e.preventDefault()}},true);
  /* jednorazowa podpowiedź gestu: przycisk asystenta lekko podskakuje przy pierwszej wizycie */
  try{
   const K='mob-podpowiedz-asystent',b=bnav.querySelector('.mid');
   if(b&&!localStorage.getItem(K)&&ruch()&&!prosty()){
    localStorage.setItem(K,'1');
    setTimeout(()=>{b.classList.add('zacheta');b.addEventListener('animationend',function f(ev){if(ev.animationName!=='zacheta')return;b.removeEventListener('animationend',f);b.classList.remove('zacheta')})},1200);
   }
  }catch(e){}
 }

 /* ---------- start ---------- */
 window.Nawigacja={idz,asystent,asystentGotowy,zakladka:()=>tab,zamknijWarstwy,otworzEkran};
 Stan.on('zmiana',()=>{odswiezPlakietki();odswiezStatusy()});
 const start=(location.hash||'').replace('#','');
 if(TABY.indexOf(start)>0&&!prosty()){tab=start;pokazEkrany();renderujZakladke()}
 try{history.replaceState(stan(tab,[]),'',url(tab))}catch(e){}
 pokazEkrany();zaznacz();odswiezPlakietki();odswiezStatusy();
 layout();ruszWskaznik(true);
 if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{layout();ruszWskaznik(true)});
})();
