/* ---------- strumień odpowiedzi asystenta (NDJSON) i pasek postępu tury ----------
   Serwer na prośbę stream:true odpowiada application/x-ndjson: jedno zdarzenie JSON w wierszu
   (postep, text, card, confirm, chips, zrodla, blad_akcji…), a ostatni wiersz to {"t":"wynik", …} z tym samym obiektem,
   który zwraca odpowiedź bez strumienia. Tu jest tylko transport i interfejs oczekiwania; wyświetlaniem zdarzeń zajmuje się agent.js. */
const TURA_DLUZEJ_MS=10000,TURA_LIMIT_MS=45000;

/* czyta odpowiedź wiersz po wierszu; naWiersz(zdarzenie) wolno wywołać wiele razy, a Promise kończy się po zamknięciu strumienia */
async function czytajNdjson(odpowiedz,naWiersz){
 const czytnik=odpowiedz.body.getReader(),dekoder=new TextDecoder('utf-8');
 let bufor='';
 const wiersz=txt=>{
  const t=txt.trim();if(!t)return;
  let e=null;try{e=JSON.parse(t)}catch(x){console.warn('ndjson: pominięto wiersz',t.slice(0,80))}
  if(e&&typeof e==='object')naWiersz(e);
 };
 for(;;){
  const {done,value}=await czytnik.read();
  if(done)break;
  bufor+=dekoder.decode(value,{stream:true});
  let i;while((i=bufor.indexOf('\n'))>=0){const w=bufor.slice(0,i);bufor=bufor.slice(i+1);wiersz(w)}
 }
 bufor+=dekoder.decode();wiersz(bufor);
}

/* pasek w rozmowie zamiast samych kropek: linia postępu, „To trwa dłużej niż zwykle” po 10 s i „Zatrzymaj”.
   Limit 45 s liczymy od ostatniego sygnału z serwera (zdarzenie albo postęp), więc żywy strumień nie zostaje ucięty. */
function startTury(c,naStop,naLimit){
 const el_=el(`<div class="tura" role="group" aria-label="Asystent pracuje"><span class="typing" aria-hidden="true"><i></i><i></i><i></i></span><span class="tura-tekst" aria-hidden="true">Myślę…</span><button type="button" class="tura-stop">Zatrzymaj</button></div>`);
 const tekst=el_.querySelector('.tura-tekst'),stop=el_.querySelector('.tura-stop');
 const t={el:el_,zatrzymane:false,limit:false,ctl:new AbortController()};
 let dluzej=null,limit=null,dluzejEl=null,ostatni='';
 const zegary=()=>{
  clearTimeout(dluzej);clearTimeout(limit);
  dluzej=setTimeout(()=>{
   if(dluzejEl)return;
   dluzejEl=el(`<p class="tura-dluzej" aria-hidden="true">To trwa dłużej niż zwykle</p>`);el_.append(dluzejEl);
  },TURA_DLUZEJ_MS);
  limit=setTimeout(()=>{t.limit=true;t.ctl.abort();if(naLimit)naLimit()},TURA_LIMIT_MS);
 };
 t.sygnal=()=>{zegary();if(dluzejEl){dluzejEl.remove();dluzejEl=null}};
 t.postep=txt=>{
  const x=String(txt||'').trim();if(!x||x===ostatni)return;
  ostatni=x;tekst.textContent=x;
  if(typeof statusAsystenta!=='undefined')statusAsystenta.textContent=x;
  if(typeof VOICE!=='undefined'&&VOICE){const s=document.querySelector('#vstate'),v=document.querySelector('#voice');if(s&&v&&v.dataset.vs==='think')s.textContent=x}
 };
 t.koniec=()=>{clearTimeout(dluzej);clearTimeout(limit);chatFocusAfterRemoval(el_);el_.remove()};
 stop.onclick=()=>{t.zatrzymane=true;stop.disabled=true;t.ctl.abort();if(naStop)naStop()};
 zegary();
 c.el.append(el_);end();
 return t;
}
