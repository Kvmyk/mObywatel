/* ---------- ocena odpowiedzi: „Czy to pomogło? Tak / Nie” pod ostatnią odpowiedzią tury ----------
   Wzór: Wirtualny asystent mObywatela (kciuk w górę/w dół, zgłoszenie błędu) i Diia.AI („skuteczne / nieskuteczne” z powodem).
   Tura kończy się, gdy nic się już nie dzieje (core.js: inflight=0, onIdle). Pytamy najwyżej raz na rozmowę, tylko w punkcie spoczynku rozmowy:
   nie pod odpowiedzią z podpowiedziami następnego kroku (sprawa jeszcze trwa, mniej elementów pod dymkiem),
   nie pod kartą czekającą na potwierdzenie ani pod grzecznościami (data-bez-oceny).
   „Nie o to chodziło” od razu naprawia rozmowę (demo: S.naprawa, AI: fokus w polu pytania).
   Zapis: w trybie AI POST /api/opinia (serwer zapisuje tylko ocenę i powód, bez treści rozmowy), w trybie demo localStorage. */
(function(){
 if(typeof onIdle!=='function')return;
 const Tt=t=>window.T?window.T(t):t;
 const POWODY=[['nie-o-to','Nie o to chodziło'],['bledna','Błędna informacja'],['niezrozumiala','Nie rozumiem odpowiedzi'],['czlowiek','Chcę porozmawiać z człowiekiem']];
 const PODZIEKOWANIE={
  tak:'Dziękujemy za ocenę.',
  'nie-o-to':'Dziękujemy. Napisz innymi słowami, o co chodzi.',
  bledna:'Dziękujemy. Ważne informacje sprawdź w źródle albo na infolinii mObywatela.',
  niezrozumiala:'Dziękujemy. Zapytaj innymi słowami albo posłuchaj odpowiedzi na głos.',
  czlowiek:'Dziękujemy. Otwieram kontakt z konsultantem.'
 };
 const KCIUK={
  tak:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7.5 10.5v9h-3v-9zM7.5 10.5l3.6-6.2a1.7 1.7 0 0 1 3.1 1.1l-.6 3.6h4.6a2 2 0 0 1 2 2.4l-1.3 6.2a2 2 0 0 1-2 1.4H7.5"/></svg>',
  nie:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7.5 13.5v-9h-3v9zM7.5 13.5l3.6 6.2a1.7 1.7 0 0 0 3.1-1.1l-.6-3.6h4.6a2 2 0 0 0 2-2.4l-1.3-6.2a2 2 0 0 0-2-1.4H7.5"/></svg>'
 };

 function zapisz(o){
  if(window.AGENT_TRYB==='ai'){
   try{fetch('/api/opinia',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(o),keepalive:true}).catch(()=>{})}catch(e){}
   return;
  }
  try{
   const k='mob.'+((typeof OS!=='undefined'&&OS.id)||'demo')+'.opinie';
   const l=JSON.parse(localStorage.getItem(k)||'[]');
   l.push(Object.assign({kiedy:new Date().toISOString()},o));
   localStorage.setItem(k,JSON.stringify(l.slice(-50)));
  }catch(e){}
 }
 function podziekuj(box,klucz){
  box.classList.add('oceniona');
  const o=box.closest('.msg,.ui')||box.previousElementSibling;if(o&&o.dataset)o.dataset.ocenaZamknieta='1';
  box.innerHTML=`<p class="oc-dz" role="status" tabindex="-1">${Tt(PODZIEKOWANIE[klucz])}</p>`;
  box.firstChild.focus({preventScroll:true});
 }
 function widzet(){
  const box=document.createElement('div');
  box.className='ocena';box.setAttribute('role','group');box.setAttribute('aria-label',Tt('Ocena odpowiedzi'));
  box.innerHTML=`<span class="oc-p">${Tt('Czy to pomogło?')}</span><span class="oc-a"><button type="button" class="oc-b" data-o="tak" aria-label="${Tt('Tak, pomogło')}">${KCIUK.tak}<span class="oc-et">${Tt('Tak')}</span></button><button type="button" class="oc-b" data-o="nie" aria-label="${Tt('Nie pomogło')}">${KCIUK.nie}<span class="oc-et">${Tt('Nie')}</span></button><button type="button" class="oc-b oc-x" data-o="zamknij" aria-label="${Tt('Zamknij pytanie o ocenę')}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M7 7l10 10M17 7 7 17"/></svg></button></span>`;
  box.querySelector('[data-o="zamknij"]').onclick=()=>{const o=box.parentElement&&box.parentElement.closest('.msg,.ui')||box.previousElementSibling;if(o&&o.dataset)o.dataset.ocenaZamknieta='1';const f=box.closest('.odp-akcje')&&box.closest('.odp-akcje').querySelector('.czytaj,.zr-toggle');box.remove();if(f)f.focus()};
  box.querySelector('[data-o="tak"]').onclick=()=>{zapisz({ocena:'tak'});podziekuj(box,'tak')};
  box.querySelector('[data-o="nie"]').onclick=()=>{
   zapisz({ocena:'nie'});
   box.classList.add('oc-nie');
   box.innerHTML=`<span class="oc-p" id="ocPowod">${Tt('Co było nie tak?')}</span><span class="oc-a">${POWODY.map(([k,t])=>`<button type="button" class="oc-b" data-p="${k}">${Tt(t)}</button>`).join('')}</span>`;
   box.setAttribute('aria-labelledby','ocPowod');
   box.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{
    const p=b.dataset.p;
    zapisz({ocena:'nie',powod:p});
    podziekuj(box,p);
    if(p==='czlowiek'&&window.Konsultant)setTimeout(()=>window.Konsultant.pokaz(),350);
    if(p==='nie-o-to')setTimeout(napraw,350);
   });
   box.querySelector('[data-p]').focus({preventScroll:true});
  };
  return box;
 }
 function napraw(){
  if(window.AGENT_TRYB!=='ai'&&typeof S!=='undefined'&&S.naprawa&&typeof act==='function'){act(()=>S.naprawa());return}
  const p=document.getElementById('prompt');if(p)p.focus();
 }

 /* sama treść wiadomości, bez dopisanego źródła i przycisku czytania */
 function trescWiadomosci(m){const k=m.cloneNode(true);k.querySelectorAll('.odp-akcje,.ai-zr-body,.ai-src,.czytaj,.ocena,.chat-sr').forEach(x=>x.remove());return k.textContent.trim()}
 /* ostatnia odpowiedź tury: wiadomość asystenta albo karta, bez podpowiedzi pod nią.
    Bez oceny: pytanie asystenta (tekst kończy się „?” albo asystent czeka na odpowiedź), karta czekająca na potwierdzenie, grzeczności. */
 function sprawdz(){
  if(inflight||typeof VIS==='undefined'||!VIS)return;
  if(app.classList.contains('voicing'))return;
  const box=VIS.el;
  const elementy=[...box.children].filter(e=>!e.matches('.ocena,.glos-uwaga,.typing'));
  let i=elementy.length-1;
  const podpowiedzi=elementy[i]&&elementy[i].matches('.chips')?elementy[i--]:null;
  const ost=elementy[i];
  if(!ost||!ost.matches('.msg.bot,.ui')||ost.matches('.glos-podglad,[data-bez-oceny]'))return;
  if(ost.querySelector('.actions,.gp-a'))return;   // karta czeka na potwierdzenie
  if(ost.matches('.ui.warn,.ui.blad')||(ost.matches('.msg.bot')&&/^(Przerwałem|Anulowałem|Nie masz internetu)/.test(trescWiadomosci(ost))))return;   // błąd, przerwanie i anulowanie nie są odpowiedzią do oceny
  const tura=elementy.slice(0,i+1),pytanie=tura.map(e=>e.matches('.msg.user')).lastIndexOf(true);
  if(pytanie<0)return;   // tura zaczyna się od wiadomości użytkownika
  /* bez oceny po czynności urzędowej (płatność, wysyłka, zastrzeżenie) i w Widoku prostym; najwyżej raz na rozmowę.
     Natarczywe prośby o ocenę to najczęstsza skarga w recenzjach 1–2★ (docs/research/01 §3.1). */
  if(document.documentElement.classList.contains('tryb-prosty')||box.dataset.ocenaByla)return;
  if(ost.matches('.ui.ok')||tura.slice(pytanie).some(e=>e.matches('.ui.cc.done')))return;
  if(podpowiedzi)return;   // są podpowiedzi następnego kroku: rozmowa trwa, ocena przyjdzie na jej końcu
  if(typeof pending!=='undefined'&&pending)return;   // asystent czeka na odpowiedź (np. imię dziecka)
  if(ost.matches('.msg.bot')&&/\?\s*$/.test(trescWiadomosci(ost)))return;
  if(ost.dataset.ocenaZamknieta||ost.querySelector('.ocena')||(ost.nextElementSibling&&ost.nextElementSibling.matches('.ocena')))return;
  box.querySelectorAll('.ocena:not(.oceniona)').forEach(x=>x.remove());
  box.dataset.ocenaByla='1';
  if(ost.matches('.msg.bot')&&window.AsystentInfo&&window.AsystentInfo.rzadAkcji)window.AsystentInfo.rzadAkcji(ost).append(widzet());   // ten sam cichy rząd co źródła i czytanie
  else ost.after(widzet());
  if(typeof end==='function')end();
 }
 let czas=null;
 const poprzedni=onIdle;
 onIdle=function(){const w=poprzedni.apply(this,arguments);clearTimeout(czas);czas=setTimeout(sprawdz,450);return w};

 /* nowa wiadomość użytkownika: nieoceniona prośba o ocenę poprzedniej odpowiedzi jest już nieaktualna */
 const chat=document.getElementById('chat');
 if(chat)new MutationObserver(ms=>{
  if(ms.some(m=>[...m.addedNodes].some(n=>n.nodeType===1&&n.matches('.msg.user'))))
   chat.querySelectorAll('.ocena:not(.oceniona)').forEach(x=>x.remove());
 }).observe(chat,{childList:true,subtree:true});
})();
