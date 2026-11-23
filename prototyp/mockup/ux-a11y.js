/* Obsługa dostępnych kontrolek niezależna od transportu AI i scenariuszy demo. */
(() => {
 document.getElementById('voiceBack')?.addEventListener('click',()=>{exitVoice();input.focus()});
 document.getElementById('voiceHelp')?.addEventListener('click',()=>{exitVoice();input.focus();window.AsystentInfo?.pokazPomoc()});
 document.getElementById('undoClose')?.addEventListener('click',()=>{
  window.AppFocus?.target(app.classList.contains('chatting')?input:document.getElementById('homeBtn'));
  ukryjCofnij();
 });
})();
/* Stały komunikat cofania nie zasłania pola, mikrofonu ani fokusu w przewijanej rozmowie. */
(() => {
 const app=document.getElementById('app'),undo=document.getElementById('undo');
 if(!app||!undo)return;
 function uncover(){
  const active=document.activeElement;if(!app.contains(active)||undo.contains(active)||undo.hidden)return;
  const r=active.getBoundingClientRect(),u=undo.getBoundingClientRect();
  if(r.bottom<=u.top||r.top>=u.bottom||r.right<=u.left||r.left>=u.right)return;
  for(let parent=active.parentElement;parent&&parent!==app;parent=parent.parentElement){
   if(/auto|scroll/.test(getComputedStyle(parent).overflowY)&&parent.scrollHeight>parent.clientHeight){parent.scrollBy({top:r.bottom-u.top+12,behavior:'instant'});break}
  }
 }
 function place(){
  const footer=app.classList.contains('voicing')?document.querySelector('.vfoot'):document.getElementById('composer');
  const bottom=app.getBoundingClientRect().bottom-footer.getBoundingClientRect().top+8;
  app.style.setProperty('--undo-bottom',Math.max(0,bottom)+'px');
  app.style.setProperty('--undo-space',(undo.hidden?0:undo.getBoundingClientRect().height)+'px');
  uncover();
 }
 const resize=new ResizeObserver(()=>requestAnimationFrame(place));[app,undo,document.getElementById('composer'),document.querySelector('.vfoot')].filter(Boolean).forEach(e=>resize.observe(e));
 new MutationObserver(()=>requestAnimationFrame(place)).observe(app,{attributes:true,attributeFilter:['class']});
 app.addEventListener('focusin',()=>requestAnimationFrame(uncover));
})();
(() => {
 const back=document.querySelector('.tp-chat-back');if(!back)return;
 new ResizeObserver(()=>{
  const height=back.offsetHeight+'px';
  if(app.style.getPropertyValue('--simple-back-height')!==height){app.style.setProperty('--simple-back-height',height);layout()}
 }).observe(back);
})();
(() => {
 const nav=document.getElementById('bnav');if(!nav)return;
 new ResizeObserver(()=>{
  const height=nav.offsetHeight+'px';
  if(app.style.getPropertyValue('--navH')!==height){app.style.setProperty('--navH',height);layout()}
 }).observe(nav);
})();
