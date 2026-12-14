/* ============ Портфолио Хачатуряна Давида — интерактив ============ */

// ---------- Прелоадер ----------
(function () {
  const pre = document.getElementById('preloader');
  const bar = document.getElementById('preloaderBar');
  const pct = document.getElementById('preloaderPct');
  let v = 0;

  const tick = setInterval(() => {
    v += Math.random() * 14 + 6;
    if (v >= 100) { v = 100; clearInterval(tick); setTimeout(finish, 350); }
    bar.style.transform = `scaleX(${v / 100})`;
    pct.textContent = Math.floor(v);
  }, 130);

  function finish() {
    pre.classList.add('done');
    setTimeout(() => pre.remove(), 1000);
  }
})();

// ---------- Кастомный курсор ----------
(function () {
  if (matchMedia('(hover: none)').matches) return;
  const dot = document.getElementById('cursor');
  const ring = document.getElementById('cursorFollower');
  let mx = 0, my = 0, rx = 0, ry = 0;

  addEventListener('mousemove', e => {
    mx = e.clientX; my = e.clientY;
    dot.style.transform = `translate(${mx - 4}px, ${my - 4}px)`;
  });

  (function loop() {
    rx += (mx - rx) * 0.16;
    ry += (my - ry) * 0.16;
    ring.style.transform = `translate(${rx - 18}px, ${ry - 18}px)`;
    requestAnimationFrame(loop);
  })();

  document.querySelectorAll('a, button, .cert__frame').forEach(el => {
    el.addEventListener('mouseenter', () => ring.classList.add('grow'));
    el.addEventListener('mouseleave', () => ring.classList.remove('grow'));
  });
})();

// ---------- Мобильное меню ----------
(function () {
  const burger = document.getElementById('burger');
  const menu = document.getElementById('mobileMenu');

  burger.addEventListener('click', () => {
    const open = menu.classList.toggle('open');
    burger.classList.toggle('open', open);
    document.body.classList.toggle('locked', open);
  });

  menu.querySelectorAll('a').forEach(a =>
    a.addEventListener('click', () => {
      menu.classList.remove('open');
      burger.classList.remove('open');
      document.body.classList.remove('locked');
    })
  );
})();

// ---------- Плавный скролл к якорям ----------
document.querySelectorAll('[data-nav]').forEach(a => {
  a.addEventListener('click', e => {
    const id = a.getAttribute('href');
    if (id && id.startsWith('#')) {
      const target = document.querySelector(id);
      if (target) { e.preventDefault(); target.scrollIntoView({ behavior: 'smooth' }); }
    }
  });
});

// ---------- Появление при скролле ----------
(function () {
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (en.isIntersecting) {
        en.target.classList.add('in');
        io.unobserve(en.target);
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });

  document.querySelectorAll('.reveal').forEach(el => io.observe(el));
})();

// ---------- Счётчики ----------
(function () {
  const nums = document.querySelectorAll('[data-count]');
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      io.unobserve(en.target);
      const el = en.target;
      const end = parseInt(el.dataset.count, 10);
      const dur = 1400;
      const t0 = performance.now();

      (function step(t) {
        const p = Math.min((t - t0) / dur, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.floor(end * eased);
        if (p < 1) requestAnimationFrame(step);
        else el.textContent = end;
      })(t0);
    });
  }, { threshold: 0.6 });

  nums.forEach(n => io.observe(n));
})();

// ---------- Лайтбокс сертификата ----------
(function () {
  const box = document.getElementById('lightbox');
  const img = document.getElementById('lightboxImg');
  const dl = document.getElementById('lightboxDl');
  const close = document.getElementById('lightboxClose');

  document.querySelectorAll('[data-cert] .cert__frame').forEach(frame => {
    frame.addEventListener('click', () => {
      const source = frame.querySelector('img');
      img.src = source.src;
      img.alt = source.alt;
      dl.href = frame.closest('figure').querySelector('.btn').href;
      box.classList.add('open');
      box.setAttribute('aria-hidden', 'false');
      document.body.classList.add('locked');
    });
  });

  function hide() {
    box.classList.remove('open');
    box.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('locked');
  }

  close.addEventListener('click', hide);
  box.addEventListener('click', e => { if (e.target === box) hide(); });
  addEventListener('keydown', e => { if (e.key === 'Escape') hide(); });
})();

// ---------- Прогресс скролла ----------
(function () {
  const bar = document.querySelector('#progress i');
  if (!bar) return;
  const update = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
  };
  addEventListener('scroll', update, { passive: true });
  addEventListener('resize', update);
  update();
})();

