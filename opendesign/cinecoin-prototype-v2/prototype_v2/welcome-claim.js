// Classic script so the prototype can also open directly from disk.
function setupWelcomeBonus(creditReward, dialogId = 'welcomeBonus') {
  const trigger = document.getElementById(dialogId + 'Trigger');
  const dialog = document.getElementById(dialogId);
  const phone = dialog.parentElement;
  const claim = dialog.querySelector('.cc-bonus-claim');
  const dismiss = dialog.querySelector('.cc-bonus-close');
  const amount = phone.querySelector('[data-slot="coins"]');
  const canvas = document.createElement('canvas');
  canvas.className = 'cc-claim-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  const receipt = document.createElement('span');
  receipt.className = 'cc-claim-receipt';
  receipt.setAttribute('role', 'status');
  const compact = document.createElement('div');
  compact.className = 'cc-claim-compact';
  compact.setAttribute('aria-hidden', 'true');
  compact.innerHTML = '<strong>WELCOME BONUS</strong><span>CLAIM NOW</span>';
  dialog.append(canvas, compact, receipt);

  const originalDescription = dialog.getAttribute('aria-description');
  let busy = false;
  let background = [];
  let returnFocus = trigger;
  function finish() {
    dialog.close();
    dialog.setAttribute('aria-label', 'Welcome Bonus');
    dialog.setAttribute('aria-description', originalDescription);
    dialog.classList.remove('is-leaving', 'is-claiming', 'is-paid');
    phone.classList.remove('cc-receiving-bonus');
    receipt.textContent = '';
    background.forEach(element => { element.inert = false; });
    background = [];
    busy = false;
    trigger.setAttribute('aria-expanded', 'false');
    returnFocus.focus({ preventScroll: true });
  }
  function fadeOut() {
    dialog.classList.add('is-leaving');
    setTimeout(finish, 180);
  }
  function close() {
    if (!dialog.open || busy) return;
    busy = true;
    fadeOut();
  }
  function openFor(source) {
    returnFocus = source;
    background = Array.from(phone.children).filter(el => el !== dialog && !el.inert);
    background.forEach(el => { el.inert = true; });
    dialog.show();
    trigger.setAttribute('aria-expanded', String(source === trigger));
  }
  trigger.addEventListener('click', () => {
    if (dialog.open) return close();
    if (phone.querySelector('dialog[open]')) return;
    openFor(trigger);
    claim.focus({ preventScroll: true });
  });
  dismiss.addEventListener('click', close);
  dialog.addEventListener('click', event => { if (event.target === dialog) close(); });
  document.addEventListener('keydown', event => {
    if (dialog.open && event.key === 'Escape') { event.preventDefault(); close(); }
  });
  function playCashClaim(label, title, caption, credit) {
    if (busy || !dialog.open) return;
    busy = true;
    compact.querySelector('strong').textContent = title;
    compact.querySelector('span').textContent = caption;
    dialog.dataset.cashReceipt = label;
    dialog.setAttribute('aria-label', title);
    dialog.setAttribute('aria-description', label);
    phone.classList.add('cc-receiving-bonus');
    const frame = dialog.getBoundingClientRect();
    const scale = dialog.clientWidth / frame.width;
    const relative = rect => ({
      x: (rect.left - frame.left) * scale, y: (rect.top - frame.top) * scale,
      w: rect.width * scale, h: rect.height * scale
    });
    const earnPage = document.getElementById('earnPage');
    const visibleAmount = earnPage && !earnPage.hidden ? document.getElementById('earnCash') : amount;
    const balance = relative(visibleAmount.getBoundingClientRect());
    const target = { x: balance.x + balance.w / 2, y: balance.y + balance.h / 2 };
    receipt.style.left = Math.max(8, balance.x - 6) + 'px';
    receipt.style.top = Math.max(10, balance.y - 25) + 'px';
    dialog.style.setProperty('--claim-x', target.x + 'px');
    dialog.style.setProperty('--claim-y', target.y + 'px');
    dialog.classList.add('is-claiming');

    let paid = false;
    function arrive() {
      if (paid) return;
      paid = true;
      credit();
      receipt.textContent = label;
      dialog.classList.add('is-paid');
    }
    const ctx = canvas.getContext('2d');
    if (!ctx || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      arrive();
      setTimeout(fadeOut, 800 + 500);
      return;
    }
    const width = dialog.clientWidth, height = dialog.clientHeight;
    const density = Math.min(2, devicePixelRatio || 1);
    canvas.width = Math.ceil(width * density);
    canvas.height = Math.ceil(height * density);
    ctx.setTransform(density, 0, 0, density, 0, 0);
    if (dialogId === 'welcomeBonusV2') {
      const button = relative(claim.getBoundingClientRect());
      const origin = { x: button.x + button.w / 2, y: button.y + button.h / 2 };
      animateWelcomeNotes(ctx, origin, target, width, height, () => {
        arrive();
        setTimeout(fadeOut, 500);
      });
      return;
    }
    const card = relative(compact.getBoundingClientRect());
    animateFlight(ctx, card, target, width, height, arrive, () => setTimeout(fadeOut, 500));
  }
  claim.addEventListener('click', () => playCashClaim('+ R$ 10.00', 'WELCOME BONUS', 'CLAIM NOW', creditReward));
  return function playSpinCash(label, credit, source) {
    openFor(source);
    playCashClaim('+ ' + label, 'LUCKY SPIN', label, credit);
  };
}

