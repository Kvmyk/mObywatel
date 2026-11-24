/* Warianty układu dokumentów: ?uklad=stos | karuzela | pion | lista | siatka */
const LAYOUTS=[
 ['stos','Stos','Jak dziś w mObywatelu i Apple Wallet'],
 ['karuzela','Karuzela','Duża karta przewijana w bok, akcje pod spodem'],
 ['pion','Pionowa karuzela','Karta na środku, przewijanie w górę i w dół'],
 ['lista','Lista ze statusem','Zdjęcie, dane i alerty w jednym wierszu'],
 ['siatka','Siatka 2×2','Wszystkie dokumenty naraz']
];
let VARIANT=(()=>{const v=new URLSearchParams(location.search).get('uklad');return LAYOUTS.some(l=>l[0]===v)?v:'stos'})();
app.dataset.v=VARIANT;
const ALT=$('#alt');
let carIdx=0;

function openDocQR(id){qrFlow({doc:id})}
function docActions(d){
 const base=[['scan','Potwierdź dane',()=>openDocQR(d.id)],['doc',d.id==='dowod'?'Otwórz mDowód':'Szczegóły',()=>openDoc(d.id)]];
 const ctx={dowod:['shield','Zastrzeż PESEL',()=>openPesel()],
  kdr:['coin','Partnerzy KDR',()=>startTopic('Gdzie mogę użyć Karty Dużej Rodziny?')],
  leg:['coin','Ulgi studenta',()=>startTopic(OS.ask.leg)],
  pj:['clock','Punkty karne',()=>startTopic('Ile mam punktów karnych?')],
  auto:['car','OC i badanie',()=>startTopic(OS.ask.auto)]}[d.id];
 if(d.id==='dowod')base[0]=['scan','Potwierdź dane',()=>openDocQR(d.id)];
 const ask=['dots','Zapytaj',()=>startTopic(OS.ask[d.id]||'Opowiedz mi o tym dokumencie')];
 return ctx?[...base,ctx,ask]:[...base,ask];
}
const statusH=d=>d.alert?`<span class="bad">${svg('alert')}${d.alert}</span>`:`<span class="good">${svg('check')}${d.sub}</span>`;
const nazwaOtwarcia=d=>d.id==='dowod'?'Otwórz mDowód':d.name;
function kartaKaruzeli(d,klasa){
 return `<button class="${klasa} dface" style="background-image:url(${d.img})" aria-label="${nazwaOtwarcia(d)}" data-id="${d.id}">${faceHTML(d)}${d.id==='dowod'?'<span class="doc-open-label">Otwórz mDowód</span>':''}</button>`;
}

