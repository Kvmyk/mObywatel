(() => {
  const key = 'mob.tryb_prosty';
  const root = document.documentElement;
  const app = document.getElementById('app');
  const header = document.getElementById('top');
  if (!app || !header) return;

  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'tp-switch tp-toggle';
  toggle.setAttribute('role', 'switch');
  toggle.innerHTML = '<span class="tp-toggle-icon" aria-hidden="true">Aa</span><span class="tp-label">Widok prosty</span><span class="tp-switch-track" aria-hidden="true"></span>';
  toggle.setAttribute('aria-label', 'Widok prosty');
  toggle.title = 'Widok prosty';

  const home = document.createElement('section');
  home.id = 'trybProstyHome';
  home.setAttribute('aria-label', 'Ekran główny widoku prostego');
  const heading=document.createElement('h1');heading.className='chat-sr';heading.textContent='Ekran główny widoku prostego';home.append(heading);
  const composer = document.getElementById('composer');
  const documentHome = document.getElementById('document-home');
  documentHome.append(home);

  const helpIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 3h4l2 5-3 2a14 14 0 0 0 6 6l2-3 5 2v4c0 1-1 2-2 2C10 21 3 14 3 5c0-1 1-2 2-2Z"/></svg>';
  const chatIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-8l-5 4v-4H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z"/></svg>';
  const icon = name => typeof svg === 'function' ? svg(name) : '';
  const iconLabel = (image, label) => '<span class="tp-icon" aria-hidden="true">' + image + '</span><span>' + label + '</span>';
  const enabled = () => root.classList.contains('tryb-prosty');

  function setEnabled(value) {
    root.classList.toggle('tryb-prosty', value);
    app.querySelectorAll('.tp-switch').forEach(button => button.setAttribute('aria-checked', String(value)));
    try { localStorage.setItem(key, value ? '1' : '0'); } catch {}
    if (typeof layout === 'function') layout();
    if (value) documentHome.scrollTop = 0;
  }

  function ask() {
    if (typeof enterChat === 'function') enterChat();
    const T=window.T||((s)=>s),sheet=document.createElement('section');
    sheet.className='tp-help tp-ask';sheet.dataset.t='0';sheet.setAttribute('role','dialog');sheet.setAttribute('aria-modal','true');sheet.setAttribute('aria-label',T('Zapytaj'));
    const title=document.createElement('h2');title.textContent=T('W czym pomóc?');sheet.append(title);
    const example=document.createElement('p');example.textContent=T('Na przykład: kiedy kończy się ważność mojego dowodu?');sheet.append(example);
    for(const [label,action] of [
      ['Napisz pytanie',()=>document.getElementById('prompt')?.focus()],
      ['Powiedz pytanie',()=>document.getElementById('mic')?.click()],
      ['Wróć do dużych przycisków',()=>{if(typeof exitChat==='function')exitChat();home.querySelector('button')?.focus()}]
    ]){
      const button=document.createElement('button');button.type='button';button.className='tp-ask-choice';button.textContent=T(label);
      if(label==='Wróć do dużych przycisków')button.dataset.close='';
      button.onclick=()=>{sheet.remove();requestAnimationFrame(action)};sheet.append(button);
    }
    app.append(sheet);sheet.querySelector('button').focus();
  }
  /* powrót z rozmowy: pełny przycisk ze strzałką (wcześniej wyglądał jak zwykły napis) */
  const back=document.createElement('button');back.type='button';back.className='tp-chat-back';back.innerHTML=(typeof svg==='function'?svg('back'):'')+'<span>Wróć do dużych przycisków</span>';
  back.onclick=()=>{if(typeof exitChat==='function')exitChat();requestAnimationFrame(()=>home.querySelector('button')?.focus())};app.append(back);
  /* sekcje bez dolnego paska (np. Ustawienia z piątego kafla): ten sam przycisk powrotu na ekran z dużymi przyciskami */
  const backHome=document.createElement('button');backHome.type='button';backHome.className='tp-home-back';backHome.innerHTML=back.innerHTML;
  backHome.onclick=()=>{window.Nawigacja?.idz('dokumenty');requestAnimationFrame(()=>home.querySelector('button')?.focus())};app.append(backHome);
  new ResizeObserver(() => {
    if (backHome.offsetHeight) app.style.setProperty('--tp-home-back-height', backHome.offsetHeight + 'px');
  }).observe(backHome);

  function openHelp() {
    const sheet = document.createElement('section');
    sheet.className = 'tp-help';
    sheet.setAttribute('role', 'dialog');
    sheet.setAttribute('aria-modal', 'true');
    sheet.setAttribute('aria-labelledby', 'tpHelpTitle');
    sheet.innerHTML = `
      <header><h2 id="tpHelpTitle">Zadzwoń po pomoc</h2>
        <button type="button" data-close>Wróć</button></header>
      <a href="tel:+48422535474">${iconLabel(helpIcon, 'Infolinia mObywatela<br>42 253 54 74')}</a>
      <p>W dni robocze od 7:00 do 18:00.</p>
      <a href="mailto:mobywatel-pomoc@coi.gov.pl">${iconLabel(helpIcon, 'Napisz zamiast dzwonić<br>mobywatel-pomoc@coi.gov.pl')}</a>
      <p>Adres Ministerstwa Cyfryzacji z deklaracji dostępności aplikacji mObywatel.</p>
      <a href="https://tlumacz.migam.org/cyfryzacja" target="_blank" rel="noopener noreferrer">${iconLabel(helpIcon, 'Tłumacz języka migowego online<br>(otwiera się w nowej karcie)')}</a>
      <p>Wniosek o tłumacza można złożyć w dni robocze od 8:00 do 16:00.</p>
      <a href="tel:112">${iconLabel(helpIcon, 'Numer alarmowy 112')}</a>
      <p>Dzwoń w razie zagrożenia życia, zdrowia lub bezpieczeństwa.</p>
      <a href="https://www.gov.pl/web/numer-alarmowy-112/aplikacja-mobilna-alarm1122" target="_blank" rel="noopener noreferrer">${iconLabel(helpIcon, 'Nie możesz dzwonić? Alarm112<br>(otwiera się w nowej karcie)')}</a>
      <p>Oficjalna strona numeru 112: aplikacja Alarm112 dla osób, które nie mogą wykonać połączenia głosowego.</p>`;
    sheet.querySelector('[data-close]').onclick = () => sheet.remove();
    app.append(sheet);
  }

  const settingsIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>';
  /* piąty kafel: w Widoku prostym nie ma dolnego paska, więc ustawienia (w tym wyłączenie tego widoku) są tutaj */
  const tiles = [
    ['Pokaż dowód', icon('id'), () => { if (typeof openDoc === 'function') openDoc('dowod'); }],
    ['Moje terminy', icon('clock'), () => { if (typeof openTodo === 'function') openTodo(); }],
    ['Zadzwoń po pomoc', helpIcon, openHelp],
    ['Zapytaj', chatIcon, ask],
    ['Ustawienia', settingsIcon, () => window.Nawigacja?.idz('dane')]
  ];
  let termsButton = null;
  for (const [label, image, action] of tiles) {
    const button = document.createElement('button');
    button.type = 'button';
    button.innerHTML = iconLabel(image, label);
    button.onclick = action;
    home.append(button);
    if (label === 'Moje terminy') termsButton = button;
  }
  /* „Moje terminy (3)” i co jest najważniejsze: nowe pismo albo najbliższy termin, żeby nie trzeba było zgadywać, że coś przyszło */
  const esc = t => String(t == null ? '' : t).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function refreshTerms() {
    if (!termsButton || !window.Dzis || !window.Stan) return;
    const active = Dzis.aktywne(), read = Stan.get('przeczytane') || [];
    const letter = active.find(s => s.typ === 'pismo' && read.indexOf(s.id) < 0);
    const first = letter || active[0];
    const label = '<span>Moje terminy</span>' + (active.length ? ' <span class="tp-count">(' + active.length + ')</span>' : '') +
      (first ? '<small class="tp-next"><span>' + (letter ? 'Nowe pismo:' : 'Najbliżej:') + '</span> <span>' + esc(first.tytul) + '</span></small>' : '');
    termsButton.innerHTML = iconLabel(icon('clock'), label);
  }
  refreshTerms();
  if (window.Stan) Stan.on('zmiana', refreshTerms);

  const labels = {
    homeBtn: 'Start', histBtn: 'Rozmowy', newBtn: 'Nowa rozmowa',
    qrBtn: 'Potwierdź dane', mic: 'Mów'
  };
  for (const [id, label] of Object.entries(labels)) {
    const button = document.getElementById(id);
    if (!button) continue;
    const text = document.createElement('span');
    text.className = 'tp-label';
    text.textContent = label;
    button.append(text);
  }
  composer?.querySelector('.send')?.insertAdjacentHTML('beforeend', '<span class="tp-label">Wyślij</span>');
  const spacer = header.querySelector('.sp');
  header.insertBefore(toggle, spacer);
  let initial = false;
  try { initial = localStorage.getItem(key) === '1'; } catch {}
  toggle.setAttribute('aria-checked', String(initial));
  root.classList.toggle('tryb-prosty', initial);
  toggle.onclick = () => setEnabled(!enabled());

  window.Ekrany = window.Ekrany || {};
  window.Ekrany['tryb-prosty'] = {
    tytul: 'Widok prosty',
    opis: 'Większe napisy i pięć dużych przycisków na ekranie głównym.',
    ustaw: setEnabled,
    render(element) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'tp-switch';
      button.setAttribute('role', 'switch');
      button.setAttribute('aria-checked', String(enabled()));
      button.innerHTML = '<span>Widok prosty</span><span class="tp-switch-track" aria-hidden="true"></span>';
      button.onclick = () => setEnabled(!enabled());
      const about = document.createElement('div');
      about.className = 'tp-about';
      about.innerHTML = '<p>Widok prosty powiększa napisy i przyciski, chowa dolny pasek i zostawia na ekranie głównym pięć dużych przycisków:</p>' +
        '<ul><li>Pokaż dowód</li><li>Moje terminy</li><li>Zadzwoń po pomoc</li><li>Zapytaj</li><li>Ustawienia</li></ul>' +
        '<p>Pisma i płatności otwierają się jako zwykłe ekrany, bez rozmowy z asystentem. Widok prosty wyłączysz tutaj albo przełącznikiem u góry ekranu głównego.</p>';
      element.replaceChildren(button, about);
    }
  };
})();
