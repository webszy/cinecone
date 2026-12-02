function setupEarnCenter(stage, togglePlay) {
  const page = document.getElementById('earnPage');
  const phone = page.closest('.cc-phone');
  const earnTab = phone.querySelector('[data-tab="ganhar"]');
  const homeTab = phone.querySelector('[data-tab="inicio"]');
  const favorite = phone.querySelector('[data-action="like"]');
  const feedback = document.getElementById('earnFeedback');
  const watch = page.querySelector('[data-earn="watch"]');
  const resetAt = Date.now() + (10 * 60 + 30) * 60000;
  let balance = 42000;
  let ads = 2;
  let episodes = 1;
  let resumeOnReturn = false;
  let adTimer = null;
  let favoriteDone = false;
  let shareDone = false;

  function credit(amount) {
    balance += amount;
    document.getElementById('earnCoins').textContent = balance.toLocaleString('en-US') + ' Coins';
    document.getElementById('earnCash').textContent = 'R$ ' + (balance / 10000).toFixed(2);
  }

  function setProgress(id, count, total, suffix = '') {
    const track = document.getElementById(id);
    track.setAttribute('aria-valuenow', String(count));
    track.style.setProperty('--progress', count / total * 100 + '%');
    track.querySelector('strong').textContent = count + '/' + total + suffix;
  }

  function updateClock() {
    if (page.hidden) return;
    const minutes = Math.ceil(Math.max(0, resetAt - Date.now()) / 60000);
    document.getElementById('earnTimer').textContent = Math.floor(minutes / 60) + 'h ' + minutes % 60 + 'm';
  }

  function home() {
    if (page.hidden) return;
    clearInterval(adTimer);
    adTimer = null;
    watch.disabled = ads >= 10;
    watch.textContent = ads >= 10 ? 'DONE' : '▶ WATCH';
    feedback.textContent = '';
    page.hidden = true;
    stage.hidden = false;
    phone.classList.remove('is-earning');
    earnTab.removeAttribute('aria-current');
    homeTab.setAttribute('aria-current', 'page');
    if (resumeOnReturn && stage.dataset.playing !== 'true') togglePlay();
    homeTab.focus({preventScroll:true});
  }
  earnTab.addEventListener('click', () => {
    if (!page.hidden) return;
    resumeOnReturn = stage.dataset.playing === 'true';
    if (resumeOnReturn) togglePlay();
    stage.hidden = true;
    page.hidden = false;
    phone.classList.add('is-earning');
    homeTab.removeAttribute('aria-current');
    earnTab.setAttribute('aria-current', 'page');
    updateClock();
  });
  homeTab.addEventListener('click', home);
  window.setInterval(updateClock, 60000);

  function finishDaily(action) {
    const button = page.querySelector('[data-earn="' + action + '"]');
    button.disabled = true;
    button.textContent = 'DONE';
    credit(500);
  }
  favorite.addEventListener('click', () => {
    if (!favoriteDone && favorite.getAttribute('aria-pressed') === 'true') {
      favoriteDone = true;
      finishDaily('favorite');
    }
  });

  const shareDialog = document.getElementById('earnShareDialog');
  const message = document.getElementById('earnShareText');
  const copy = document.getElementById('earnCopy');
  let shareSource;
  function completeShare() {
    if (shareSource.dataset.earn === 'share' && !shareDone) {
      shareDone = true;
      finishDaily('share');
    }
  }
  async function share(button) {
    shareSource = button;
    const invite = button.dataset.earn === 'invite';
    const title = invite ? 'Invite Friends' : 'Share a Drama';
    const shareText = invite ? 'Join me on CineCoin to watch short dramas.' : 'Watch The Billionaire Heiress with me on CineCoin.';
    if (navigator.share) {
      try {
        await navigator.share({title, text: shareText});
        completeShare();
        return;
      } catch (error) { if (error.name === 'AbortError') return; }
    }
    document.getElementById('earnShareTitle').textContent = title;
    message.value = shareText;
    copy.textContent = 'Copy message';
    shareDialog.showModal();
  }
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(message.value);
      completeShare();
      shareDialog.close();
      feedback.textContent = 'Message copied';
    } catch {
      message.focus();
      message.select();
      copy.textContent = 'Select and copy';
    }
  });
  page.querySelector('[data-earn="invite"]').addEventListener('click', e => share(e.currentTarget));
  page.querySelector('[data-earn="share"]').addEventListener('click', e => share(e.currentTarget));
  page.querySelector('[data-earn="favorite"]').addEventListener('click', () => { home(); favorite.focus(); });
  page.querySelector('[data-earn="dramas"]').addEventListener('click', () => {
    home();
    if (stage.dataset.playing !== 'true') togglePlay();
  });

  watch.addEventListener('click', () => {
    if (adTimer !== null || ads >= 10) return;
    watch.disabled = true;
    feedback.textContent = 'Rewarded ad preview';
    const end = Date.now() + 5000;
    watch.textContent = '5s';
    adTimer = window.setInterval(() => {
      const seconds = Math.ceil((end - Date.now()) / 1000);
      if (seconds > 0) { watch.textContent = seconds + 's'; return; }
      clearInterval(adTimer);
      adTimer = null;
      ads++;
      credit(500);
      setProgress('earn-ads', ads, 10);
      watch.disabled = ads >= 10;
      watch.textContent = ads >= 10 ? 'DONE' : '▶ WATCH';
      feedback.textContent = '+500 Coins';
    }, 200);
  });
  return {
    credit,
    get balance() { return balance; },
    finishEpisode() {
      if (episodes >= 5) return;
      episodes++;
      credit(300);
      setProgress('earn-episodes', episodes, 5, ' Episodes');
    }
  };
}