function buildAlt(){
 ALT.innerHTML='';ALT.className='alt';
 if(VARIANT==='stos')return;
 if(VARIANT==='karuzela'){
  ALT.innerHTML=`<div class="car" id="car">${DOCS.map(d=>kartaKaruzeli(d,'ccard')).join('')}</div>
   <div class="car-nav">
    <button type="button" data-step="-1" aria-label="Poprzedni dokument" aria-controls="car">${svg('chev')}</button>
    <div class="dots" aria-hidden="true">${DOCS.map((d,i)=>`<i class="${i===carIdx?'on':''}"></i>`).join('')}</div>
    <button type="button" data-step="1" aria-label="Następny dokument" aria-controls="car">${svg('chev')}</button>
   </div><div class="cstat" id="cstat"></div><div class="acts" id="acts"></div>`;
  const car=$('#car'),cards=[...car.querySelectorAll('.ccard')];
  const go=i=>{
   if(i<0||i>=cards.length||i===carIdx)return;
   const behavior=matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth';
   car.scrollTo({left:cards[i].offsetLeft-cards[0].offsetLeft,behavior});
  };
  cards.forEach((c,i)=>c.onclick=()=>{if(i!==carIdx){go(i);return}openDoc(c.dataset.id)});
  ALT.querySelectorAll('.car-nav button').forEach(b=>b.onclick=()=>go(carIdx+Number(b.dataset.step)));
  car.onkeydown=e=>{
   const step={ArrowLeft:-1,ArrowRight:1}[e.key];
   if(!step)return;
   e.preventDefault();
   const next=carIdx+step;
   if(!cards[next])return;
   cards[next].focus({preventScroll:true});
   go(next);
  };
  let t;car.addEventListener('scroll',()=>{clearTimeout(t);t=setTimeout(()=>{const w=car.querySelector('.ccard').offsetWidth+12;const i=Math.max(0,Math.min(DOCS.length-1,Math.round(car.scrollLeft/w)));if(i!==carIdx){carIdx=i;renderActs()}},60)});
  renderActs();
 }
 if(VARIANT==='pion'){
  ALT.innerHTML=`<div class="vwrap"><div class="vcar" id="vcar">${DOCS.map(d=>kartaKaruzeli(d,'vcard')).join('')}</div>
   <div class="dots vdots">${DOCS.map((d,i)=>`<i class="${i===carIdx?'on':''}"></i>`).join('')}</div></div><div class="cstat" id="cstat"></div><div class="acts" id="acts"></div>`;
  const vc=$('#vcar');
  vc.querySelectorAll('.vcard').forEach((c,i)=>c.onclick=()=>{if(i!==carIdx){vc.scrollTo({top:i*(c.offsetHeight+12),behavior:'smooth'});return}openDoc(c.dataset.id)});
  let raf=0;vc.addEventListener('scroll',()=>{if(raf)return;raf=requestAnimationFrame(()=>{raf=0;vDepth()})},{passive:true});
  renderActs();
 }
 if(VARIANT==='lista'){
  ALT.innerHTML=DOCS.map(d=>`<button class="strip" style="background-image:url(${d.strip})" data-id="${d.id}">
   <span class="lead">${d.photo?`<span class="avatar">${PHOTO}</span>`:d.plate&&typeof SY==='function'?`<span class="avatar veh" aria-hidden="true">${SY(d.model,d.kolor,{shadow:false})}</span>`:d.plate?plateH(d.plate):''}</span>
   <span class="st"><b>${nazwaOtwarcia(d)}</b>${d.plate?`<small class="nr">${plateH(d.plate)}<span>${d.model||''}</span></small>`:`<small>${d.id==='dowod'?PRIV(OS.imie+' '+OS.nazwisko,OS.imie):(d.who||OS.imie+' '+OS.nazwisko)}</small>`}${d.plate&&d.alert?`<span class="pill">${d.alert}</span>`:`<em>${d.id==='dowod'?PRIV(d.line,'Dane ukryte'):d.line}</em>`}</span>
   ${d.alert&&!d.plate?`<span class="pill">${d.alert}</span>`:`<span class="chev">${svg('chev')}</span>`}</button>`).join('');
  ALT.querySelectorAll('.strip').forEach(b=>b.onclick=()=>openDoc(b.dataset.id));
 }
 if(VARIANT==='siatka'){
  ALT.innerHTML=`<div class="grid">${DOCS.map(d=>`<button class="gitem" data-id="${d.id}"><span class="gmini dface" style="background-image:url(${d.img})">${faceHTML(d)}</span><span class="gcap"><b>${nazwaOtwarcia(d)}</b>${statusH(d)}</span></button>`).join('')}</div>`;
  ALT.querySelectorAll('.gitem').forEach(b=>b.onclick=()=>openDoc(b.dataset.id));
 }
}
function renderActs(){
 const d=DOCS[carIdx];const a=$('#acts');if(!a)return;
 a.innerHTML=docActions(d).map((x,i)=>`<button data-i="${i}"><i>${svg(x[0])}</i><span>${x[1]}</span></button>`).join('');
 const acts=docActions(d);a.querySelectorAll('button').forEach(b=>b.onclick=()=>acts[+b.dataset.i][2]());
 document.querySelectorAll('.alt .dots i').forEach((x,i)=>x.classList.toggle('on',i===carIdx));
 ALT.querySelectorAll('.car-nav button').forEach(b=>{
  const next=carIdx+Number(b.dataset.step);
  b.setAttribute('aria-disabled',String(next<0||next>=DOCS.length));
 });
 const cs=$('#cstat');if(cs)cs.innerHTML=d.alert?`<span class="bad">${svg('alert')}${d.alert}</span><span class="sep"></span>${d.sub}`:`<span class="good">${svg('check')}Dokument ważny</span><span class="sep"></span>${d.sub}`;
}

