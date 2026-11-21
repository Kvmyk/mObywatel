(() => {
  const uodo = 'https://uodo.gov.pl/504';
  const historiaPesel = 'https://www.gov.pl/web/gov/sprawdz-kto-weryfikowal-czy-masz-zastrzezony-numer-pesel';
  const persona = typeof OS === 'undefined' ? 'marta' : OS.id;
  const key = 'mob.' + persona + '.dostep';
  const seed = [
    {czas:'2026-09-28T09:11:00+02:00', odbiorca:'Bank Przykładowy', zakres:['Status zastrzeżenia PESEL'], kanal:'rejestr', przyklad:true},
    {czas:'2026-09-10T17:45:00+02:00', odbiorca:'Wypożyczalnia Przykładowa', zakres:['Zdjęcie','Imię i nazwisko','Prawo jazdy'], kanal:'web', przyklad:true}
  ];
  const consents = [
    ['muzeum', 'Muzeum Przykładowe', 'Imię i nazwisko do prowadzenia konta w programie członkowskim'],
    ['transport', 'Przewoźnik Przykładowy', 'Uprawnienie do zniżki przy zakupie biletu']
  ];
  const channel = {web:'Strona internetowa', telefon:'Znak mObywatela', rejestr:'Sprawdzenie w rejestrze'};
  function load(name, fallback) {
    try { return JSON.parse(localStorage.getItem(name)) ?? fallback; }
    catch { return fallback; }
  }
  function store(state) {
    try { localStorage.setItem(key, JSON.stringify(state)); } catch {}
  }
  const html = value => String(value).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const format = new Intl.DateTimeFormat('pl-PL', {dateStyle:'short', timeStyle:'short'});

  // W podstawowym trybie skryptowym S.pesel wywołuje przekazany callback po potwierdzeniu.
  if (typeof S !== 'undefined' && S.pesel) {
    const reserve = S.pesel;
    S.pesel = function (next) {
      return reserve.call(this, async () => {
        store({...load(key, {}), pesel:true});
        if (typeof next === 'function') await next();
      });
    };
  }

  window.Ekrany = window.Ekrany || {};
  window.Ekrany.dostep = {
    tytul: 'Moje dane i dostęp',
    opis: 'Sprawdź historię dostępu, blokady i zgody',
    render(el) {
      const state = load(key, {});
      const saved = load('mob.udostepnienia', []);
      const shares = (Array.isArray(saved) ? saved : []).filter(entry =>
        entry && (entry.osoba == null || entry.osoba === persona) &&
        typeof entry.odbiorca === 'string' && Array.isArray(entry.zakres) && Number.isFinite(Date.parse(entry.czas)));
      const history = [...shares, ...seed].sort((a, b) => Date.parse(b.czas) - Date.parse(a.czas));
      const recipients = [...new Set(history.filter(entry => entry.kanal !== 'rejestr').map(entry => entry.odbiorca))];
      const off = typeof OFF === 'undefined' ? {} : OFF;
      const pesel = off.uniew || (window.Stan?.get?.('peselZastrz') ?? state.pesel);
      const documentStatus = off.uniew ? 'Unieważniony' : off.zab ? 'Zawieszony' : 'Brak zawieszenia';
      const revoked = state.cofniete || [];
      el.innerHTML = `<div class="dostep-wrap">
        <section>
          <h3>Kto miał dostęp do danych</h3>
          <ul class="dostep-card">${history.map(entry => `<li>
            <strong>${html(entry.odbiorca)}</strong>
            <span>${entry.zakres.map(html).join(', ')}</span>
            <small><time datetime="${html(entry.czas)}">${format.format(new Date(entry.czas))}</time>
            · ${html(channel[entry.kanal] || 'Przekazanie danych')}${entry.przyklad ? ' · Przykład' : ''}</small>
          </li>`).join('')}</ul>
        </section>
        <section>
          <h3>Odbiorcy danych</h3>
          <ul class="dostep-card">${recipients.map((name, i) => `<li>
            <strong>${html(name)}</strong>
            <div class="dostep-actions">
              <button type="button" data-recipient="${i}" aria-expanded="false" aria-controls="dostep-request-${i}">Poproś o usunięcie</button>
              <a href="${uodo}" target="_blank" rel="noopener">Zgłoś do UODO</a>
            </div>
            <div id="dostep-request-${i}" hidden>
              <label>${html(name)} · wiadomość do odbiorcy
                <textarea rows="4" readonly>${html('Proszę o usunięcie moich danych osobowych przekazanych przez mObywatel oraz o odpowiedź na tę prośbę.')}</textarea>
              </label>
              <small>Skopiuj treść i wyślij ją do odbiorcy.</small>
            </div>
          </li>`).join('')}</ul>
        </section>
        <section>
          <h3>Blokady i zastrzeżenia</h3>
          <ul class="dostep-card">
            <li><strong>PESEL</strong><span>${pesel ? 'Zastrzeżony' : 'Niezastrzeżony'}</span>
              <a href="${historiaPesel}" target="_blank" rel="noopener">Sprawdź historię PESEL na gov.pl</a>
            </li>
            <li><strong>Dowód osobisty</strong><span>${documentStatus}</span>
              <span>${off.zastrz ? 'Zastrzeżony w bankach' : 'Brak zastrzeżenia w bankach'}</span>
            </li>
          </ul>
        </section>
        <section>
          <h3>Przykładowe zgody na dostęp do danych</h3>
          <ul class="dostep-card">${consents.map(([id, name, scope]) => `<li>
            <strong>${name}</strong><span>${scope}</span>
            <div class="dostep-actions">${revoked.includes(id) ? '<span>Zgoda cofnięta</span>' :
              `<button type="button" data-consent="${id}">Cofnij zgodę</button><span>Zgoda aktywna</span>`}</div>
          </li>`).join('')}</ul>
          <p role="status" class="dostep-feedback"></p>
        </section>
      </div>`;
      el.querySelectorAll('[data-recipient]').forEach(btn => {
        btn.onclick = () => {
          const panel = el.querySelector('#' + btn.getAttribute('aria-controls'));
          panel.hidden = !panel.hidden;
          btn.setAttribute('aria-expanded', String(!panel.hidden));
          if (!panel.hidden) panel.querySelector('textarea').select();
        };
      });
      el.querySelectorAll('[data-consent]').forEach(btn => {
        btn.onclick = () => {
          const current = load(key, {});
          store({...current, cofniete:[...new Set([...(current.cofniete || []), btn.dataset.consent])]});
          btn.disabled = true;
          btn.nextElementSibling.textContent = 'Zgoda cofnięta';
          el.querySelector('.dostep-feedback').textContent = 'Zgoda została cofnięta w prototypie.';
        };
      });
    }
  };

  document.addEventListener('DOMContentLoaded', () => {
    if (window.otworzEkran || typeof pTop !== 'function') return;
    const qr = document.querySelector('#qrBtn');
    if (!qr) return;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'ico';
    button.setAttribute('aria-label', 'Moje dane i dostęp');
    button.innerHTML = svg('shield');
    qr.before(button);
    const dialog = document.createElement('dialog');
    dialog.className = 'dostep-fallback';
    dialog.setAttribute('aria-label', 'Moje dane i dostęp');
    dialog.innerHTML = pTop('Moje dane i dostęp') + '<div></div>';
    app.append(dialog);
    dialog.querySelector('[data-close]').onclick = () => dialog.close();
    button.onclick = () => {
      window.Ekrany.dostep.render(dialog.lastElementChild);
      dialog.showModal();
    };
  });
})();
