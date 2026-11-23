(() => {
  const app = document.getElementById('app');
  if (!app) return;

  const builtIn = '#detail, #todo, #hmenu, #lmenu, .qrx';
  const dialogs = '[role="dialog"], [role="alertdialog"], [aria-modal="true"], dialog[open]';
  const closeControl = '[data-close], .qclose, .tx-close, #dclose, #ekranBack, .ai-x, .back, .close';
  const focusControl = 'button, a[href], input, select, textarea, [tabindex], [contenteditable="true"]';
  const stack = [];
  const blocked = new Set();
  let lastTrigger;
  let dialogId = 0;

  function visible(element) {
    return element.isConnected && element.getClientRects().length > 0 &&
      getComputedStyle(element).visibility === 'visible' &&
      !element.closest('[hidden], [aria-hidden="true"]');
  }

  function focusTarget(element) {
    if (!element || element === document.body || !visible(element) || element.closest('[inert]')) return false;
    if (!element.matches(focusControl)) element.tabIndex = -1;
    element.focus();
    if (document.activeElement !== element) return false;
    element.scrollIntoView({block: 'center', inline: 'nearest', behavior: 'instant'});
    return true;
  }

  let transition = 0;
  function afterTransition(target, fallback) {
    const token = ++transition;
    const active = document.activeElement;
    const started = performance.now();
    function attempt() {
      if (token !== transition || (document.activeElement !== active && document.activeElement !== document.body)) return;
      if (focusTarget(target)) return;
      if (target?.isConnected && performance.now() - started < 600) requestAnimationFrame(attempt);
      else focusTarget(fallback);
    }
    requestAnimationFrame(attempt);
  }
  window.AppFocus = {target: focusTarget, afterTransition};
  const style = document.createElement('style');
  style.textContent = '#app [tabindex="-1"]:focus-visible {outline:3px solid var(--focus);outline-offset:-3px}';
  document.head.append(style);

  function isOpen(element) {
    if (element.matches('#todo')) return app.classList.contains('todo') && visible(element);
    if (element.matches('#hmenu')) return app.classList.contains('hist') && visible(element);
    if (element.matches('#lmenu')) return app.classList.contains('menu') && visible(element);
    if (element.matches('#detail, .qrx')) return element.classList.contains('on') && visible(element);
    if (element.matches('dialog')) return element.open && visible(element);
    if (!visible(element)) return false;
    for (let parent = element; parent; parent = parent.parentElement) {
      const style = getComputedStyle(parent);
      if (style.opacity === '0' && style.pointerEvents === 'none') return false;
    }
    return true;
  }

  function surface(element) {
    return element.matches('#todo, #hmenu, #lmenu')
      ? element.querySelector('.tpanel, .panel') || element
      : element;
  }

  function focusables(element) {
    return [...element.querySelectorAll(focusControl)].filter(control =>
      control.tabIndex >= 0 && !control.matches(':disabled') &&
      !control.closest('[inert]') && visible(control));
  }

  function focusInside(element) {
    const dialog = surface(element);
    const controls = focusables(dialog);
    (controls.find(control => control.matches(closeControl)) || controls[0] || dialog).focus();
  }

  function nameDialog(element) {
    const dialog = surface(element);
    if ((!dialog.hasAttribute('role') || element.matches('#lmenu')) &&
        !dialog.matches('[role="dialog"], dialog')) dialog.setAttribute('role', 'dialog');
    if (dialog.getAttribute('aria-modal') !== 'true') dialog.setAttribute('aria-modal', 'true');
    if (!dialog.hasAttribute('tabindex')) dialog.tabIndex = -1;
    const heading = dialog.querySelector('h1, h2, .nav b, .qtop b, .hh span');
    const generated = dialog.getAttribute('aria-labelledby')?.startsWith('a11y-dialog-');
    if (!dialog.hasAttribute('aria-label') && (!dialog.hasAttribute('aria-labelledby') || generated) && heading) {
      if (!heading.id) heading.id = 'a11y-dialog-' + ++dialogId;
      if (dialog.getAttribute('aria-labelledby') !== heading.id) dialog.setAttribute('aria-labelledby', heading.id);
    } else if (!heading && !dialog.hasAttribute('aria-label') && !dialog.hasAttribute('aria-labelledby')) {
      dialog.setAttribute('aria-label', 'Okno dialogowe');
    }
  }

  function keepBackgroundInert(element) {
    const background = new Set();
    for (let current = element; current && current !== document.body; current = current.parentElement) {
      for (const sibling of current.parentElement.children) {
        if (sibling !== current && (sibling.id !== 'bnav' || element.id === 'faceid')) background.add(sibling);
      }
    }
    for (const node of blocked) {
      if (!background.has(node)) {
        node.inert = false;
        blocked.delete(node);
      }
    }
    for (const node of background) {
      if (!node.inert) {
        node.inert = true;
        blocked.add(node);
      }
    }
  }

  function sync() {
    const previous = stack.at(-1);
    const active = document.activeElement;
    const opened = [...document.querySelectorAll(builtIn + ', ' + dialogs)].filter(element => {
      const wrapper = element.parentElement.closest(builtIn);
      return (!wrapper || surface(wrapper) !== element) && isOpen(element);
    });
    const closing = stack.filter(entry => !opened.includes(entry.element));
    for (const entry of closing) stack.splice(stack.indexOf(entry), 1);
    for (const element of opened) {
      if (!stack.some(entry => entry.element === element)) {
        const opener = lastTrigger?.isConnected ? lastTrigger : active;
        stack.push({element, opener: previous?.element === opener ? previous.opener : opener});
      }
    }
    const current = stack.at(-1);
    keepBackgroundInert(current?.element);
    if (current) {
      nameDialog(current.element);
      if (current !== previous || !current.element.contains(document.activeElement)) {
        if (closing.length && previous?.opener && current.element.contains(previous.opener) && visible(previous.opener)) {
          previous.opener.focus();
        } else {
          focusInside(current.element);
        }
      }
    } else if (previous && (document.activeElement === document.body ||
        previous.element.contains(document.activeElement) || !visible(document.activeElement))) {
      const opener = [previous, ...closing].map(entry => entry.opener).find(node => node && node !== document.body && visible(node));
      if (!focusTarget(opener)) focusTarget(document.querySelector('.chatting .ai-title h1') || document.querySelector('#homeBtn'));
    }
    lastTrigger = null;
  }

  window.addEventListener('click', event => {
    lastTrigger = event.target.closest(focusControl);
    if (lastTrigger?.matches('.reveal')) {
      const next = lastTrigger.closest('.card')?.querySelector('.card-open') ||
        lastTrigger.closest('#detail')?.querySelector('#dclose');
      const reveal = lastTrigger;
      requestAnimationFrame(() => { if (next && !visible(reveal)) next.focus(); });
    }
  }, true);

  document.addEventListener('keydown', event => {
    const modal = stack.at(-1)?.element;
    if (!modal || !['Escape', 'Tab'].includes(event.key)) return;
    const dialog = surface(modal);
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      const close = [...dialog.querySelectorAll(closeControl)].find(control => visible(control) && !control.disabled);
      if (modal.id === 'faceid') modal.querySelector('[data-a="x"]')?.click();
      else if (close) close.click();
      else if (modal.matches('dialog[open]')) modal.close();
      else if (modal.matches('#hmenu') && typeof closeHist === 'function') closeHist();
      else if (modal.matches('#lmenu') && typeof closeMenu === 'function') closeMenu();
      else {
        const request = new Event('cancel', {cancelable: true});
        if (modal.dispatchEvent(request) && isOpen(modal)) {
          modal.classList.remove('on');
          if (isOpen(modal)) modal.hidden = true;
        }
      }
      return;
    }
    const controls = focusables(dialog);
    const index = controls.indexOf(document.activeElement);
    if (index < 0 || (event.shiftKey ? index === 0 : index === controls.length - 1)) {
      event.preventDefault();
      (event.shiftKey ? controls.at(-1) : controls[0] || dialog)?.focus();
    }
  }, true);

  const observer = new MutationObserver(records => {
    for (const record of records) {
      for (const node of record.addedNodes) {
        if (node.nodeType !== Node.ELEMENT_NODE) continue;
        if (node.matches('.typing')) node.setAttribute('aria-hidden', 'true');
        node.querySelectorAll('.typing').forEach(indicator => indicator.setAttribute('aria-hidden', 'true'));
      }
    }
    sync();
  });
  observer.observe(document.body, {
    childList: true, subtree: true, attributes: true,
    attributeFilter: ['class', 'style', 'hidden', 'open', 'aria-hidden', 'role', 'aria-modal']
  });
  sync();
})();
