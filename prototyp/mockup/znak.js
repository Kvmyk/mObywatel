/* Znak mObywatela: odbiorca pokazuje znak lub kod, nadawca potwierdza zakres. */
const DEV = 'telefon-' + Math.random().toString(36).slice(2, 12);
let KLUCZ_ZNAKU = null;   // 128-bitowy klucz urządzenia od serwera (pierwszy beat); bez niego serwer nie wyda danych ani nonce
const hhmm = () => new Date().toLocaleTimeString('pl-PL', {hour:'2-digit', minute:'2-digit'});
const mmss = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
const API = (url, body) => fetch(url, body ? {
  method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(body)
} : {cache:'no-store'}).then(response => response.json());
const rowsHTML = rows => rows.map(([label, value]) =>
  `<div class="drow"><span>${esc(label)}</span>${value === 'foto' ? '<span class="dph"><span class="ph"></span></span>' : `<b>${esc(String(value))}</b>`}</div>`).join('');
const MOJE = Object.assign({foto:'foto'}, OS.moje);
const ZAKRESY = {
  pelnoletnosc:{nazwa:'Tylko pełnoletność', pola:[['Pełnoletność','pelnoletnosc']]},
  imie_zdjecie:{nazwa:'Imię, nazwisko i zdjęcie', pola:[['Imię i nazwisko','imie_nazwisko'],['Zdjęcie','foto']]},
  prawo_jazdy:{nazwa:'Prawo jazdy', pola:[['Zdjęcie','foto'],['Imię i nazwisko','imie_nazwisko'],['Prawo jazdy','prawo_jazdy']]},
  tozsamosc:{nazwa:'Tożsamość z PESEL i numerem dowodu', pola:[['Zdjęcie','foto'],['Imię i nazwisko','imie_nazwisko'],['Data urodzenia','data_urodzenia'],['PESEL','pesel'],['Numer dowodu','nr_dowodu']]},
  mstluczka:{nazwa:'Dane do oświadczenia', pola:[['Kierowca','imie_nazwisko'],['Pojazd','pojazd'],['OC','oc'],['Prawo jazdy','prawo_jazdy']]}
};
let PS = null, ZS = null, MOJ_CEL = 'pelnoletnosc';
const tokenClock = ZNAK.clock(() => rysujZnaki());
const localZnak = ZNAK.channel(DEV, () => ZS && !ZS.received ? zaproszenie() : null, (data, cel) => {
  if (!ZS || ZS.received || cel !== MOJ_CEL) return false;
  odebrano(data);
  return true;
});
const znakServer = /^https?:$/.test(location.protocol)
  && (location.pathname === '/' || /\/aplikacja\/?$/.test(location.pathname));
