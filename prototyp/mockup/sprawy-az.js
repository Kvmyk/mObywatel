(() => {
  const meldunek = 'https://www.gov.pl/web/gov/zamelduj-sie-na-pobyt-staly-lub-czasowy-dluzszy-niz-3-miesiace';
  const pojazd = 'https://www.gov.pl/web/gov/zarejestruj-pojazd';
  const kary = 'https://samorzad.gov.pl/web/powiat-sokolowski/informacja2';
  const pcc = 'https://www.gov.pl/web/gov/zaplac-podatek-od-czynnosci-cywilnoprawnych';
  const zus = 'https://www.zus.pl/swiadczenia/swiadczenia-dla-rodzin/swiadczenie-wychowawcze-800-plus';
  const ezus = 'https://www.zus.pl/ezus/logowanie?jezyk=pl';
  const link = (url, label, cls = '') => `<a class="${cls}" href="${url}" target="_blank" rel="noopener">${label}</a>`;
  const iso = (date = new Date()) => [
    date.getFullYear(), date.getMonth() + 1, date.getDate()
  ].map(n => String(n).padStart(2, '0')).join('-');
  const day = date => new Date(date + 'T12:00:00');
  const addDays = (date, n) => {
    const d = day(date);
    d.setDate(d.getDate() + n);
    return iso(d);
  };
  const daysLeft = date => (Date.parse(date) - Date.parse(iso())) / 86400000;
  const displayDate = date => day(date).toLocaleDateString('pl-PL');
  const key = name => `mob.${OS.id}.${name}`;
  function read(name, fallback) {
    if (window.Stan?.get) return window.Stan.get(name) ?? fallback;
    try { return JSON.parse(localStorage.getItem(key(name))) ?? fallback; }
    catch { return fallback; }
  }
  function save(name, value) {
    if (window.Stan?.set) window.Stan.set(name, value);
    else {
      try { localStorage.setItem(key(name), JSON.stringify(value)); } catch {}
    }
  }
  function addCase(id, tytul, termin, nastepnyKrok, kategoria, status = 'do-zalatwienia') {
    const scenariusz = id.startsWith('wznow800-') ? 'wznow800' : id;
    const sprawa = {id, tytul, status, termin, nastepnyKrok, kategoria, akcja:{scenariusz, etykieta:'Otwórz'}};
    if (window.Stan?.dodajSprawe) {
      window.Stan.dodajSprawe(sprawa);
      const seed = window.Stan.sprawy?.().find(item => /^kafelek-/.test(item.id) && item.akcja?.sprawa === id);
      if (seed) window.Stan.usunSprawe?.(seed.id);
    }
    else save(id, sprawa);
  }
  function tile(data) {
    if (window.Dzis) return;
    if (typeof TILES === 'undefined' || !Array.isArray(TILES)) return;
    const match = TILES.find(t => t.k === data.k);
    if (match) Object.assign(match, data);
    else TILES.push(data);
    updateSummary();
  }
  function updateSummary() {
    const summary = document.querySelector('#tiles .rsum');
    if (summary) {
      summary.setAttribute('aria-label', `Do załatwienia: ${TILES.length}`);
      const count = summary.querySelector('.rdot');
      if (count) count.textContent = TILES.length;
      const subtitle = summary.querySelector('.tx small');
      if (subtitle?.lastChild?.nodeType === Node.TEXT_NODE) {
        subtitle.lastChild.textContent = ` · pozostałe: ${TILES.length - 1}`;
      }
    }
  }
  function checklist(items) {
    return `<div class="az-checklist">${items.map(text => `<label><input type="checkbox"><span>${text}</span></label>`).join('')}</div>`;
  }
  async function dateForm(title, label, submit, extra = '', initial = iso(), earliest = '') {
    const c = await info({title, icon: 'clock', body: `<form class="az-form">
      <label>${label}<input type="date" name="data" ${earliest ? `min="${earliest}"` : ''} max="${iso()}" value="${initial}" required></label>
      ${extra}<button class="btn primary">${title === 'Zameldowanie' ? 'Zapisz sprawę' : 'Dalej'}</button></form>`});
    const form = c.querySelector('form');
    form.onsubmit = e => {
      e.preventDefault();
      const values = new FormData(form);
      form.querySelectorAll('input, select, button').forEach(control => { control.disabled = true; });
      act(() => submit(values));
    };
  }
  function remindMeldunek(termin) {
    const data = read('zameldowaniePrzypomnienie', null);
    const reminder = data?.termin === termin ? data.data : null;
    tile({i:'id', k:'zameldowanie', sprawa:'zameldowanie', h:'Zameldowanie', d:`Termin: ${displayDate(termin)}`,
      u:reminder && daysLeft(reminder) <= 0 && daysLeft(termin) >= 0,
      s:reminder ? `Przypomnienie w aplikacji: ${displayDate(reminder)}` : 'Złóż zgłoszenie na gov.pl lub w urzędzie gminy',
      q:'Chcę się zameldować'});
  }
  async function zameldowanie(rola, data) {
    const termin = addDays(data, 30);
    const next = 'Złóż zgłoszenie na gov.pl lub w urzędzie gminy';
    const source = link(meldunek, 'gov.pl · Zameldowanie');
    const poprzedniTermin = read('zameldowanieTermin', null);
    const poprzedniePrzypomnienie = read('zameldowaniePrzypomnienie', null);
    const poprzedniaSprawa = window.Stan?.sprawa?.('zameldowanie') ?? read('zameldowanie', null);
    await info({
      title: 'Co przygotować do zameldowania', icon: 'doc', source,
      body: checklist([
        rola === 'wlasciciel'
          ? 'Numer księgi wieczystej online. Przygotuj też dokument potwierdzający prawo do lokalu, np. akt notarialny, na wypadek gdy urząd poprosi o załącznik.'
          : 'Umowa najmu jako dokument potwierdzający prawo do lokalu. Jeśli nie masz tytułu prawnego, przygotuj potwierdzenie pobytu od właściciela i dokument potwierdzający jego prawo do lokalu.',
        'Online: dane do logowania i podpisania zgłoszenia, np. profil zaufany.',
        'W urzędzie: formularz zgłoszenia i dowód osobisty lub paszport.'
      ])
    });
    const cofnij = () => {
      save('zameldowanieTermin', poprzedniTermin);
      save('zameldowaniePrzypomnienie', poprzedniePrzypomnienie);
      if (!window.Stan) save('zameldowanie', poprzedniaSprawa);
      else if (poprzedniaSprawa) window.Stan.dodajSprawe(poprzedniaSprawa);
      else window.Stan.usunSprawe?.('zameldowanie');
      window.Dzis?.seed();
    };
    save('zameldowanieTermin', termin);
    addCase('zameldowanie', 'Zameldowanie', termin, next, 'Mieszkanie');
    remindMeldunek(termin);
    await result({
      title:'Zameldowanie zapisane', cofnij, sprawa:false, rows:[['Następny krok',next]],
      body:link(meldunek, 'Otwórz usługę na gov.pl', 'az-link')
    });
    if (daysLeft(termin) < 0) return;
    const dzien = daysLeft(termin) > 5 ? addDays(termin, -5) : iso();
    chips([{label:'Ustaw przypomnienie na '+displayDate(dzien), go:() => {
      const przed = window.Stan?.sprawa('zameldowanie')?.przypomnienie;
      save('zameldowaniePrzypomnienie', {termin, data:dzien});
      window.Stan?.aktualizujSprawe?.('zameldowanie', {przypomnienie:dzien});
      remindMeldunek(termin);
      return result({title:'Przypomnienie zapisane', sprawa:false, cofnij:()=>{
        save('zameldowaniePrzypomnienie', poprzedniePrzypomnienie);
        window.Stan?.aktualizujSprawe('zameldowanie',{przypomnienie:przed});
        remindMeldunek(termin);
      }, rows:[['Data', displayDate(dzien)]]});
    }}, {label:'Pomiń'}]);
  }
  const rejTitle = 'Rejestracja auta po zakupie';
  const pccStep = 'Złóż PCC-3 i zapłać podatek, jeśli jest należny';
  function registrationTile(termin) {
    const left = daysLeft(termin);
    tile({i:'car', k:'rejestracjaAuta', sprawa:'rejestracjaAuta', h:rejTitle, u:left <= 7,
      d:left > 0 ? `Do 30. dnia zostało: ${left} dni` : left === 0 ? 'Dziś mija 30. dzień od zakupu' : 'Minęło ponad 30 dni od zakupu',
      s:`30. dzień od zakupu: ${displayDate(termin)}`, q:'Chcę zarejestrować kupione auto'});
  }
  async function tracker(data, termin, steps, index) {
    const previous = read('rejestracjaPostep', null);
    if (previous?.data === data && previous.steps?.join() === steps.join()) {
      index = Math.max(index, previous.index);
    }
    const previousCase = window.Stan?.sprawa('rejestracjaAuta') || read('rejestracjaAuta', null);
    const step = steps[index];
    const done = !step;
    save('rejestracjaPostep', {data, steps, index});
    addCase('rejestracjaAuta', rejTitle, termin, step || 'Odebrano dowód rejestracyjny',
      'Pojazdy', done ? 'zakonczona' : 'w-toku');
    if (!done) registrationTile(termin);
    else if (!window.Dzis && typeof TILES !== 'undefined' && Array.isArray(TILES)) {
      const i = TILES.findIndex(t => t.k === 'rejestracjaAuta');
      if (i >= 0) TILES.splice(i, 1);
      updateSummary();
    }
    const c = await result({
      icon:'car', title:'Postęp rejestracji', sprawa:false, cofnij:()=>{
        save('rejestracjaPostep', previous);
        if (!window.Stan) save('rejestracjaAuta', previousCase);
        else if (previousCase) window.Stan.dodajSprawe(previousCase);
        else window.Stan.usunSprawe('rejestracjaAuta');
        window.Dzis?.seed();
      },
      body:`<ol class="az-steps">${steps.map((s, i) => `<li class="${i < index ? 'done' : ''}"${i === index ? ' aria-current="step"' : ''}>${s}${i < index ? ' <span>· Gotowe</span>' : ''}</li>`).join('')}</ol>
        ${done ? '<p>Rejestracja zakończona w Twojej liście spraw.</p>' : `<p><strong>Następny krok:</strong> ${step}</p><button class="btn primary az-step-done">Oznacz krok jako wykonany</button>`}`
    });
    const button = c.querySelector('.az-step-done');
    if (button) button.onclick = () => {
      button.disabled = true;
      act(() => tracker(data, termin, steps, index + 1));
    };
  }
  async function rejestracja(values) {
    const data = values.get('data');
    const termin = addDays(data, 30);
    const left = daysLeft(termin);
    const pccDate = addDays(data, 14);
    const taxable = values.get('pcc') === 'tak';
    const value = Number(values.get('wartosc'));
    const tax = value > 1000 ? `${Math.round(value * 0.02).toLocaleString('pl-PL')} zł przy podanej wartości`
      : value > 0 ? '0 zł przy wartości rynkowej do 1000 zł' : '2% wartości rynkowej';
    const steps = [
      'Przygotuj dokumenty i sprawdź OC',
      ...(taxable ? [pccStep] : []),
      'Złóż wniosek w wydziale komunikacji',
      'Odbierz dowód rejestracyjny'
    ];
    await info({
      icon:'clock', title:'Termin na złożenie wniosku',
      body:`<p class="az-countdown"><strong>${left > 0 ? `Dni do 30. dnia od zakupu: ${left}` : left === 0 ? 'Dziś mija 30. dzień od zakupu' : `Dni po 30. dniu od zakupu: ${-left}`}</strong><br>${displayDate(termin)}</p>
      <p>Jeśli nie złożysz wniosku w terminie, grozi Ci 500 zł kary. Po 180 dniach od zakupu bez wniosku kara wynosi 1000 zł.</p>
      ${left < 0 ? '<p>Złóż wniosek jak najszybciej.</p>' : ''}`,
      source:link(kary, 'gov.pl · Terminy i kary')
    });
    await info({
      icon:'doc', title:'Co przygotować po zakupie',
      body:checklist([
        'Wniosek o rejestrację i umowa sprzedaży lub faktura.',
        'Dowód rejestracyjny pojazdu.',
        'Ważne badanie techniczne. Gdy urząd potrzebuje potwierdzenia, przygotuj zaświadczenie ze stacji kontroli pojazdów.',
        'Ważne OC. Sprawdź polisę przejętą od sprzedawcy.',
        'Tablice rejestracyjne. Możesz zachować polskie tablice zgodne z przepisami, jeśli są czytelne i w dobrym stanie.',
        `PCC-3, jeśli podatek jest należny. Złóż deklarację i zapłać w ciągu 14 dni od umowy. Przykład: przy wartości rynkowej 20 000 zł podatek wynosi 400 zł.${taxable ? ` Szacunek: ${tax}. 14. dzień od umowy: ${displayDate(pccDate)}.` : ''} ${link(pcc, 'Sprawdź zasady i zwolnienia na gov.pl')}`,
        'Opłata w urzędzie: 66,50 zł za dowód rejestracyjny i znaki legalizacyjne, 13,50 zł za pozwolenie czasowe oraz 80 zł za nowe zwykłe tablice samochodowe.'
      ]),
      source:link(pojazd, 'gov.pl · Zarejestruj pojazd')
    });
    const saved = await info({
      icon:'car', title:'Rejestracja krok po kroku',
      body:'<button class="btn primary az-registration">Zapisz sprawę i pokaż kroki</button>'
    });
    const button = saved.querySelector('.az-registration');
    button.onclick = () => {
      button.disabled = true;
      act(() => tracker(data, termin, steps, 0));
    };
  }
  Object.assign(S, {
    async zameldowanie() {
      window.ZRODLO_ODP = 'gov.pl · Zameldowanie';
      await say('Na zameldowanie masz 30 dni od zamieszkania pod nowym adresem. Zameldowanie jest bezpłatne.');
      chips([
        {label:'Mam mieszkanie na własność', go:() => dateForm('Zameldowanie', 'Kiedy zaczęło się zamieszkanie?', v => zameldowanie('wlasciciel', v.get('data')))},
        {label:'Wynajmuję mieszkanie', go:() => dateForm('Zameldowanie', 'Kiedy zaczęło się zamieszkanie?', v => zameldowanie('najemca', v.get('data')))}
      ]);
    },
    rejestracjaAuta() {
      const previous = read('rejestracjaPostep', null);
      return dateForm(rejTitle, 'Data zakupu używanego auta w Polsce', rejestracja,
        `<label>Czy chcesz sprawdzić PCC po zakupie od osoby prywatnej?
          <select name="pcc"><option value="tak">Tak</option><option value="nie"${previous && !previous.steps?.includes(pccStep) ? ' selected' : ''}>Pomiń obliczenie</option></select></label>
        <label>Wartość rynkowa w zł (opcjonalnie)<input type="number" name="wartosc" min="0.01" step="0.01"></label>`,
        previous?.data || iso(), '2024-01-01');
    },
    async wznow800() {
      const now = new Date();
      const year = now.getFullYear() + (now.getMonth() >= 6 ? 1 : 0);
      const start = `${year}-02-01`;
      const termin = `${year}-04-30`;
      const next = daysLeft(start) > 0 ? `Złóż wniosek w eZUS od 1 lutego ${year} r.` : 'Złóż wniosek w eZUS';
      const c = await info({
        icon:'baby', title:`800+ na okres od 1 czerwca ${year} r.`, source:link(zus, 'ZUS · Świadczenie 800+'),
        body:`<p>Wnioski na nowy okres ruszają 1 lutego ${year} r. Złóż wniosek do 30 kwietnia ${year} r., aby zachować ciągłość wypłat.</p>
          ${daysLeft(termin) < 0 ? `<p>Jeśli złożysz wniosek do 30 czerwca ${year} r., nadal możesz dostać wyrównanie od czerwca.</p>` : ''}
          <p><strong>Następny krok:</strong> ${next.replace(/\.$/, '')}. Po zalogowaniu wybierz „Rodzina 800+”.</p>
          ${link(ezus, 'Przejdź do wniosku w eZUS', 'az-link')}`
      });
      c.querySelector('.az-link').addEventListener('click', () =>
        addCase(`wznow800-${year}`, '800+ na nowy okres', termin, next, 'Rodzina'));
    }
  });

  if (OS.id === 'kacper') tile({i:'id', h:'Zameldowanie w Gdańsku', d:'Do 30 dni od zamieszkania', k:'zameldowanie', sprawa:'zameldowanie', q:'Jak się zameldować?'});
  const registration = read('rejestracjaPostep', null);
  if (registration?.steps?.[registration.index]) registrationTile(addDays(registration.data, 30));
  else if (OS.id === 'jan' && !registration) tile({i:'car', h:rejTitle, d:'30 dni na złożenie wniosku po zakupie', k:'rejestracjaAuta', sprawa:'rejestracjaAuta', q:'Jak zarejestrować kupione auto?'});
  const month = new Date().getMonth();
  if (['marta','jan'].includes(OS.id) && month >= 1 && month <= 3) {
    tile({i:'baby', h:'800+ na nowy okres', d:'Wnioski od 1 lutego, ciągłość wypłat przy wniosku do 30 kwietnia',
      k:'wznow800', sprawa:'wznow800-'+new Date().getFullYear(), u:month === 3, q:'Jak złożyć wniosek 800+ na nowy okres?'});
  }
  const termin = read('zameldowanieTermin', null);
  if (termin) remindMeldunek(termin);

  const originalRoute = route;
  route = function (question) {
    if (typeof pending !== 'undefined' && pending) return originalRoute(question);
    const query = norm(question);
    if (/\b(zameldu|zameldow(anie|ac|al)|meldun|melduj|przemeld)/.test(query) && !/glosow/.test(query)) return S.zameldowanie();
    if (/^pokaz .*dowod/.test(query)) return originalRoute(question);
    if (/przerejestr|rejestr\w* .*(auto|auta|samoch|pojazd)|(auto|auta|samoch|pojazd).*rejestr|kupi(lem|lam) .*(auto|samoch|pojazd)/.test(query)) return S.rejestracjaAuta();
    if (/\b800\b/.test(query) && !/urodz|noworod/.test(query)) return S.wznow800();
    return originalRoute(question);
  };
})();
