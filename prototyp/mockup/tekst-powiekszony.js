/* Przy powiększonym tekście (rozmiar czcionki strony od 150%) stos kart nie mieści danych,
   więc dokumenty pokazują się jako lista; po powrocie do zwykłego rozmiaru wraca wybrany układ. */
(() => {
 const LIMIT=24; // px = 150% z 16 px
 let before=null;
 function check(){
  if(typeof VARIANT==='undefined'||typeof buildAlt!=='function')return;
  const big=parseFloat(getComputedStyle(document.documentElement).fontSize)>=LIMIT;
  if(big&&VARIANT==='stos'&&before===null){before=VARIANT;VARIANT='lista';app.dataset.v='lista';app.dataset.tekst='duzy';carIdx=0;buildAlt();layout()}
  else if(!big&&before!==null){VARIANT=before;before=null;delete app.dataset.tekst;app.dataset.v=VARIANT;carIdx=0;buildAlt();layout()}
 }
 window.addEventListener('resize',check);
 new MutationObserver(check).observe(document.documentElement,{attributes:true,attributeFilter:['style','class','data-text']});
 check();
 setInterval(check,1000);
})();
