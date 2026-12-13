// Новогодний режим. После праздников поставьте false.
const NEW_YEAR = true;

// кнопка «на 31 декабря» подставляет даты в форму
const nyForm = document.querySelector('#bookForm');
if (new URLSearchParams(location.search).has('ny') && nyForm) {
  nyForm.elements.in.value = '2026-12-31';
  nyForm.elements.out.value = '2027-01-01';
  nyForm.dispatchEvent(new Event('input'));
}

if (NEW_YEAR) {
  document.documentElement.classList.add('ny');

  // гирлянда
  const lights = document.createElement('div');
  lights.className = 'garland';
  lights.setAttribute('aria-hidden', 'true');
  lights.innerHTML = '<i></i>'.repeat(40);
  document.body.append(lights);

  // обратный отсчёт до полуночи по Ташкенту
  const box = document.querySelector('#count');
  if (box) {
    const end = new Date('2027-01-01T00:00:00+05:00');
    const tick = () => {
      const s = Math.floor((end - Date.now()) / 1000);
      if (s <= 0) return box.remove();
      const v = { d: Math.floor(s / 86400), h: Math.floor(s / 3600) % 24, m: Math.floor(s / 60) % 60, s: s % 60 };
      box.querySelectorAll('[data-t]').forEach(b => b.textContent = String(v[b.dataset.t]).padStart(2, '0'));
    };
    tick();
    setInterval(tick, 1000);
  }

}

// Снег с глубиной резкости: ближние хлопья крупные и размытые. Идёт круглый сезон.
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const c = document.createElement('canvas'), x = c.getContext('2d');
  c.className = 'snow';
  c.setAttribute('aria-hidden', 'true');
  document.body.append(c);

  // готовые картинки снежинок: так размытие не тормозит
  const sprite = soft => {
    const s = document.createElement('canvas'), g = s.getContext('2d');
    s.width = s.height = 64;
    const f = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    f.addColorStop(0, '#fff');
    f.addColorStop(soft, 'rgba(236,246,255,.85)');
    f.addColorStop(1, 'rgba(224,242,254,0)');
    g.fillStyle = f;
    g.fillRect(0, 0, 64, 64);
    return s;
  };
  const LAYERS = [ // доля, размер, скорость, прозрачность, картинка
    [.6, [2, 4], 22, .55, sprite(.55)],
    [.32, [5, 9], 40, .85, sprite(.6)],
    [.08, [16, 30], 70, .28, sprite(.15)]
  ];
  let W, H, flakes = [], sparks = [], last = performance.now();
  const size = () => {
    const d = Math.min(devicePixelRatio || 1, 1.5);
    W = innerWidth; H = innerHeight;
    c.width = W * d; c.height = H * d;
    x.setTransform(d, 0, 0, d, 0, 0);
  };
  const fill = () => {
    const total = W < 700 ? 90 : 190;
    flakes = LAYERS.flatMap(([part, [a, b], v, o, img]) => Array.from({ length: Math.round(total * part) }, () =>
      ({ x: Math.random() * W, y: Math.random() * H, s: a + Math.random() * (b - a), v: v * (.8 + Math.random() * .4), o, img, p: Math.random() * 6 })));
  };
  let width = innerWidth;
  addEventListener('resize', () => { size(); if (innerWidth !== width) { width = innerWidth; fill(); } });
  size(); fill();

  // салют по кнопке только в праздничном режиме
  addEventListener('click', e => {
    if (!NEW_YEAR || !e.target.closest('.btn')) return;
    for (let i = 0; i < 40; i++) {
      const a = Math.random() * 7, v = Math.random() * 5 + 1;
      sparks.push({ x: e.clientX, y: e.clientY, dx: Math.cos(a) * v, dy: Math.sin(a) * v - 1, life: 1, c: ['#e0f2fe', '#38bdf8', '#ffd98a', '#c4b5fd'][i % 4] });
    }
  });

  requestAnimationFrame(function draw(now) {
    const dt = Math.min((now - last) / 1000, .05);
    last = now;
    const wind = Math.sin(now / 5000) * 14;
    x.clearRect(0, 0, W, H);
    for (const f of flakes) {
      f.y += f.v * dt;
      f.x += (wind + Math.sin(now / 1400 + f.p) * 12) * dt;
      if (f.y > H + f.s) { f.y = -f.s; f.x = Math.random() * W; }
      f.x = (f.x + W) % W;
      x.globalAlpha = f.o;
      x.drawImage(f.img, f.x - f.s / 2, f.y - f.s / 2, f.s, f.s);
    }
    sparks = sparks.filter(s => s.life > 0);
    for (const s of sparks) {
      s.x += s.dx; s.y += s.dy; s.dy += .09; s.life -= .018;
      x.globalAlpha = Math.max(s.life, 0);
      x.fillStyle = s.c;
      x.beginPath(); x.arc(s.x, s.y, 2.4, 0, 7); x.fill();
    }
    x.globalAlpha = 1;
    requestAnimationFrame(draw);
  });
}
