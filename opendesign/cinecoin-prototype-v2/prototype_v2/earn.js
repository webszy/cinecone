function setupEarnCenter(stage, togglePlay, renderPlayerBalance) {
  const page = document.getElementById('earnPage');
  const phone = page.closest('.cc-phone');
  const earnTab = phone.querySelector('[data-tab="ganhar"]');
  const homeTab = phone.querySelector('[data-tab="inicio"]');
  const feedback = document.getElementById('earnFeedback');
  const resetAt = Date.now() + (10 * 60 + 30) * 60000;
  let balance = 42000;
  let episodes = 2;
  const watchedByDrama = new Map();
  const completedDramas = new Set();
  const claimedTasks = new Set();
  let resumeOnReturn = false;

  const coinLabels = [document.getElementById('earnCoins'), document.querySelector('[data-widget-coins]')];
  const cashLabels = [document.getElementById('earnCash'), document.querySelector('[data-widget-cash]')];

  function credit(amount, animate = false) {
    const previous = balance;
    balance += amount;
    const coins = balance.toLocaleString('en-US') + ' Coins';
    const cash = 'R$ ' + (balance / 10000).toFixed(2);
    coinLabels.forEach(label => { label.textContent = coins; });
    cashLabels.forEach(label => { label.textContent = cash; });
    renderPlayerBalance(previous, balance, animate);
  }

  const checkIn = document.getElementById('earnCheckIn');
  const checkInKey = 'cinecoin:earn:day1';
  let checkInState = '';
  try { checkInState = sessionStorage.getItem(checkInKey) || ''; } catch {}

  // A previously interrupted claim can finish. The seeded Day 1 is a preview.
  const openCheckIn = setupRewardMultiplier((amount, origin, source) => {
    if (source !== checkIn || checkInState !== 'pending') return;
    checkInState = String(amount);
    try { sessionStorage.setItem(checkInKey, checkInState); } catch {}
    credit(amount);
    checkIn.querySelector('b').textContent = 'Claimed';
    checkIn.setAttribute('aria-label', 'Preview Day 1 claimed reward of 100 coins');
    feedback.textContent = '+' + amount + ' Coins';
  }, 'checkInReward', 'checkInPreview', 400, 100);

  if (checkInState === 'pending') {
    checkIn.querySelector('b').textContent = 'Claim';
    checkIn.setAttribute('aria-label', 'Claim Day 1 reward');
  } else if (checkInState === '100' || checkInState === '400') {
    credit(Number(checkInState));
  }
  checkIn.addEventListener('click', () => openCheckIn(checkIn));

  function updateClock() {
    if (page.hidden) return;
    const minutes = Math.ceil(Math.max(0, resetAt - Date.now()) / 60000);
    document.getElementById('earnTimer').textContent = Math.floor(minutes / 60) + 'h ' + minutes % 60 + 'm';
  }

  function home() {
    if (page.hidden) return;
    feedback.textContent = '';
    page.hidden = true;
    stage.hidden = false;
    phone.classList.remove('is-earning');
    earnTab.removeAttribute('aria-current');
    homeTab.setAttribute('aria-current', 'page');
    if (resumeOnReturn && stage.dataset.playing !== 'true') togglePlay();
    homeTab.focus({preventScroll:true});
  }
  function openEarn() {
    if (!page.hidden) return;
    resumeOnReturn = stage.dataset.playing === 'true';
    if (resumeOnReturn) togglePlay();
    stage.hidden = true;
    page.hidden = false;
    phone.classList.add('is-earning');
    homeTab.removeAttribute('aria-current');
    earnTab.setAttribute('aria-current', 'page');
    updateClock();
  }
  earnTab.addEventListener('click', openEarn);
  if (new URLSearchParams(location.search).get('tab') === 'earn') openEarn();
  homeTab.addEventListener('click', home);
  window.setInterval(updateClock, 60000);

  const inviteTrigger = page.querySelector('[data-earn="invite"]');
  const invitation = document.getElementById('earnInviteDialog');
  const inviteCode = invitation.querySelector('#inviteCode').textContent;
  const invitationText = 'Join me on DRAMAPLAY! Use my invite code ' + inviteCode + ' to watch short dramas together.';
  const messageLink = 'https://wa.me/?text=' + encodeURIComponent(invitationText);
  const inviteStatus = invitation.querySelector('.invite-feedback');
  const manualCopy = invitation.querySelector('.invite-manual');
  const copyLabel = invitation.querySelector('[data-invite="code"] span');
  invitation.querySelector('[data-invite="whatsapp"]').href = messageLink;
  invitation.querySelector('[data-invite="telegram"]').href = 'https://t.me/share/url?url='
    + encodeURIComponent(messageLink) + '&text=' + encodeURIComponent(invitationText);
  let inactive = [];
  function closeInvitation() {
    if (!invitation.open) return;
    invitation.close();
    inactive.forEach(node => { node.inert = false; });
    inactive = [];
    inviteTrigger.setAttribute('aria-expanded', 'false');
    inviteTrigger.focus({preventScroll:true});
  }
  inviteTrigger.addEventListener('click', () => {
    if (phone.querySelector('dialog[open]')) return;
    inviteStatus.textContent = '';
    manualCopy.hidden = true;
    copyLabel.textContent = 'COPY';
    inactive = [...phone.children, document.querySelector('.cc-console')]
      .filter(node => node && node !== invitation && !node.inert);
    inactive.forEach(node => { node.inert = true; });
    inviteTrigger.setAttribute('aria-expanded', 'true');
    invitation.show();
    invitation.querySelector('[data-invite="whatsapp"]').focus({preventScroll:true});
  });
  invitation.querySelector('.invite-dismiss').addEventListener('click', closeInvitation);
  invitation.addEventListener('click', event => { if (event.target === invitation) closeInvitation(); });
  invitation.addEventListener('keydown', event => {
    if (event.key === 'Escape') { event.preventDefault(); closeInvitation(); }
    if (event.key !== 'Tab') return;
    const stops = invitation.querySelectorAll('a[href],button,input:not([hidden])');
    const first = stops[0], last = stops[stops.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  });
  async function copyInvitation(value, success) {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      manualCopy.hidden = false;
      manualCopy.value = value;
      manualCopy.focus();
      manualCopy.select();
      if (!document.execCommand('copy')) {
        inviteStatus.textContent = 'Select and copy the invitation below.';
        return false;
      }
    }
    manualCopy.hidden = true;
    inviteStatus.textContent = success;
    return true;
  }
  invitation.querySelector('[data-invite="code"]').addEventListener('click', async () => {
    if (await copyInvitation(inviteCode, 'Invite code copied.')) copyLabel.textContent = 'Copied!';
  });
  invitation.querySelector('[data-invite="link"]').addEventListener('click', () => {
    copyInvitation(messageLink, 'Invitation link copied.');
  });
  invitation.querySelector('[data-invite="messenger"]').addEventListener('click', async () => {
    if (navigator.share) {
      try {
        inviteStatus.textContent = 'Choose Messenger in the share sheet.';
        await navigator.share({title:'Invite & Earn', text:invitationText});
        inviteStatus.textContent = '';
        return;
      } catch (error) {
        if (error.name === 'AbortError') { inviteStatus.textContent = ''; return; }
      }
    }
    if (await copyInvitation(invitationText, 'Invitation copied. ')) {
      const messenger = document.createElement('a');
      messenger.href = 'https://www.messenger.com/';
      messenger.target = '_blank';
      messenger.rel = 'noopener noreferrer';
      messenger.textContent = 'Open Messenger';
      inviteStatus.append(messenger);
    }
  });
  const quickDialog = document.getElementById('earnQuickDialog');
  const quickConfirm = document.getElementById('earnQuickConfirm');
  const rewardValues = { 'first-episode': 500, episodes: 1500, 'full-drama': 3000, 'three-dramas': 10000, widget: 1000, notifications: 500 };
  let quickSource;

  function claim(button) {
    const task = button.dataset.earn;
    if (claimedTasks.has(task)) return;
    claimedTasks.add(task);
    credit(rewardValues[task]);
    button.disabled = true;
    button.textContent = 'CLAIMED';
    button.className = 'earn-ghost';
    button.setAttribute('aria-label', 'Reward claimed');
    feedback.textContent = '+' + rewardValues[task].toLocaleString('en-US') + ' Coins';
  }

  function watchDrama() {
    home();
    if (stage.dataset.playing !== 'true') togglePlay();
  }

  page.querySelector('[data-earn="first-episode"]').addEventListener('click', event => claim(event.currentTarget));
  const watchTasks = [...page.querySelectorAll('.earn-track')].map(track => {
    const button = track.closest('.earn-task').querySelector('button');
    const goal = Number(track.getAttribute('aria-valuemax'));
    button.addEventListener('click', () => {
      if (Number(track.getAttribute('aria-valuenow')) === goal) claim(button);
      else watchDrama();
    });
    return {track, button, goal};
  });

  function updateWatchTasks() {
    for (const {track, button, goal} of watchTasks) {
      const task = button.dataset.earn;
      if (claimedTasks.has(task)) continue;
      const progress = Math.min(task === 'episodes' ? episodes : completedDramas.size, goal);
      const ready = progress === goal;
      const title = track.getAttribute('aria-label');
      track.setAttribute('aria-valuenow', String(progress));
      track.style.setProperty('--progress', (progress / goal) * 100 + '%');
      button.className = ready ? 'earn-cta' : 'earn-ghost';
      button.textContent = ready ? 'CLAIM' : progress + '/' + goal;
      button.setAttribute('aria-label', ready ? 'Claim reward for ' + title
        : title + ', ' + button.textContent + '. Continue watching');
    }
  }

  page.querySelectorAll('[data-earn="widget"], [data-earn="notifications"]').forEach(button => {
    button.addEventListener('click', () => {
      quickSource = button;
      document.getElementById('earnQuickTitle').textContent = button.getAttribute('aria-label');
      document.getElementById('earnQuickDescription').textContent = 'Complete this demo task to claim '
        + rewardValues[button.dataset.earn].toLocaleString('en-US') + ' Coins.';
      quickDialog.showModal();
    });
  });
  quickConfirm.addEventListener('click', () => {
    if (!quickDialog.open) return;
    quickDialog.close();
    claim(quickSource);
    earnTab.focus({preventScroll: true});
  });

  return {
    credit,
    get balance() { return balance; },
    finishEpisode(drama, episode, totalEpisodes) {
      let watched = watchedByDrama.get(drama);
      if (!watched) {
        // The demo opens on episode 3 with the first two episodes completed.
        watched = new Set(watchedByDrama.size === 0 ? [1, 2] : []);
        watchedByDrama.set(drama, watched);
      }
      watched.add(episode);
      if (watched.size === totalEpisodes) completedDramas.add(drama);
      episodes = Math.min(episodes + 1, 5);
      updateWatchTasks();
    }
  };
}
