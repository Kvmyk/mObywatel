(() => {
 const chat=document.getElementById('chat');
 const live=document.createElement('div');
 live.className='chat-sr';live.dataset.t='0';live.setAttribute('role','status');live.setAttribute('aria-atomic','true');
 document.getElementById('app').append(live);
 const jump=document.createElement('button');jump.type='button';jump.className='chat-jump';jump.hidden=true;
 jump.textContent='Nowa odpowiedź';jump.title='Przejdź do nowej odpowiedzi';
 chat.insertBefore(jump,chat.querySelector('.msgs'));
 let latest=null,timer,batch=null;
 function decorate(){
  chat.querySelectorAll('.msg:not([data-sender])').forEach(message=>{
   message.dataset.sender='1';
   const prefix=document.createElement('span');prefix.className='chat-sr';prefix.dataset.t='0';
   prefix.textContent=chatT(message.classList.contains('bot')?'Asystent:':'Ty:')+' ';
   message.prepend(prefix);
  });
 }
 function status(text){
  clearTimeout(timer);live.textContent='';
  timer=setTimeout(()=>{live.textContent=text},80);
 }
 /* po odpowiedzi z podpowiedziami czytnik słyszy, ile ich jest i że leżą pod odpowiedzią */
 let lastText='',lastAt=0,chipsTimer;
 function liczba(n){
  const m10=n%10,m100=n%100;
  const slowo=n===1?'propozycja':(m10>=2&&m10<=4&&!(m100>=12&&m100<=14))?'propozycje':'propozycji';
  return n+' '+chatT(slowo)+' '+chatT('poniżej');
 }
 function announceChips(row){
  clearTimeout(chipsTimer);
  chipsTimer=setTimeout(()=>{
   if(!row.isConnected||!app.classList.contains('chatting')||WR!==VIS)return;
   const n=[...row.querySelectorAll('button:not(.next)')].filter(b=>!b.disabled).length;
   if(!n)return;
   const base=Date.now()-lastAt<6000?lastText+' ':'';
   status(base+liczba(n));
  },250);
 }
 window.ChatA11y={ready(){status(chatT('Odpowiedź gotowa'))},begin(){batch=[]},finish(){const text=(batch||[]).join(' ');batch=null;if(text)this.announce(text)},announce(text,newAnswer=true){
  if(!app.classList.contains('chatting')||WR!==VIS)return;
  if(batch){batch.push(text);return}
  lastText=text;lastAt=Date.now();status(text);
  latest=[...chat.querySelectorAll('.msgs > .msg.bot, .msgs > .ui')].at(-1);
  jump.hidden=!newAnswer||!latest;
  setTimeout(widac,400);
 }};
 /* przycisk widać tylko, gdy nowej odpowiedzi nie ma na ekranie (np. ktoś czyta starsze wiadomości);
    poza tym działa jak link „przejdź do treści”: pojawia się przy fokusie z klawiatury (asystent-plus.css) */
 function widac(){
  if(jump.hidden||!latest?.isConnected){jump.classList.remove('poza');return}
  const r=latest.getBoundingClientRect(),box=(latest.closest('.msgs')||chat).getBoundingClientRect();
  jump.classList.toggle('poza',r.top>=box.bottom-16||r.bottom<=box.top+16);
 }
 chat.addEventListener('scroll',widac,true);
 jump.onclick=()=>{
  if(latest?.isConnected){latest.tabIndex=-1;latest.focus();latest.scrollIntoView({block:'nearest'});jump.hidden=true}
 };
 new MutationObserver(list=>{decorate();list.forEach(m=>m.addedNodes.forEach(n=>{if(n.nodeType===1&&n.classList.contains('chips')&&n.closest('.msgs'))announceChips(n)}))}).observe(chat,{childList:true,subtree:true});decorate();
})();
