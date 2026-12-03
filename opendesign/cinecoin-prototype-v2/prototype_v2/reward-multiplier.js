function setupRewardMultiplier(awardCoins, dialogId = 'rewardMultiplier', triggerId = 'multiplierTrigger', boostedAmount = 2000, basicAmount = 500) {
  const dialog = document.getElementById(dialogId);
  const trigger = document.getElementById(triggerId);
  const offer = dialog.querySelector('.multiplier-offer');
  const boost = dialog.querySelector('.multiplier-boost');
  const basic = dialog.querySelector('.multiplier-basic');
  const dismiss = dialog.querySelector('.multiplier-close');
  const ad = dialog.querySelector('.multiplier-ad');
  const count = ad?.querySelector('.multiplier-count');
  const progress = ad?.querySelector('progress');
  let timer;
  let background = [];
  let blockedTriggers = [];
  let source = trigger;

  function close() {
    if (!dialog.open) return;
    clearInterval(timer);
    dialog.close();
    background.forEach(node => { node.inert = false; });
    background = [];
    blockedTriggers.forEach(button => { button.disabled = false; });
    source.setAttribute('aria-expanded', 'false');
    trigger.setAttribute('aria-expanded', 'false');
    source.focus({preventScroll: true});
  }
  function collect(amount) {
    if (!dialog.open) return;
    const origin = (offer.hidden ? ad : (offer.querySelector('.multiplier-base') || basic)).getBoundingClientRect();
    close();
    awardCoins(amount, origin, source);
  }
  function open(opener) {
    if (dialog.open) return close();
    if (dialog.parentElement.querySelector('dialog[open]')) return;
    source = opener;
    offer.hidden = false;
    if (ad) ad.hidden = true;
    background = Array.from(dialog.parentElement.children).filter(node => node !== dialog && !node.inert);
    background.forEach(node => { node.inert = true; });
    blockedTriggers = Array.from(document.querySelectorAll('.cc-console [aria-haspopup="dialog"]'))
      .filter(button => button !== trigger && !button.disabled);
    blockedTriggers.forEach(button => { button.disabled = true; });
    source.setAttribute('aria-expanded', 'true');
    trigger.setAttribute('aria-expanded', 'true');
    dialog.show();
    (boost || basic).focus({preventScroll: true});
    return true;
  }
  trigger.addEventListener('click', () => open(trigger));
  boost?.addEventListener('click', () => {
    if (!dialog.open || offer.hidden) return;
    offer.hidden = true;
    ad.hidden = false;
    dismiss.focus({preventScroll: true});
    const start = performance.now();
    function tick() {
      const elapsed = (performance.now() - start) / 1000;
      if (elapsed >= 5) return collect(boostedAmount);
      progress.value = elapsed;
      const label = 'Reward in ' + Math.ceil(5 - elapsed) + 's';
      if (count.textContent !== label) count.textContent = label;
    }
    tick();
    timer = setInterval(tick, 100);
  });
  basic?.addEventListener('click', () => { if (!offer.hidden) collect(basicAmount); });
  dismiss?.addEventListener('click', close);
  dialog.addEventListener('click', event => { if (event.target === dialog) close(); });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && dialog.open) {
      event.preventDefault();
      close();
    }
  });
  return open;
}
