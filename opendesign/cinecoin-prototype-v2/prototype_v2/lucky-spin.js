function setupLuckySpin(awardCoins, playSpinCash) {
  const dialog = document.getElementById('luckySpin');
  const trigger = document.getElementById('luckySpinTrigger');
  const earnTrigger = document.getElementById('earnSpin');
  let source = trigger;
  const start = dialog.querySelector('.spin-start');
  const sound = dialog.querySelector('[data-spin-sound]');
  const close = dialog.querySelector('.spin-close');
  const count = dialog.querySelector('[data-spin-count]');
  const result = dialog.querySelector('.spin-result');
  const rotor = dialog.querySelector('[data-spin-rotor]');
  const bulbs = dialog.querySelector('[data-spin-bulbs]');
  const flash = dialog.querySelector('[data-spin-flash]');
  const outline = dialog.querySelector('[data-spin-outline]');
  const prizes = [
    {label: 'R$ 50', coins: 500000}, {label: '+5,000', coins: 5000},
    {label: 'R$ 10', coins: 100000}, {label: '+1,000', coins: 1000},
    {label: 'R$ 0.50', coins: 5000}, {label: '+2,000', coins: 2000},
    {label: '+500', coins: 500}, {label: '+200', coins: 200}
  ];
  const sector = 360 / prizes.length;
  const radians = Math.PI / 180;
  const xEdge = 138 * Math.sin(sector / 2 * radians);
  const yEdge = -138 * Math.cos(sector / 2 * radians);
  // A sector is centered on twelve o'clock; every label uses its sector's transform.
  prizes.forEach((prize, i) => {
    const gold = i === 0;
    const fill = gold ? 'spin-gold' : i % 2 ? 'spin-black' : 'spin-emerald';
    const icon = gold
      ? '<text y="-116" fill="#372204" font-size="13">JACKPOT</text><use href="#spin-cash" transform="translate(0 -94)"/>'
      : '<image href="./assets/multiplier-coin.png" x="-17" y="-120" width="34" height="34"/>';
    rotor.insertAdjacentHTML('beforeend', `<g transform="rotate(${i * sector})">
      <path d="M0 0 L${-xEdge} ${yEdge} A138 138 0 0 1 ${xEdge} ${yEdge} Z"
        fill="url(#${fill})" stroke="#b4b780" stroke-opacity=".36" stroke-width=".9"/>
      ${icon}<text y="-68" font-size="14" fill="${gold ? '#352406' : '#ffe9ab'}">${prize.label}</text>
    </g>`);
  });
  for (let i = 0; i < 24; i++) {
    const angle = i * Math.PI / 12;
    const x = 170 + 151 * Math.sin(angle), y = 178 - 151 * Math.cos(angle);
    const color = i % 3 === 1 ? 'green' : 'gold';
    bulbs.insertAdjacentHTML('beforeend', `<g transform="translate(${x} ${y})">
      <circle r="8.5" fill="url(#spin-${color}-led)"/>
      <g opacity="0">
        <circle r="25" fill="url(#spin-${color}-led)"/>
        <circle r="12" fill="url(#spin-${color}-led)"/>
        <circle r="5.5" fill="#fff"/>
        <path d="M0-16 1.8-1.8 13 0 1.8 1.8 0 16-1.8 1.8-13 0-1.8-1.8Z" fill="#fff"/>
      </g>
    </g>`);
  }

  const tileCount = document.getElementById('earnSpinCount');
  const freeLabel = earnTrigger.querySelector('[data-spin-free]');
  const coinLabel = earnTrigger.querySelector('.earn-spin-coins');
  const consoleCount = document.getElementById('spinConsoleCount');
  const consolePhase = document.getElementById('spinConsolePhase');
  const consoleReward = document.getElementById('spinConsoleReward');
  const presets = document.querySelectorAll('[data-spin-preset]');
  const hint = document.getElementById('spinWatchHint');
  const watchHint = hint.textContent;
  let remaining = Number(count.textContent);
  let noRewardSpins = false;
  let spinning = false;
  function updateSpinStatus() {
    count.textContent = String(remaining);
    tileCount.textContent = String(remaining);
    earnTrigger.hidden = noRewardSpins;
    freeLabel.hidden = remaining === 0;
    coinLabel.hidden = remaining > 0;
    consoleReward.hidden = remaining > 0 || noRewardSpins;
    consoleCount.textContent = String(remaining);
    const preset = noRewardSpins ? 'no-reward' : String(remaining);
    const phase = {'1': '可抽奖', '0': '免费次数已用完', 'no-reward': '无激励次数'};
    consolePhase.textContent = spinning ? '抽奖中' : phase[preset];
    for (const button of presets) {
      button.setAttribute('aria-pressed', String(button.dataset.spinPreset === preset));
      button.disabled = spinning;
    }
    start.disabled = spinning || remaining === 0;
    start.textContent = spinning ? 'SPINNING…' : remaining ? 'SPIN NOW' : 'NO SPINS LEFT';
    const rewardHint = 'Win at least 50 coins per spin.';
    hint.textContent = noRewardSpins ? 'No reward spins available.' : remaining === 0 ? rewardHint + ' ' + watchHint : watchHint;
    earnTrigger.setAttribute('aria-label', remaining > 0 ? 'Lucky Spin, free spins: ' + remaining : 'Lucky Spin. No free spins left. ' + rewardHint);
  }
  updateSpinStatus();
  for (const button of presets) {
    button.addEventListener('click', () => {
      if (spinning) return;
      noRewardSpins = button.dataset.spinPreset === 'no-reward';
      remaining = button.dataset.spinPreset === '1' ? 1 : 0;
      result.textContent = '';
      updateSpinStatus();
    });
  }
  let rotation = 0;
  let inactive = [];
  const otherTriggers = document.querySelectorAll('#welcomeBonusTrigger, #multiplierTrigger');
  function hideWheel() {
    if (!dialog.open) return;
    sound.pause();
    dialog.close();
    inactive.forEach(el => { el.inert = false; });
    inactive = [];
    otherTriggers.forEach(el => { el.disabled = false; });
    trigger.setAttribute('aria-expanded', 'false');
    earnTrigger.setAttribute('aria-expanded', 'false');
    (source.hidden ? trigger : source).focus({preventScroll: true});
  }
  function openWheel(event) {
    if (dialog.open) return hideWheel();
    if (dialog.parentElement.querySelector('dialog[open]')) return;
    source = event.currentTarget;
    inactive = Array.from(dialog.parentElement.children).filter(el => el !== dialog && !el.inert);
    inactive.forEach(el => { el.inert = true; });
    otherTriggers.forEach(el => { el.disabled = true; });
    dialog.show();
    trigger.setAttribute('aria-expanded', 'true');
    earnTrigger.setAttribute('aria-expanded', 'true');
    (start.disabled ? close : start).focus({preventScroll: true});
  }
  trigger.addEventListener('click', openWheel);
  earnTrigger.addEventListener('click', openWheel);
  close.addEventListener('click', hideWheel);
  dialog.addEventListener('click', event => { if (event.target === dialog) hideWheel(); });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && dialog.open) { event.preventDefault(); hideWheel(); }
  });

  // Elapsed milliseconds and cumulative click counts from the supplied recording.
  // The last clicks are far apart; the MP3's quiet tail is not part of the roll.
  const beats = [[0, 0], [1000, 20], [2008, 41], [3008, 59], [3904, 76],
    [4088, 78], [4488, 82], [4840, 85], [5148, 86], [5544, 87], [5920, 88]];
  const [rollMs, beatCount] = beats[beats.length - 1];
  function travel(elapsed) {
    const next = beats.findIndex(([time]) => time > elapsed);
    if (next < 0) return 1;
    const [fromTime, fromCount] = beats[next - 1];
    const [toTime, toCount] = beats[next];
    let fraction = (elapsed - fromTime) / (toTime - fromTime);
    if (toTime === rollMs) fraction = 1 - (1 - fraction) ** 2;
    return (fromCount + (toCount - fromCount) * fraction) / beatCount;
  }
  start.addEventListener('click', () => {
    if (!dialog.open || spinning || remaining === 0) return;
    spinning = true;
    outline.setAttribute('opacity', '0');
    remaining--;
    updateSpinStatus();
    result.textContent = '';
    const winner = Math.floor(Math.random() * prizes.length);
    const landing = (360 - winner * sector) % 360;
    const distance = 4 * 360 + (landing - rotation + 360) % 360;
    let began = performance.now();
    let lastAudioTime = 0;
    sound.currentTime = 0;
    // A denied or unavailable sound must not interrupt the draw.
    sound.play().catch(() => {});
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    function settle() {
      if (!spinning) return;
      spinning = false;
      updateSpinStatus();
      rotation = landing;
      rotor.setAttribute('transform', 'rotate(' + landing + ')');
      const prize = prizes[winner];
      result.textContent = 'You won ' + prize.label + '!';
      const showClaim = dialog.open;
      hideWheel();
      if (showClaim && prize.label.startsWith('R$')) {
        playSpinCash(prize.label, () => awardCoins(prize.coins, true), source);
      } else {
        awardCoins(prize.coins);
      }
    }
    function frame(now) {
      if (!spinning) return;
      if (!sound.paused && sound.currentTime > lastAudioTime) {
        lastAudioTime = sound.currentTime;
        began = now - lastAudioTime * 1000;
      }
      const elapsed = Math.max(0, now - began);
      const flashMs = 360, revealMs = 440;
      if (elapsed < rollMs) {
        const progress = travel(elapsed);
        if (!reduced.matches) {
          rotor.setAttribute('transform', 'rotate(' + (rotation + distance * progress) + ')');
          const head = (progress * 2.5 + elapsed / rollMs * .5) * bulbs.children.length;
          Array.from(bulbs.children).forEach((bulb, i) => {
            // Bulbs are indexed clockwise; adding the index sends the chase counterclockwise.
            const lag = (head + i) % bulbs.children.length;
            const ahead = bulbs.children.length - lag;
            const light = Math.max(Math.exp(-lag / 1.5), Math.max(0, 1 - ahead));
            bulb.firstElementChild.style.opacity = String(.24 + .76 * light);
            bulb.lastElementChild.setAttribute('opacity', Math.min(1, 1.65 * light));
          });
        }
      } else {
        rotor.setAttribute('transform', 'rotate(' + landing + ')');
        for (const bulb of bulbs.children) {
          bulb.firstElementChild.style.opacity = '';
          bulb.lastElementChild.setAttribute('opacity', '0');
        }
        const pulse = Math.min(1, (elapsed - rollMs) / flashMs);
        flash.setAttribute('opacity', reduced.matches ? 0 : .9 * Math.sin(Math.PI * pulse) ** 2);
        const reveal = Math.min(1, Math.max(0, (elapsed - rollMs - flashMs) / revealMs));
        outline.setAttribute('opacity', 1 - (1 - reveal) ** 2);
        if (reveal === 1) { settle(); return; }
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  });
}
