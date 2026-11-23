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
 window.ChatA11y={ready(){status(chatT('Odpowiedź gotowa'))},begin(){batch=[]},finish(){const text=(batch||[]).join(' ');batch=null;if(text)this.announce(text)},announce(text,newAnswer=true){
  if(!app.classList.contains('chatting')||WR!==VIS)return;
  if(batch){batch.push(text);return}
  status(text);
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
 new MutationObserver(decorate).observe(chat,{childList:true,subtree:true});decorate();
})();
