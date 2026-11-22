/* ---------- aparat w trybie AI: wybrane zdjęcie jako miniatura i uczciwy „odczyt przykładowy” ----------
   W pokazie nie ma rozpoznawania obrazu. Pokazujemy zdjęcie, które ktoś wybrał, i mówimy wprost, że odczyt jest przykładowy:
   osoba z pojazdem dostaje zawsze te same dane z dowodu rejestracyjnego (asystent sprawdza je dalej narzędziami),
   a osoba bez pojazdu słyszy, że na zdjęciu nie widać pojazdu. Wywołanie: window.ZdjecieAgent() z agent.js (przycisk #cam). */
(function(){
 const h=t=>String(t==null?'':t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 const PRZYKLAD=[['Numer rejestracyjny','WE 4K221'],['VIN','WVWZZZAUZKW118204'],['Pierwsza rejestracja','14.03.2019'],['Marka i model','Volkswagen Golf']];
 const DLA_MODELU='Odczyt przykładowy (w pokazie zawsze te same dane, nie z tego zdjęcia). Zdjęcie dowodu rejestracyjnego pojazdu. Odczyt: numer rejestracyjny WE 4K221, VIN WVWZZZAUZKW118204, data pierwszej rejestracji 14.03.2019, Volkswagen Golf. Właściciel: Marek Zieliński.';
 const BEZ_POJAZDU='Na tym zdjęciu nie widać pojazdu ani dowodu rejestracyjnego, więc nic nie zostało odczytane. Jeśli sprawdzasz auto przed zakupem, zrób zdjęcie dowodu rejestracyjnego od sprzedającego albo podaj numer rejestracyjny i VIN.';

 let pole=null;
 function wybierz(){
  return new Promise(res=>{
   if(!pole){
    pole=document.createElement('input');pole.type='file';pole.accept='image/*';pole.setAttribute('capture','environment');
    pole.hidden=true;pole.setAttribute('aria-hidden','true');pole.tabIndex=-1;document.body.append(pole);
   }
   pole.value='';
   const koniec=plik=>{pole.onchange=pole.oncancel=null;res(plik)};
   pole.onchange=()=>{const f=pole.files&&pole.files[0];koniec(f&&/^image\//.test(f.type)?f:null)};
   pole.oncancel=()=>koniec(null);
   pole.click();
  });
 }

 function karta(url,maPojazd){
  const wiersze=maPojazd?PRZYKLAD:[['Pojazd','nie widać'],['Dowód rejestracyjny','nie widać']];
  return `<div class="ui foto-odczyt"><div class="hd"><div class="ic">${svg(maPojazd?'car':'scan')}</div><div class="tt">Odczyt zdjęcia</div><span class="fo-znak">odczyt przykładowy</span></div>
   <div class="fo-tresc"><img class="fo-min" src="${h(url)}" alt="Wybrane zdjęcie"><div class="rows">${rowsH(wiersze)}</div></div>
   <div class="note">W pokazie nie ma rozpoznawania obrazu. ${maPojazd?'Asystent dostaje zawsze te same przykładowe dane, nie dane z Twojego zdjęcia.':'Osoba w pokazie nie ma pojazdu, więc odczyt jest pusty.'}</div></div>`;
 }

 async function ZdjecieAgent(){
  if(typeof enterChat==='function')enterChat();
  const plik=await wybierz();if(!plik)return;
  const url=URL.createObjectURL(plik);
  const maPojazd=typeof POJ==='function'&&!!POJ();
  act(async()=>{
   addUser('📷 zdjęcie dokumentu');
   await card(karta(url,maPojazd));
   if(maPojazd){agentSend('',{hidden:DLA_MODELU,photo:true});return}
   await say(BEZ_POJAZDU);
  });
 }
 window.ZdjecieAgent=ZdjecieAgent;
})();
