function setupRewardMultiplier(awardCoins, dialogId = 'rewardMultiplier', triggerId = 'multiplierTrigger', boostedAmount = 1000, basicAmount = 500) {
  const dialog = document.getElementById(dialogId);
  const trigger = document.getElementById(triggerId);
  const offer = dialog.querySelector('.multiplier-offer');
  const boost = dialog.querySelector('.multiplier-boost');
  const basic = dialog.querySelector('.multiplier-basic');
  const dismiss = dialog.querySelector('.multiplier-close');
  const unlocking = boost?.querySelector('.multiplier-unlocking');
  const idle = boost?.querySelector('.multiplier-idle');
  const adDuration = 5000;
  let animation;
  let inlineTimer;
  let background = [];
  let blockedTriggers = [];
  let source = trigger;

  function setUnlocking(active) {
    boost.setAttribute('aria-busy', String(active));
    boost.setAttribute('aria-disabled', String(active));
    idle.hidden = active;
    unlocking.hidden = !active;
    if (basic) basic.disabled = active;
    if (active) {
      animation = lottie.loadAnimation({
        container: unlocking.querySelector('.reward-unlock-art'),
        renderer: 'svg',
        loop: true,
        autoplay: false,
        animationData: createRewardUnlockAnimationData()
      });
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        animation.goToAndStop(Math.floor(animation.totalFrames / 2), true);
      } else {
        animation.play();
      }
    } else {
      animation?.destroy();
      animation = null;
    }
  }

  function close() {
    if (!dialog.open) return;
    clearTimeout(inlineTimer);
    dialog.close();
    setUnlocking(false);
    background.forEach(node => { node.inert = false; });
    background = [];
    blockedTriggers.forEach(button => { button.disabled = false; });
    source.setAttribute('aria-expanded', 'false');
    trigger.setAttribute('aria-expanded', 'false');
    source.focus({preventScroll: true});
  }
  function collect(amount) {
    if (!dialog.open) return;
    const origin = offer.querySelector('.multiplier-base').getBoundingClientRect();
    close();
    awardCoins(amount, origin, source);
  }
  function open(opener) {
    if (dialog.open) return close();
    if (dialog.parentElement.querySelector('dialog[open]')) return;
    source = opener;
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
  boost.addEventListener('click', () => {
    if (!dialog.open || !unlocking.hidden) return;
    inlineTimer = setTimeout(() => collect(boostedAmount), adDuration);
    setUnlocking(true);
  });
  basic?.addEventListener('click', () => { if (unlocking.hidden) collect(basicAmount); });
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
