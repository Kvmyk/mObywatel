/* ---------- przejrzysty asystent: etykieta „Asystent AI”, wprowadzenie w 3 krokach, ekran „Co potrafię”, źródło pod odpowiedzią, Pomoc ----------
   AI Act art. 50 (od 2.08.2026): od pierwszej rozmowy jasno i dostępnie mówimy, że to AI
   (https://digital-strategy.ec.europa.eu/en/faqs/transparency-obligations-under-article-50-ai-act).
   Wzór: onboarding GOV.UK Chat w 3 ekranach (https://insidegovuk.blog.gov.uk/2026/08/19/designing-gov-uk-chat-for-the-gov-uk-app/).
   Działa z serwerem i bez niego (tryb demo). Zależności opcjonalne: window.AGENT_INFO (agent.js), window.Ekrany/otworzEkran (ux1). */
(function(){
 const q=s=>document.querySelector(s);
 const app=q('#app'),chat=q('#chat');if(!app||!chat)return;
 /* infolinia mObywatela 42 253 54 74: https://www.coi.gov.pl/kontakt (sekcja „Numery infolinii”), sprawdzone 21.11.2026 */
 const INFOLINIA='42 253 54 74',INFOLINIA_TEL='+48422535474';
 const KLUCZ_INTRO='mob.asystentIntro';
 const esc=t=>String(t==null?'':t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 const dzis=()=>new Date().toLocaleDateString('pl-PL',{day:'2-digit',month:'2-digit',year:'numeric'});
 const ikona='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3.5l1.9 4.6 4.6 1.9-4.6 1.9L12 16.5l-1.9-4.6L5.5 10l4.6-1.9z"/><path d="M18.5 15.5l.8 1.9 1.9.8-1.9.8-.8 1.9-.8-1.9-1.9-.8 1.9-.8z"/></svg>';

 /* tryb: 'ai' gdy odpowiada model przez serwer, 'demo' gdy gotowe scenariusze */
 const tryb=()=>window.AGENT_TRYB||(app.dataset.agent==='1'?'ai':'demo');
 /* polski model z /api/health (model_pl) albo z nazwy modelu */
 function modelPl(){const i=window.AGENT_INFO||{};if(i.model_pl)return i.model_pl;const m=String(i.model||'').toLowerCase();return /bielik/.test(m)?'Bielik':/pllum/.test(m)?'PLLuM':''}
 function opisModelu(){const i=window.AGENT_INFO||{},pl=modelPl();
  if(tryb()!=='ai')return '';
  if(pl)return pl+(i.wiedza_model_pl&&i.wiedza_model_pl!==pl?' (odpowiedzi z gov.pl: '+i.wiedza_model_pl+')':'');
  return i.model?String(i.model):'model językowy'}

 /* ---------- pasek nad rozmową: Asystent AI · tryb · Pomoc ---------- */
 const bar=document.createElement('div');bar.className='ai-bar';bar.setAttribute('role','group');bar.setAttribute('aria-label','Asystent');
 bar.innerHTML=`<button type="button" class="ai-badge" aria-haspopup="dialog">${ikona}<span>Asystent AI</span></button><span class="ai-tryb" aria-live="polite"></span><span class="ai-sp"></span><button type="button" class="ai-pomoc" aria-haspopup="dialog"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M9.6 9.4a2.5 2.5 0 1 1 3.6 2.3c-.8.4-1.2 1-1.2 1.8v.4M12 16.8h.01"/></svg><span>Pomoc</span></button>`;
 chat.insertBefore(bar,chat.firstChild);
 function odswiezPasek(){
  const t=bar.querySelector('.ai-tryb');
  if(tryb()==='ai'){const m=opisModelu();t.textContent=m?'Odpowiada: '+m:'';t.className='ai-tryb ai'}
  else{t.textContent='Tryb demo';t.className='ai-tryb demo'}
  t.title=tryb()==='demo'?'Gotowe scenariusze i fikcyjne dane. '+(window.AGENT_POWOD||''):'';
  t.setAttribute('aria-label',tryb()==='demo'?'Tryb demo: gotowe scenariusze i fikcyjne dane':t.textContent);
 }
 odswiezPasek();
 window.addEventListener('mob:tryb',odswiezPasek);
 bar.querySelector('.ai-badge').onclick=()=>pokazInfo();
 bar.querySelector('.ai-pomoc').onclick=()=>pokazPomoc();

 /* ---------- arkusz (okno dialogowe) wewnątrz telefonu ---------- */
 let otwarty=null;
 function arkusz(tytul,html,podepnij){
  zamknij();
  const powrot=document.activeElement;
  const s=document.createElement('div');s.className='ai-sheet';
  s.innerHTML=`<div class="ai-scrim"></div><div class="ai-panel" role="dialog" aria-modal="true" aria-labelledby="aiSheetH"><div class="ai-ph"><h2 id="aiSheetH">${esc(tytul)}</h2><button type="button" class="ai-x" aria-label="Zamknij"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg></button></div><div class="ai-pb">${html}</div></div>`;
  app.append(s);otwarty={s,powrot};
  s.querySelector('.ai-scrim').onclick=zamknij;s.querySelector('.ai-x').onclick=zamknij;
  if(podepnij)podepnij(s.querySelector('.ai-pb'));
  requestAnimationFrame(()=>{s.classList.add('on');const f=s.querySelector('.ai-pb button,.ai-pb a')||s.querySelector('.ai-x');f&&f.focus()});
  return s;
 }
 function zamknij(){if(!otwarty)return;const {s,powrot}=otwarty;otwarty=null;s.remove();if(powrot&&powrot.focus)try{powrot.focus()}catch(e){}}
 document.addEventListener('keydown',e=>{
  if(!otwarty)return;
  if(e.key==='Escape'){e.stopPropagation();zamknij();return}
  if(e.key==='Tab'){const f=[...otwarty.s.querySelectorAll('button,a[href],input')].filter(x=>!x.disabled&&x.offsetParent);if(!f.length)return;const a=f[0],z=f[f.length-1];
   if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}}
 },true);

 /* ---------- treści ---------- */
 function tekstDane(){
  if(tryb()==='ai'){const i=window.AGENT_INFO||{},pl=modelPl();
   return 'Ta wersja wysyła treść rozmowy do modelu językowego'+(pl?' '+pl:'')+(i.provider&&i.provider!=='zgodny'?' (dostawca: '+esc(i.provider)+')':'')+'. '+
    (i.anonimizacja?'Numery PESEL, dowodów, telefonów i kont zamieniamy na znaczniki, zanim zobaczy je model. ':'')+
    'Serwer pokazu zapisuje dziennik rozmów. Nie wpisuj haseł ani danych innych osób bez ich zgody.'}
  return 'W tym pokazie rozmowa zostaje w Twoim telefonie, a osoby i dane są zmyślone. W prawdziwej usłudze treść rozmowy trafiałaby do modelu językowego na serwerach państwowych (np. Bielik albo PLLuM), a numery PESEL i dokumentów byłyby zamieniane na znaczniki, zanim zobaczy je model. Nie wpisuj haseł ani danych innych osób bez ich zgody.'}
 function htmlInfo(){
  return `<p class="ai-lead">To program sztucznej inteligencji, a nie urzędnik.${tryb()==='demo'?' <b>Teraz działa tryb demo</b>: odpowiadają gotowe scenariusze, a nie model.':''}</p>
   <h3>Co potrafię</h3><ul class="ai-list ok"><li>pokazać Twoje dokumenty i terminy (dowód, OC, badanie, podatki),</li><li>wyjaśnić prostymi słowami pismo z urzędu,</li><li>przygotować wniosek albo płatność, którą sam${typeof OS!=='undefined'&&OS.plec==='K'?'a':''} potwierdzasz na karcie,</li><li>podpowiedzieć, gdzie załatwić sprawę, której nie ma w aplikacji.</li></ul>
   <h3>Czego nie zrobię</h3><ul class="ai-list no"><li>nie wydam decyzji: decyduje zawsze urząd (np. ZUS, gmina, USC),</li><li>nie udzielę porady prawnej ani nie zinterpretuję przepisów,</li><li>niczego nie wyślę bez Twojego potwierdzenia,</li><li>nie zastąpię lekarza, prawnika ani urzędnika.</li></ul>
   <h3>Mogę się pomylić</h3><p>Pod odpowiedzią pokazuję źródło (rejestr albo urząd) i datę danych. Ważne sprawy sprawdź w źródle albo zadzwoń na infolinię mObywatela: <a href="tel:${INFOLINIA_TEL}">${INFOLINIA}</a>.</p>
   <h3>Twoje dane w rozmowie</h3><p>${tekstDane()}</p>
   <p class="ai-small">Informujemy o tym zgodnie z art. 50 rozporządzenia o sztucznej inteligencji (AI Act).</p>
   <button type="button" class="ai-btn ghost" data-a="intro">Pokaż wprowadzenie jeszcze raz</button>`}
 function podepnijInfo(el){const b=el.querySelector('[data-a="intro"]');if(b)b.onclick=()=>{zamknij();pokazIntro(true)}}
 function pokazInfo(){arkusz('Co potrafi asystent AI',htmlInfo(),podepnijInfo)}

 function htmlPomoc(){const urz=(typeof OS!=='undefined'&&OS.urzad)||'urząd gminy';
  return `<a class="ai-row" href="tel:${INFOLINIA_TEL}"><b>Zadzwoń na infolinię mObywatela</b><small>${INFOLINIA}, odbierze człowiek</small></a>
   <div class="ai-row"><b>Załatw w urzędzie</b><small>Każdą sprawę z aplikacji możesz załatwić też osobiście. Twój urząd: ${esc(urz)}.</small></div>
   ${window.Ekrany&&window.Ekrany.bliscy?'<button type="button" class="ai-row" data-a="bliscy"><b>Pomoc bliskiej osoby</b><small>Upoważnij kogoś do konkretnej sprawy, bez podawania hasła</small></button>':''}
   <button type="button" class="ai-row" data-a="info"><b>Co potrafi asystent AI</b><small>Czego nie zrobi i dokąd idą dane rozmowy</small></button>`}
 function pokazPomoc(){arkusz('Pomoc',htmlPomoc(),el=>{
  const b=el.querySelector('[data-a="bliscy"]');if(b)b.onclick=()=>{zamknij();pokazEkran('bliscy')};
  el.querySelector('[data-a="info"]').onclick=()=>{zamknij();pokazInfo()};
 })}
 /* ekran z rejestru Ekrany pokazany w arkuszu, bez wychodzenia z rozmowy */
 function pokazEkran(id){const E=window.Ekrany&&window.Ekrany[id];if(!E)return;arkusz(E.tytul,'',el=>E.render(el))}

 /* ---------- wprowadzenie w 3 krokach (raz, przy pierwszej rozmowie) ---------- */
 const KROKI=[
  {h:'Rozmawiasz z asystentem AI',p:'To program sztucznej inteligencji, a nie urzędnik. Sprawdzę Twoje dokumenty i terminy, wyjaśnię pismo i przygotuję wniosek. Nie wydam decyzji i nie udzielę porady prawnej: decyduje zawsze urząd.'},
  {h:'Mogę się pomylić',p:'Pod każdą odpowiedzią pokazuję, skąd mam informację i z jakiego dnia są dane. Ważne sprawy sprawdź w źródle albo zadzwoń na infolinię '+INFOLINIA+'. Nic nie wyślę, dopóki nie potwierdzisz na karcie.'},
  {h:'Twoje dane w rozmowie',p:null}
 ];
 function pokazIntro(sila){
  let i=0;
  const s=arkusz('Asystent AI: zanim zaczniesz','',null);s.classList.add('intro');
  const pb=s.querySelector('.ai-pb');
  const rysuj=()=>{const k=KROKI[i];
   pb.innerHTML=`<p class="ai-step" aria-live="polite">Krok ${i+1} z ${KROKI.length}</p><h3 class="ai-h">${esc(k.h)}</h3><p>${k.p?esc(k.p):tekstDane()}</p>
    <div class="ai-nav">${i?'<button type="button" class="ai-btn ghost" data-a="w">Wstecz</button>':''}<button type="button" class="ai-btn primary" data-a="d">${i<KROKI.length-1?'Dalej':'Rozumiem'}</button></div>`;
   const w=pb.querySelector('[data-a="w"]');if(w)w.onclick=()=>{i--;rysuj()};
   const d=pb.querySelector('[data-a="d"]');d.onclick=()=>{if(i<KROKI.length-1){i++;rysuj()}else{try{localStorage.setItem(KLUCZ_INTRO,'1')}catch(e){}zamknij()}};
   d.focus();
  };
  rysuj();
 }
 function introWidziane(){try{return !!localStorage.getItem(KLUCZ_INTRO)}catch(e){return true}}
 new MutationObserver(()=>{
  if(app.classList.contains('chatting')&&!introWidziane()&&!otwarty&&!window.FAST&&!/intro=0/.test(location.search))setTimeout(()=>{if(!otwarty&&!introWidziane())pokazIntro()},350);
 }).observe(app,{attributes:true,attributeFilter:['class']});

 /* ---------- źródło i data danych pod odpowiedzią ---------- */
 function opisz(n){
  if(!(n instanceof HTMLElement))return;
  const msgs=n.matches('.msg.bot')?[n]:[...n.querySelectorAll?n.querySelectorAll('.msg.bot'):[]];
  msgs.forEach(m=>{if(m.querySelector('.ai-src'))return;
   const zr=window.ZRODLO_ODP,m2=opisModelu();
   const d=document.createElement('span');d.className='ai-src';
   d.textContent=(tryb()==='ai'?'Asystent AI'+(m2?' · odpowiada: '+m2:''):'Asystent AI (demo)')+' · źródło: '+(zr||'informacje z gov.pl i info.mobywatel.gov.pl')+' · stan na '+dzis();
   m.append(d)});
  const karty=n.matches('.ui')?[n]:[...n.querySelectorAll?n.querySelectorAll('.ui'):[]];
  karty.forEach(k=>{const s=k.querySelector('.src');if(!s||s.dataset.data)return;s.dataset.data='1';
   if(!/stan na|godz\.|\d{2}\.\d{2}/.test(s.textContent))s.append(document.createTextNode(', stan na '+dzis()))});
 }
 new MutationObserver(ms=>ms.forEach(m=>m.addedNodes.forEach(opisz))).observe(chat,{childList:true,subtree:true});

 /* ---------- rejestr ekranów (ux1 pokazuje je w zakładce Moje dane) ---------- */
 window.Ekrany=window.Ekrany||{};
 window.Ekrany['asystent-info']={tytul:'Co potrafi asystent AI',opis:'Co załatwi, czego nie zrobi i dokąd idą dane rozmowy',render(el){el.innerHTML='<div class="ai-pb">'+htmlInfo()+'</div>';podepnijInfo(el)}};

 window.AsystentInfo={pokazInfo,pokazPomoc,pokazIntro,pokazEkran,zamknij,odswiezPasek,INFOLINIA};
})();
