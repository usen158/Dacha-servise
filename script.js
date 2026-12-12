const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
let lang = 'ru';
try { lang = localStorage.getItem('siteLang') === 'uz' ? 'uz' : 'ru'; } catch (e) {}

function setLang(l) {
  lang = l;
  const d = I18N[l];
  $$('[data-i18n]').forEach(el => el.textContent = d[el.dataset.i18n]);
  document.documentElement.lang = l;
  document.title = d['title_' + document.body.dataset.page];
  $('#lang').textContent = l === 'ru' ? 'UZ' : 'RU';
  if ($('#err')) $('#err').textContent = '';
  try { localStorage.setItem('siteLang', l); } catch (e) {}
}
$('#lang').onclick = () => setLang(lang === 'ru' ? 'uz' : 'ru');

const form = $('#bookForm');
if (form) {
// Заявка
const PRICE = 800000;
const iso = d => new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
const nights = () => Math.round((new Date(form.elements.out.value) - new Date(form.elements.in.value)) / 864e5);
const money = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
const extras = () => $$('[name=x]:checked');
const total = () => PRICE * (nights() > 0 ? nights() : 1) + extras().reduce((s, x) => s + +x.value, 0);

form.elements.in.min = iso(new Date());
form.elements.out.min = iso(new Date(Date.now() + 864e5));
form.addEventListener('input', () => {
  const from = form.elements.in.value;
  if (from) form.elements.out.min = iso(new Date(new Date(from + 'T12:00').getTime() + 864e5));
  $('#total').textContent = money(total());
  $('#err').textContent = '';
});

form.addEventListener('submit', e => {
  e.preventDefault();
  const f = form.elements, d = I18N[lang];
  if (!f.in.value || !f.out.value || f.in.value < f.in.min || !(nights() > 0)) return void ($('#err').textContent = d.e_dates);
  if (!f.name.value.trim() || f.phone.value.replace(/\D/g, '').length < 9) return void ($('#err').textContent = d.e_who);
  const lines = [d.msg,
    `${d.b_name}: ${f.name.value.trim()}`, `${d.b_phone}: ${f.phone.value.trim()}`,
    `${d.b_in}: ${f.in.value}`, `${d.b_out}: ${f.out.value}`, `${d.b_guests}: ${f.guests.value}`];
  if (extras().length) lines.push(`${d.extra}: ${extras().map(x => x.parentElement.querySelector('[data-i18n]').textContent).join(', ')}`);
  lines.push(`${d.b_sum}: ${money(total())} ${d.cur}`);
  const text = encodeURIComponent(lines.join('\n'));
  const url = e.submitter && e.submitter.value === 'wa' ? 'https://wa.me/998998395988?text=' : 'https://t.me/timenub?text=';
  window.open(url + text, '_blank');
});

}

// Просмотр фото
const viewer = $('#viewer'), slider = $('#slider');
$$('.ph').forEach(b => b.onclick = () => { viewer.firstElementChild.src = b.firstElementChild.src; viewer.hidden = false; });
viewer.onclick = () => viewer.hidden = true;
addEventListener('keydown', e => { if (e.key === 'Escape') viewer.hidden = true; });
if (slider) $$('[data-go]').forEach(b => b.onclick = () => slider.scrollBy({ left: b.dataset.go * slider.firstElementChild.offsetWidth, behavior: 'smooth' }));

// Меню на телефоне
const burger = $('#burger');
const toggle = open => { document.body.classList.toggle('open', open); burger.setAttribute('aria-expanded', open); };
burger.onclick = () => toggle(!document.body.classList.contains('open'));
$$('#menu a').forEach(a => a.onclick = () => toggle(false));

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Шапка, параллакс фона, плавающая кнопка
const bg = $('.bg');
function onScroll() {
  document.body.classList.toggle('scrolled', scrollY > 40);
  const fl = $('.float');
  if (fl) fl.classList.toggle('show', scrollY > innerHeight * .35);
  if (!calm) bg.style.transform = `translateY(${-Math.min(scrollY * .03, 40)}px)`;
}
addEventListener('scroll', onScroll, { passive: true });
onScroll();

// Появление блоков
if ('IntersectionObserver' in window && !calm) {
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: .12 });
  $$('.rv').forEach(el => { el.classList.add('wait'); io.observe(el); });
  $$('[data-count]').forEach(el => {
    const end = +el.dataset.count, start = performance.now() + 900;
    el.textContent = 0;
    requestAnimationFrame(function step(now) {
      const k = Math.min(Math.max((now - start) / 1200, 0), 1);
      el.textContent = Math.round(end * (1 - (1 - k) ** 3));
      if (k < 1) requestAnimationFrame(step);
    });
  });
}

// Наклон карточек при наведении
if (matchMedia('(hover: hover)').matches && !calm) $$('.tilt').forEach(el => {
  el.onpointermove = e => {
    const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    el.style.transform = `perspective(800px) rotateX(${(.5 - y) * 6}deg) rotateY(${(x - .5) * 6}deg) translateY(-4px)`;
    el.style.setProperty('--x', x * 100 + '%'); el.style.setProperty('--y', y * 100 + '%');
  };
  el.onpointerleave = () => el.style.transform = '';
});

// Мерцающие огоньки
const cv = $('#fx'), cx = cv.getContext('2d');
if (!calm) {
  let dots = [];
  const size = () => {
    cv.width = innerWidth; cv.height = innerHeight;
    dots = Array.from({ length: innerWidth < 700 ? 28 : 60 }, () => ({ x: Math.random() * cv.width, y: Math.random() * cv.height, r: Math.random() * 1.8 + .5, v: Math.random() * .25 + .06, p: Math.random() * 6 }));
  };
  addEventListener('resize', size); size();
  requestAnimationFrame(function draw(now) {
    cx.clearRect(0, 0, cv.width, cv.height);
    dots.forEach(d => {
      d.y -= d.v; if (d.y < -5) d.y = cv.height + 5;
      cx.beginPath(); cx.arc(d.x + Math.sin(now / 2000 + d.p) * 12, d.y, d.r, 0, 7);
      cx.fillStyle = `rgba(245,212,150,${.25 + .45 * Math.abs(Math.sin(now / 900 + d.p))})`;
      cx.shadowColor = '#f5d496'; cx.shadowBlur = 8; cx.fill();
    });
    requestAnimationFrame(draw);
  });
}
// Калькулятор шашлыка
const range = $('#bbqR');
if (range) range.oninput = () => {
  $('#bbqN').textContent = range.value;
  $$('[data-per]').forEach(el => el.textContent = String(Math.ceil(range.value * el.dataset.per * 10) / 10).replace('.', ','));
};

// Чек-лист запоминается на телефоне гостя
let done = [];
try { done = JSON.parse(localStorage.getItem('packList')) || []; } catch (e) {}
$$('.todo').forEach(box => {
  box.checked = done.includes(box.dataset.id);
  box.onchange = () => {
    try { localStorage.setItem('packList', JSON.stringify($$('.todo:checked').map(x => x.dataset.id))); } catch (e) {}
  };
});
setLang(lang);
