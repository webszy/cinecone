(() => {
  const trigger = document.getElementById('enterInvite');
  const dialog = document.getElementById('redeemDialog');
  const form = document.getElementById('redeemForm');
  const code = form.elements.code;
  const status = document.getElementById('redeemStatus');
  const paste = dialog.querySelector('.redeem-paste');
  const close = dialog.querySelector('.redeem-close');
  const storageKey = 'cinecoin:demo:invite-code-claimed';
  let claimed = false;
  let revision = 0;
  let background = [];

  function notify(message, success = false) {
    status.textContent = message;
    status.toggleAttribute('data-success', success);
  }
  function alreadyClaimed() {
    try { return claimed || localStorage.getItem(storageKey) === '1'; }
    catch { return claimed; }
  }
  trigger.addEventListener('click', () => {
    if (dialog.open) return;
    revision++;
    form.reset();
    code.removeAttribute('aria-invalid');
    notify(alreadyClaimed() ? 'This invite bonus has already been claimed.' : '');
    background = [...dialog.parentElement.children].filter(el => el !== dialog && !el.inert);
    background.forEach(el => { el.inert = true; });
    dialog.show();
    code.focus({preventScroll:true});
  });
  function dismiss() {
    revision++;
    dialog.close();
    background.forEach(el => { el.inert = false; });
    background = [];
    trigger.focus({preventScroll:true});
  }
  close.addEventListener('click', dismiss);
  dialog.addEventListener('click', event => { if (event.target === dialog) dismiss(); });
  dialog.addEventListener('keydown', event => {
    if (event.key === 'Escape') { event.preventDefault(); dismiss(); }
    if (event.key !== 'Tab') return;
    if (event.shiftKey && document.activeElement === code) { event.preventDefault(); close.focus(); }
    if (!event.shiftKey && document.activeElement === close) { event.preventDefault(); code.focus(); }
  });
  code.addEventListener('input', () => {
    revision++;
    code.removeAttribute('aria-invalid');
    notify('');
  });
  paste.addEventListener('click', async () => {
    const request = ++revision;
    try {
      const text = await navigator.clipboard.readText();
      if (request !== revision) return;
      code.value = text.trim();
      code.removeAttribute('aria-invalid');
      notify(text.trim() ? '' : 'Clipboard is empty. Type your invite code.');
    } catch {
      if (request !== revision) return;
      notify('Paste into the field or type your invite code.');
    }
    code.focus();
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    revision++;
    if (alreadyClaimed()) { notify('This invite bonus has already been claimed.'); return; }
    const value = code.value.trim().toUpperCase();
    if (value !== 'BRDRAMA77') {
      code.setAttribute('aria-invalid','true');
      notify(value ? 'Invalid invite code. Check it and try again.' : 'Enter your friend’s invite code.');
      code.focus();
      return;
    }
    code.removeAttribute('aria-invalid');
    claimed = true;
    try { localStorage.setItem(storageKey,'1'); } catch { /* Stay claimed during this visit. */ }
    notify('Code accepted! R$ 2.00 demo bonus claimed.', true);
  });
})();
