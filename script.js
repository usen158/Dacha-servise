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
  // на новогоднюю ночь цену называет хозяин
  const holiday = f.in.value <= '2026-12-31' && f.out.value > '2026-12-31';
  lines.push(holiday ? d.nyask : `${d.b_sum}: ${money(total())} ${d.cur}`);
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

// Полоса прогресса прокрутки
const bar = document.createElement('div');
bar.className = 'progress';
document.body.append(bar);
addEventListener('scroll', () => bar.style.transform = `scaleX(${scrollY / Math.max(document.body.scrollHeight - innerHeight, 1)})`, { passive: true });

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

// Подсветка плавно догоняет курсор
if (matchMedia('(hover: hover)').matches && !calm) $$('.tilt').forEach(el => {
  let x = 0, y = 0, tx = 0, ty = 0, raf = 0;
  const step = () => {
    x += (tx - x) * .14; y += (ty - y) * .14;
    el.style.setProperty('--x', x + 'px'); el.style.setProperty('--y', y + 'px');
    raf = Math.abs(tx - x) + Math.abs(ty - y) > .5 ? requestAnimationFrame(step) : 0;
  };
  el.addEventListener('pointermove', e => {
    const r = el.getBoundingClientRect();
    tx = e.clientX - r.left; ty = e.clientY - r.top;
    if (!raf) raf = requestAnimationFrame(step);
  });
});

// Кнопки притягиваются к курсору
if (matchMedia('(hover: hover)').matches && !calm) $$('.btn').forEach(b => {
  b.addEventListener('pointermove', e => {
    const r = b.getBoundingClientRect();
    b.style.translate = `${(e.clientX - r.left - r.width / 2) * .16}px ${(e.clientY - r.top - r.height / 2) * .28}px`;
  });
  b.addEventListener('pointerleave', () => b.style.translate = '');
});

// Фильтр фотографий
$$('[data-f]').forEach(tab => tab.onclick = () => {
  $$('[data-f]').forEach(x => x.classList.toggle('on', x === tab));
  $$('figure[data-c]').forEach(fig => {
    fig.hidden = tab.dataset.f !== 'all' && fig.dataset.c !== tab.dataset.f;
    fig.classList.remove('pick'); void fig.offsetWidth; fig.classList.add('pick');
  });
});

setLang(lang);
