/* ---------- „Porozmawiaj z konsultantem”: podsumowanie sprawy i kod rozmowy dla infolinii ----------
   Wzór: Bürokratt (Estonia) przekazuje rozmowę konsultantowi, GOV.UK Chat planuje przekazanie do urzędów.
   Podsumowanie bierze sprawę ze Stanu (stan.js): co, numer, etap, termin i następny krok, bez PESEL-u.
   Kod rozmowy jest krótki i bez liter, które łatwo pomylić przez telefon (0/O, 1/I). W pokazie nic nie jest wysyłane.
   API: window.Konsultant.pokaz(), .podsumowanie(); ekran window.Ekrany.konsultant (arkusz w rozmowie i lista w Ustawieniach). */
(function(){
 const INFOLINIA='42 253 54 74',INFOLINIA_TEL='+48422535474';
 const EMAIL='mobywatel-pomoc@coi.gov.pl';   // https://info.mobywatel.gov.pl/kontakt
 const ZNAKI='ABCDEFGHJKLMNPRSTUVWXYZ23456789';
 const ETAP={'do-zalatwienia':'Do załatwienia','w-toku':'W toku','zakonczona':'Zakończona'};
 const h=t=>String(t==null?'':t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 const rozmowa=()=>(typeof VIS!=='undefined'&&VIS)||null;

 function nowyKod(){
  let s='';
  try{crypto.getRandomValues(new Uint32Array(6)).forEach(x=>{s+=ZNAKI[x%ZNAKI.length]})}
  catch(e){for(let i=0;i<6;i++)s+=ZNAKI[Math.floor(Math.random()*ZNAKI.length)]}
  return s.slice(0,3)+'-'+s.slice(3);
 }
 /* jeden kod na rozmowę: ten sam przy ponownym otwarciu */
 function kod(){const c=rozmowa()||{};if(!c.kodRozmowy)c.kodRozmowy=nowyKod();return c.kodRozmowy}

 /* sprawa tej rozmowy: najpierw założona w trakcie rozmowy (najnowsza), potem pasująca do tematu rozmowy.
    Zaległych spraw z innych tematów nie podsuwamy, żeby konsultant nie dostał cudzego kontekstu. */
 const rdzenie=t=>(String(t||'').toLowerCase().replace(/ł/g,'l').normalize('NFD').replace(/[̀-ͯ]/g,'').match(/[a-z0-9]{5,}/g)||[]).map(w=>w.slice(0,5));
 function sprawa(){
  if(!window.Stan||typeof Stan.sprawy!=='function')return null;
  const c=rozmowa(),l=Stan.sprawy().filter(s=>!s.ukryta);
  if(!c||!l.length)return null;
  const nowe=c.poczatek?l.filter(s=>Date.parse(s.utworzono||'')>=c.poczatek-1000):[];
  if(nowe.length)return nowe.sort((a,b)=>Date.parse(b.utworzono)-Date.parse(a.utworzono))[0];
  const temat=new Set(rdzenie(c.title));
  return temat.size?l.find(s=>rdzenie(s.tytul).some(w=>temat.has(w)))||null:null;
 }
 /* początek rozmowy: pierwsza wiadomość użytkownika (sprawy dodane wcześniej należą do innych rozmów) */
 const chat=document.getElementById('chat');
 if(chat)new MutationObserver(ms=>{
  const c=rozmowa();if(!c||c.poczatek)return;
  if(ms.some(m=>[...m.addedNodes].some(n=>n.nodeType===1&&n.matches('.msg.user'))))c.poczatek=Date.now();
 }).observe(chat,{childList:true,subtree:true});
 function podsumowanie(){
  const c=rozmowa(),s=sprawa(),w=[];
  if(c&&c.title)w.push(['Temat rozmowy',c.title]);
  if(s){
   w.push(['Sprawa',s.tytul]);
   w.push(['Numer',s.numer||'jeszcze bez numeru']);
   w.push(['Etap',ETAP[s.status]||s.status||'']);
   if(s.termin)w.push(['Termin',Stan.pl(s.termin)]);
   if(s.nastepnyKrok)w.push(['Następny krok',s.nastepnyKrok]);
  }
  return {kod:kod(),wiersze:w,sprawa:s};
 }

 async function kopiuj(tekst){
  try{if(navigator.clipboard&&window.isSecureContext){await navigator.clipboard.writeText(tekst);return true}}catch(e){}
  const t=document.createElement('textarea');t.value=tekst;t.setAttribute('readonly','');t.style.position='fixed';t.style.opacity='0';
  document.body.append(t);t.select();let ok=false;try{ok=document.execCommand('copy')}catch(e){}t.remove();return ok;
 }

 function render(el){
  const p=podsumowanie();
  el.innerHTML=`<div class="ks">
   <p>Na infolinii odbierze człowiek. Podaj kod rozmowy, a konsultant zobaczy podsumowanie sprawy i nie trzeba będzie opowiadać wszystkiego od nowa.</p>
   <div class="ks-kod" role="group" aria-labelledby="ksKodL"><span class="ks-kl" id="ksKodL">Kod rozmowy</span><b data-t="0">${h(p.kod)}</b></div>
   <div class="ui ks-karta"><div class="hd"><div class="tt">Podsumowanie sprawy</div></div>
    ${p.wiersze.length?`<div class="rows">${p.wiersze.map(([k,v])=>`<div class="row"><span>${h(k)}</span><b>${h(v)}</b></div>`).join('')}</div>`:''}
    ${p.sprawa?'':`<p class="note">${p.wiersze.length?'W tej rozmowie nie ma jeszcze złożonej sprawy. Konsultant zobaczy temat rozmowy.':'Rozmowa jeszcze się nie zaczęła. Konsultant zobaczy tylko kod.'}</p>`}</div>
   <div class="ks-akcje"><button type="button" class="ai-btn ghost" data-a="kopiuj" aria-label="Kopiuj kod i podsumowanie">Kopiuj kod</button><a class="ai-btn primary" href="tel:${INFOLINIA_TEL}"><span>Zadzwoń</span> <span data-t="0">${INFOLINIA}</span></a></div>
   <p class="ks-stan" role="status"></p>
   <h3>Napisz do pomocy mObywatela</h3>
   <p class="ks-email"><a href="mailto:${EMAIL}" data-t="0">${EMAIL}</a></p>
   <p>Link otwiera program pocztowy. Jeśli chcesz dołączyć podsumowanie, skopiuj je, sprawdź i wklej do wiadomości. Usuń dane osobowe przed wysłaniem.</p>
   <p class="ai-small">W prawdziwej usłudze konsultant po podaniu kodu zobaczy to podsumowanie. W tym pokazie kod jest przykładowy i nic nie jest wysyłane. Podsumowanie nie zawiera numeru PESEL.</p>
  </div>`;
  const stan=el.querySelector('.ks-stan');
  el.querySelector('[data-a="kopiuj"]').onclick=async()=>{
   const linie=[el.querySelector('.ks-kl').textContent+': '+p.kod].concat([...el.querySelectorAll('.ks-karta .row')].map(r=>r.children[0].textContent+': '+r.children[1].textContent));
   const ok=await kopiuj(linie.join('\n'));
   stan.textContent=ok?'Skopiowano podsumowanie i kod rozmowy.':'Nie udało się skopiować. Zapisz kod rozmowy widoczny powyżej.';
  };
 }

 window.Ekrany=window.Ekrany||{};
 window.Ekrany.konsultant={tytul:'Porozmawiaj z konsultantem',opis:'Podsumowanie sprawy i kod rozmowy dla infolinii',render};
 function pokaz(){
  if(window.AsystentInfo&&typeof window.AsystentInfo.pokazEkran==='function')window.AsystentInfo.pokazEkran('konsultant');
  else if(typeof window.otworzEkran==='function')window.otworzEkran('konsultant');
 }
 window.Konsultant={pokaz,podsumowanie,INFOLINIA};
})();
