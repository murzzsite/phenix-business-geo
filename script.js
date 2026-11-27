const LEAD_ENDPOINT = 'https://lead-relay.leestygpt.workers.dev/lead/Z73KEQYJ3Q';
const TG_LINK = 'https://t.me/dmitriy_phenixbusiness';
(() => {
  const root = document.documentElement;
  root.classList.add('js');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const safe = fn => { try { fn(); } catch (e) { console.error(e); } };
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = t => t * t * (3 - 2 * t);
  const NS = 'http://www.w3.org/2000/svg';
  const fmt = n => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  const toForm = svc => {
    const s = $('#svc'); if (s && svc) s.value = svc;
    scrollTo({ top: $('#form').getBoundingClientRect().top + scrollY - 70, behavior: reduce ? 'auto' : 'smooth' });
  };

  // шапка
  const bar = $('#bar');
  const fb = () => bar.classList.toggle('show', scrollY > 30);
  addEventListener('scroll', fb, { passive: true }); fb();

  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const h = a.getAttribute('href'); if (h.length < 2) return;
    const t = $(h); if (!t) return;
    e.preventDefault();
    scrollTo({ top: t.getBoundingClientRect().top + scrollY - 64, behavior: reduce ? 'auto' : 'smooth' });
  }));

  // ===== hero: выдача, место карточки зависит от заполненности =====
  safe(() => {
    const list = $('#serpList'); if (!list) return;
    const rows = $$('.row', list), you = $('#youRow'), chips = $$('.chip', $('#serp'));
    const rankEl = $('#rankNum'), H = 78;
    const base = 12, gain = 22;
    const upd = () => {
      const n = chips.filter(c => c.getAttribute('aria-pressed') === 'true').length;
      const sc = r => r === you ? base + gain * n : +r.dataset.score;
      const order = [...rows].sort((a, b) => sc(b) - sc(a) || (a === you ? 1 : -1));
      order.forEach((r, i) => {
        r.style.transform = 'translateY(' + i * H + 'px)';
        $('.row__n', r).textContent = i + 1;
        $('.meter i', r).style.setProperty('--w', sc(r) + '%');
        r.style.zIndex = r === you ? 2 : 1;
      });
      rankEl.textContent = order.indexOf(you) + 1;
    };
    let touched = false;
    chips.forEach(c => c.addEventListener('click', () => {
      touched = true;
      c.setAttribute('aria-pressed', c.getAttribute('aria-pressed') !== 'true');
      upd();
    }));
    upd();
    if (reduce || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(en => {
      if (!en[0].isIntersecting) return;
      io.disconnect();
      let i = 0;
      const tick = () => {
        if (touched) return;
        if (i < chips.length) { chips[i].setAttribute('aria-pressed', 'true'); i++; upd(); setTimeout(tick, 900); }
        else setTimeout(() => { if (touched) return; chips.forEach(c => c.setAttribute('aria-pressed', 'false')); upd(); }, 1800);
      };
      setTimeout(tick, 1100);
    }, { threshold: .6 });
    io.observe(list);
  });

  // ===== сцена: карта района =====
  safe(() => {
    const scene = $('.scene'), map = $('#map'); if (!scene || !map) return;
    const svg = $('svg', map), gPins = $('#pins');
    const roads = $('#roads');
    // белая «серединка» дорог
    const inner = roads.cloneNode(true); inner.removeAttribute('id'); inner.classList.add('in');
    roads.after(inner);
    const mk = (tag, attrs) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); return e; };
    const pts = [[60, 190], [205, 115], [450, 175], [560, 290], [430, 320], [205, 325], [75, 330], [250, 445], [520, 445], [405, 95], [570, 130], [170, 425], [545, 205], [400, 440]];
    pts.forEach((p, i) => {
      const g = mk('g', { transform: 'translate(' + p[0] + ' ' + p[1] + ')' });
      const pin = mk('g', { class: 'pin' }); pin.style.transitionDelay = (i * 70) + 'ms';
      pin.append(mk('path', { d: 'M0 -17 C10 -17 14 -10 14 -5 C14 5 0 18 0 18 C0 18 -14 5 -14 -5 C-14 -10 -10 -17 0 -17Z' }), mk('circle', { cx: 0, cy: -5, r: 4.5 }));
      g.append(pin); gPins.append(g);
    });
    const rad = $('#radius'); rad.setAttribute('cx', 300); rad.setAttribute('cy', 270);
    const route = $('#routePath'), L = route.getTotalLength();
    route.style.strokeDasharray = L; route.style.strokeDashoffset = L;
    const steps = $$('#steps li'), N = steps.length, prog = $('#progBar');
    let cur = -1;
    const setStage = st => {
      if (st === cur) return; cur = st;
      for (let i = 1; i <= N; i++) map.classList.toggle('s' + i, st >= i);
      steps.forEach((li, i) => li.classList.toggle('on', i === st - 1));
    };
    const apply = p => {
      setStage(Math.min(N, Math.floor(p * N) + 1));
      rad.setAttribute('r', (250 * ease(clamp(p / 0.07))).toFixed(1));
      const rp = clamp((p - (N - 1) / N) / (1 / N) * 1.5);
      route.style.opacity = rp > 0 ? 1 : 0;
      route.style.strokeDashoffset = (L * (1 - ease(rp))).toFixed(1);
      prog.style.transform = 'scaleX(' + p.toFixed(3) + ')';
    };
    if (reduce) {
      scene.classList.add('static');
      setStage(N); steps.forEach(li => li.classList.add('on'));
      rad.setAttribute('r', 250); route.style.opacity = 1; route.style.strokeDashoffset = 0;
      return;
    }
    let tick = false;
    const upd = () => { tick = false; const r = scene.getBoundingClientRect(); apply(clamp(-r.top / Math.max(1, r.height - innerHeight))); };
    const on = () => { if (!tick) { tick = true; requestAnimationFrame(upd); } };
    addEventListener('scroll', on, { passive: true }); addEventListener('resize', on); upd();
  });

  // ===== площадки: табы =====
  safe(() => {
    const tabs = $$('#tabs [data-p]'), panels = $$('.panel');
    tabs.forEach(t => t.addEventListener('click', () => {
      panels.forEach(p => p.classList.toggle('on', p.dataset.panel === t.dataset.p));
    }));
  });

  // ===== тарифы и калькулятор =====
  safe(() => {
    const rows = $$('.tar__row'), price = $('#cPrice'), profit = $('#cProfit'), close = $('#cClose');
    const oC = $('#oClients'), oL = $('#oLeads');
    const svcMap = { 'Старт': 'Тариф Старт, 25 000 ₽', 'Рост': 'Тариф Рост, 29 900 ₽', 'Лидер': 'Тариф Лидер, 35 000 ₽', 'Специальный': 'Специальный пакет' };
    const calc = () => {
      const p = +price.value, pr = +profit.value, c = clamp(+close.value, 0, 10);
      if (!(p > 0) || !(pr > 0) || !(c > 0)) { oC.textContent = '-'; oL.textContent = '-'; return; }
      const cl = Math.ceil(p / pr);
      oC.textContent = fmt(cl); oL.textContent = fmt(Math.ceil(cl / (c / 10)));
    };
    rows.forEach(r => r.addEventListener('click', () => {
      rows.forEach(x => x.setAttribute('aria-checked', x === r));
      const pv = +r.dataset.price;
      if (pv > 0) price.value = pv;
      const s = $('#svc'); if (s) s.value = svcMap[r.dataset.t];
      calc();
    }));
    [price, profit, close].forEach(i => i.addEventListener('input', calc));
    calc();
  });

  // ===== форма =====
  const form = $('#leadForm');
  form && form.addEventListener('submit', async e => {
    e.preventDefault();
    const btn = form.querySelector('button[type="submit"]'), orig = btn.textContent, msg = $('#msg');
    const payload = {}; new FormData(form).forEach((v, k) => { payload[k] = v; });
    if (payload._gotcha) return;
    msg.textContent = '';
    if (!payload.name.trim() || !payload.contact.trim()) { msg.textContent = 'Укажите имя и телефон или Telegram.'; return; }
    if (!form.consent.checked) { msg.textContent = 'Отметьте согласие на обработку персональных данных.'; return; }
    payload.phone = payload.contact;
    payload.comment = 'Бизнес: ' + payload.biz + '. Интерес: ' + payload.service + (payload.link ? '. Карточка или город: ' + payload.link : '');
    ['consent', 'biz', 'service', 'link'].forEach(k => delete payload[k]);
    const tgText = 'Заявка с сайта. Имя: ' + payload.name + '. Контакт: ' + payload.contact + '. ' + payload.comment;
    const tgLink = TG_LINK + '?text=' + encodeURIComponent(tgText);
    btn.disabled = true; btn.textContent = 'Отправляем...';
    const ctrl = new AbortController(), timer = setTimeout(() => ctrl.abort(), 8000);
    try {
      const r = await fetch(LEAD_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload), signal: ctrl.signal });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      msg.textContent = 'Заявка отправлена. Скоро свяжемся.'; form.reset();
    } catch (err) {
      console.error(err);
      msg.textContent = 'Заявка не ушла автоматически. Отправьте её одним касанием в Telegram: ';
      const a = document.createElement('a'); a.href = tgLink; a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'написать Дмитрию';
      msg.append(a, '. Текст уже готов, останется нажать «Отправить».');
    } finally {
      clearTimeout(timer); btn.disabled = false; btn.textContent = orig;
    }
  });
})();