function animateWelcomeNotes(ctx, origin, target, width, height, finish) {
  const bill = currencySprite(false);
  const offsets = [-18, 14, -8, 20];
  const duration = 760;
  const stagger = 90;
  const start = performance.now();
  function frame(now) {
    ctx.clearRect(0, 0, width, height);
    offsets.forEach((offset, index) => {
      const t = (now - start - index * stagger) / duration;
      if (t < 0 || t >= 1) return;
      const progress = t * t * (3 - 2 * t);
      const arc = Math.sin(progress * Math.PI);
      const x = origin.x + (target.x - origin.x) * progress + offset * arc;
      const y = origin.y + (target.y - origin.y) * progress - 14 * arc;
      const size = 40 - 22 * progress;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(offset * arc / 65);
      ctx.globalAlpha = Math.min(1, t * 10, (1 - t) * 10);
      ctx.drawImage(bill, -size / 2, -size / 2, size, size);
      ctx.restore();
    });
    if (now - start < duration + (offsets.length - 1) * stagger) requestAnimationFrame(frame);
    else finish();
  }
  requestAnimationFrame(frame);
}

function animateFlight(ctx, card, target, width, height, arrive, finish) {
  const tau = Math.PI * 2;
  const origin = { x: card.x + card.w / 2, y: card.y + 2 };
  const metal = '#ffda68', mint = '#9dffad';
  const clamp = n => Math.max(0, Math.min(1, n));
  function curve(a, b, c, d, t) {
    const u = 1-t;
    return {x:u*u*u*a.x+3*u*u*t*b.x+3*u*t*t*c.x+t*t*t*d.x,
            y:u*u*u*a.y+3*u*u*t*b.y+3*u*t*t*c.y+t*t*t*d.y};
  }
  const railA = {x: origin.x-width*.24, y: origin.y-height*.11};
  const railB = {x: target.x-width*.17, y: target.y+height*.15};
  const rail = t => curve(origin,railA,railB,target,t);
  // First-frame silhouettes mirror the fan above the compact card.
  const tips = [[-.41,-.045],[-.34,-.12],[-.24,-.15],[-.04,-.175],[.14,-.21],
                [.37,-.22],[.40,-.125],[.25,-.065],[-.26,.174],[.33,.17]];
  const strands = tips.map(([x,y],i) => {
    const end = {x:origin.x+width*x,y:origin.y+height*y};
    const a = {x:origin.x+width*x*.28,y:origin.y-32};
    const b = {x:end.x-width*x*.27,y:end.y+height*y*.08};
    return t => curve(origin,a,b,end,t);
  });
  const coin = currencySprite(true), bill = currencySprite(false);
  const particles = Array.from({length:132},(_,i) => {
    const stream = i%4===0, lane = i%strands.length;
    const near = i<10 ? .9 : .06+Math.random()*.84;
    const sample = stream ? rail : strands[lane];
    const start = sample(near);
    const spread = i<10 ? 0 : Math.random()*14-7;
    const tip = sample(Math.min(1,near+.1));
    const end = {x:tip.x+spread,y:tip.y+spread*.6};
    return {start,end, stream, near, spread, lag:Math.random()*165,
      duration:stream ? 960+Math.random()*220 : 870+Math.random()*320,
      phase:Math.random()*tau, size:i<10 ? 34+Math.random()*13 : 17+Math.random()*18,
      kind:i<42 ? (i%3===0 || i===5 ? 'bill':'coin') : 'dust',
      tint:i%4 ? metal:mint};
  });
  function position(p, time) {
    const t=clamp(Math.max(0,time-p.lag)/p.duration);
    if (p.stream) {
      const pt=rail(p.near+(1-p.near)*t);
      return {x:pt.x+p.spread*(1-t), y:pt.y};
    }
    const launch=clamp(time/265);
    const fly=clamp((time-265-p.lag)/p.duration);
    const ex=p.start.x+(p.end.x-p.start.x)*launch;
    const ey=p.start.y+(p.end.y-p.start.y)*launch;
    return curve({x:ex,y:ey},{x:ex+width*.075,y:ey-height*.12},railB,target,fly);
  }
  function star(x,y,r,color) {
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.moveTo(x,y-r); ctx.lineTo(x+r*.22,y-r*.22);
    ctx.lineTo(x+r,y); ctx.lineTo(x+r*.22,y+r*.22); ctx.lineTo(x,y+r);
    ctx.lineTo(x-r*.22,y+r*.22); ctx.lineTo(x-r,y); ctx.lineTo(x-r*.22,y-r*.22);
    ctx.closePath(); ctx.fill();
  }
  function streak(sample, from, to, color, thickness) {
    ctx.beginPath();
    for (let j=0; j<=20; j++) {
      const point=sample(from+(to-from)*j/20);
      if (j===0) ctx.moveTo(point.x,point.y);
      else ctx.lineTo(point.x,point.y);
    }
    ctx.strokeStyle=color; ctx.lineWidth=thickness; ctx.stroke();
  }
  function flare(point, radius, alpha) {
    ctx.save();
    ctx.globalCompositeOperation='lighter';
    ctx.globalAlpha=alpha;
    const light=ctx.createRadialGradient(point.x,point.y,0,point.x,point.y,radius);
    light.addColorStop(0,'#fff5b4'); light.addColorStop(.17,'#d4ff79');
    light.addColorStop(.4,'rgba(55,255,102,.56)'); light.addColorStop(1,'rgba(0,255,100,0)');
    ctx.fillStyle=light; ctx.fillRect(point.x-radius,point.y-radius,radius*2,radius*2);
    for(let i=0;i<13;i++) {
      ctx.save(); ctx.translate(point.x,point.y); ctx.rotate(i*2.4);
      const length=radius*(.55+.42*Math.abs(Math.cos(i)));
      const ray=ctx.createLinearGradient(0,0,length,0);
      ray.addColorStop(0,'#fff9c4'); ray.addColorStop(1,'rgba(86,255,107,0)');
      ctx.fillStyle=ray; ctx.beginPath(); ctx.moveTo(0,-2.6); ctx.lineTo(length,0);
      ctx.lineTo(0,2.6); ctx.fill(); ctx.restore();
    }
    ctx.restore();
  }
  const start = performance.now();
  function frame(now) {
    const elapsed = (now-start)*.85;
    ctx.clearRect(0,0,width,height);
    const opening=1-clamp((elapsed-230)/600);
    ctx.lineCap='round';
    if (opening>0) {
      ctx.globalAlpha=.85*opening;
      flare(origin,width*.23,opening*.7);
      strands.forEach((sample,i) => {
        const tip = Math.min(.99,.88+elapsed*.0003);
        const from = Math.min(tip, .04+elapsed*.0008);
        const tint=i%2 ? '140,255,154' : '255,212,89';
        streak(sample,from,tip,'rgba('+tint+',.1)',8);
        streak(sample,from,tip,'rgba('+tint+',.56)',1.4);
      });
      flare({x:target.x-12,y:target.y+3},width*.16,opening*.8);
      for(let i=0;i<65;i++) {
        const x=(i*.6180339%1)*width;
        const y=height*(.58+.32*((i*.38191)%1))-elapsed*(.012+i%3*.007);
        ctx.globalAlpha=opening*(.3+.45*Math.abs(Math.cos(i+elapsed*.004)));
        star(x,y,i%7===0 ? 2.9:1.1,i%3 ? metal:mint);
      }
    }
    ctx.globalAlpha=1-clamp((elapsed-850)/550);
    streak(rail,0,1,'rgba(101,255,129,.12)',11);
    streak(rail,0,1,'rgba(255,223,109,.64)',2);
    for (const p of particles) {
      const end=p.duration+p.lag+(p.stream ? 0:265);
      if (elapsed>=end) { if(p.kind==='coin') arrive(); continue; }
      const head=position(p,elapsed),tail=position(p,Math.max(0,elapsed-48));
      const taper=1-.65*clamp((elapsed-580)/(end-580));
      ctx.globalAlpha=.64; ctx.strokeStyle=p.tint; ctx.lineWidth=p.kind==='dust'?1:2.2;
      ctx.beginPath(); ctx.moveTo(tail.x,tail.y); ctx.lineTo(head.x,head.y); ctx.stroke();
      ctx.globalAlpha=1;
      if(p.kind==='dust') {
        star(head.x,head.y,(1.2+1.3*Math.abs(Math.sin(p.phase+elapsed*.006)))*taper,p.tint);
      } else {
        ctx.save(); ctx.translate(head.x,head.y);
        ctx.rotate(Math.sin(p.phase+elapsed*.0021)*.9);
        ctx.scale((.7+.3*Math.abs(Math.cos(p.phase+elapsed*.004)))*taper,taper);
        const size=p.size*(p.stream ? .68:1);
        ctx.drawImage(p.kind==='coin'?coin:bill,-size/2,-size/2,size,size);
        ctx.restore();
      }
    }
    const impact = clamp((elapsed - 1080)/650);
    if (impact > 0 && impact < 1) {
      ctx.globalAlpha = (1-impact)*.8;
      for (let i=0; i<16; i++) {
        const angle = i*tau/16, distance = 16 + impact*(i%2 ? 36 : 49);
        star(target.x+Math.cos(angle)*distance,target.y+Math.sin(angle)*distance,3*(1-impact)+.6,i%3 ? metal : mint);
      }
      ctx.strokeStyle = mint; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.ellipse(target.x,target.y-22*impact,16+impact*38,6+impact*10,0,Math.PI,2*Math.PI); ctx.stroke();
    }
    ctx.globalAlpha = 1;
    if (elapsed < 1820) requestAnimationFrame(frame);
    else { arrive(); ctx.clearRect(0,0,width,height); finish(); }
  }
  frame(start);
}

