const $=s=>document.querySelector(s);
const app=$('#app'),input=$('#prompt');app.classList.add('ukryte');let msgs=$('#msgs'),inflight=0;
const FAST=!!window.FAST;
function settle(){setTimeout(()=>{inflight--;if(!inflight&&typeof onIdle==='function')onIdle()},0)}
const sleep=ms=>{inflight++;return new Promise(r=>setTimeout(()=>{r();settle()},FAST?5:ms))};
const now=()=>new Date().toLocaleTimeString('pl-PL',{hour:'2-digit',minute:'2-digit'});
const nowS=()=>new Date().toLocaleTimeString('pl-PL',{hour:'2-digit',minute:'2-digit',second:'2-digit'});
const today=()=>new Date().toLocaleDateString('pl-PL',{day:'2-digit',month:'2-digit',year:'numeric'});
function tick(){$('#clock').textContent=new Date().toLocaleTimeString('pl-PL',{hour:'numeric',minute:'2-digit'});const c=$('#dclock');if(c)c.textContent='Czas: '+nowS()+' '+today()}
tick();setInterval(tick,1000);

const I={
 doc:'<path d="M7 3.5h7l4 4V20.5H7z"/><path d="M14 3.5v4h4M10 12h5M10 16h5"/>',
 shield:'<path d="M12 3.5 5.5 6v5c0 4.3 2.8 7.8 6.5 9.5 3.7-1.7 6.5-5.2 6.5-9.5V6z"/><path d="m9.2 12 2 2 3.6-3.8"/>',
 car:'<path d="M5 16.5v-4l2-5h10l2 5v4"/><path d="M4 16.5h16v2.5H4z"/><circle cx="8" cy="13.6" r=".9"/><circle cx="16" cy="13.6" r=".9"/>',
 baby:'<circle cx="12" cy="9" r="4.6"/><path d="M10.4 8.6h.01M13.6 8.6h.01M10.6 10.8s.6.6 1.4.6 1.4-.6 1.4-.6M6.8 20c1-2.8 3-4.3 5.2-4.3s4.2 1.5 5.2 4.3"/>',
 mail:'<rect x="3.5" y="5.5" width="17" height="13" rx="2.5"/><path d="m4.5 7.5 7.5 5.5 7.5-5.5"/>',
 alert:'<path d="M12 4.5 3 19.5h18z"/><path d="M12 10v4M12 17h.01"/>',
 check:'<circle cx="12" cy="12" r="8.5"/><path d="m8.3 12.3 2.6 2.6 4.8-5"/>',
 qr:'<path d="M4.5 4.5h5.5v5.5H4.5zM14 4.5h5.5v5.5H14zM4.5 14h5.5v5.5H4.5zM14 14h2v2h-2zM17.5 17.5h2v2h-2zM14 17.5h2M17.5 14h2"/>',
 coin:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5v9M14.6 9.8c0-1-1.1-1.6-2.6-1.6s-2.6.6-2.6 1.6 1.1 1.5 2.6 1.9 2.6.9 2.6 1.9-1.1 1.7-2.6 1.7-2.6-.6-2.6-1.7"/>',
 clock:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
 id:'<rect x="3.5" y="5.5" width="17" height="13" rx="2.5"/><circle cx="9" cy="11" r="2"/><path d="M6 15.5c.6-1.3 1.7-2 3-2s2.4.7 3 2M14.5 10h3M14.5 13h3"/>',
 bell:'<path d="M6.5 16.5V11a5.5 5.5 0 0 1 11 0v5.5l1.5 1.5H5zM10 20.5a2 2 0 0 0 4 0"/>',
 db:'<ellipse cx="12" cy="6" rx="7" ry="2.5"/><path d="M5 6v12c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5V6M5 12c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5"/>',
 telefon:'<path d="M5 3h4l2 5-3 2a14 14 0 0 0 6 6l2-3 5 2v4c0 1-1 2-2 2C10 21 3 14 3 5c0-1 1-2 2-2Z"/>',
 chev:'<path d="m9.5 6 6 6-6 6"/>',
 back:'<path d="m14.5 5-7 7 7 7"/>',
 dots:'<circle cx="6" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="18" cy="12" r="1.3"/>',
 wiecej:'<circle cx="12" cy="6" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="12" cy="18" r="1.3"/>',
 scan:'<path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2"/><path d="m8.5 12 2.4 2.4 4.6-4.8"/>'
};
const svg=n=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${I[n]||I.doc}</svg>`;

/* ---------- dokumenty (oficjalne grafiki kart z info.mobywatel.gov.pl) ---------- */
const DOCS=OS.docs;
function plateH(p){return `<span class="plate"><i>PL</i><b>${p}</b></span>`}
/* sylwetka auta z bazy (model i kolor z CEPiK); drugi pojazd mniejszy, z tyłu */
const SY=(m,k,o)=>typeof SYLWETKI!=='undefined'&&m?SYLWETKI.svg(m,k,o):'';
function sylH(d){if(!d.model)return '';const m=(d.more||[])[0];
 return `<span class="syl${m?' two':''}" aria-hidden="true">${m?`<span class="s2">${SY(m.model,m.kolor,{shadow:false})}</span>`:''}<span class="s1">${SY(d.model,d.kolor)}</span></span>`}
function sylBanner(p){if(!p||!p.model||typeof SYLWETKI==='undefined')return '';
 return `<div class="sylban">${SY(p.model,p.kolor,{label:p.model})}${p.nr?`<span class="sylnr">${plateH(p.nr)}</span>`:''}</div>`}
const PHOTO=`<span class="ph" role="img" aria-label="Zdjęcie: ${OS.imie} ${OS.nazwisko}"></span>`;
const LIVE='<button type="button" class="live" aria-label="Mój znak mObywatela: powiększ, aby przyjąć dane"></button>';
/* prywatność: po otwarciu aplikacji mDowód pokazuje tylko zdjęcie i imię */
const PRIV=(full,short)=>`<span class="pvf">${full}</span><span class="pvs">${short}</span>`;
const REVEAL='<button type="button" class="reveal" aria-label="Pokaż dane z mDowodu"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/></svg>Pokaż dane</button>';
function shortName(n){const p=n.split(' ');return p.length>1?p.slice(0,-1).join(' '):n}
function faceHTML(d,actions=false){
 const cells=d.f.map(([k,v])=>`<span><small>${k}</small><b>${v}</b></span>`).join('');
 const Tag=actions?'div':'span',Title=actions?'h2':'span';
 const ttl=`<${Title} class="ttl">${d.name}</${Title}>`;
 if(d.plate)return `<${Tag} class="face">${ttl}${sylH(d)}<span class="ov veh">${plateH(d.plate)}<span class="col"><span class="nm">${d.holder}</span><span class="dl">${cells}</span></span></span></${Tag}>`;
 return `<${Tag} class="face">${ttl}${d.id==='dowod'&&actions?LIVE:''}<span class="ov">${d.photo?PHOTO:''}<span class="col">${d.id==='dowod'?`<span class="nm">${PRIV(d.holder,shortName(d.holder))}</span><span class="dl pv">${cells}</span>${actions?REVEAL:''}`:`<span class="nm">${d.holder}</span><span class="dl">${cells}</span>`}</span></span></${Tag}>`;
}
const STACK_ORDER=DOCS.map(d=>d.id).reverse();
function renderStack(){
 const st=$('#stack');st.innerHTML='';
 STACK_ORDER.map(id=>DOCS.find(d=>d.id===id)).forEach((d,i)=>{
  const c=document.createElement('div');
  c.className='card';
  c.dataset.id=d.id;
  c.style.backgroundImage=`url(${d.img})`;
  c.style.zIndex=i+1;
  c.innerHTML=faceHTML(d,true)+`<button type="button" class="card-open" aria-label="${d.id==='dowod'?'Otwórz mDowód':d.name+': otwórz szczegóły'}">${d.id==='dowod'?'<span>Otwórz mDowód</span>':''}</button>`;
  c.querySelector('.card-open').onclick=()=>openDoc(d.id);
  st.append(c);
 });
}
renderStack();

/* ---------- układ: wszystko na jednym ekranie ---------- */
function layout(){
 const H=app.clientHeight,W=app.clientWidth,framed=getComputedStyle($('.status')).display!=='none';
 const T=framed?50:Math.max(parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sat'))||0,6);
 const comp=$('#composer').offsetHeight;
 $('#top').style.top=T+'px';
 const titleTop=T+$('#top').offsetHeight;
 const title=$('#title');
 title.style.top=titleTop+'px';
 const homeTop=titleTop+title.offsetHeight+6;
 app.style.setProperty('--histTop',titleTop+'px');app.style.setProperty('--voiceTop',titleTop+'px');app.style.setProperty('--qtopPad',(T+6)+'px');app.style.setProperty('--menuTop',homeTop+'px');
 const n=DOCS.length;let cardW=W-32,cardH=cardW/1.5;
 const remH=$('#reminders').offsetHeight;
 const chatting=app.classList.contains('chatting');
 const stackTop=chatting?titleTop+2:homeTop;
 let remTop=H-comp-remH-6;
 const avail=remTop-14-stackTop;
 if(!chatting){
  /* karta nie schodzi poniżej sensownego rozmiaru 3:2 – brakujące miejsce zabiera zakładka stosu, a przypomnienia schodzą niżej */
  const minH=Math.min(cardH,Math.round(Math.min(W-32,248)/1.5));
  cardH=Math.min(cardH,Math.max(minH,avail/(1+(n-1)*0.25)),Math.max(minH,avail-(n-1)*36));
  cardW=cardH*1.5;
 }
 $('#stack').style.width=cardW+'px';$('#stack').style.margin='0 auto';
 const off=n>1?Math.max(chatting?44:36,cardH*0.25,Math.min(76,(avail-cardH)/(n-1))):0;
 const cards=[...$('#stack').children];
 if(chatting){
  const pocket=78;
  $('#stackwrap').style.top=stackTop+'px';$('#stackwrap').style.height=pocket+'px';$('#stackwrap').style.overflow='hidden';
  cards.forEach((c,i)=>{const j=n-1-i;c.style.zIndex=i+1;c.style.top=(j*7)+'px';c.style.transform=`scale(${.975-j*0.025})`;c.style.transformOrigin='50% 0'});
  const chat=$('#chat'),chatTop=chat.querySelector('.sheethd')?T:titleTop;
  const back=$('.tp-chat-back'),backH=back&&getComputedStyle(back).display!=='none'?back.offsetHeight:0;
  chat.style.top=chatTop+'px';chat.style.height=Math.max(0,H-chatTop-comp-backH)+'px';
 }else{
  $('#stackwrap').style.top=stackTop+'px';$('#stackwrap').style.height=((n-1)*off+cardH)+'px';$('#stackwrap').style.overflow='visible';
  cards.forEach((c,i)=>{
   c.style.top=(i*off)+'px';c.style.transform='none';
   c.style.setProperty('--card-hit',i===n-1?'100%':off+'px');
  });
  const ct=T+54+80;$('#chat').style.top=ct+'px';$('#chat').style.height=(H-ct-comp+14)+'px';
 }
 if(!chatting&&typeof layoutAlt==='function'&&VARIANT!=='stos'){
  app.style.setProperty('--list-room',Math.max(44,avail)+'px');
  const used=layoutAlt(stackTop,avail,W);
  if(used>avail)remTop=Math.max(remTop,stackTop+used+14);
 }
 if(!chatting&&(typeof VARIANT==='undefined'||VARIANT==='stos')){const stackEnd=stackTop+(n-1)*off+cardH;remTop=Math.max(remTop,stackEnd+14)}
 $('#reminders').style.top=remTop+'px';
}
window.addEventListener('resize',layout);
if(typeof ResizeObserver!=='undefined'){
 const documentLayoutObserver=new ResizeObserver(layout);
 ['#top','#title','#composer','#reminders'].map($).filter(Boolean).forEach(element=>documentLayoutObserver.observe(element));
}

/* ---------- przypomnienia ---------- */
const TILES=OS.tiles;
{const t=TILES[0],n=TILES.length-1;const b=document.createElement('button');b.className='rsum';b.setAttribute('aria-label','Do załatwienia: '+TILES.length+' sprawy');b.innerHTML=`<span class="rdot">${TILES.length}</span><span class="tx"><b>${t.h}</b><small><em>${t.d}</em> · i ${n} inne sprawy</small></span>${svg('chev')}`;b.onclick=openTodo;$('#tiles').append(b)}

/* ---------- szczegóły dokumentu ---------- */
function qrSVG(seed=7){
 let s=seed;const r=()=>(s=(s*9301+49297)%233280)/233280;const n=25;let p='';
 const fin=(x,y)=>`<rect x="${x}" y="${y}" width="6" height="6" fill="none" stroke="currentColor" stroke-width="1"/><rect x="${x+1.5}" y="${y+1.5}" width="3" height="3"/>`;
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){if((x<8&&y<8)||(x>16&&y<8)||(x<8&&y>16))continue;if(r()>.52)p+=`<rect x="${x}" y="${y}" width="1" height="1"/>`}
 return `<svg viewBox="-1 -1 27 27" fill="currentColor" shape-rendering="crispEdges">${p}${fin(0.5,0.5)}${fin(18.5,0.5)}${fin(0.5,18.5)}</svg>`;
}
function rowsH(rows){return rows.map(([k,v])=>`<div class="row"><span>${k}</span><b>${v}</b></div>`).join('')}
function openDetail(title,content,{back,backLabel='Wróć do ekranu głównego',doc=false}={}){
 const det=$('#detail'),wasOpen=det.classList.contains('on');
 const top=getComputedStyle($('.status')).display!=='none'?50:6;
 det.setAttribute('aria-label',doc?'Szczegóły dokumentu: '+title:title);
 det.innerHTML=`<div style="height:${top}px;flex:none"></div><div class="nav"><button class="back" id="dclose" aria-label="${backLabel}">${svg('back')}Wróć</button><b>${title}</b><span></span></div>
  ${doc?'<div class="clock" id="dclock"></div>':''}<div class="body">${content}</div>`;
 det.querySelector('#dclose').onclick=back||(()=>det.classList.remove('on'));
 if(doc)tick();
 det.classList.add('on');
 if(wasOpen)det.querySelector('#dclose').focus();
 return det;
}
function openDoc(id,vehicle){
 const d=DOCS.find(x=>x.id===id),det=$('#detail');
 if(!d||!det)return;
 const hasVehicles=id==='auto'&&d.more?.length;
 if(hasVehicles&&vehicle===undefined){
  openDetail(d.name,`<ul class="kat-l doc-vehicles">${[d,...d.more].map((v,i)=>`<li><button type="button" class="kat-b" data-vehicle="${i}"><span class="kt"><b>${v.model}</b><small>${v.plate}</small></span>${svg('chev')}</button></li>`).join('')}</ul>`,{doc:true});
  det.querySelectorAll('[data-vehicle]').forEach(b=>b.onclick=()=>openDoc(id,Number(b.dataset.vehicle)));
  return;
 }
 const selected=vehicle>0?d.more[vehicle-1]:d;
 const face=hasVehicles?{...d,...selected,more:[]}:d;
 const isDowod=id==='dowod';
 const visual=isDowod&&d.screen
  ?`<div class="idcard" aria-hidden="true"><div class="crop"><img src="${d.screen}" alt="">${window.LANG&&window.LANG!=='pl'?`<div class="valid idv">${svg('check')}Dokument ważny</div>`:''}</div></div>`
  :`<div class="bigcard" style="background-image:url(${d.img})">${faceHTML(face)}</div>`;
 const fields=isDowod?[
  ['Imię i nazwisko',OS.moje?.imie_nazwisko||d.holder],
  ['PESEL',d.f.find(([label])=>label==='PESEL')?.[1]||OS.moje?.pesel],
  ['Numer dowodu osobistego',d.f.find(([label])=>label==='Dowód osobisty')?.[1]||OS.moje?.nr_dowodu],
  ['Dowód ważny do',d.f.find(([label])=>label==='Dowód ważny do')?.[1]||d.sub]
 ]:selected.rows;
 /* mDowód: pierwszą akcją jest „Pokaż tylko wiek (18+)”; „Przyjmij dane” (kierunek odwrotny) jest w „Więcej”, a w Widoku prostym znika (tryb-prosty.css) */
 const sign=isDowod?`<div class="actions"><button type="button" class="btn primary" id="showDocAge">Pokaż tylko wiek (18+)</button></div>`:'';
 const hero=`${visual}<div class="valid">${svg('check')}Dokument ważny</div>
  <section class="ui" id="docData" tabindex="-1" aria-label="Dane dokumentu"><div class="rows">${rowsH(fields)}</div>${sign}</section>`;
 const peselZ=typeof peselZastrzezony==='function'&&peselZastrzezony();   // etykieta mówi, co stuknięcie zrobi przy obecnym stanie
 const punkty=id==='pj'&&d.punkty&&typeof openPunkty==='function';
 const przyjmij=isDowod&&typeof przyjmijFlow==='function';
 const q=isDowod?[['scan','Przekaż swoje dane','qr'],['shield',peselZ?'Cofnij zastrzeżenie':'Zastrzeż PESEL','pesel'],['dots','Zapytaj asystenta','ask'],...(przyjmij?[['wiecej','Więcej','more']]:[])]
                :[['scan','Przekaż swoje dane','qr'],...(punkty?[['clock','Punkty karne','punkty']]:[]),['shield','Zgubiony portfel','lost'],['dots','Zapytaj asystenta','ask']];
 const options=hasVehicles?{back:()=>openDoc(id),backLabel:'Wróć do listy pojazdów'}:{};
 const wiecej=przyjmij?`<div class="doc-more" id="docMore" hidden><button type="button" class="btn ghost" id="showDocSign">Przyjmij dane od innej osoby</button><p>Gdy ktoś ma Ci przekazać swoje dane, np. klient przy wynajmie.</p></div>`:'';
 openDetail(hasVehicles?selected.model:d.name,`${hero}<div class="quick">${q.map(x=>`<button data-a="${x[2]}"${x[2]==='more'?' aria-expanded="false" aria-controls="docMore"':''}><i>${svg(x[0])}</i>${x[1]}</button>`).join('')}</div>${wiecej}<div class="qrbox" id="qrbox"></div>`,{...options,doc:true});
 const showSign=$('#showDocSign');
 if(showSign)showSign.onclick=()=>przyjmijFlow({});
 const showAge=$('#showDocAge');
 if(showAge)showAge.onclick=()=>openWiek();
 /* wiersz „Punkty karne” prowadzi do ekranu punktów (wykroczenie, wygaśnięcie, mandat) */
 if(punkty)det.querySelectorAll('#docData .row').forEach(r=>{
  if(r.firstElementChild?.textContent!=='Punkty karne')return;
  const b=document.createElement('button');b.type='button';b.className='row-link';
  b.innerHTML=r.lastElementChild.innerHTML+svg('chev');b.setAttribute('aria-label','Punkty karne: '+r.lastElementChild.textContent+'. Pokaż szczegóły');
  b.onclick=()=>openPunkty(()=>openDoc('pj'),'Wróć do prawa jazdy');
  r.lastElementChild.replaceChildren(b);
 });
 det.querySelectorAll('.quick button').forEach(b=>b.onclick=()=>{
  const a=b.dataset.a;
  if(a==='qr'){qrFlow({doc:id});return}
  if(a==='more'){const m=$('#docMore'),otworz=m.hidden;m.hidden=!otworz;b.setAttribute('aria-expanded',String(otworz));if(otworz)m.querySelector('button').focus();return}
  if(a==='punkty')openPunkty(()=>openDoc('pj'),'Wróć do prawa jazdy');
  if(a==='pesel')openPesel(()=>openDoc('dowod'));
  if(a==='lost'){det.classList.remove('on');startTopic(rodz('Zgubiłam portfel','Zgubiłem portfel'))}
  if(a==='ask'){det.classList.remove('on');startTopic(OS.ask[id]||'Opowiedz mi o tym dokumencie',undefined,'Użytkownik otworzył dokument „'+d.name+'” w portfelu i stuknął „Zapytaj asystenta”.')}
 });
}
/* „Pokaż tylko wiek (18+)”: zdjęcie, imię, pełnoletność i żywy zegar, bez PESEL-u, daty urodzenia i numeru dowodu (np. przy wejściu do klubu) */
function pelnoletni(){
 const m=/(\d{2})\.(\d{2})\.(\d{4})/.exec(OS.moje?.data_urodzenia||'');if(!m)return /^tak/.test(OS.moje?.pelnoletnosc||'');
 const d=new Date(+m[3]+18,+m[2]-1,+m[1]);return d<=new Date();
}
function openWiek(){
 const ok=pelnoletni();
 openDetail('Tylko wiek',`<div class="wiek"><span class="wiek-foto" role="img" aria-label="Zdjęcie z dowodu"></span>
  <b class="wiek-imie">${OS.imie}</b>
  <p class="wiek-status${ok?'':' nie'}">${svg(ok?'check':'alert')}<span>${ok?'Osoba pełnoletnia (18+)':'Osoba niepełnoletnia'}</span></p>
  <p class="wiek-opis">Ten ekran nie pokazuje PESEL-u, daty urodzenia ani numeru dowodu. Zegar z sekundami potwierdza, że to nie zrzut ekranu.</p></div>
  <div class="actions"><button type="button" class="btn ghost" id="wiekZnak">Przekaż przez znak mObywatela</button></div>`,{back:()=>openDoc('dowod'),backLabel:'Wróć do mDowodu',doc:true});
 $('#wiekZnak').onclick=()=>qrFlow({doc:'dowod'});
}

/* ---------- rozmowa ---------- */
const esc=t=>t.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
function el(h){const t=document.createElement('template');t.innerHTML=h.trim();return t.content.firstElementChild}
function chatT(t){return (window.T||((s)=>s))(t)}
function chatFocusAfterRemoval(container){if(container?.contains(document.activeElement))input.focus()}
function chatAnnounce(text,newAnswer=true){window.ChatA11y?.announce(text,newAnswer)}
function focusChatResult(node){if(WR===VIS&&app.classList.contains('chatting'))window.AppFocus?.target(node)}
function end(){requestAnimationFrame(()=>{if(msgs.contains(document.activeElement))return;msgs.scrollTo({top:msgs.scrollHeight,behavior:FAST||matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})})}
function clearEmpty(){const e=msgs.querySelector('.empty');if(e)e.remove()}
function addUser(t){zakonczCofanie();clearEmpty();msgs.append(el(`<div class="msg user" data-t="0">${esc(t)}</div>`));end();touch('user',t)}
async function say(t){t=chatT(t);clearEmpty();const ty=el('<div class="typing" aria-hidden="true"><i></i><i></i><i></i></div>');msgs.append(ty);end();await sleep(Math.min(1100,400+t.replace(/<[^>]+>/g,'').length*6));ty.remove();msgs.append(el(`<div class="msg bot">${t}</div>`));end();touch('bot',plain(t));chatAnnounce(plain(t))}
function hd(icon,title){return `<div class="hd"><div class="ic">${svg(icon)}</div><div class="tt">${title}</div></div>`}
const srcH=s=>s?`<div class="src">${svg('db')}${s}</div>`:'';
async function card(h){await sleep(160);const c=el(h);msgs.append(c);if(!AGENT)WR.demoAnswer=true;end();return c}
function info({icon='doc',title,source,rows=[],body='',flag='',note='',tone='',pojazd=null,tl=0,sprawa}){
 /* karta wyniku (zielona) zostawia ślad w Stanie: sprawa z numerem, terminem i kolejnym krokiem (widać ją w zakładce Sprawy) */
 if(tone==='ok'&&window.Stan&&Stan.zRezultatu)try{Stan.zRezultatu({icon,title,source,rows,note,sprawa})}catch(e){console.warn('Stan:',e)}
 return card(`<div class="ui ${tone}"${tl?' data-t="0"':''}>${hd(icon,title)}${sylBanner(pojazd)}${body?`<div class="body">${body}</div>`:''}${rows.length?`<div class="rows">${rowsH(rows)}</div>`:''}${flag?`<div class="flag">${flag}</div>`:''}${note?`<div class="note">${note}</div>`:''}${srcH(source)}</div>`).then(c=>{chatAnnounce([title,plain(body),...rows.map(r=>r.join(': ')),note].filter(Boolean).map(chatT).join('. '));return c});
}
let cofanieWyniku=null, przyciskCofnij=null;
async function result(o){
 const decyzja=cofanieWyniku;
 const c=await info({icon:'check',tone:'ok',...o});
 const heading=c.querySelector('.tt');
 heading.setAttribute('role','heading');heading.setAttribute('aria-level','2');
 focusChatResult(heading);
 const cofnij=o.cofnij||decyzja?.cofnij;
 if(cofnij){
  const tytul=decyzja?.title||o.title;
  const b=el('<button type="button" class="btn ghost">Cofnij</button>');
  pokazCofnij({tekst:o.title,cofnij:async()=>{
   await decyzja?.wykonanie;
   await cofnij();
   while(c.nextElementSibling&&!c.nextElementSibling.matches('.msg.user'))c.nextElementSibling.remove();
   c.replaceChildren(el('<p role="status">Cofnięto: '+esc(tytul)+'</p>'));
   focusChatResult(c.firstElementChild);
  }});
  przyciskCofnij=b;b.onclick=$('#undoB').onclick;c.append(b);
 }
 return c;
}
const ANULUJ_ZA={'Zastrzeż':'Nie zastrzegaj','Zablokuj':'Nie blokuj','Zapłać':'Nie płać','Wyślij':'Nie wysyłaj','Podpisz':'Nie podpisuj','Złóż':'Nie składaj','Potwierdź':'Nie potwierdzaj','Przedłuż':'Nie przedłużaj','Odblokuj':'Nie odblokowuj','Unieważnij':'Nie unieważniaj','Zgłoś':'Nie zgłaszaj','Zapisz':'Nie zapisuj','Zmień':'Nie zmieniaj','Przygotuj':'Nie przygotowuj','Zamów':'Nie zamawiaj','Zarezerwuj':'Nie rezerwuj'};
const nazwaAnulowania=l=>ANULUJ_ZA[String(l||'').split(' ')[0]]||'Nie, wróć';
let szczegolyPotwierdzenia=0;
/* dodatek: HTML nad przyciskami (np. wybór metody płatności); then(c) dostaje kartę, żeby odczytać ten wybór */
async function confirmCard({title,source,rows=[],note='',body='',label='Potwierdź',labelAnuluj,streszczenie,skutek,decyduje,oplata,odwracalne,cofnij,then,onCancel,pojazd=null,tl=0,serwer,dodatek=''}){
 const T_=window.T||(s=>s);
 rows=rows.slice();
 const ma=re=>rows.some(r=>re.test(String(r[0])));
 if(decyduje&&!ma(/^decyzję wyda/i))rows.push(['Decyzję wyda',decyduje]);
 if(oplata&&!ma(/op[łl]ata/i))rows.push(['Opłata',oplata]);
 const oplacenie=oplata||rows.find(([k])=>/^op[łl]ata/i.test(k))?.[1];
 const cofanie=odwracalne===false?'nie można cofnąć':odwracalne||cofnij?'można cofnąć':'';
 const warunki=[oplacenie,cofanie].filter(Boolean).join(' · ');
 const termin=rows.find(([k])=>/^(termin\b|wizyta w urzędzie$|do$|\d+\. dzień od)/i.test(k));
 const ostrzezenie=skutek||(termin&&termin[0]+': '+termin[1])||note;
 const sum=streszczenie||((title||label).replace(/[.!?]$/,'')+'.');
 const eff=ostrzezenie?`<div class="cc-eff">${svg('alert')}<span>${ostrzezenie}</span></div>`:'';
 const detId='cc-szczegoly-'+ ++szczegolyPotwierdzenia;
 const tresc=`${sylBanner(pojazd)}${body?`<div class="body">${body}</div>`:''}${rows.length?`<div class="rows">${rowsH(rows)}</div>`:''}${note&&note!==ostrzezenie?`<div class="note">${note}</div>`:''}${srcH(source)}`;
 const szczegoly=tresc?`<button type="button" class="cc-toggle" aria-expanded="false" aria-controls="${detId}">${T_('Pokaż szczegóły')}${svg('chev')}</button><div class="cc-details" id="${detId}" hidden>${tresc}</div>`:'';
 const c=await card(`<div class="ui cc"${tl?' data-t="0"':''} data-trzyma="1"><p class="cc-sum">${sum}</p>${eff}${warunki?`<p class="cc-terms">${warunki}</p>`:''}${dodatek}<div class="actions cc-actions"><button type="button" class="btn ghost">${T_(labelAnuluj||nazwaAnulowania(label))}</button><button type="button" class="btn primary">${label}</button></div>${szczegoly}</div>`);
 const summary=c.querySelector('.cc-sum');summary.setAttribute('role','heading');summary.setAttribute('aria-level','2');focusChatResult(summary);
 const actions=c.querySelector('.cc-actions'),[no,ok]=actions.children;
 const toggle=c.querySelector('.cc-toggle');
 if(toggle)toggle.onclick=()=>{
  const panel=c.querySelector('.cc-details'),open=panel.hidden;
  panel.hidden=!open;toggle.setAttribute('aria-expanded',String(open));
  toggle.firstChild.textContent=T_(open?'Ukryj szczegóły':'Pokaż szczegóły');
 };
 ok.onclick=()=>act(async()=>{
  zakonczCofanie();await faceid();
  if(serwer)return potwierdzNaSerwerze({c,actions,no,ok,sum:c.querySelector('.cc-sum'),serwer,onCancel});   // tryb AI (agent.js): „Potwierdzone” dopiero po odpowiedzi serwera
  actions.remove();c.classList.add('done');
  c.querySelector('.cc-sum').insertAdjacentHTML('afterend',`<p class="cc-status" role="status">${T_('Potwierdzone')}</p>`);
  focusChatResult(c.querySelector('.cc-status'));
  window.__sprawaNowa=null;
  const decyzja={title,cofnij:cofnij&& (async()=>{
   await cofnij();
   if(decyzja.id&&window.Stan?.sprawa(decyzja.id))Stan.usunSprawe(decyzja.id);
  })};
  cofanieWyniku=decyzja;
  c.querySelectorAll('.cc-wybor select').forEach(x=>x.disabled=true);
  try{decyzja.wykonanie=then?.(c);decyzja.id=window.__sprawaNowa}
  finally{cofanieWyniku=null}

 });
 no.onclick=()=>act(()=>{zakonczCofanie();actions.remove();window.ZRODLO_ODP=null;onCancel?onCancel():say('Anulowałem. Nic nie zostało wysłane.')});
}
let cofnijT=null;
function ukryjCofnij(){clearTimeout(cofnijT);cofnijT=null;$('#undo').hidden=true}
function zakonczCofanie(){ukryjCofnij();przyciskCofnij?.remove();przyciskCofnij=null}
function pokazCofnij({tekst='Zrobione.',cofnij}){
 const u=$('#undo');if(!u||typeof cofnij!=='function')return;
 zakonczCofanie();
 const bezLimitu=document.documentElement.classList.contains('tryb-prosty'),sek=10;
 $('#undoT').textContent=tekst;u.style.setProperty('--sek',sek+'s');
 u.hidden=false;u.classList.remove('run');void u.offsetWidth;u.classList.add('run');
 let pozostalo=sek*1000,start=null;
 function zegar(){
  if(bezLimitu)return;
  if(u.hidden)return;
  const pauza=u.matches(':hover, :focus-within');
  u.querySelector('.u-bar').style.animationPlayState=pauza?'paused':'running';
  if(pauza&&start!==null){clearTimeout(cofnijT);pozostalo-=performance.now()-start;start=null}
  if(!pauza&&start===null){start=performance.now();cofnijT=setTimeout(ukryjCofnij,pozostalo)}
 }
 u.onmouseenter=u.onmouseleave=zegar;
 $('#undoB').onfocus=zegar;
 $('#undoB').onblur=()=>queueMicrotask(zegar);
 $('#undoB').onclick=()=>{zakonczCofanie();act(cofnij)};
 zegar();
}
function chips(opts,noT){
 const row=el('<div class="chips"></div>');if(noT)row.dataset.t='0';
 opts.forEach(o=>{const b=document.createElement('button');b.textContent=o.label;b.onclick=()=>act(()=>{chatFocusAfterRemoval(row);row.remove();pending=null;addUser(o.say||o.label);o.go&&o.go()});row.append(b)});
 msgs.append(row);end();
}
function multi(opts,next,noT){
 const row=el('<div class="chips"></div>'),sel=new Set();if(noT)row.dataset.t='0';
 opts.forEach(o=>{const b=document.createElement('button');b.textContent=o;b.setAttribute('aria-pressed','false');b.onclick=()=>{sel.has(o)?sel.delete(o):sel.add(o);b.classList.toggle('sel');b.setAttribute('aria-pressed',String(sel.has(o)))};row.append(b)});
 const n=el('<button class="next">Dalej</button>');n.onclick=()=>{if(!sel.size)return;act(()=>{chatFocusAfterRemoval(row);row.remove();const a=opts.filter(o=>sel.has(o));addUser(a.join(', '));next(a)})};row.append(n);
 msgs.append(row);end();
}
/* potwierdzenie biometrią z drugą drogą (WCAG 2.2, 3.3.8): zawsze można użyć PIN-u; ?faceid=blad pokazuje nieudane rozpoznanie.
   Zwraca Promise<true>; z opcją {anuluj:true} pokazuje też „Anuluj” i wtedy może zwrócić false. */
function faceid(opt={}){inflight++;return new Promise(r=>{
 const f=$('#faceid');let fx=f.querySelector('.fx');if(!fx){fx=document.createElement('div');fx.className='fx';f.append(fx)}
 f.setAttribute('role','alertdialog');f.setAttribute('aria-modal','true');f.setAttribute('aria-label','Potwierdzenie tożsamości');f.setAttribute('aria-hidden','false');
 let blad=/faceid=blad/.test(location.search)||!!window.FACEID_BLAD,koniec=false;const T=[];
 const czysc=()=>{T.forEach(clearTimeout);T.length=0};
 const zakoncz=ok=>{if(koniec)return;koniec=true;czysc();f.classList.remove('on','done','fail','pin');f.setAttribute('aria-hidden','true');fx.innerHTML='';r(ok);settle()};
 const przyciski=()=>`<button type="button" class="btn ghost" data-a="pin">Użyj PIN-u</button>${opt.anuluj?'<button type="button" class="btn ghost" data-a="x">Anuluj</button>':''}`;
 const podepnij=()=>{const p=fx.querySelector('[data-a="pin"]');if(p)p.onclick=pin;const x=fx.querySelector('[data-a="x"]');if(x)x.onclick=()=>zakoncz(false);const s=fx.querySelector('[data-a="znow"]');if(s)s.onclick=skan};
 const sukces=()=>{f.classList.remove('fail','pin');f.classList.add('done');fx.innerHTML='<p class="fxs" role="status">Potwierdzone</p>';T.push(setTimeout(()=>zakoncz(true),FAST?5:550))};
 function skan(){czysc();f.classList.remove('fail','done','pin');fx.innerHTML=`<p class="fxs" role="status">Spójrz na telefon</p>${przyciski()}`;podepnij();
  T.push(setTimeout(()=>{if(blad){blad=false;f.classList.add('fail');fx.innerHTML=`<p class="fxs" role="alert">Nie rozpoznano twarzy</p><button type="button" class="btn primary" data-a="znow">Spróbuj ponownie</button>${przyciski()}`;podepnij();fx.querySelector('[data-a="znow"]').focus()}else sukces()},FAST?5:1300))}
 function pin(){czysc();f.classList.remove('fail','done');f.classList.add('pin');
  fx.innerHTML=`<form class="pinf" novalidate><label for="pinIn">Wpisz PIN do mObywatela</label><input id="pinIn" type="password" inputmode="numeric" autocomplete="current-password" maxlength="8" aria-describedby="pinH"><small id="pinH">W pokazie zadziała dowolny PIN z co najmniej 4 cyfr.</small><button type="submit" class="btn primary">Potwierdź</button>${opt.anuluj?'<button type="button" class="btn ghost" data-a="x">Anuluj</button>':''}</form>`;
  podepnij();const fm=fx.querySelector('form'),inp=fx.querySelector('#pinIn');inp.focus();
  fm.onsubmit=e=>{e.preventDefault();if(/^\d{4,8}$/.test(inp.value))sukces();else{let er=fm.querySelector('.err');if(!er){er=document.createElement('small');er.className='err';er.setAttribute('role','alert');inp.after(er)}er.textContent='PIN ma od 4 do 8 cyfr.';inp.setAttribute('aria-invalid','true');inp.focus()}}}
 f.classList.add('on');skan();
})}
let pending=null;

function emptyState(box=VIS.el){
 if(box.children.length)return;
 // AI Act art. 50: od pierwszej rozmowy mówimy wprost, że to asystent AI i że może się mylić
 const e=el(`<div class="empty"><h2>W czym mogę pomóc, ${OS.wolacz}?</h2><p>Jestem asystentem AI i mogę się pomylić. Sprawdzę dokumenty i terminy, wyjaśnię pismo, przygotuję wniosek. Niczego nie wyślę bez Twojego potwierdzenia.</p><button type="button" class="ai-more">Co potrafię, a czego nie</button><div class="sugg"></div></div>`);
 const mo=e.querySelector('.ai-more');if(window.AsystentInfo)mo.onclick=()=>window.AsystentInfo.pokazInfo();else mo.hidden=true;
 OS.sugg
  .forEach(([a,b])=>{const x=el(`<button><span>${a}<small>${b}</small></span>${svg('chev')}</button>`);x.onclick=()=>{if(x.matches(':focus-visible'))input.focus();send(a)};e.querySelector('.sugg').append(x)});
 box.append(e);
}
function enterChat(){if(!app.classList.contains('chatting')){app.classList.add('chatting');VIS.unread=false;window.Nawigacja?.asystentGotowy?.(false);renderHist();emptyState();layout()}}
function exitChat(){closeHist();app.classList.remove('chatting');input.blur();layout()}
function send(t){if(!t)return;enterChat();queueMessage(()=>{msgs.querySelectorAll('.chips').forEach(x=>x.remove());addUser(t);return route(t)})}   // podpowiedzi z poprzedniej odpowiedzi są już nieaktualne

/* ---------- rozmowy: osobne wątki z historią (w pamięci, do odświeżenia) ---------- */
const CONVS=[];let VIS=null,WR=null,idleQ=[],convSeq=0;
function mkConv(box){const c={id:++convSeq,el:box||document.createElement('div'),title:'',icon:'doc',last:'',t:Date.now(),pending:null,unread:false};c.el.className='msgs';c.el.removeAttribute('id');c.el.setAttribute('role','log');c.el.setAttribute('aria-label','Wiadomości w rozmowie');c.el.setAttribute('aria-live','off');c.el.setAttribute('aria-relevant','additions');c.el.setAttribute('aria-atomic','false');CONVS.push(c);return c}
function answerFinished(c){
 if(c===VIS&&app.classList.contains('chatting'))return;
 c.unread=true;renderHist();
 if(!app.classList.contains('chatting')){
  window.Nawigacja?.asystentGotowy?.(true);
  window.ChatA11y?.ready();
 }
}
async function queueMessage(fn){
 const target=VIS;
 while(inflight)await idle();
 if(!CONVS.includes(target))return;
 if(WR!==target){WR.pending=pending;WR=target;msgs=target.el;pending=target.pending}
 try{await fn()}finally{if(!inflight)onIdle()}
}
function onIdle(){
 if(WR?.demoAnswer){WR.demoAnswer=false;answerFinished(WR)}
 if(WR!==VIS){WR.pending=pending;pending=VIS.pending;WR=VIS;msgs=VIS.el}
 const q=idleQ;idleQ=[];q.forEach(r=>r());renderHist();
}
function idle(){return inflight?new Promise(r=>idleQ.push(r)):Promise.resolve()}
async function act(fn){if(inflight&&WR!==VIS)await idle();fn()}
function switchTo(c,announce=true){
 if(c===VIS)return;
 $('#chat').replaceChild(c.el,VIS.el);VIS=c;c.unread=false;
 if(!inflight){WR.pending=pending;pending=c.pending;WR=c;msgs=c.el}
 if(announce)chatAnnounce(chatT('Rozmowa:')+' '+(c.title||chatT('Nowa rozmowa')),false);
 emptyState(c.el);requestAnimationFrame(()=>{c.el.scrollTop=c.el.scrollHeight});renderHist();
}
function newConv(){
 if(!VIS.title){emptyState(VIS.el);return VIS}
 const c=CONVS.find(x=>!x.title&&x!==WR)||mkConv();switchTo(c);return c;
}
function topicIcon(t){const n=norm(t);return /portfel|zgubil|ukrad|zastrz/.test(n)?'shield':/stluczk|kolizj|wypadek|auto|samoch|pojazd|\boc\b|ubezpiecz/.test(n)?'car':/urodzi|dzieck|noworod/.test(n)?'baby':/sms|oszust|dziwn|podejrz/.test(n)?'alert':/skrzynk|pismo|doreczen|urzedu/.test(n)?'mail':/podatek|zaplac|oplat|kdr|duzej rodziny/.test(n)?'coin':/punkt/.test(n)?'clock':/dowod|pesel/.test(n)?'id':/zalatwienia|przypomn/.test(n)?'bell':'doc'}
const plain=h=>{const d=document.createElement('div');d.innerHTML=h;return d.textContent.replace(/\s+/g,' ').trim()};
function touch(kind,text){
 const c=WR;if(!c)return;c.t=Date.now();
 if(kind==='user'&&!c.title){c.title=text.replace(/^📷\s*/,'Zdjęcie: ');c.icon=topicIcon(text)}
 if(kind==='bot')c.last=text;
 if(kind==='bot'&&!AGENT)c.demoAnswer=true;
 renderHist();
}
const hm=ts=>new Date(ts).toLocaleTimeString('pl-PL',{hour:'2-digit',minute:'2-digit'});
function renderHist(){
 const list=CONVS.filter(c=>c.title).sort((a,b)=>b.t-a.t);
 const unread=list.some(c=>c.unread);
 const b=$('#histBtn');if(b){b.classList.toggle('has',unread);const n=$('#histCount');n.textContent=list.length>1?list.length:'';n.hidden=list.length<2}
 const h=$('#hlist');if(!h)return;
 h.innerHTML=list.length?list.map(c=>`<button data-c="${c.id}" class="${c===VIS?'on':''}${c.unread?' unread':''}"><span class="hic">${svg(c.icon)}</span><span class="mt"><b>${esc(c.title)}</b><small>${inflight&&c===WR?'<em>pisze…</em>':esc(c.last||'')}</small></span><span class="hr"><time>${hm(c.t)}</time>${c.unread?'<i></i>':''}</span></button>`).join('')
  :`<div class="hempty">${(window.T||(s=>s))('Tu pojawią się Twoje rozmowy.')}</div>`;
 h.querySelectorAll('button').forEach(x=>x.onclick=()=>{switchTo(CONVS.find(c=>c.id===+x.dataset.c));closeHist()});
}
function openHist(){if(!app.classList.contains('chatting'))return;renderHist();app.classList.add('hist');$('#histBtn').setAttribute('aria-expanded','true')}
function closeHist(){app.classList.remove('hist');const b=$('#histBtn');b&&b.setAttribute('aria-expanded','false')}
function startTopic(t,fn){enterChat();queueMessage(()=>{addUser(t);return fn?fn():route(t)})}
VIS=WR=mkConv(msgs);
app.addEventListener('scroll',()=>{if(app.scrollTop||app.scrollLeft){app.scrollTop=0;app.scrollLeft=0}});

/* ---------- lista spraw do załatwienia (arkusz od dołu) ---------- */
function openTodo(){
 const t=$('#todo');
 if(window.Dzis&&Dzis.renderujListe){Dzis.renderujListe(t.querySelector('.tl'));app.classList.add('todo');t.setAttribute('aria-hidden','false');return}
 t.querySelector('.tl').innerHTML=TILES.map((x,i)=>`<button data-i="${i}" class="${x.u?'urgent':''}"><span class="ti">${svg(x.i)}</span><span class="tx"><b>${x.h}</b><small>${x.d}</small><em>${x.s||''}</em></span>${svg('chev')}</button>`).join('');
 t.querySelectorAll('.tl button').forEach(b=>b.onclick=()=>{const x=TILES[+b.dataset.i];closeTodo();setTimeout(()=>startTopic(x.q||x.h,()=>S[x.k]()),180)});
 app.classList.add('todo');t.setAttribute('aria-hidden','false');
}
function closeTodo(){app.classList.remove('todo');$('#todo').setAttribute('aria-hidden','true')}
$('#todo .scrim').onclick=closeTodo;$('#todoClose').onclick=closeTodo;
$('#todoAsk').onclick=()=>{closeTodo();setTimeout(()=>startTopic('Co mam do załatwienia?',()=>S.todo()),180)};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&app.classList.contains('todo'))closeTodo()});
