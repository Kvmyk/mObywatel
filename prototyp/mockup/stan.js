/* ---------- Stan: wspólny magazyn stanu aplikacji (per osoba, w localStorage) ----------
   Stan.get(klucz), Stan.set(klucz,wartosc), Stan.on('zmiana',fn)
   Stan.dodajSprawe({id,tytul,status,numer,termin,nastepnyKrok,kategoria}), Stan.sprawy()
   Karty wyniku z czatu zasilają Stan przez Stan.zRezultatu (wołane z info() w core.js).
   Bez localStorage (np. tryb prywatny) stan żyje tylko w pamięci strony. */
(function(){
 const STATUSY=['do-zalatwienia','w-toku','zakonczona'];
 const pamiec={},nasluch={zmiana:[]};
 const osoba=()=>(typeof OS!=='undefined'&&OS&&OS.id)||'marta';
 const prefiks=()=>'mob.'+osoba()+'.';
 let LS=null;try{LS=window.localStorage;LS.setItem('mob.test','1');LS.removeItem('mob.test')}catch(e){LS=null}

 function get(k){
  const p=prefiks()+k;
  try{if(LS){const v=LS.getItem(p);return v==null?undefined:JSON.parse(v)}}catch(e){}
  return pamiec[p];
 }
 function emit(k){nasluch.zmiana.slice().forEach(f=>{try{f({klucz:k})}catch(e){console.warn('Stan:',e)}})}
 function set(k,v){
  const p=prefiks()+k;
  try{if(LS){if(v===undefined)LS.removeItem(p);else LS.setItem(p,JSON.stringify(v))}else pamiec[p]=v}catch(e){pamiec[p]=v}
  emit(k);return v;
 }
 function on(zdarzenie,fn){(nasluch[zdarzenie]=nasluch[zdarzenie]||[]).push(fn);return()=>off(zdarzenie,fn)}
 function off(zdarzenie,fn){nasluch[zdarzenie]=(nasluch[zdarzenie]||[]).filter(f=>f!==fn)}
 window.addEventListener('storage',e=>{if(e.key&&e.key.indexOf(prefiks())===0)emit(e.key.slice(prefiks().length))});

 /* ---------- daty: „dziś” z adresu (?dzis=RRRR-MM-DD, tylko do pokazu) albo z zegara ---------- */
 function dzis(){
  try{const q=new URLSearchParams(location.search).get('dzis');if(q&&/^\d{4}-\d{2}-\d{2}$/.test(q)){const d=new Date(q+'T12:00:00');if(!isNaN(d))return d}}catch(e){}
  return new Date();
 }
 const dwa=n=>String(n).padStart(2,'0');
 const iso=d=>d.getFullYear()+'-'+dwa(d.getMonth()+1)+'-'+dwa(d.getDate());
 function dniDo(isoData){
  if(!isoData)return null;
  const a=new Date(isoData+'T12:00:00'),b=dzis();b.setHours(12,0,0,0);
  return Math.round((a-b)/864e5);
 }
 const pl=isoData=>isoData?isoData.slice(8,10)+'.'+isoData.slice(5,7)+'.'+isoData.slice(0,4):'';
 /* „26.10”, „16.11.2026” albo „do 05.12.2026” -> RRRR-MM-DD (bez roku: bieżący rok) */
 function izDaty(tekst){
  const m=String(tekst||'').match(/(\d{1,2})\.(\d{2})(?:\.(\d{4}))?/);if(!m)return '';
  const t=dzis();let r=m[3]?+m[3]:t.getFullYear();const mies=+m[2],dz=+m[1];
  if(mies<1||mies>12||dz<1||dz>31)return '';
  let d=new Date(r,mies-1,dz,12);
  if(!m[3]&&(t-d)/864e5>300)d=new Date(r+1,mies-1,dz,12);
  return iso(d);
 }
 function dodajDni(n){const d=dzis();d.setDate(d.getDate()+n);return iso(d)}

 /* ---------- sprawy ---------- */
 function wszystkie(){const s=get('sprawy');return Array.isArray(s)?s:[]}
 const slug=t=>String(t||'sprawa').toLowerCase().replace(/ł/g,'l').normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,48)||'sprawa';
 function dodajSprawe(s){
  if(!s)return null;
  const lista=wszystkie().slice(),id=s.id||slug(s.tytul);
  const i=lista.findIndex(x=>x.id===id);
  if(i<0&&!s.tytul)return null;   // nowa sprawa musi mieć tytuł; istniejącą można uzupełnić samymi zmianami
  const stare=i>=0?lista[i]:{};
  const nowa=Object.assign({numer:'',termin:'',nastepnyKrok:'',kategoria:''},stare,s,{id});
  if(STATUSY.indexOf(nowa.status)<0)nowa.status='do-zalatwienia';
  if(!nowa.utworzono)nowa.utworzono=new Date().toISOString();
  if(i>=0)lista[i]=nowa;else lista.push(nowa);
  set('sprawy',lista);
  return nowa;
 }
 const sprawy=()=>wszystkie().map(x=>Object.assign({},x));
 const sprawa=id=>sprawy().find(x=>x.id===id);
 function aktualizujSprawe(id,zmiany){const s=sprawa(id);if(!s)return null;return dodajSprawe(Object.assign({},s,zmiany,{id}))}
 function usunSprawe(id){set('sprawy',wszystkie().filter(x=>x.id!==id))}

 /* ---------- status dokumentu (plakietka na karcie): Stan.status('dowod',{tekst,ton}) ---------- */
 function status(id,wartosc){
  const st=Object.assign({},get('status')||{});
  if(wartosc===undefined)return st[id]||null;
  if(wartosc===null)delete st[id];else st[id]=wartosc;
  set('status',st);return wartosc;
 }

 /* ---------- karty wyniku z czatu zasilają Stan ---------- */
 const wiersz=(rows,re)=>{const r=(rows||[]).find(x=>re.test(String(x[0])));return r?String(r[1]):''};
 function zRezultatu(o){
  if(!o||o.sprawa===false)return null;
  const rows=o.rows||[],t=String(o.title||''),istn=new Set(wszystkie().map(x=>x.id));
  const nowa=s=>{window.__sprawaNowa=s&&!istn.has(s.id)?s.id:null;return s};   // tylko całkiem nowa sprawa może zniknąć po „Cofnij”
  let ostatnia=null;
  if(o.sprawa&&typeof o.sprawa==='object')return nowa(dodajSprawe(o.sprawa));
  if(/^Przypomnienie ustawione/i.test(t))return null;
  const tl=t.toLowerCase();
  /* blokada, odblokowanie i unieważnienie dowodu zmieniają też plakietkę na karcie mDowodu */
  if(/zablokowan/.test(tl)){
   const termin=izDaty(wiersz(rows,/^blokada/i))||dodajDni(14);
   status('dowod',{tekst:'Zablokowany do '+pl(termin).slice(0,5),ton:'warn'});
   ostatnia=dodajSprawe({id:'blokada-dowodu',tytul:'Odblokuj dowód albo go unieważnij',status:'do-zalatwienia',termin,numer:'',
    nastepnyKrok:'Jeśli dowód się znajdzie, odblokuj go tutaj. Bez tego po 14 dniach zostanie unieważniony.',kategoria:'dokumenty',
    dotyczy:'mDowód',zrodlo:'System Dokumenty Zastrzeżone, Rejestr Dowodów Osobistych',akcja:{etykieta:'Odblokuj dowód',rodzaj:'odblokuj-dowod'},cofnijKlucz:'odblokuj-dowod',ukryta:false});
  }else if(/odblokowan/.test(tl)){
   status('dowod',null);
   const s=sprawa('blokada-dowodu');if(s)dodajSprawe(Object.assign({},s,{status:'zakonczona',nastepnyKrok:'Dowód odblokowany, możesz go używać.',cofnijKlucz:''}));
   ostatnia=s||null;
  }else if(/uniewazn|unieważn/.test(tl)){
   status('dowod',{tekst:'Unieważniony',ton:'bad'});
   const s=sprawa('blokada-dowodu');if(s)dodajSprawe(Object.assign({},s,{status:'zakonczona',nastepnyKrok:'Dowód unieważniony. Złóż wniosek o nowy.',cofnijKlucz:''}));
   ostatnia=dodajSprawe({id:'uniewaznienie-dowodu',tytul:'Dowód unieważniony',status:'zakonczona',kategoria:'dokumenty',nastepnyKrok:'Złóż wniosek o nowy dowód.'});
  }else{
   const numer=wiersz(rows,/numer|potwierdzenie|^nr/i);
   const termin=izDaty(wiersz(rows,/^(termin|wizyta w urzędzie|odpowiedź|blokada)/i));
   const krok=wiersz(rows,/^(teraz|dalej|odbiór|wypłata|odpowiedź|status)$/i)||(o.note||'');
   const wToku=!!krok||/wysłan|złożon|zgłoszon/i.test(t);
   ostatnia=dodajSprawe({id:slug(t),tytul:t,status:wToku?'w-toku':'zakonczona',numer,termin,nastepnyKrok:krok,kategoria:kategoria(o),zrodlo:o.source||''});
  }
  return nowa(ostatnia);
 }
 function kategoria(o){
  const t=(String(o.title||'')+' '+String(o.icon||'')).toLowerCase();
  return /dow[oó]d|pesel|shield|id\b/.test(t)?'dokumenty':/auto|pojazd|oc\b|car|szkod|stłuczk|umow/.test(t)?'auto':/dziec|baby|800|kdr|urodz/.test(t)?'rodzina':/zapłac|zaplac|podat|coin|zus/.test(t)?'pieniadze':/pismo|mail|doręcz/.test(t)?'pisma':'inne';
 }

 window.Stan={get,set,on,off,dzis,iso,dniDo,pl,izDaty,dodajDni,slug,
  dodajSprawe,sprawy,sprawa,aktualizujSprawe,usunSprawe,status,zRezultatu,STATUSY};
})();