function currencySprite(isCoin) {
  const tile = document.createElement('canvas');
  tile.width = tile.height = 80;
  const g = tile.getContext('2d');
  g.translate(40,40);
  const surface = g.createLinearGradient(-22,-26,22,26);
  const tones = isCoin ? ['#fff9c5','#ffd466','#b36a12','#ffe289'] : ['#d7ffae','#8bed95','#36ad69','#92df8d'];
  tones.forEach((color,i) => surface.addColorStop(i/3,color));
  if (isCoin) {
    g.fillStyle='#92520e'; g.beginPath(); g.arc(0,3,29,0,Math.PI*2); g.fill();
    g.fillStyle=surface; g.beginPath(); g.arc(0,0,29,0,Math.PI*2); g.fill();
    g.strokeStyle='#fff3b3'; g.lineWidth=2; g.stroke();
    g.strokeStyle='#bd8026'; g.beginPath(); g.arc(0,0,23,0,Math.PI*2); g.stroke();
  } else {
    g.fillStyle='#165d38'; g.fillRect(-36,-18,72,42);
    g.fillStyle=surface; g.fillRect(-36,-21,72,41);
    g.strokeStyle='#347e46'; g.lineWidth=2; g.strokeRect(-31,-16,62,31);
    g.beginPath(); g.ellipse(0,0,17,14,0,0,Math.PI*2); g.stroke();
    g.fillRect(-28,-10,6,3); g.fillRect(22,8,6,3);
  }
  g.fillStyle=isCoin ? '#79501c' : '#154f34';
  g.font='bold 24px Georgia, serif'; g.textAlign='center'; g.textBaseline='middle'; g.fillText('R$',0,1);
  return tile;
}
