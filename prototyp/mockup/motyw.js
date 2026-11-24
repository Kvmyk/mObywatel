/* ---------- motyw.js: wybór motywu (Jak w systemie / Jasny / Ciemny) ----------
   Ładowany w <head> zaraz po arkuszach, więc motyw jest ustawiony przed pierwszym rysowaniem (bez mignięcia).
   Ręczny wybór ustawia data-theme="light|dark" na <html>; bloki ciemnego motywu w arkuszach reagują na to atrybutowo.
   Wybór dotyczy urządzenia, nie osoby z pokazu, więc leży w zwykłym localStorage (nie w Stan).
   Publiczne API: Motyw.ustaw('system'|'light'|'dark'), Motyw.wybor(), ekran window.Ekrany.wyglad. */
(function(){
 const K='mob-motyw',root=document.documentElement,OPCJE=['system','light','dark'];
 const systemCiemny=matchMedia('(prefers-color-scheme: dark)');
 let wybor='system';
 try{const v=localStorage.getItem(K);if(OPCJE.indexOf(v)>=0)wybor=v}catch(e){}
 const ciemny=()=>wybor==='dark'||(wybor==='system'&&systemCiemny.matches);
 function zastosuj(){
  if(wybor==='system')root.removeAttribute('data-theme');else root.setAttribute('data-theme',wybor);
  // pasek przeglądarki na telefonie w kolorze tła aplikacji
  const m=document.querySelector('meta[name="theme-color"]');
  if(m)m.setAttribute('content',ciemny()?'#14161b':'#f2f3f7');
 }
 function ustaw(v){
  if(OPCJE.indexOf(v)<0)v='system';
  wybor=v;
  try{if(v==='system')localStorage.removeItem(K);else localStorage.setItem(K,v)}catch(e){}
  zastosuj();
  if(typeof window.layout==='function')requestAnimationFrame(()=>{try{window.layout()}catch(e){}});
 }
 zastosuj();
 systemCiemny.addEventListener?.('change',()=>{if(wybor==='system')zastosuj();odswiezOpis()});
 window.Motyw={ustaw,wybor:()=>wybor,ciemny};

 /* ---------- ekran „Wygląd” w Ustawieniach ---------- */
 const NAZWY={system:'Jak w systemie',light:'Jasny',dark:'Ciemny'};
 let opisSystemu=null;
 function odswiezOpis(){if(opisSystemu?.isConnected)opisSystemu.textContent='Teraz: '+(systemCiemny.matches?'ciemny':'jasny')+'. Zmienia się razem z ustawieniem telefonu.'}
 window.Ekrany=window.Ekrany||{};
 window.Ekrany.wyglad={
  tytul:'Wygląd',
  opis:'Jasny lub ciemny motyw aplikacji',
  render(el){
   const ids={system:'wy-system',light:'wy-light',dark:'wy-dark'};
   el.innerHTML=`<fieldset class="wy">
    <legend class="kat-h">Motyw</legend>
    ${OPCJE.map(v=>`<label class="wy-o" for="${ids[v]}">
      <input type="radio" name="wy-motyw" id="${ids[v]}" value="${v}"${v===wybor?' checked':''}>
      <span class="wy-podglad wy-${v}" aria-hidden="true"><i></i><i></i><i></i></span>
      <span class="wy-t"><b>${NAZWY[v]}</b>${v==='system'?'<small class="wy-sys"></small>':''}</span>
     </label>`).join('')}
   </fieldset>
   <p class="dn-stopka">Ciemny motyw bywa wygodniejszy wieczorem i przy wrażliwości na światło, jasny w słońcu. Wybór zapamiętujemy na tym urządzeniu.</p>`;
   opisSystemu=el.querySelector('.wy-sys');odswiezOpis();
   el.querySelectorAll('input[name="wy-motyw"]').forEach(i=>i.addEventListener('change',()=>{if(i.checked)ustaw(i.value)}));
  }
 };
})();
