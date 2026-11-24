/* ---------- historia rozmów: zapis w sessionStorage per osoba, odtworzenie po odświeżeniu i „Usuń rozmowy” ----------
   Zapisujemy tytuł, ikonę i ostatnie dymki (HTML), a w trybie AI także historię modelu (c.api) i stan sesji (c.stan).
   Karta czekająca na potwierdzenie po odświeżeniu jest nieaktywna („Nie potwierdzono”): potwierdzenie to żywa decyzja,
   nie wolno jej odtwarzać z pamięci. Dane zostają tylko w tej karcie przeglądarki (sessionStorage), znikają po jej zamknięciu. */
(function(){
 if(typeof CONVS==='undefined'||typeof OS==='undefined'||typeof mkConv!=='function')return;
 const KLUCZ='mob.rozmowy.'+OS.id,MAX_ROZMOW=8,MAX_DYMKOW=30,MAX_API_ZNAKOW=180000,MAX_ZNAKOW=1500000;
 let czas=null,licznikOd=0;

 /* kopia rozmowy do zapisu: bez wskaźników pisania, przycisków z domknięciami i kart, które można jeszcze potwierdzić */
 function dymki(box){
  const k=box.cloneNode(true);
  k.querySelectorAll('.empty,.tura,.typing,.chips').forEach(n=>n.remove());
  k.querySelectorAll('.ui .actions').forEach(a=>{
   const karta=a.closest('.ui');a.remove();
   if(karta&&karta.classList.contains('cc')&&!karta.querySelector('.cc-status')){
    const s=document.createElement('p');s.className='cc-status wygasla';s.textContent='Nie potwierdzono';
    const sum=karta.querySelector('.cc-sum');if(sum)sum.after(s);else karta.prepend(s);
   }
  });
  k.querySelectorAll('.ui.cc .cc-status.wysylanie').forEach(s=>{s.className='cc-status wygasla';s.textContent='Nie potwierdzono'});
  k.querySelectorAll('.ui > button.btn').forEach(b=>b.remove());           // „Cofnij” działa tylko w żywej sesji
  k.querySelectorAll('.list .it').forEach(b=>{b.disabled=true});
  k.querySelectorAll('.czytaj,.ocena,.chat-jump').forEach(x=>x.remove());   // żywe przyciski: czytanie i ocenę dodadzą moduły po odtworzeniu
  k.querySelectorAll('.odp-akcje:empty').forEach(x=>x.remove());
  k.querySelectorAll('.ai-zr-body').forEach(x=>{x.hidden=true});
  k.querySelectorAll('.zr-toggle').forEach(x=>x.setAttribute('aria-expanded','false'));
  return [...k.children].slice(-MAX_DYMKOW).map(n=>n.outerHTML).join('');
 }
 function zapisz(){
  czas=null;
  try{
   const ordered=CONVS.filter(c=>c.title).sort((a,b)=>b.t-a.t);
   const saved=ordered.slice(0,MAX_ROZMOW);
   if(VIS.title&&!saved.includes(VIS))saved[saved.length-1]=VIS;
   const lista=saved.map(c=>{
    const api=c.api&&JSON.stringify(c.api).length<=MAX_API_ZNAKOW?c.api:[];
    return {id:c.id,title:c.title,icon:c.icon,t:c.t,last:c.last||'',html:dymki(c.el),api,stan:api.length?c.stan:null};
   });
   const snapshot=()=>JSON.stringify({selected:VIS.title?VIS.id:null,threads:lista});
   let txt=snapshot();
   while(txt.length>MAX_ZNAKOW&&lista.length>1){lista.splice(lista.findLastIndex(r=>r.id!==VIS.id),1);txt=snapshot()}   // najstarsze odpadają pierwsze
   if(lista.length)sessionStorage.setItem(KLUCZ,txt);else sessionStorage.removeItem(KLUCZ);
  }catch(e){console.warn('historia:',e)}
 }
 const odloz=()=>{if(!czas)czas=setTimeout(zapisz,500)};

 /* przełącznik „Pokaż szczegóły” na odtworzonej karcie (oryginalne obsługi zdarzeń nie przeżywają odświeżenia) */
 function ozyw(box){
  box.querySelectorAll('.zr-toggle').forEach((t,i)=>{   // „Sprawdź tę odpowiedź”: treść źródeł jest tuż pod rzędem
   const cialo=t.closest('.odp-akcje')&&t.closest('.odp-akcje').nextElementSibling;if(!cialo)return;
   const id='zr-o'+(++licznikOd);cialo.id=id;t.setAttribute('aria-controls',id);
   t.onclick=()=>{const o=cialo.hidden;cialo.hidden=!o;t.setAttribute('aria-expanded',String(o))};
  });
  box.querySelectorAll('.cc-toggle').forEach(t=>{
   t.onclick=()=>{
    const panel=t.nextElementSibling,otwarty=panel.hidden;
    panel.hidden=!otwarty;t.setAttribute('aria-expanded',String(otwarty));
    t.firstChild.textContent=otwarty?'Ukryj szczegóły':'Pokaż szczegóły';
   };
  });
 }
 function odtworz(){
  let lista=[];try{lista=JSON.parse(sessionStorage.getItem(KLUCZ)||'[]')}catch(e){}
  const legacy=Array.isArray(lista);
  const selected=legacy?lista[0]?.id:lista?.selected;
  if(!legacy)lista=lista?.threads;
  if(!Array.isArray(lista))return;
  let active=null;
  lista.slice().reverse().forEach(r=>{
   if(!r||!r.title||typeof r.html!=='string')return;
   const c=mkConv();if(r.id===selected)active=c;c.title=String(r.title);c.icon=r.icon||'doc';c.t=+r.t||Date.now();c.last=String(r.last||'');
   c.el.innerHTML=r.html;ozyw(c.el);
   c.api=Array.isArray(r.api)?r.api:[];c.stan=r.stan||null;
  });
  if(active)switchTo(active,false);
  renderHist();
 }

 /* Potwierdzenie zostaje otwarte do decyzji użytkownika. */
 const przycisk=document.getElementById('hdel');
 const akcje=document.getElementById('histActions'),potwierdzenie=document.getElementById('histConfirm');
 const zamknij=document.getElementById('hclose'),usunWszystkie=document.getElementById('histDelete');
 function wyzeruj(){potwierdzenie.hidden=true;akcje.hidden=false}
 function usun(){
  if(inflight)return;
  const aktualna=VIS;
  CONVS.splice(0,CONVS.length,aktualna);
  Object.assign(aktualna,{title:'',last:'',icon:'doc',pending:null,unread:false,api:[],stan:null,voiceMode:false});
  aktualna.el.innerHTML='';WR=aktualna;msgs=aktualna.el;pending=null;
  try{sessionStorage.removeItem(KLUCZ)}catch(e){}
  emptyState(aktualna.el);wyzeruj();renderHist();closeHist();
 }
 przycisk.onclick=()=>{
  akcje.hidden=true;potwierdzenie.hidden=false;
  document.getElementById('histConfirmH').focus();
 };
 document.getElementById('histCancel').onclick=()=>{wyzeruj();(przycisk.hidden?zamknij:przycisk).focus()};
 usunWszystkie.onclick=usun;
 zamknij.onclick=()=>closeHist();
 const _hist=renderHist;
 renderHist=function(){_hist();przycisk.hidden=!CONVS.some(c=>c.title)||!!inflight;usunWszystkie.disabled=!!inflight;odloz()};
 const _zamknij=closeHist;closeHist=function(){wyzeruj();_zamknij()};

 odtworz();
 new MutationObserver(odloz).observe(document.getElementById('chat'),{childList:true,subtree:true,characterData:true});
 window.addEventListener('pagehide',zapisz);
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')zapisz()});
 window.Historia={zapisz,odtworz,usun};
})();
