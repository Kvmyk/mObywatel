/* Wspólny podgląd transkrypcji dla mikrofonu demo i rozmowy AI. */
window.PodgladGlosu=function(text,onSend){
 document.querySelector('.glos-preview')?.remove();
 const T=window.T||((s)=>s),panel=document.createElement('section');
 panel.className='glos-preview ui';panel.dataset.t='0';panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');
 panel.setAttribute('aria-labelledby','glos-preview-title');
 panel.innerHTML='<h2 id="glos-preview-title"></h2><label for="glos-preview-text"></label><textarea id="glos-preview-text" rows="4"></textarea><div class="actions"></div>';
 panel.querySelector('h2').textContent=T('Rozpoznano');panel.querySelector('label').textContent=T('Treść pytania');
 const field=panel.querySelector('textarea');field.value=text;field.readOnly=true;
 const opener=document.activeElement;
 function close(){panel.remove();if(opener?.isConnected)opener.focus()}
 for(const [label,action] of [
  ['Wyślij',()=>{const value=field.value.trim();if(!value){field.focus();return}close();onSend(value)}],
  ['Popraw',()=>{field.readOnly=false;field.focus();field.setSelectionRange(field.value.length,field.value.length)}],
  ['Odrzuć',close]
 ]){
  const button=document.createElement('button');button.type='button';button.className='btn '+(label==='Wyślij'?'primary':'ghost');
  button.textContent=T(label);button.onclick=action;if(label==='Odrzuć')button.dataset.close='';panel.querySelector('.actions').append(button);
 }
 document.getElementById('app').append(panel);
 const title=panel.querySelector('h2');title.tabIndex=-1;title.focus();
 return {close};
};