function vDepth(){
 const vc=$('#vcar');if(!vc)return;const cards=[...vc.querySelectorAll('.vcard')];if(!cards.length)return;
 const step=cards[0].offsetHeight+12,pos=vc.scrollTop/step;
 cards.forEach((c,i)=>{const d=Math.min(1.4,Math.abs(i-pos));c.style.transform=`scale(${1-0.1*Math.min(1,d)})`;c.style.opacity=1-0.35*Math.min(1,d)});
 const i=Math.max(0,Math.min(DOCS.length-1,Math.round(pos)));if(i!==carIdx){carIdx=i;renderActs()}
}
/* zwraca wysokość zajętą przez wariant */
function layoutAlt(top,h,W){
 ALT.style.top=top+'px';
 if(VARIANT==='karuzela'){
  const compact=h<330;ALT.classList.toggle('compact',compact);
  const actH=0,dotH=36,gaps=12+12+30;
  const cardW=Math.min(W-40,Math.max(Math.min(W-40,248),(h-actH-dotH-gaps)*1.5)),cardH=cardW/1.5,pad=(W-cardW)/2;
  const car=$('#car');car.style.paddingInline=pad+'px';car.style.scrollPaddingInline=pad+'px';car.style.height=cardH+'px';
  car.querySelectorAll('.ccard').forEach(c=>{c.style.width=cardW+'px';c.style.height=cardH+'px'});
  car.scrollLeft=carIdx*(cardW+12);
  const used=cardH+gaps+dotH+actH,extra=Math.max(0,h-used);
  $('#cstat').style.marginTop='12px';
  const hh=Math.max(h,used+14+12);ALT.style.height=hh+'px';return hh;
 }
 if(VARIANT==='pion'){
  const compact=h<360;ALT.classList.toggle('compact',compact);
  const actH=0,statH=20,gaps=10+12;
  const vh=Math.max(120,h-actH-statH-gaps,Math.round(Math.min(W-48,232)/1.5)+(h<360?36:56));
  let cardW=Math.min(W-48,Math.max(Math.min(W-48,232),(vh-(compact?36:56))*1.5));const cardH=cardW/1.5;
  const vc=$('#vcar');vc.style.height=vh+'px';const pad=(vh-cardH)/2;vc.style.paddingBlock=pad+'px';vc.style.scrollPaddingBlock=pad+'px';
  vc.querySelectorAll('.vcard').forEach(c=>{c.style.width=cardW+'px';c.style.height=cardH+'px'});
  vc.scrollTop=carIdx*(cardH+12);vDepth();
  $('#cstat').style.marginTop='10px';$('#acts').style.marginTop='12px';
  const hh=Math.max(h,vh+statH+gaps);ALT.style.height=hh+'px';return hh;
 }
 if(VARIANT==='lista'){
  const rowW=W-32,rowH=Math.max(40,Math.min(104,(h-3*8)/4));
  const s=Math.max(rowW/400,rowH/100),av=Math.round(Math.min(52*s+4,rowH-6)),pl=Math.round(24*s+(52*s-av)/2);ALT.style.setProperty('--av',av+'px');
  ALT.classList.toggle('tight',rowH<70);ALT.classList.toggle('xtight',rowH<52);
  ALT.querySelectorAll('.strip').forEach(b=>{b.style.height=rowH+'px';b.style.paddingLeft=pl+'px'});
  const used=4*rowH+3*8;ALT.style.height=used+'px';return Math.max(used,h);
 }
 if(VARIANT==='siatka'){
  /* podpisy zawijają się (stan dokumentu bywa długi), więc wysokość bierzemy z rzeczywistego układu, a nie z założonych 40 px:
     inaczej karta „Dziś” leży na dolnym rzędzie. Gdy brakuje miejsca, najpierw zmniejszamy miniatury, potem strona się przewija. */
  const gap=10,tw=(W-32-gap)/2,grid=ALT.querySelector('.grid'),gitems=[...ALT.querySelectorAll('.gitem')],minis=[...ALT.querySelectorAll('.gmini')];
  const ustaw=cw=>{minis.forEach(m=>{m.style.width=cw+'px';m.style.height=cw/1.5+'px'})};
  ALT.style.height='auto';gitems.forEach(b=>{b.style.width=tw+'px'});
  let cw=tw;ustaw(cw);
  const rzedy=Math.max(1,Math.ceil(gitems.length/2)),zajete=()=>grid?grid.offsetHeight:0;
  if(zajete()>h){cw=Math.max(Math.min(tw,128),cw-1.5*(zajete()-h)/rzedy);ustaw(cw)}
  ALT.classList.toggle('tight',cw<tw);
  const used=zajete();ALT.style.height=Math.max(used,h)+'px';return Math.max(used,h);
 }
 return 0;
}

/* przełączanie układu dokumentów z panelu pokazu */
function setVariant(v){
 if(v===VARIANT||!LAYOUTS.some(([id])=>id===v))return;
 VARIANT=v;app.dataset.v=v;carIdx=0;buildAlt();layout();if(window.odswiezStatusy)odswiezStatusy();
 try{const u=new URL(location.href);u.searchParams.set('uklad',v);history.replaceState(history.state,'',u.toString())}catch(e){}
}
buildAlt();