function zaproszenie() {
  return {token:tokenClock.token, kind:'telefon', kto:'Telefon z mObywatelem',
    cel:MOJ_CEL, zakres:ZAKRESY[MOJ_CEL].pola};
}
function rysujZnaki() {
  document.querySelectorAll('.live .znak, .live:empty, #mojZnak').forEach(node => {
    if (node.matches('.znak')) node.outerHTML = ZNAK.svg(tokenClock.token);
    else node.innerHTML = ZNAK.svg(tokenClock.token);
  });
  const code = $('#zCode');
  if (code && ZS && !ZS.received) {
    const nowy = ZNAK.toCode(tokenClock.token);
    if (code.textContent && code.textContent !== nowy) statusKodu('Kod się zmienił. Użyj nowego kodu.');
    code.textContent = nowy;
    ZS.ostrzezono = false;
  }
  showRemaining();
}
function statusKodu(tekst) {
  const status = $('#zWydluzWynik');
  if (status) status.textContent = window.T ? T(tekst) : tekst;
}
function showRemaining() {
  const time = $('#zRem');
  if (!time || !ZS || ZS.received) return;
  const sekundy = tokenClock.seconds(), odliczanie = mmss(sekundy);
  if (time.textContent !== odliczanie) time.textContent = odliczanie;
  if (sekundy <= 20 && sekundy > 0 && !ZS.ostrzezono) {
    ZS.ostrzezono = true;
    statusKodu('Kod wkrótce się zmieni. Możesz wydłużyć czas.');
  }
}
tokenClock.rotate();
new MutationObserver(() => {
  document.querySelectorAll('.live:empty').forEach(node => { node.innerHTML = ZNAK.svg(tokenClock.token); });
}).observe(document.body, {childList:true, subtree:true});
async function beat() {
  if (!znakServer || (document.visibilityState !== 'visible' && !ZS)) return;
  const st = ZS;
  const offered = zaproszenie();
  try {
    const reply = await API('/api/znak/beat', {dev:DEV, klucz:KLUCZ_ZNAKU, ...offered});
    if (reply.klucz) KLUCZ_ZNAKU = reply.klucz;
    if (reply.zmien && tokenClock.token === offered.token) {
      tokenClock.rotate();
      return;
    }
    if (ZS !== st) return;
    if (reply.skanuje) {
      const wait = $('#zx .wait');
      if (wait) wait.textContent = 'Druga osoba potwierdza przekazanie…';
    }
    (reply.otrzymane || []).forEach(odebrano);
  } catch {}
}
setInterval(beat, 1200);
async function znajdzOdbiorce(token) {
  const local = await localZnak.lookup(token);
  if (local) return local;
  if (!znakServer) return null;
  if (!KLUCZ_ZNAKU) await beat();
  return API('/api/znak/kto', {t:token, dev:DEV, klucz:KLUCZ_ZNAKU});
}
async function przekaz(odbiorca, share) {
  if (odbiorca.local) return localZnak.share(odbiorca, share);
  // nonce z /api/znak/kto: jednorazowy, ważny tylko dla tego odbiorcy i tego skanera
  const reply = await API('/api/znak/przekaz', {to:odbiorca.dev, from:DEV, klucz:KLUCZ_ZNAKU, nonce:odbiorca.nonce, ...share});
  return reply.ok;
}
/* „Zweryfikowane przez serwer” pokazujemy dopiero, gdy serwer potwierdzi swój podpis danych (przekazanie lokalne go nie ma) */
async function weryfikujZnak(message) {
  if (!message?.podpis || !znakServer) return false;
  try { return !!(await API('/api/znak/weryfikuj', {do:DEV, item:message})).ok; } catch { return false; }
}
function znakLogShare(odbiorca, zakres, kanal) {
  try {
    const saved = JSON.parse(localStorage.getItem('mob.udostepnienia') || '[]');
    const log = Array.isArray(saved) ? saved : [];
    log.push({czas:new Date().toISOString(), odbiorca, zakres, kanal, osoba:OS.id});
    localStorage.setItem('mob.udostepnienia', JSON.stringify(log));
  } catch {}
}

