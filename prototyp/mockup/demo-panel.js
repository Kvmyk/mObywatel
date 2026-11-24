(() => {
  const panel = document.getElementById('demo-panel');
  if (!panel) return;

  panel.innerHTML = `
    <header class="demo-panel-head">
      <h2>Pokaz prototypu</h2>
      <p>Poza aplikacją mObywatel</p>
    </header>
    <button type="button" class="demo-panel-toggle" aria-label="Pokaz prototypu, poza aplikacją mObywatel"
      aria-expanded="false" aria-controls="demo-panel-options">
      <span class="demo-panel-summary"><strong>Pokaz prototypu</strong><small>Poza aplikacją mObywatel</small></span>
      <span class="demo-panel-chevron" aria-hidden="true"></span>
    </button>
    <div class="demo-panel-options" id="demo-panel-options">
      <div class="demo-panel-people" role="group" aria-label="Osoba w pokazie"></div>
      <div class="demo-panel-layout">
        <label for="demo-panel-layout">Układ dokumentów</label>
        <select id="demo-panel-layout"></select>
      </div>
    </div>`;

  const options = panel.querySelector('.demo-panel-options');
  const people = panel.querySelector('.demo-panel-people');
  const toggle = panel.querySelector('.demo-panel-toggle');
  const layoutSelect = panel.querySelector('select');
  const panelState = 'mob.demoPanel';
  let state = {};
  try { state = JSON.parse(sessionStorage.getItem(panelState)) || {}; } catch {}

  function setExpanded(expanded) {
    toggle.setAttribute('aria-expanded', String(expanded));
    panel.toggleAttribute('data-expanded', expanded);
    if (expanded) options.scrollLeft = state.scroll || 0;
  }
  function remember() {
    state = {expanded:panel.hasAttribute('data-expanded'), scroll:options.scrollLeft};
    try { sessionStorage.setItem(panelState, JSON.stringify(state)); } catch {}
  }

  for (const person of Object.values(OSOBY)) {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.osoba = person.id;
    button.setAttribute('aria-pressed', String(person.id === OS.id));

    const photo = document.createElement('img');
    photo.src = `assets/foto-${person.id}.jpg`;
    photo.alt = '';
    const text = document.createElement('span');
    const name = document.createElement('strong');
    name.textContent = `${person.imie} ${person.nazwisko}`;
    const desc = document.createElement('small');
    desc.textContent = person.opis;
    desc.title = person.opis;
    text.append(name, desc);
    button.append(photo, text);
    button.onclick = () => {
      remember();
      zmienOsobe(person.id);
    };
    people.append(button);
  }

  for (const [id, label] of LAYOUTS) layoutSelect.add(new Option(label, id));
  layoutSelect.value = VARIANT;
  layoutSelect.onchange = () => setVariant(layoutSelect.value);
  toggle.onclick = () => {
    const expanded = !panel.hasAttribute('data-expanded');
    if (!expanded) state.scroll = options.scrollLeft;
    setExpanded(expanded);
    try { sessionStorage.setItem(panelState, JSON.stringify({...state, expanded})); } catch {}
  };
  function collapse() {
    if (!panel.hasAttribute('data-expanded')) return;
    state.scroll = options.scrollLeft;
    setExpanded(false);
    try { sessionStorage.setItem(panelState, JSON.stringify({...state, expanded:false})); } catch {}
  }
  document.addEventListener('pointerdown', e => {
    if (!panel.contains(e.target) && getComputedStyle(panel).position === 'fixed') collapse();
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && panel.contains(document.activeElement)) { collapse(); toggle.focus(); }
  });
  setExpanded(!!state.expanded);
})();
(() => {
  const skip = document.getElementById('skipApp'), app = document.getElementById('app');
  if (!skip || !app) return;
  skip.addEventListener('click', event => {
    event.preventDefault();
    app.tabIndex = -1;
    app.focus({preventScroll: false});
  });
})();
