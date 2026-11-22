/* ---------- „Przeczytaj na głos” pod każdą odpowiedzią asystenta i kartą ----------
   Dla osób, którym łatwiej słuchać niż czytać (39% dorosłych ma trudności z rozumieniem tekstu, seniorzy, słabowidzący).
   Tryb AI z lektorem na serwerze: /api/tts (ten sam głos co w rozmowie głosowej). Tryb demo: speechSynthesis przeglądarki.
   Ponowne dotknięcie zatrzymuje czytanie. W Widoku prostym przycisk jest większy (asystent-plus.css). */
(function(){
 const chat=document.getElementById('chat');if(!chat)return;
 const JEZYKI={pl:'pl-PL',en:'en-GB',uk:'uk-UA',de:'de-DE',fr:'fr-FR',es:'es-ES',it:'it-IT',pt:'pt-PT',nl:'nl-NL',cs:'cs-CZ',sk:'sk-SK',sl:'sl-SI',hu:'hu-HU',ro:'ro-RO',el:'el-GR',sv:'sv-SE'};
 const synteza='speechSynthesis' in window&&typeof SpeechSynthesisUtterance!=='undefined';
 const lektor=()=>window.AGENT_TRYB==='ai'&&!!(window.AGENT_INFO&&window.AGENT_INFO.tts);
 const IKONA='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/></svg>';
 const STOP='<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6.5" y="6.5" width="11" height="11" rx="2"/></svg>';
 const POMIN='.glos-podglad,.ocena,.ks-karta';
 let gra=null;

 function ustaw(b,czyta){
  if(!b)return;
  b.setAttribute('aria-pressed',String(czyta));b.classList.toggle('czyta',czyta);
  b.innerHTML=(czyta?STOP:IKONA)+`<span>${czyta?'Zatrzymaj':'Posłuchaj'}</span>`;   // krótko, żeby zmieścić się w jednym wierszu ze „Sprawdź tę odpowiedź”
 }
 function zatrzymaj(){
  const g=gra;gra=null;if(!g)return;
  if(g.audio){try{g.audio.pause()}catch(e){}URL.revokeObjectURL(g.url)}
  if(g.utt){try{speechSynthesis.cancel()}catch(e){}}
  ustaw(g.b,false);
 }

 /* tekst do przeczytania: wiadomość bez dopisków albo karta (tytuł, treść, wiersze „etykieta: wartość”, uwagi) */
 const czysty=el=>{if(!el)return '';const k=el.cloneNode(true);k.querySelectorAll('.czytaj,.ai-src,button,svg').forEach(x=>x.remove());return k.textContent.replace(/\s+/g,' ').trim()};
 const zdanie=t=>t&&!/[.!?:]$/.test(t)?t+'.':t;
 function tekst(el){
  if(el.matches('.msg'))return czysty(el);
  const cz=[];
  el.querySelectorAll(':scope > .hd .tt, .cc-sum, .cc-status, .cc-eff, .cc-terms, .body, .flag').forEach(x=>cz.push(zdanie(czysty(x))));
  el.querySelectorAll('.row').forEach(r=>{const [k,v]=r.children;if(k&&v)cz.push(zdanie(czysty(k)+': '+czysty(v)))});
  el.querySelectorAll('.note').forEach(x=>cz.push(zdanie(czysty(x))));
  return [...new Set(cz.filter(Boolean))].join(' ');
 }

 async function czytaj(b,el){
  if(gra&&gra.b===b){zatrzymaj();return}
  zatrzymaj();
  const t=tekst(el);if(!t)return;
  const g=gra={b};ustaw(b,true);
  if(lektor()){
   try{
    const r=await fetch('/api/tts',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text:t,lang:window.LANG||'pl'})});
    if(!r.ok)throw new Error('tts '+r.status);
    const blob=await r.blob();if(gra!==g)return;
    g.url=URL.createObjectURL(blob);g.audio=new Audio(g.url);
    g.audio.onended=()=>{if(gra===g)zatrzymaj()};
    await g.audio.play();return;
   }catch(e){if(gra!==g)return;g.audio=null}   // lektor niedostępny: czyta przeglądarka
  }
  if(synteza){
   const u=new SpeechSynthesisUtterance(t),L=window.LANG||'pl';
   u.lang=JEZYKI[L]||'pl-PL';
   const v=speechSynthesis.getVoices().find(x=>x.lang&&x.lang.toLowerCase().startsWith(L));if(v)u.voice=v;
   if(document.documentElement.classList.contains('tryb-prosty'))u.rate=.9;   // Widok prosty: trochę wolniej
   u.onend=u.onerror=()=>{if(gra===g)zatrzymaj()};
   g.utt=u;try{speechSynthesis.cancel()}catch(e){}speechSynthesis.speak(u);return;
  }
  zatrzymaj();
  b.insertAdjacentHTML('afterend','<span class="czytaj-brak" role="status">Czytanie na głos nie działa w tej przeglądarce.</span>');
 }

 function dodaj(el){
  if(!(el instanceof HTMLElement)||!el.matches('.msg.bot,.ui')||el.matches(POMIN)||el.querySelector(':scope > .czytaj'))return;
  if(el.closest('.empty'))return;
  const b=document.createElement('button');b.type='button';b.className='czytaj';ustaw(b,false);
  b.onclick=e=>{e.stopPropagation();czytaj(b,el)};
  el.append(b);
 }
 new MutationObserver(ms=>ms.forEach(m=>m.addedNodes.forEach(n=>{
  if(!(n instanceof HTMLElement))return;
  if(n.matches('.ai-zrodla')){   // źródła z serwera przychodzą po dymku: „Posłuchaj” idzie za nie, do tego samego wiersza
   const b=n.parentElement&&n.parentElement.querySelector(':scope > .czytaj');
   if(b&&(b.compareDocumentPosition(n)&Node.DOCUMENT_POSITION_FOLLOWING))n.after(b);
   return;
  }
  dodaj(n);
  if(!n.matches('.msg,.ui'))n.querySelectorAll&&n.querySelectorAll('.msg.bot,.ui').forEach(dodaj);
 }))).observe(chat,{childList:true,subtree:true});

 /* zamknięcie rozmowy, rozmowa głosowa albo wyjście ze strony kończą czytanie */
 const app=document.getElementById('app');
 if(app)new MutationObserver(()=>{if(gra&&(!app.classList.contains('chatting')||app.classList.contains('voicing')))zatrzymaj()}).observe(app,{attributes:true,attributeFilter:['class']});
 window.addEventListener('pagehide',zatrzymaj);
 window.CzytajNaGlos={zatrzymaj};
})();