function pScreen(html, cls = '', id = 'qrx') {
  let o = $('#' + id);
  if (!o) {
    o = el(`<div class="qrx" id="${id}" role="dialog" aria-modal="true"></div>`);
    app.append(o);
  }
  o.className = 'qrx on ' + cls;
  o.innerHTML = html;
  o.querySelector('[data-close]').onclick = () => id === 'qrx' ? pFinish({ok:false}) : zFinish({ok:false});
  return o;
}
function pTop(title) {
  return `<div class="qtop"><button class="qclose" data-close aria-label="Zamknij"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6.5 6.5 11 11m0-11-11 11" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button><b>${title}</b><span></span></div>`;
}
function pStopCam() {
  if (!PS) return;
  PS.stream?.getTracks().forEach(track => track.stop());
  PS.stream = null;
  PS.run = false;
}
function pFinish(outcome) {
  const st = PS;
  if (!st) return;
  pStopCam();
  PS = null;
  closeZnakScreen('#qrx', () => !PS);
  st.resolve(st.outcome || outcome);
}
function closeZnakScreen(selector, closed) {
  const o = $(selector);
  if (!o) return;
  o.classList.remove('on');
  setTimeout(() => { if (closed() && !o.classList.contains('on')) o.innerHTML = ''; }, 320);
}
function qrFlow(opt = {}) {
  if (PS) pFinish({ok:false});
  return new Promise(resolve => {
    PS = {resolve, opt, run:true};
    if (opt.wybor) pMenu();
    else pScan();
  });
}
function pMenu() {
  const o = pScreen(`${pTop('Kod QR')}<div class="qbody">
    <button type="button" class="qopt" id="qrScan"><span class="qi" aria-hidden="true">${svg('scan')}</span><span class="qt"><b>Zeskanuj kod</b><small>Przekaż swoje dane</small></span></button>
    <button type="button" class="qopt" id="qrReceive"><span class="qi" aria-hidden="true">${svg('qr')}</span><span class="qt"><b>Pokaż mój kod</b><small>Przyjmij dane od innej osoby</small></span></button>
  </div>`, 'light');
  o.querySelector('#qrScan').onclick = () => pScan();
  o.querySelector('#qrReceive').onclick = async () => {
    pFinish({ok:false});
    await przyjmijFlow();
    window.AppFocus?.afterTransition(qrButton);
  };
}
async function pScan() {
  const st = PS;
  const o = pScreen(`${pTop('Przekaż swoje dane')}
    <div class="cam"><video playsinline muted autoplay></video><div class="guide"><span></span></div><p class="camhint" role="status">Uruchamiam aparat…</p></div>
    <div class="qscanfoot">
      <p class="lh">Nakieruj aparat na znak mObywatela u odbiorcy lub wpisz kod widoczny pod znakiem.</p>
      <button class="qalt" id="wpiszKod">Wpisz kod</button>
      <button class="qalt" id="pokazZnak">Przyjmij dane</button>
      <a class="znak-demo-link" href="${znakServer ? '/komputer' : 'komputer.html'}" target="_blank" rel="noopener">Otwórz przykładowy ekran odbiorcy</a>
    </div>`, 'dark scan');
  const hint = o.querySelector('.camhint');
  o.querySelector('#wpiszKod').onclick = () => pWpiszKod();
  o.querySelector('#pokazZnak').onclick = () => { pFinish({ok:false}); przyjmijFlow(); };
  let stream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:1280},height:{ideal:720}},audio:false});
  } catch {
    if (PS === st && st.run) hint.textContent = 'Aparat jest niedostępny. Możesz wpisać kod.';
    return;
  }
  if (PS !== st || !st.run) {
    stream.getTracks().forEach(track => track.stop());
    return;
  }
  st.stream = stream;
  hint.removeAttribute('role');
  const video = o.querySelector('video');
  video.srcObject = stream;
  try { await video.play(); } catch {}
  if (PS !== st || !st.run) return;
  o.querySelector('.cam').classList.add('live');
  hint.textContent = 'Szukam znaku…';
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d', {willReadFrequently:true});
  let last;
  async function scan() {
    if (!st.run || PS !== st) return;
    if (video.readyState >= 2 && video.videoWidth) {
      const w = 480, h = Math.round(w * video.videoHeight / video.videoWidth);
      canvas.width = w;
      canvas.height = h;
      ctx.drawImage(video, 0, 0, w, h);
      const found = ZNAK.decode(ctx.getImageData(0, 0, w, h).data, w, h)?.token;
      o.querySelector('.guide').classList.toggle('seen', found !== undefined);
      if (found === tokenClock.token) hint.textContent = 'To Twój znak. Zeskanuj znak odbiorcy.';
      else if (found !== undefined && found === last) {
        hint.textContent = 'Rozpoznano znak, sprawdzam…';
        try {
          const recipient = await znajdzOdbiorce(found);
          if (PS !== st || !st.run) return;
          if (recipient?.dev) { pStopCam(); pConsent(recipient); return; }
          hint.textContent = 'Znak jest nieaktualny. Poproś o aktualny znak.';
        } catch {
          hint.textContent = 'Brak połączenia. Spróbuj ponownie lub wpisz kod.';
        }
      }
      last = found;
    }
    setTimeout(scan, 90);
  }
  scan();
}
function pWpiszKod() {
  const st = PS;
  pStopCam();
  const o = pScreen(`${pTop('Wpisz kod')}<div class="qbody">
    <form class="az-form" novalidate>
      <label>Pięć cyfr z ekranu odbiorcy<input name="kod" inputmode="numeric" maxlength="5" pattern="[0-9]{5}" autocomplete="off" required></label>
      <button type="submit" class="qbtn primary">Sprawdź kod</button>
      <p class="qnote" role="status"></p>
    </form></div>`, 'light');
  const form = o.querySelector('form');
  const input = form.elements.kod;
  const button = form.querySelector('button');
  const note = form.querySelector('[role=status]');
  function bladKodu(tekst) {
    input.setAttribute('aria-invalid', 'true');
    input.focus();
    note.textContent = tekst;
  }
  input.addEventListener('input', () => {
    if (input.hasAttribute('aria-invalid')) note.textContent = '';
    input.removeAttribute('aria-invalid');
  });
  input.focus();
  form.onsubmit = async e => {
    e.preventDefault();
    const token = ZNAK.fromCode(input.value);
    if (button.disabled) return;
    if (token === null || token === tokenClock.token) {
      bladKodu(token === null ? 'Sprawdź cyfry i wpisz kod ponownie.' : 'To Twój kod. Wpisz kod odbiorcy.');
      return;
    }
    button.disabled = true;
    note.textContent = 'Sprawdzam kod…';
    try {
      const recipient = await znajdzOdbiorce(token);
      if (PS !== st || !form.isConnected) return;
      if (recipient?.dev) { pConsent(recipient); return; }
      bladKodu('Nie znaleziono kodu. Poproś odbiorcę o aktualny kod.');
    } catch {
      if (PS === st && form.isConnected) {
        input.focus();
        note.textContent = 'Brak połączenia. Spróbuj ponownie.';
      }
    } finally {
      button.disabled = false;
    }
  };
}
function pConsent(recipient) {
  const st = PS;
  const scope = ZAKRESY[recipient.cel] || ZAKRESY.pelnoletnosc;
  const rows = scope.pola.map(([label, key]) => [label, MOJE[key] ?? 'Brak danych']);
  const o = pScreen(`${pTop('Przekaż swoje dane')}<div class="qbody">
    <div class="who"><div><small>Odbiorca danych</small><b>${esc(recipient.kto || 'Odbiorca')}</b></div></div>
    <h3 class="qh">Odbiorca zobaczy</h3><div class="dlist">${rowsHTML(rows)}</div>
    ${recipient.cel === 'tozsamosc' ? '<p class="qnote">Odbiorca prosi też o PESEL i numer dowodu. Potwierdź, jeśli są potrzebne do tej sprawy.</p>' : ''}
    <p class="qnote">Przekazanie jest jednorazowe.</p>
    <div class="qbtns"><button class="qbtn ghost">Odmów</button><button class="qbtn primary">Przekaż swoje dane</button></div>
    <p class="qnote" role="status"></p></div>`, 'light');
  const decline = o.querySelector('.ghost');
  const accept = o.querySelector('.primary');
  const note = o.querySelector('[role=status]');
  decline.onclick = () => {
    przekaz(recipient, {ok:false}).catch(() => {});
    pFinish({ok:false});
  };
  accept.onclick = async () => {
    accept.disabled = decline.disabled = true;
    await faceid();
    if (PS !== st) return;
    const dane = {cel:recipient.cel, rows};
    if (rows.some(([, value]) => value === 'foto')) dane.foto = OS.id;
    if (recipient.cel === 'mstluczka') dane.pojazd = {model:MOJE.pojazd_model, kolor:MOJE.pojazd_kolor};
    let sent;
    try { sent = await przekaz(recipient, {ok:true, dane}); } catch {}
    if (!sent) {
      if (PS === st) {
        note.textContent = 'Odbiorca jest niedostępny. Spróbuj ponownie lub poproś o nowy kod.';
        accept.disabled = decline.disabled = false;
      }
      return;
    }
    const zakres = rows.map(([label]) => label);
    znakLogShare(recipient.kto, zakres, recipient.kind);
    st.outcome = {ok:true, wynik:{przekazano:true, odbiorca:recipient.kto, zakres, godzina:hhmm()}};
    if (PS !== st) return;
    const done = pScreen(`${pTop('Dane przekazane')}<div class="qbody qdone">
      <div class="bigok">${svg('check')}</div><h2>Dane przekazane</h2><p>${esc(recipient.kto)} · ${hhmm()}</p>
      <button class="qbtn primary wide">Gotowe</button></div>`, 'light');
    done.querySelector('.qbtn').onclick = () => pFinish(st.outcome);
  };
}

