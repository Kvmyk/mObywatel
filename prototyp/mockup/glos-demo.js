/* ---------- głos w trybie demo: rozpoznawanie mowy w przeglądarce (Web Speech API) ----------
   W trybie demo nie ma serwera z rozpoznawaniem mowy (/api/stt), więc słuchamy przez SpeechRecognition przeglądarki.
   Tekst pośredni widać na bieżąco w polu wiadomości. Gotowy tekst trafia do podglądu window.PodgladGlosu (Wyślij / Popraw / Odrzuć),
   więc nic nie wysyła się samo. Bez obsługi rozpoznawania mowy pokazujemy komunikat i niczego nie wysyłamy.
   W trybie AI mikrofon obsługuje agent.js (nagranie i /api/stt). API: window.GlosDemo.sluchaj(), .stop(), .dostepne */
(function(){
 const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
 const JEZYKI={pl:'pl-PL',en:'en-GB',uk:'uk-UA',de:'de-DE',fr:'fr-FR',es:'es-ES',it:'it-IT',pt:'pt-PT',nl:'nl-NL',cs:'cs-CZ',sk:'sk-SK',sl:'sl-SI',hu:'hu-HU',ro:'ro-RO',el:'el-GR',sv:'sv-SE'};
 const h=t=>String(t==null?'':t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 const pole=document.getElementById('prompt'),mic=document.getElementById('mic'),bar=document.querySelector('.composer .bar');
 const BLEDY={
  'not-allowed':'Brak dostępu do mikrofonu. Zezwól na mikrofon w ustawieniach przeglądarki.',
  'service-not-allowed':'Brak dostępu do mikrofonu. Zezwól na mikrofon w ustawieniach przeglądarki.',
  'audio-capture':'Nie znaleziono mikrofonu. Podłącz mikrofon albo napisz wiadomość.',
  'no-speech':'Nic nie było słychać. Dotknij mikrofonu i spróbuj jeszcze raz.',
  'network':'Rozpoznawanie mowy wymaga połączenia z internetem. Napisz albo wybierz podpowiedź.',
  'language-not-supported':'Rozpoznawanie mowy w tym języku nie działa w tej przeglądarce. Napisz albo wybierz podpowiedź.'
 };
 const BRAK='Rozpoznawanie mowy nie działa w tej przeglądarce. Napisz albo wybierz podpowiedź.';
 let rec=null;

 const skrzynka=()=>(typeof msgs!=='undefined'&&msgs)||document.getElementById('msgs');
 const naDol=()=>{if(typeof end==='function')end()};
 /* krótki komunikat w rozmowie (nie jest odpowiedzią asystenta, więc bez źródła i oceny) */
 function uwaga(tekst){
  if(typeof enterChat==='function')enterChat();
  const box=skrzynka();if(!box)return;
  box.querySelectorAll('.glos-uwaga').forEach(x=>x.remove());
  const p=document.createElement('p');p.className='glos-uwaga';p.setAttribute('role','status');p.textContent=tekst;   // tłumaczy i18n.js
  box.append(p);naDol();
 }

 /* podgląd rozpoznanego tekstu; jeśli inny moduł (a11y) zdefiniował już PodgladGlosu, używamy jego wersji */
 if(typeof window.PodgladGlosu!=='function'){
  let nr=0;
  window.PodgladGlosu=function(tekst,onSend){
   const box=skrzynka();if(!box||!tekst)return;
   box.querySelectorAll('.glos-podglad').forEach(x=>x.remove());
   const id='glosPodglad'+ ++nr;
   const c=document.createElement('div');
   c.className='ui glos-podglad';c.setAttribute('role','group');c.setAttribute('aria-labelledby',id);
   c.innerHTML=`<p class="gp-h" id="${id}">Rozpoznano</p><p class="gp-t"><span data-t="0">„${h(tekst)}”</span></p>
    <div class="gp-a"><button type="button" class="btn ghost" data-a="odrzuc">Odrzuć</button><button type="button" class="btn ghost" data-a="popraw">Popraw</button><button type="button" class="btn primary" data-a="wyslij">Wyślij</button></div>`;
   const zamknij=()=>c.remove();
   c.querySelector('[data-a="wyslij"]').onclick=()=>{zamknij();if(typeof onSend==='function')onSend(tekst)};
   c.querySelector('[data-a="popraw"]').onclick=()=>{zamknij();if(pole){pole.value=tekst;pole.focus();try{pole.setSelectionRange(tekst.length,tekst.length)}catch(e){}}};
   c.querySelector('[data-a="odrzuc"]').onclick=()=>{zamknij();if(pole){pole.value='';pole.focus()}};
   c.addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();c.querySelector('[data-a="odrzuc"]').click()}});
   box.append(c);naDol();
   requestAnimationFrame(()=>c.querySelector('[data-a="wyslij"]').focus({preventScroll:true}));
  };
 }

 function stanMikrofonu(slucha){
  if(bar){bar.classList.toggle('listening',slucha);bar.classList.toggle('glos-demo',slucha)}
  if(mic){mic.setAttribute('aria-pressed',String(slucha));mic.setAttribute('aria-label',slucha?'Zakończ słuchanie':'Powiedz')}
  if(pole){pole.placeholder=slucha?'Słucham…':'Co chcesz załatwić?';pole.classList.toggle('glos-tymczasowy',slucha)}
 }

 function sluchaj(){
  if(rec){rec.stop();return}   // drugie dotknięcie kończy słuchanie i pokazuje, co rozpoznano
  if(typeof enterChat==='function')enterChat();
  if(!SR){uwaga(BRAK);return}
  skrzynka()?.querySelectorAll('.glos-uwaga,.glos-podglad').forEach(x=>x.remove());
  const r=new SR();
  r.lang=JEZYKI[window.LANG]||'pl-PL';r.interimResults=true;r.continuous=false;r.maxAlternatives=1;
  let gotowe='',biezace='',blad=null;
  rec=r;
  r.onresult=e=>{
   gotowe='';biezace='';
   for(let i=0;i<e.results.length;i++){const x=e.results[i];if(x.isFinal)gotowe+=x[0].transcript;else biezace+=x[0].transcript}
   if(pole)pole.value=(gotowe+' '+biezace).replace(/\s+/g,' ').trim();
  };
  r.onerror=e=>{blad=e.error};
  r.onend=()=>{
   if(rec===r)rec=null;
   const porzuc=r._porzuc,tekst=(gotowe||biezace).replace(/\s+/g,' ').trim();
   stanMikrofonu(false);
   if(porzuc)return;
   if(pole)pole.value='';
   if(tekst){window.PodgladGlosu(tekst,t=>{if(typeof send==='function')send(t)});return}
   if(blad==='aborted')return;
   uwaga(BLEDY[blad]||(blad?'Nie udało się rozpoznać mowy. Spróbuj jeszcze raz albo napisz.':BLEDY['no-speech']));
  };
  stanMikrofonu(true);
  if(pole)pole.value='';
  try{r.start()}catch(e){rec=null;stanMikrofonu(false);uwaga(BRAK)}
 }
 function stop(porzuc){if(!rec)return;rec._porzuc=!!porzuc;try{porzuc?rec.abort():rec.stop()}catch(e){}}

 /* wysłanie z klawiatury w trakcie słuchania: wysyłamy to, co w polu, i porzucamy nasłuch */
 document.getElementById('composer')?.addEventListener('submit',()=>stop(true),true);
 /* asystent przeszedł do trybu demo (brak serwera albo błąd modelu): mikrofon słucha w przeglądarce */
 window.addEventListener('mob:tryb',()=>{if(window.AGENT_TRYB==='demo'&&mic)mic.onclick=()=>sluchaj()});
 window.addEventListener('pagehide',()=>stop(true));

 window.GlosDemo={sluchaj,stop,dostepne:!!SR};
})();
