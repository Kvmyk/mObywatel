(() => {
  const jezyki = {pl: 'Polski', en: 'English', uk: 'Українська'};

  window.Ekrany = window.Ekrany || {};
  window.Ekrany['jezyk'] = {
    tytul: 'Język',
    opis: 'Zmień język aplikacji.',
    render(element) {
      const lista = document.createElement('ul');
      lista.className = 'dn-l';
      lista.dataset.t = '0';
      for (const [kod, nazwa] of Object.entries(jezyki)) {
        const wiersz = document.createElement('li');
        const link = document.createElement('a');
        const url = new URL(location.href);
        url.searchParams.set('lang', kod);
        link.href = url.href;
        link.className = 'dn-b';
        link.lang = kod;
        link.textContent = nazwa;
        if (kod === window.LANG) link.setAttribute('aria-current', 'true');
        wiersz.append(link);
        lista.append(wiersz);
      }
      element.replaceChildren(lista);
    }
  };
})();