function przyjmijFlow(opt = {}) {
  if (ZS) zFinish({ok:false});
  const requested = opt.cel === 'tozsamosc' ? 'imie_zdjecie' : opt.cel;
  MOJ_CEL = Object.hasOwn(ZAKRESY, requested) ? requested : 'pelnoletnosc';
  return new Promise(resolve => {
    ZS = {resolve};
    zShow();
    tokenClock.rotate();
    beat();
  });
}
function zShow() {
  const choices = Object.entries(ZAKRESY).filter(([key]) => key !== 'mstluczka');
  const o = pScreen(`${pTop('Przyjmij dane')}<div class="qbody c mz">
    ${MOJ_CEL === 'mstluczka' ? '<p class="qnote">Zakres: dane do oświadczenia o zdarzeniu.</p>' :
    `<label class="qscopepick">Jakie dane chcesz otrzymać?
      <select id="zScope">${choices.map(([key, value]) => `<option value="${key}"${key === MOJ_CEL ? ' selected' : ''}>${value.nazwa}</option>`).join('')}</select></label>`}
    <div class="mojznak" id="mojZnak"></div>
    <p class="qcode">Kod <strong id="zCode"></strong></p>
    <p class="qnote c">Poproś drugą osobę, by wybrała „Przekaż swoje dane”, a potem zeskanowała znak lub wpisała kod.</p>
    <p class="qnote c">Zmiana kodu za <b id="zRem"></b></p>
    <button class="qwydluz" id="zWydluz">Wydłuż czas o 60 s</button>
    <p class="qnote c" id="zWydluzWynik" role="status" aria-atomic="true" data-t="0"></p>
    <div class="wait" role="status">Czekam na dane…</div></div>`, 'light', 'zx');
  const scope = o.querySelector('#zScope');
  if (scope) scope.onchange = () => {
    MOJ_CEL = scope.value;
    tokenClock.rotate();
    beat();
  };
  o.querySelector('#zWydluz').onclick = () => {
    tokenClock.extend();
    ZS.ostrzezono = false;
    showRemaining();
    statusKodu('Wydłużono czas o 60 sekund.');
  };
  ZS.tick = setInterval(showRemaining, 250);
}
function zFinish(outcome) {
  const st = ZS;
  ZS = null;
  MOJ_CEL = 'pelnoletnosc';
  clearInterval(st?.tick);
  closeZnakScreen('#zx', () => !ZS);
  if (st) st.resolve(outcome);
}
function odebrano(message) {
  if (!ZS && message.ok) ZS = {resolve:() => {}};
  const st = ZS;
  if (!st || st.received) return;
  if (!message.ok) {
    const wait = $('#zx .wait');
    if (wait) wait.textContent = 'Druga osoba odmówiła. Możesz poprosić ponownie.';
    return;
  }
  st.received = true;
  clearInterval(st.tick);
  const data = message.dane || {};
  const rows = data.rows || [];
  const hasPhoto = rows.some(row => row[1] === 'foto');
  const rest = rows.filter(row => row[1] !== 'foto');
  const name = rest.find(row => row[0] === 'Imię i nazwisko' || row[0] === 'Kierowca')?.[1];
  const cel = data.cel;
  const scope = ZAKRESY[cel] || ZAKRESY.pelnoletnosc;
  const wynik = {imie_nazwisko:name || 'osoba pełnoletnia', zakres:scope.nazwa, dane:Object.fromEntries(rest), status:'przekazane z mObywatela'};
  const photo = /^[a-z]+$/.test(data.foto || '') ? data.foto : 'marta';
  let left = 180;
  const o = pScreen(`${pTop('Dane przyjęte')}<div class="qbody">
    <div class="okbar">${svg('check')}<b>Dane z mObywatela</b><span>${hhmm()}</span></div>
    <p class="zweryf" role="status" hidden>${svg('shield')}<span>Zweryfikowane przez serwer</span></p>
    ${hasPhoto ? `<div class="person"><span class="pav photo"><span class="ph" style="background-image:url(assets/foto-${photo}.jpg)"></span></span></div>` : ''}
    ${data.pojazd?.model && typeof SYLWETKI !== 'undefined' ? `<div class="otrz-syl">${SYLWETKI.svg(String(data.pojazd.model),String(data.pojazd.kolor || ''))}</div>` : ''}
    <div class="dlist">${rowsHTML(rest)}</div>
    <p class="qnote c">Dane znikną z ekranu za <b class="pt">${mmss(left)}</b></p>
    <button class="qbtn primary wide">${cel === 'mstluczka' ? 'Dalej' : 'Zakończ'}</button></div>`, 'light', 'zx');
  const done = () => zFinish({ok:true, wynik});
  weryfikujZnak(message).then(ok => {
    const badge = o.querySelector('.zweryf');
    if (!ok || !badge || ZS !== st) return;
    badge.hidden = false;
    wynik.zweryfikowane_przez_serwer = true;
  });
  st.tick = setInterval(() => {
    o.querySelector('.pt').textContent = mmss(--left);
    if (!left) done();
  }, 1000);
  o.querySelector('.qbtn').onclick = done;
}

document.addEventListener('click', e => {
  const sign = e.target.closest?.('.face .live');
  if (!sign) return;
  e.preventDefault();
  e.stopPropagation();
  przyjmijFlow();
}, true);
function odkryjDane(e) {
  if (!e.target.closest?.('.face .reveal')) return;
  e.preventDefault();
  e.stopPropagation();
  app.classList.remove('ukryte');
}
['pointerdown','pointerup','click'].forEach(event => document.addEventListener(event, e => {
  if (e.target.closest?.('.face .reveal')) {
    if (event === 'click') odkryjDane(e);
    else e.stopPropagation();
  }
}, true));
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') app.classList.add('ukryte');
});
document.addEventListener('keydown', e => {
  if (e.key === 'Enter' || e.key === ' ') odkryjDane(e);
  if (e.key === 'Escape' && (PS || ZS)) {
    e.preventDefault();
    e.stopImmediatePropagation();
    if (PS) pFinish({ok:false});
    else zFinish({ok:false});
  }
}, true);
const qrButton = $('#qrBtn');
if (qrButton) qrButton.onclick = async () => {
  await qrFlow({wybor:true});
  window.AppFocus?.afterTransition(qrButton);
};
