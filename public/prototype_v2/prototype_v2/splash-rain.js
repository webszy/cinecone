// Negative delays distribute the rain throughout the screen on its first frame.
function populateSplashRain(container) {
  const between = (min, max) => min + Math.random() * (max - min);
  const planes = [
    { name: 'far', count: 68, seconds: [7, 14], sizes: [1.1, 3.3], alpha: .5,
      kinds: ['ember', 'coin', 'ember', 'trail', 'bill', 'ember', 'pagsmile'] },
    { name: 'middle', count: 30, seconds: [3.5, 6.2], sizes: [3.5, 9], alpha: .9,
      kinds: ['coin', 'bill', 'coin', 'trail', 'pagsmile', 'coin', 'ember'] },
    { name: 'near', count: 5, seconds: [1.9, 3], sizes: [15, 25], alpha: .77,
      kinds: ['coin', 'bill', 'coin'] }
  ];
  const particles = document.createDocumentFragment();
  for (const plane of planes) {
    for (let i = 0; i < plane.count; i++) {
      const drop = document.createElement('span');
      const kind = plane.kinds[i % plane.kinds.length];
      const time = between(...plane.seconds);
      // Confine the largest props to the margins to keep faces and type readable.
      const x = plane.name === 'near' ? (i % 2 ? between(84, 100) : between(-13, 2)) : between(-3, 100);
      const size = kind === 'ember' ? between(.22, .74) : between(...plane.sizes);
      drop.className = 'dp-drop';
      drop.dataset.plane = plane.name;
      drop.dataset.kind = kind;
      drop.style.setProperty('--x', x + '%');
      drop.style.setProperty('--size', size + 'cqw');
      drop.style.setProperty('--alpha', plane.alpha);
      drop.style.setProperty('--time', time + 's');
      drop.style.setProperty('--turn', between(1.8, 4.5) + 's');
      drop.style.setProperty('--phase', -time * (i + Math.random()) / plane.count + 's');
      drop.style.setProperty('--drift', between(-7, 6) + 'cqw');
      drop.style.setProperty('--end', between(-9, 5) + 'cqw');
      if (plane.name === 'near') drop.style.setProperty('--blur', between(8, 12) + 'px');
      drop.append(document.createElement('i'));
      particles.append(drop);
    }
  }
  container.append(particles);
}
