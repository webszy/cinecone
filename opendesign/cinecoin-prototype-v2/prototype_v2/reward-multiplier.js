function setupRewardMultiplier(awardCoins) {
  const dialog = document.getElementById('rewardMultiplier');
  const trigger = document.getElementById('multiplierTrigger');
  const welcomeTrigger = document.getElementById('welcomeBonusTrigger');
  const welcome = document.getElementById('welcomeBonus');
  const offer = dialog.querySelector('.multiplier-offer');
  const boost = dialog.querySelector('.multiplier-boost');
  const basic = dialog.querySelector('.multiplier-basic');
  const dismiss = dialog.querySelector('.multiplier-close');
  const ad = dialog.querySelector('.multiplier-ad');
  const count = ad.querySelector('.multiplier-count');
  const progress = ad.querySelector('progress');
  let timer;
  let background = [];

  function close() {
    if (!dialog.open) return;
    clearInterval(timer);
    dialog.close();
    background.forEach(node => { node.inert = false; });
    background = [];
    welcomeTrigger.disabled = false;
    trigger.setAttribute('aria-expanded', 'false');
    trigger.focus({preventScroll: true});
  }
  function collect(amount) {
    if (!dialog.open) return;
    close();
    awardCoins(amount);
  }
  trigger.addEventListener('click', () => {
    if (welcome.open) return;
    if (dialog.open) return close();
    offer.hidden = false;
    ad.hidden = true;
    background = Array.from(dialog.parentElement.children).filter(node => node !== dialog && !node.inert);
    background.forEach(node => { node.inert = true; });
    welcomeTrigger.disabled = true;
    trigger.setAttribute('aria-expanded', 'true');
    dialog.show();
    boost.focus({preventScroll: true});
  });
  boost.addEventListener('click', () => {
    if (!dialog.open || offer.hidden) return;
    offer.hidden = true;
    ad.hidden = false;
    dismiss.focus({preventScroll: true});
    const start = performance.now();
    function tick() {
      const elapsed = (performance.now() - start) / 1000;
      if (elapsed >= 5) return collect(2000);
      progress.value = elapsed;
      const label = 'Reward in ' + Math.ceil(5 - elapsed) + 's';
      if (count.textContent !== label) count.textContent = label;
    }
    tick();
    timer = setInterval(tick, 100);
  });
  basic.addEventListener('click', () => { if (!offer.hidden) collect(500); });
  dismiss.addEventListener('click', close);
  dialog.addEventListener('click', event => { if (event.target === dialog) close(); });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && dialog.open) {
      event.preventDefault();
      close();
    }
  });
}