// ---------- Секция «Формулы»: скролл-анимация как уборка снега в korshaluk ----------
// Снег (старая формула) копится, пока листаешь; плуг проезжает слева направо,
// счищает его, и на чистом месте проступает следующая формула.
(function () {
  const wrap = document.getElementById('labScroll');
  const stage = document.getElementById('labStage');
  if (!wrap || !stage) return;

  const slides = [...stage.querySelectorAll('.lab-slide')];
  const plow = stage.querySelector('.lab__plow');
  const snow = document.getElementById('labSnow');
  const statusEl = document.getElementById('labStatus');
  const depthEl = document.getElementById('labDepth');
  const dotsBox = document.getElementById('labDots');
  const N = slides.length;
  const HOLD = 0.6;   // доля сегмента: формула стоит и рисуется
  const DASH = 1400;  // == stroke-dasharray в CSS

  // графики и подписи каждого слайда
  const parts = slides.map(s => ({
    g: s.querySelector('.g-curve:not(.g-curve--ghost)'),
    cap: s.querySelector('.lab-slide__cap')
  }));

  // точки-навигаторы
  slides.forEach((s, i) => {
    const b = document.createElement('button');
    b.className = 'lab__dot' + (i === 0 ? ' on' : '');
    b.textContent = String(i + 1).padStart(2, '0');
    b.setAttribute('role', 'tab');
    b.setAttribute('aria-label', `Формула ${i + 1}`);
    b.addEventListener('click', () => scrollToSlide(i));
    dotsBox.appendChild(b);
  });
  const dots = [...dotsBox.children];

  const clamp01 = v => (v < 0 ? 0 : v > 1 ? 1 : v);

  function metrics() {
    const r = wrap.getBoundingClientRect();
    const scrollable = wrap.offsetHeight - innerHeight;
    const p = clamp01(scrollable > 0 ? -r.top / scrollable : 0);
    return { r, p, inView: r.bottom > -100 && r.top < innerHeight + 100 };
  }

  function scrollToSlide(i) {
    const scrollable = wrap.offsetHeight - innerHeight;
    const top = wrap.getBoundingClientRect().top + scrollY;
    const unit = Math.min(N - 1, i + 0.15);
    const p = clamp01(unit / (N - 1));
    window.scrollTo({ top: top + p * scrollable, behavior: 'smooth' });
  }

  function render() {
    const { p, inView } = metrics();
    if (!inView) return;

    const unit = p * (N - 1);          // 0 .. N-1
    const i = Math.min(N - 1, Math.floor(unit));
    const frac = unit - i;             // прогресс внутри сегмента
    const transitioning = frac > HOLD && i < N - 1;
    const t = transitioning ? (frac - HOLD) / (1 - HOLD) : 0; // 0..1 уборки

    slides.forEach((sl, k) => {
      const isOld = k === i;
      const isNew = transitioning && k === i + 1;
      const on = isOld || isNew;
      sl.classList.toggle('is-on', on);
      if (!on) { sl.style.clipPath = ''; return; }

      if (transitioning) {
        // старая — правее плуга, новая — левее (за плугом уже чисто)
        const x = (t * 100).toFixed(2);
        sl.style.clipPath = isOld
          ? `inset(0 0 0 ${x}%)`
          : `inset(0 ${(100 - t * 100).toFixed(2)}% 0 0)`;
      } else {
        sl.style.clipPath = 'inset(0 0 0 0)';
      }

      // отрисовка графика: первый сегмент рисуется на входе,
      // остальные приходят из-под плуга уже нарисованными и не сбрасываются
      if (parts[k].g) {
        const drawP = isNew
          ? t
          : (isOld && k === 0 && !transitioning ? clamp01(frac / HOLD) : 1);
        parts[k].g.style.strokeDashoffset = (DASH * (1 - drawP)).toFixed(1);
      }
    });

    // снег копится в сегменте, плуг счищает его слева направо
    if (snow) {
      const grow = transitioning ? 1 : clamp01(frac / HOLD);
      snow.style.setProperty('--snow', grow.toFixed(3));
      snow.style.clipPath = transitioning
        ? `inset(0 0 0 ${(t * 100).toFixed(2)}%)`
        : 'none';
    }

    // плуг едет только во время уборки
    if (plow) {
      plow.style.opacity = transitioning ? '1' : '0';
      plow.style.transform = `translateX(${(t * stage.clientWidth).toFixed(1)}px)`;
    }

    // HUD как в korshaluk: статус + глубина «снега» в см
    if (statusEl) {
      let text, warn = false;
      if (p >= 0.995) { text = 'МАРШРУТ ЗАВЕРШЁН'; }
      else if (transitioning) { text = 'ПЛУГ РАБОТАЕТ'; warn = true; }
      else if (frac < 0.08) { text = `ФОРМУЛА ${String(i + 1).padStart(2, '0')} / 0${N}`; }
      else { text = 'СНЕГ КОПИТСЯ'; warn = true; }
      if (statusEl.textContent !== text) statusEl.textContent = text;
      statusEl.classList.toggle('warn', warn);
    }
    if (depthEl) {
      const cm = transitioning
        ? Math.round(45 * (1 - t))
        : Math.round(clamp01(frac / HOLD) * 45);
      if (depthEl.textContent !== String(cm)) depthEl.textContent = String(cm);
    }

    // активная точка
    const active = transitioning && t > 0.5 ? i + 1 : i;
    dots.forEach((d, k) => d.classList.toggle('on', k === active));
  }

  // рендер на каждый кадр, когда страница двигается
  let queued = false;
  function schedule() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; render(); });
  }
  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', schedule);
  render();

  // стрелки и клавиши листают страницу к нужному сегменту
  function currentSlide() {
    const { p } = metrics();
    return Math.round(p * (N - 1));
  }
  document.getElementById('labNext').addEventListener('click', () =>
    scrollToSlide(Math.min(N - 1, currentSlide() + 1)));
  document.getElementById('labPrev').addEventListener('click', () =>
    scrollToSlide(Math.max(0, currentSlide() - 1)));
  addEventListener('keydown', e => {
    const { r } = metrics();
    if (r.bottom < 0 || r.top > innerHeight) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); scrollToSlide(Math.min(N - 1, currentSlide() + 1)); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); scrollToSlide(Math.max(0, currentSlide() - 1)); }
  });
})();

