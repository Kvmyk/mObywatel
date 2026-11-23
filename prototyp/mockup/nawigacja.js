/* ---------- nawigacja: dolny pasek z 5 pozycjami, czat jako arkusz, historia przeglądarki, ekrany „Moje dane” ----------
   Ładowany jako ostatni skrypt. Nie zmienia kart dokumentów: plakietki statusu dodaje atrybutami data-status / data-ton.
   Publiczne API: Nawigacja.idz(zakladka), Nawigacja.asystent(), window.Ekrany[id]={tytul,opis,render(el)}, window.otworzEkran(id). */
(function(){
 const TABY=['dokumenty','sprawy','skrzynka','dane'];
 const EKRAN_ID={sprawy:'scr-sprawy',skrzynka:'scr-skrzynka',dane:'scr-dane'};
 const bnav=document.getElementById('bnav'),ekranEl=document.getElementById('ekran'),ekranBody=document.getElementById('ekran-body');
 const h=t=>String(t==null?'':t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const prosty=()=>document.documentElement.classList.contains('tryb-prosty');
 let tab='dokumenty',ekranId=null,zastosowuje=false,wraca=false,ord=[];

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
  const grab=hd.querySelector('.grab');
  let drag=null;
  grab.onpointerdown=e=>{
   if(drag||!e.isPrimary||e.button!==0)return;
   grab.setPointerCapture(e.pointerId);
   drag={id:e.pointerId,start:e.clientY,y:e.clientY,time:e.timeStamp,speed:0};
   chat.classList.add('sheet-dragging');
  };
  grab.onpointermove=e=>{
   if(drag?.id!==e.pointerId)return;
   const dt=e.timeStamp-drag.time;
   if(dt>0)drag.speed=(e.clientY-drag.y)/dt;
   drag.time=e.timeStamp;drag.y=e.clientY;
   chat.style.translate='0 '+Math.max(0,e.clientY-drag.start)+'px';
  };
  function endDrag(e){
   if(drag?.id!==e.pointerId)return;
   const dy=e.clientY-drag.start;
   const close=e.type==='pointerup'&&(dy>chat.offsetHeight/4||
    (dy>20&&e.timeStamp-drag.time<100&&drag.speed>.6));
   drag=null;
   if(grab.hasPointerCapture(e.pointerId))grab.releasePointerCapture(e.pointerId);
   chat.classList.remove('sheet-dragging');
   chat.style.removeProperty('translate');
   if(close)exitChat();
  }
  grab.onpointerup=grab.onpointercancel=grab.onlostpointercapture=endDrag;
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
   window.AppFocus.afterTransition(chatOpener(),bnav.querySelector('[data-tab="asystent"]'));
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

 /* ---------- zakładki ---------- */
 function pokazEkrany(){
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
  const b=bnav.querySelector('[data-tab="'+t+'"]'),ic=b&&b.querySelector('.ic');
  return ic?{x:b.offsetLeft+ic.offsetLeft,y:b.offsetTop+ic.offsetTop,w:ic.offsetWidth,h:ic.offsetHeight}:null;
 }
 function ustawWskaznik(p){
  const st=bnav.style;
  st.setProperty('--ind-x',p.x+'px');st.setProperty('--ind-y',p.y+'px');st.setProperty('--ind-w',p.w+'px');st.setProperty('--ind-h',p.h+'px');
 }
 function ruszWskaznik(wymus){
  if(!ind)return;
  const b=bnav.querySelector('button.on:not(.mid)'),t=b&&b.dataset.tab;
  if(!wymus&&t===wskazany)return;
  const bylo=bnav.classList.contains('ind-on');wskazany=t;
  if(!t){if(bylo)bnav.classList.remove('ind-on');return}
  const p=pozIc(t);if(!p)return;
  if(!bylo||wymus===true)bnav.classList.add('bez-anim');
  ustawWskaznik(p);
  if(!bylo)bnav.classList.add('ind-on');
  if(bnav.classList.contains('bez-anim')){void ind.offsetWidth;bnav.classList.remove('bez-anim')}
 }
 /* w trakcie przesuwania palcem podświetlenie jedzie między zakładkami proporcjonalnie do ruchu */
 function wskaznikMiedzy(a,b,f){
  const p=pozIc(a),q=b&&pozIc(b);if(!p)return;
  if(!bnav.classList.contains('ciagnie'))bnav.classList.add('ciagnie');
  ustawWskaznik(q?{x:p.x+(q.x-p.x)*f,y:p.y+(q.y-p.y)*f,w:p.w+(q.w-p.w)*f,h:p.h+(q.h-p.h)*f}:p);
 }
 if(ind)new ResizeObserver(()=>ruszWskaznik(true)).observe(bnav);
 /* ---------- „odpowiedź gotowa” na przycisku asystenta: API dla czatu (Nawigacja.asystentGotowy) ---------- */
 function asystentGotowy(on){
  const b=bnav.querySelector('.mid');if(!b)return;
  on=!!on&&!app.classList.contains('chatting');
  if(b.classList.contains('gotowe')===on)return;
  b.classList.toggle('gotowe',on);
  if(on)b.setAttribute('aria-label','Asystent, odpowiedź gotowa');else b.removeAttribute('aria-label');
 }
 /* ---------- przejście między sekcjami: nowa sekcja wjeżdża z kierunku zgodnego z kolejnością zakładek ---------- */
 const ekranZakladki=t=>document.getElementById(t==='dokumenty'?'document-home':EKRAN_ID[t]);
 function wjazd(stara,nowa){
  if(stara===nowa||!ruch())return;
  const el=ekranZakladki(nowa);if(!el)return;
  el.classList.remove('wjazd-l','wjazd-p');void el.offsetWidth;
  el.classList.add(TABY.indexOf(nowa)>TABY.indexOf(stara)?'wjazd-p':'wjazd-l');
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
  bezZapisu(zamknijWarstwy);
  const zmiana=t!==tab,stara=tab;tab=t;pokazEkrany();zaznacz();renderujZakladke();wjazd(stara,t);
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

 /* ---------- ekrany szczegółowe (Moje dane): window.Ekrany ---------- */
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
  sync();
 }
 window.otworzEkran=otworzEkran;window.zamknijEkran=zamknijEkran;
 document.getElementById('ekranBack').onclick=()=>zamknijEkran();

 const KOLEJNOSC=['dostep','bliscy','asystent-info','tryb-prosty'];
 const IKONY={dostep:'shield',bliscy:'baby',['asystent-info']:'dots',['tryb-prosty']:'doc'};
 function rzadEkranu(id,e){
  return `<li><button type="button" class="dn-b" data-e="${h(id)}"><span class="ti">${svg(IKONY[id]||'doc')}</span><span class="kt"><b>${h(e.tytul||id)}</b><small>${h(e.opis||'')}</small></span>${svg('chev')}</button></li>`;
 }
 function renderDane(){
  const box=document.getElementById('dane-body');if(!box)return;
  const E=window.Ekrany,ids=Object.keys(E).filter(id=>E[id]&&typeof E[id].render==='function');
  const glowne=KOLEJNOSC.filter(id=>ids.indexOf(id)>=0).concat(ids.filter(id=>KOLEJNOSC.indexOf(id)<0));
  const m=(OS.moje&&OS.moje.pesel)||'';
  const infolinia='<li><a class="dn-b" href="tel:+48422535474"><span class="kt"><b>Zadzwoń do infolinii</b><small>42 253 54 74</small></span></a></li>';
  box.innerHTML=`<div class="dn-profil"><span class="oav" style="background-image:url(assets/foto-${OS.id}.jpg)" role="img" aria-label="Zdjęcie: ${h(OS.imie)} ${h(OS.nazwisko)}"></span><div><b>${h(OS.imie)} ${h(OS.nazwisko)}</b><small>${m?'PESEL '+h(m.slice(0,6))+'•••'+h(m.slice(-2)):h(OS.opis)}</small></div></div>`+
   `<h2 class="kat-h">Prywatność, dostęp i pomoc</h2><ul class="dn-l">${infolinia}${glowne.map(id=>rzadEkranu(id,E[id])).join('')}</ul>`+
   `<p class="dn-stopka">Na ekranie dotykowym przesuń palcem w bok, aby przejść do sąsiedniej sekcji.</p>`+
   `<p class="dn-stopka">To prototyp z fikcyjnymi danymi. Nie jest usługą administracji publicznej.</p>`;
  box.querySelectorAll('[data-e]').forEach(b=>b.onclick=()=>otworzEkran(b.dataset.e));
 }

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
  const teraz=obecne(),st=(history.state&&history.state.mob)?history.state:stan('dokumenty',[]);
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

 /* ---------- przesuwanie palcem w bok zmienia sekcję (tylko dotyk; przyciski paska pozostają główną drogą) ---------- */
 {
  const PROG=56;let s=null;
  function mozna(e){
   if(prosty()||app.classList.contains('chatting')||app.classList.contains('todo')||app.classList.contains('voicing')||ekranId!==null||czy('detail'))return false;
   const t=e.target;
   if(!t.closest||t.closest('#stackwrap,[data-noswipe],input,textarea,select,[contenteditable="true"],[role="slider"],.zad-menu'))return false;
   for(let el=t;el&&el!==app;el=el.parentElement){
    if(el.scrollWidth>el.clientWidth+1&&/auto|scroll/.test(getComputedStyle(el).overflowX))return false;   // poziomo przewijane listy zachowują swój gest
   }
   return true;
  }
  function koniec(el){
   el.style.transform='';el.style.opacity='';el.style.transition='';
   app.classList.remove('przesuwa');bnav.classList.remove('ciagnie');
  }
  app.addEventListener('touchstart',e=>{
   s=null;if(e.touches.length!==1||!mozna(e))return;
   const el=ekranZakladki(tab);if(!el||!el.contains(e.target))return;
   const p=e.touches[0];s={x:p.clientX,y:p.clientY,el,w:el.offsetWidth||1,dx:0,tryb:null,cel:null};
  },{passive:true});
  app.addEventListener('touchmove',e=>{
   if(!s||e.touches.length!==1)return;
   const p=e.touches[0],dx=p.clientX-s.x,dy=p.clientY-s.y;
   if(!s.tryb){if(Math.abs(dx)<10&&Math.abs(dy)<10)return;s.tryb=Math.abs(dx)>1.5*Math.abs(dy)?'x':'y'}
   if(s.tryb!=='x')return;
   if(e.cancelable)e.preventDefault();
   s.dx=dx;s.cel=TABY[TABY.indexOf(tab)+(dx<0?1:-1)]||null;
   if(ruch()){
    if(!app.classList.contains('przesuwa'))app.classList.add('przesuwa');
    s.el.style.transform='translateX('+(s.cel?dx:dx*.2)+'px)';
    s.el.style.opacity=String(1-Math.min(.35,Math.abs(dx)/s.w*.6));
   }
   wskaznikMiedzy(tab,s.cel,Math.min(1,Math.abs(dx)/s.w));
  },{passive:false});
  const pusc=e=>{
   if(!s)return;const {el,dx,cel,tryb}=s;s=null;
   if(tryb!=='x')return;
   if(cel&&e.type==='touchend'&&Math.abs(dx)>=PROG){koniec(el);idz(cel);return}
   bnav.classList.remove('ciagnie');ruszWskaznik(1);
   if(!ruch()||!dx){koniec(el);return}
   el.style.transition='transform .25s var(--ease),opacity .25s';
   requestAnimationFrame(()=>{el.style.transform='';el.style.opacity=''});
   setTimeout(()=>koniec(el),280);
  };
  app.addEventListener('touchend',pusc);app.addEventListener('touchcancel',pusc);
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
