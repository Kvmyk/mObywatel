/* ---------- Pomoc bliskiej osobie: upoważnienie z zakresem i terminem, „Działasz jako: mama”, dziennik czynności, cofnięcie ----------
   Wzór: DigiD Machtigen (upoważnienie do konkretnej sprawy na określony czas, bez podawania hasła): https://www.digid.nl/aanvragen-en-activeren/machtigen
   Dane podopiecznych: OS.podopieczni (osoby.js). Stan zapisujemy przez window.Stan (stan.js, ux1) albo w localStorage. */
(function(){
 if(typeof OS==='undefined')return;
 const app=document.getElementById('app'),chat=document.getElementById('chat');
 const esc=t=>String(t==null?'':t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 const ZAKRESY={recepty:'Recepty i skierowania',zus:'Sprawy w ZUS',pisma:'Pisma z urzędów'};
 const KLUCZ='bliscy';
 const teraz=()=>new Date().toLocaleString('pl-PL',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'});
 const dzisData=()=>new Date().toLocaleDateString('pl-PL',{day:'2-digit',month:'2-digit',year:'numeric'});
 const dodajDni=n=>{const d=new Date();d.setDate(d.getDate()+n);return d.toLocaleDateString('pl-PL',{day:'2-digit',month:'2-digit',year:'numeric'})};

 /* ---------- stan ---------- */
 function wczytaj(){
  let s=null;
  try{s=window.Stan&&typeof window.Stan.get==='function'?window.Stan.get(KLUCZ):JSON.parse(localStorage.getItem('mob.'+OS.id+'.'+KLUCZ)||'null')}catch(e){}
  if(s&&s.otrzymane)return s;
  // start pokazu: Ewa ma od mamy upoważnienie do recept i spraw w ZUS na pół roku
  const otrzymane=(OS.podopieczni||[]).map(p=>({id:p.id,od:p.imie+' '+p.nazwisko,relacja:p.relacja,zakres:['recepty','zus'],do:dodajDni(150),aktywne:true,
   log:[{czas:dodajDni(-30)+', 10:12',co:'Upoważnienie od '+p.imie+' '+p.nazwisko+': recepty i ZUS, do '+dodajDni(150)}]}));
  return {otrzymane,dane:[]};
 }
 let ST=wczytaj();
 function zapisz(){try{if(window.Stan&&typeof window.Stan.set==='function')window.Stan.set(KLUCZ,ST);else localStorage.setItem('mob.'+OS.id+'.'+KLUCZ,JSON.stringify(ST))}catch(e){}odswiez()}
 const podopieczny=id=>(OS.podopieczni||[]).find(p=>p.id===id);
 const upowaznienie=id=>ST.otrzymane.find(u=>u.id===id);
 /* ukryty kontekst dla asystenta AI (agent.js, startTopic): kogo i w jakim zakresie dotyczy upoważnienie */
 function kontekstBliskiej(id){
  const p=podopieczny(id),u=upowaznienie(id);if(!p||!u)return '';
  return 'Ekran „Pomoc bliskiej osobie”. Użytkownik działa w imieniu: '+p.relacja+' ('+p.imie+' '+p.nazwisko+'). Upoważnienie '+(u.aktywne?'aktywne':'nieaktywne')+', zakres: '+u.zakres.map(z=>ZAKRESY[z]).join(', ')+', do '+u.do+'. Pracuj tylko w tym zakresie i zaznacz, że działa w imieniu bliskiej osoby.';
 }
 function wpis(u,co){u.log.unshift({czas:teraz(),co});u.log=u.log.slice(0,30)}

 /* ---------- kontekst „Działasz jako” ---------- */
 let JAKO=null;
 const ctx=document.createElement('div');ctx.className='bl-ctx';ctx.setAttribute('role','status');
 if(chat){const bar=chat.querySelector('.ai-bar');chat.insertBefore(ctx,bar?bar.nextSibling:chat.firstChild)}
 function ustawJako(id){
  JAKO=id;const p=id&&podopieczny(id);
  app&&app.classList.toggle('jako',!!p);
  if(!p){ctx.classList.remove('on');ctx.innerHTML='';return}
  ctx.innerHTML=`<span>Działasz jako: ${esc(p.relacja)} (${esc(p.imie+' '+p.nazwisko)})</span><button type="button">Wróć do siebie</button>`;
  ctx.querySelector('button').onclick=()=>{const u=upowaznienie(id);if(u){wpis(u,'Koniec działania w imieniu: '+p.relacja);zapisz()}ustawJako(null)};
  ctx.classList.add('on');
 }
 // Własne sprawy kończą działanie w cudzym imieniu. Akcje z upoważnienia
 // włączają je ponownie po sprawdzeniu zakresu w wCzacie.
 if(OS.podopieczni?.length){
  const nowa=newConv,przelacz=switchTo,wiadomosc=addUser,wyslij=send,potwierdzenie=confirmCard;
  newConv=function(){if(JAKO)ustawJako(null);return nowa()};
  switchTo=function(c){if(JAKO&&c!==VIS)ustawJako(null);return przelacz(c)};
  addUser=function(t){if(JAKO)ustawJako(null);return wiadomosc(t)};
  send=function(t){
   if(!JAKO||!t)return wyslij(t);
   const polecenie=norm(t).trim().replace(/[.!?]+$/,'');
   const zakres=polecenie==='recepty'?'recepty':polecenie==='sprawy w zus'?'zus':null;
   if(!zakres)return wyslij(t);
   const id=JAKO;
   enterChat();act(()=>{addUser(t);wCzacie(zakres,id)});
  };
  confirmCard=function(karta){
   const u=WR===VIS&&JAKO&&upowaznienie(JAKO);
   if(!u?.aktywne)return potwierdzenie(karta);
   const opis=karta.streszczenie||((karta.title||karta.label||'Potwierdź').replace(/[.!?]$/,'')+'.');
   return potwierdzenie({...karta,streszczenie:opis+' · w imieniu: '+esc(u.od)});
  };
 }

 /* ---------- ekran „Pomoc bliskiej osobie” ---------- */
 let EL=null;
 function render(el){EL=el;el.innerHTML=html();podepnij(el)}
 function odswiez(){if(EL&&EL.isConnected)render(EL)}
 function html(){
  const otrz=ST.otrzymane.map(u=>{const p=podopieczny(u.id)||{};
   return `<div class="bl-card"><h3>${esc(u.od)}${u.relacja?' ('+esc(u.relacja)+')':''}</h3>
    <p class="ai-small">${u.aktywne?'Upoważnił'+(p.plec==='K'?'a':'')+' Cię do spraw poniżej, do '+esc(u.do)+'. Nie znasz '+(p.plec==='K'?'jej':'jego')+' hasła i nie musisz.':'Upoważnienie cofnięte. Nie możesz już działać w '+(p.plec==='K'?'jej':'jego')+' imieniu.'}</p>
    <div class="bl-meta">${Object.keys(ZAKRESY).map(z=>`<span class="bl-tag${u.aktywne&&u.zakres.includes(z)?'':' off'}">${u.zakres.includes(z)?'✓ ':'✕ '}${ZAKRESY[z]}</span>`).join('')}</div>
    ${u.aktywne?`<button type="button" class="ai-btn primary" data-a="jako" data-id="${u.id}">Działaj jako: ${esc(u.relacja)}</button>
     <button type="button" class="ai-row" data-a="recepty" data-id="${u.id}" style="margin-top:.625rem"><b>Recepty: ${esc(p.imie||'')}</b><small>Kody do apteki, ważność</small></button>
     <button type="button" class="ai-btn ghost" data-a="cofnij" data-id="${u.id}">Cofnij upoważnienie</button>`:''}
    <h3 style="margin-top:.875rem">Dziennik czynności</h3>
    <ul class="bl-log">${u.log.map(l=>`<li><time>${esc(l.czas)}</time>${esc(l.co)}</li>`).join('')}</ul></div>`}).join('');
  const dane=ST.dane.map((u,i)=>`<div class="bl-card"><h3>${esc(u.komu)}</h3><div class="bl-meta">${u.zakres.map(z=>`<span class="bl-tag${u.aktywne?'':' off'}">${ZAKRESY[z]}</span>`).join('')}</div>
    <p class="ai-small">${u.aktywne?'Ważne do '+esc(u.do):'Cofnięte '+esc(u.cofniete||'')}</p>${u.aktywne?`<button type="button" class="ai-btn ghost" data-a="cofnijDane" data-i="${i}">Cofnij upoważnienie</button>`:''}</div>`).join('');
  return `<p>Bliska osoba może załatwić za Ciebie wybrane sprawy albo Ty za nią. Nikt nie podaje swojego hasła: upoważnienie ma zakres i termin, a każda czynność trafia do dziennika.</p>
   ${otrz?'<h3>Pomagasz</h3>'+otrz:''}
   <h3>Twoje upoważnienia dla innych</h3>${dane||'<p class="ai-small">Nikogo jeszcze nie upoważnił'+(OS.plec==='K'?'aś':'eś')+'.</p>'}
   <form class="bl-card bl-nowe"><h3>Upoważnij bliską osobę</h3>
    <label for="blKto">Imię i nazwisko</label><input id="blKto" required autocomplete="off" style="min-height:2.75rem;width:100%;padding:0 .75rem;border-radius:.625rem;border:1px solid var(--ink3);background:var(--surface);color:var(--ink);font-size:1rem">
    <fieldset class="bl-zakres" style="border:0;padding:0;margin:.5rem 0"><legend>Do jakich spraw</legend>${Object.keys(ZAKRESY).map(z=>`<label><input type="checkbox" name="z" value="${z}"${z==='recepty'?' checked':''}>${ZAKRESY[z]}</label>`).join('')}</fieldset>
    <div class="bl-zakres"><label for="blDo">Na jak długo</label><select id="blDo"><option value="30">1 miesiąc</option><option value="90" selected>3 miesiące</option><option value="365">1 rok</option></select></div>
    <p class="ai-small" id="blBlad" role="alert"></p>
    <button type="submit" class="ai-btn primary">Upoważnij</button>
    <p class="ai-small">Bliska osoba potwierdzi upoważnienie w swoim mObywatelu. Cofniesz je tutaj w każdej chwili.</p></form>
   <p class="ai-small">Nie masz smartfona? Upoważnienie do recept dasz też w przychodni, a do spraw w ZUS w placówce ZUS.</p>`;
 }
 function podepnij(el){
  el.querySelectorAll('[data-a="jako"]').forEach(b=>b.onclick=()=>{const p=podopieczny(b.dataset.id);
   if(window.AsystentInfo)window.AsystentInfo.zamknij();if(typeof startTopic==='function')startTopic('Chcę pomóc: '+p.imie+' ('+p.relacja+')',()=>wCzacie('menu',p.id),kontekstBliskiej(p.id))});
  el.querySelectorAll('[data-a="recepty"]').forEach(b=>b.onclick=()=>{const p=podopieczny(b.dataset.id);
   if(window.AsystentInfo)window.AsystentInfo.zamknij();if(typeof startTopic==='function')startTopic('Jakie recepty ma moja '+p.relacja+'?',()=>wCzacie('recepty',p.id),kontekstBliskiej(p.id))});
  el.querySelectorAll('[data-a="cofnij"]').forEach(b=>b.onclick=()=>{
   if(b.dataset.pewne!=='1'){b.dataset.pewne='1';b.textContent='Na pewno cofnąć? Dotknij jeszcze raz';b.classList.add('primary');b.classList.remove('ghost');return}
   const u=upowaznienie(b.dataset.id);u.aktywne=false;wpis(u,'Upoważnienie cofnięte');if(JAKO===u.id)ustawJako(null);zapisz()});
  el.querySelectorAll('[data-a="cofnijDane"]').forEach(b=>b.onclick=()=>{const u=ST.dane[+b.dataset.i];u.aktywne=false;u.cofniete=dzisData();zapisz()});
  const f=el.querySelector('.bl-nowe');if(f)f.onsubmit=e=>{e.preventDefault();
   const kto=f.querySelector('#blKto').value.trim(),z=[...f.querySelectorAll('input[name="z"]:checked')].map(x=>x.value),dni=+f.querySelector('#blDo').value,er=f.querySelector('#blBlad');
   if(!kto){er.textContent='Wpisz imię i nazwisko osoby, którą upoważniasz.';f.querySelector('#blKto').focus();return}
   if(!z.length){er.textContent='Wybierz co najmniej jedną sprawę.';return}
   ST.dane.unshift({komu:kto,zakres:z,do:dodajDni(dni),aktywne:true});zapisz();
   try{window.Stan&&window.Stan.dodajSprawe({id:'upow-'+OS.id+'-'+Date.now().toString(36),tytul:'Upoważnienie dla: '+kto,status:'w-toku',termin:'',nastepnyKrok:'Czeka na potwierdzenie przez '+kto,kategoria:'bliscy'})}catch(x){}
  };
 }
 window.Ekrany=window.Ekrany||{};
 window.Ekrany['bliscy']={tytul:'Pomoc bliskiej osobie',opis:'Upoważnienia z zakresem i terminem, dziennik czynności',render};

 /* ---------- w rozmowie (tryb skryptowy) ---------- */
 const pokazEkran=()=>{if(window.AsystentInfo)window.AsystentInfo.pokazEkran('bliscy');else if(typeof window.otworzEkran==='function')window.otworzEkran('bliscy')};
 async function wCzacie(co,id=JAKO){
  const u=id?upowaznienie(id):ST.otrzymane.find(x=>x.aktywne)||ST.otrzymane[0];
  if(!u){await say('Nikt Cię jeszcze nie upoważnił. Bliska osoba może to zrobić w swoim mObywatelu, w przychodni albo w ZUS.');return}
  const p=podopieczny(u.id);
  if(!u.aktywne){await say('Nie masz już upoważnienia od osoby: '+u.od+'. Poproś o nowe. Można je dać w mObywatelu, w przychodni albo w ZUS.');chips([{label:'Pomoc bliskiej osobie',go:pokazEkran}]);return}
  if(co!=='menu'&&!u.zakres.includes(co)){ustawJako(null);await say('Upoważnienie od '+u.od+' nie obejmuje tej sprawy.');return}
  if(WR===VIS&&JAKO!==u.id)ustawJako(u.id);
  if(co==='menu'){wpis(u,'Początek działania w imieniu: '+p.relacja);zapisz()}
  window.ZRODLO_ODP=co==='recepty'?'Internetowe Konto Pacjenta':'mObywatel';
  if(co==='recepty'){
   wpis(u,'Podgląd recept');zapisz();
   await info({icon:'doc',title:'Recepty: '+u.od,source:'Internetowe Konto Pacjenta (upoważnienie do '+u.do+'), stan na '+dzisData(),
    rows:p.recepty.map(r=>[r.lek,'kod <b>'+r.kod+'</b>, ważna do '+r.wazna+(r.s?', bezpłatna (65+)':'')]),
    note:'W aptece podaj PESEL mamy ('+p.pesel.slice(0,6)+'•••'+p.pesel.slice(9)+') i kod. Działasz w imieniu mamy, więc ta czynność trafiła do dziennika, który ona też widzi.'});
  }else if(co==='zus'){
   wpis(u,'Podgląd świadczeń w ZUS');zapisz();window.ZRODLO_ODP='ZUS';
   await info({icon:'coin',title:'ZUS: '+u.od,source:'ZUS (upoważnienie do '+u.do+'), stan na '+dzisData(),rows:[['Świadczenie',p.zus.swiadczenie],['Kwota',p.zus.kwota],['Dodatek',p.zus.dodatek],['Wypłata',p.zus.wyplata]]});
  }else await say('Działasz w imieniu: '+u.od+'. Upoważnienie obejmuje: '+u.zakres.map(z=>ZAKRESY[z].toLowerCase()).join(', ')+', do '+u.do+'.');
  chips([{label:'Recepty',go:()=>wCzacie('recepty',u.id),zakres:'recepty'},{label:'Sprawy w ZUS',go:()=>wCzacie('zus',u.id),zakres:'zus'}].filter(o=>u.zakres.includes(o.zakres)&&o.zakres!==co).concat([{label:'Wróć do siebie',go:()=>{wpis(u,'Koniec działania w imieniu: '+p.relacja);zapisz();ustawJako(null);window.ZRODLO_ODP='mObywatel';say('Wróciłeś do swoich spraw.'.replace('Wróciłeś',OS.plec==='K'?'Wróciłaś':'Wróciłeś'))}},{label:'Pokaż upoważnienie',go:pokazEkran}]));
 }
 window.Bliscy={wCzacie,ustawJako,pokazEkran,stan:()=>ST};
})();