// ---------- Частицы в hero ----------
(function () {
  const hero = document.querySelector('.hero');
  if (!hero || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const box = document.createElement('div');
  box.className = 'hero__particles';
  box.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < 18; i++) {
    const p = document.createElement('i');
    p.style.left = Math.random() * 100 + '%';
    p.style.bottom = '-6px';
    p.style.animationDuration = 7 + Math.random() * 9 + 's';
    p.style.animationDelay = -Math.random() * 14 + 's';
    p.style.opacity = 0;
    const s = 2 + Math.random() * 3;
    p.style.width = p.style.height = s + 'px';
    box.appendChild(p);
  }
  hero.appendChild(box);
})();

// ---------- Магнитные кнопки ----------
(function () {
  if (matchMedia('(hover: none)').matches) return;
  document.querySelectorAll('.btn, .lab__arrow, .hero__scroll').forEach(el => {
    el.classList.add('magnetic');
    el.addEventListener('mousemove', e => {
      const r = el.getBoundingClientRect();
      const x = e.clientX - r.left - r.width / 2;
      const y = e.clientY - r.top - r.height / 2;
      el.style.transform = `translate(${x * 0.28}px, ${y * 0.34}px)`;
    });
    el.addEventListener('mouseleave', () => { el.style.transform = ''; });
  });
})();

// ---------- Сплит заголовков секций по словам ----------
(function () {
  document.querySelectorAll('.section-head__title').forEach(h => {
    const words = h.textContent.trim().split(/\s+/);
    h.innerHTML = words.map((w, i) =>
      `<span class="split-w"><i style="transition-delay:${i * 90}ms">${w}</i></span>`
    ).join(' ');
  });
})();

// ---------- Скрэмбл hero-тега ----------
(function () {
  const el = document.querySelector('[data-scramble]');
  if (!el) return;
  const final = el.textContent;
  const chars = 'АБВГДЕЖЗИКЛМНОПРСТУФХЦЧШЩЭЮЯ0123456789#*';
  let frame = 0;
  const total = 34;
  const tick = setInterval(() => {
    frame++;
    el.textContent = [...final].map((ch, i) => {
      if (ch === ' ') return ' ';
      if (i < (frame / total) * final.length) return ch;
      return chars[(Math.random() * chars.length) | 0];
    }).join('');
    if (frame >= total) { el.textContent = final; clearInterval(tick); }
  }, 40);
})();

// ---------- Параллакс сертификата мышью ----------
(function () {
  const frame = document.querySelector('.cert__frame');
  if (!frame || matchMedia('(hover: none)').matches) return;
  frame.addEventListener('mousemove', e => {
    const r = frame.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    frame.style.transform = `perspective(900px) rotateY(${x * 7}deg) rotateX(${-y * 7}deg)`;
  });
  frame.addEventListener('mouseleave', () => { frame.style.transform = ''; });
})();
