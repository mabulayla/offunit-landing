/* The hero phone: the app's deck, live. Drag the card, tap the dock, switch
   modes. The springs are the app's own Reanimated numbers. */
(function () {
  const SPRING = { damping: 18, stiffness: 180 };   // SwipeCard.tsx SPRING
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const P = window.OFFUNIT_PHOTOS;
  const icon = (n) => `<svg viewBox="0 0 512 512" aria-hidden="true"><use href="#i-${n}"/></svg>`;

  const sarah = { name: 'Sarah Jenkins', age: 29, at: 'Phoenix, AZ', job: 'ICU · Neuro ICU', ok: 'Verified RN', img: P.sarah };
  const joey = { name: 'Joey Corallo', age: 31, at: 'Phoenix, AZ', job: 'Med-Surg · Neurology', ok: 'Verified RN', img: P.joey };
  const bri = { name: 'Brianna Ortiz', age: 27, at: 'Grove City, OH', job: 'Paramedic · 911', img: P.brianna };
  /* Networking cards say what the person can help with (SwipeCard NetworkLine) */
  const briCar = { ...bri, img: P.briannaCar, help: 'Can help you with Resume & interviews' };
  const joeyNet = { ...joey, help: 'Can help you with School & grad programs' };

  const MODES = {
    Dating: { icon: 'heart', me: sarah, deck: [bri, joey], kick: "IT'S A MATCH",
      line: (n) => `You and ${n} paged each other. Go say hi before the next shift starts.`, hi: 'Med-Surg, so you never sit down either?' },
    Friends: { icon: 'people', me: joey, deck: [bri, sarah], kick: 'NEW FRIEND',
      line: (n) => `You and ${n} are vibing. New work bestie unlocked.`, hi: 'Post-shift breakfast this week?' },
    Networking: { icon: 'briefcase', me: sarah, deck: [joeyNet, briCar], kick: 'NEW CONNECTION',
      line: (n) => `You and ${n} want to connect. Talk shop.`, hi: 'How did you get into 911 work?' },
  };

  const cardHTML = (p) => `<img src="${p.img}" alt="" draggable="false"><div class="app-info">
    <div class="app-name">${p.name}<small>, ${p.age}</small></div>
    <div class="app-loc">${icon('location')}${p.at}</div>
    <div class="app-chips"><span>${p.job}</span>${p.ok ? `<span class="ok">${icon('shield-checkmark')}${p.ok}</span>` : ''}</div>${p.help ? `<div class="app-help">${icon('swap-horizontal')}${p.help.replace('&', '&amp;')}</div>` : ''}</div>`;

  function shell(app, mode, live) {
    const tag = live ? 'button type="button"' : 'span', end = live ? 'button' : 'span';
    app.dataset.mode = mode;
    app.innerHTML = `
      <div class="app-status" aria-hidden="true"><span>9:41</span><i></i><svg viewBox="0 0 78 14"><path d="M0 9.5h3V13H0zM5 7h3v6H5zM10 4h3v9h-3zM15 1h3v12h-3z"/><path d="M34 2.2c3 0 5.700 1.200 7.700 3.100l1.300-1.400A13 13 0 0 0 34 .3a13 13 0 0 0-9 3.600l1.300 1.400A11 11 0 0 1 34 2.200zm0 4.200c1.800 0 3.500.7 4.700 1.900l1.400-1.400A8.700 8.700 0 0 0 34 4.400c-2.400 0-4.500 1-6.100 2.500l1.400 1.400A6.700 6.700 0 0 1 34 6.400zm0 4a2.500 2.500 0 0 0-1.900.8L34 13.200l1.900-2a2.500 2.500 0 0 0-1.900-.8z"/><rect x="50.500" y=".9" width="23" height="12" rx="3.800" fill="none" stroke="currentColor" opacity=".45"/><rect x="52.200" y="2.600" width="19.600" height="8.600" rx="2.300"/><path d="M75 5v4c.9-.3 1.500-1.100 1.500-2S75.900 5.300 75 5z" opacity=".5"/></svg></div>
      <div class="app-deck"></div>
      <div class="app-top"><span class="app-round" aria-hidden="true">${icon('rocket-outline')}</span>
        <div class="app-modes"${live ? ' role="group" aria-label="Choose a mode"' : ''}>${Object.keys(MODES).map((m) => `<${tag} data-m="${m}">${m}</${end}>`).join('')}</div>
        <span class="app-round" aria-hidden="true">${icon('options-outline')}</span></div>
      <div class="app-dock"><span class="d-undo" aria-hidden="true">${icon('arrow-undo')}</span>
        <${tag} class="d-pass" aria-label="Pass">${icon('close')}</${end}>
        <${tag} class="d-spark" aria-label="Spark">${icon('flash')}<b aria-hidden="true">5</b></${end}>
        <${tag} class="d-page" aria-label="Page"></${end}></div>
      <div class="app-tabs" aria-hidden="true"><span>${icon('flame')}Swipe</span><span>${icon('heart-outline')}Matches</span><span>${icon('play-circle-outline')}OffFeed</span><span>${icon('bulb-outline')}Quiz</span><span><img alt="">Profile</span></div>`;
    paint(app, mode, live);
  }
  function paint(app, mode, live) {
    app.dataset.mode = mode;
    app.querySelectorAll('[data-m]').forEach((b) => {
      const on = b.dataset.m === mode;
      if (live) b.setAttribute('aria-pressed', on); else b.classList.toggle('on', on);
    });
    app.querySelector('.d-page').innerHTML = icon(MODES[mode].icon);
    app.querySelector('.app-tabs img').src = MODES[mode].me.img;
  }
  const addCard = (app, p, under) => {
    const c = document.createElement('div');
    c.className = 'app-card'; c.innerHTML = cardHTML(p);
    const deck = app.querySelector('.app-deck');
    under ? deck.prepend(c) : deck.append(c);
    return c;
  };

  /* Still phones in the story section share the same drawing */
  window.OFFUNIT_STILL = function (app, mode) {
    if (!app.firstChild) shell(app, mode, false); else paint(app, mode, false);
    const who = { Dating: joey, Friends: sarah, Networking: briCar }[mode];
    const old = [...app.querySelectorAll('.app-card')];
    const c = addCard(app, who);
    if (!old.length) return;
    if (!calm.matches) c.animate([{ opacity: 0, transform: 'scale(1.05)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.16,1,.3,1)' });
    setTimeout(() => old.forEach((o) => o.remove()), 430);
  };

  const app = document.getElementById('hero-app');
  if (!app) return;
  let mode = 'Dating', at = 0, top, next, busy = false, raf = 0, x = 0;
  shell(app, mode, true);
  app.insertAdjacentHTML('beforeend', `<div class="app-match" aria-live="polite" inert><div class="app-match-room"></div><div class="app-match-in">
    <div class="app-pair"><img alt=""><img alt=""><i></i></div>
    <div class="app-words"><b></b><strong>Page answered</strong><p></p></div>
    <div class="app-acts"><small>Say hi in one tap</small><a class="app-opener" href="#cta-band" style="color:#fff;text-decoration:none"></a>
    <a class="app-msg" href="#cta-band"></a><button type="button" class="app-keep">Keep swiping</button></div></div></div>`);
  const match = app.querySelector('.app-match'), deckEl = app.querySelector('.app-deck');

  function deal() {
    cancelAnimationFrame(raf); deckEl.replaceChildren(); x = 0; busy = false;
    const d = MODES[mode].deck;
    top = addCard(app, d[at % d.length]);
    next = addCard(app, d[(at + 1) % d.length], true);
  }
  function place(v, y = 0) {
    x = v; const w = deckEl.offsetWidth;
    top.style.transform = v || y ? `translate(${v}px,${y}px) rotate(${(v / w) * 13}deg)` : '';
    top.classList.toggle('moving', !!(v || y));
    next.style.transform = `scale(${0.95 + 0.05 * Math.min(1, Math.abs(v || y) / (w * 0.6))})`;
  }
  /* The app's spring, stepped by hand so a drag hands over its speed */
  function spring(to, v, done, clamp) {
    cancelAnimationFrame(raf); let last = performance.now();
    (function step(now) {
      let dt = Math.min(0.032, Math.max(0, (now - last) / 1000)); last = now;
      for (; dt > 0; dt -= 0.004) { v += (-SPRING.stiffness * (x - to) - SPRING.damping * v) * 0.004; x += v * 0.004; }
      const there = clamp ? (to > 0 ? x >= to * 0.94 : x <= to * 0.94) : Math.abs(x - to) < 0.4 && Math.abs(v) < 4;
      if (there) { place(clamp ? x : 0); return done && done(); }
      place(x); raf = requestAnimationFrame(step);
    })(last);
  }
  function burst(btn, spark) {
    if (calm.matches) return;
    const u = app.offsetWidth / 402, kind = spark ? 'line' : mode;
    const n = spark ? 16 : kind === 'Dating' ? 6 : 12;
    for (let i = 0; i < n; i++) {
      const b = document.createElement('i'); b.className = 'app-bit';
      const a = (i / n) * Math.PI * 2 + Math.random() * 0.3;
      let frames, ms = 420;
      if (kind === 'Dating') {
        const s = (12 + Math.random() * 7) * u; ms = 720;
        b.style.cssText = `width:${s}px;margin:${-s / 2}px`; b.innerHTML = icon('heart');
        const dx = (i - 2.5) * 13 * u, up = -(52 + Math.random() * 34) * u;
        frames = [{ transform: 'translate(0,0) scale(.5)', opacity: 0 }, { transform: `translate(${dx * 0.6}px,${up * 0.6}px) scale(1)`, opacity: 1, offset: 0.35 }, { transform: `translate(${dx}px,${up}px) scale(.85)`, opacity: 0 }];
      } else {
        b.style.cssText = `width:${10 * u}px;height:${2 * u}px;margin:${-u}px ${-5 * u}px;border-radius:9px;background:${spark ? '#06CFD0' : 'var(--accent)'}`;
        const r = (d) => `rotate(${a}rad) translateX(${d * u}px)`;
        frames = [{ transform: r(32) + ' scaleX(.4)', opacity: 1 }, { transform: r(spark ? 66 : 54), opacity: 1, offset: 0.6 }, { transform: r(spark ? 74 : 60) + ' scaleX(.2)', opacity: 0 }];
      }
      btn.append(b); b.animate(frames, { duration: ms, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'both' }).onfinish = () => b.remove();
    }
  }
  function confetti() {
    if (calm.matches) return;
    const w = app.offsetWidth, h = app.offsetHeight, cols = { Dating: ['#E0455E', '#FF8FA3', '#fff', '#C7C8FF'], Friends: ['#E8A13A', '#FFD08A', '#fff', '#6B6EF6'], Networking: ['#5B5BD6', '#C7C8FF', '#fff', '#06CFD0'] }[mode];
    for (let i = 0; i < 44; i++) {
      const b = document.createElement('i'), s = (7 + Math.random() * 6) * (w / 402), heart = mode === 'Dating' && i % 3 === 0;
      b.style.cssText = `position:absolute;z-index:3;left:50%;top:27%;width:${heart ? s * 1.5 : s}px;${heart ? '' : `height:${i % 2 ? s : s * 1.6}px;background:${cols[i % 4]};border-radius:${i % 2 ? '50%' : '2px'};`}color:${cols[i % 4]};pointer-events:none`;
      if (heart) b.innerHTML = icon('heart');
      const vx = (Math.random() - 0.5) * w * 1.1, up = h * (0.12 + Math.random() * 0.2), fall = h * (0.7 + Math.random() * 0.4), spin = (Math.random() - 0.5) * (heart ? 60 : 900);
      const f = []; for (let k = 0; k <= 10; k++) { const t = k / 10; f.push({ transform: `translate(${vx * t}px,${-up * (1 - (1 - t) ** 2) + fall * t * t}px) rotate(${spin * t}deg)`, opacity: t > 0.75 ? (1 - t) * 4 : 1 }); }
      match.append(b); b.animate(f, { duration: 2100, delay: 230, fill: 'both' }).onfinish = () => b.remove();
    }
  }
  function celebrate(p) {
    const m = MODES[mode], first = p.name.split(' ')[0], q = (s) => match.querySelector(s);
    q('.app-match-room').style.backgroundImage = `url("${p.img}")`;
    const im = match.querySelectorAll('.app-pair img'); im[0].src = m.me.img; im[1].src = p.img;
    q('.app-pair i').innerHTML = icon(m.icon); q('.app-words b').textContent = m.kick; q('.app-words p').textContent = m.line(p.name);
    q('.app-opener').textContent = m.hi; q('.app-msg').innerHTML = icon('chatbubbles') + `Message ${first}`;
    match.inert = false; match.classList.add('on', 'play'); confetti();
  }
  function closeMatch() { match.classList.remove('on', 'play'); match.inert = true; }

  function leave(dir, v = 0, spark) {
    if (busy) return; busy = true;
    const d = MODES[mode].deck, p = d[at % d.length], hit = dir > 0 && at % d.length === d.length - 1;
    if (dir > 0) burst(app.querySelector(spark ? '.d-spark' : '.d-page'), spark);
    const done = () => { at++; deal(); if (hit) celebrate(p); };
    if (calm.matches) { top.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200 }).onfinish = done; return; }
    if (spark) { const h = deckEl.offsetHeight; top.classList.add('moving'); top.animate([{ transform: 'none' }, { transform: `translateY(${-h * 1.1}px)` }], { duration: 460, easing: 'cubic-bezier(.5,0,.2,1)', fill: 'forwards' }).onfinish = done; return; }
    spring(dir * deckEl.offsetWidth * 1.3, v, done, true);
  }

  // Finger / mouse
  let from = null;
  deckEl.addEventListener('pointerdown', (e) => {
    if (from || busy || !e.isPrimary || e.button) return;
    cancelAnimationFrame(raf); from = { px: e.clientX - x, lx: e.clientX, t: e.timeStamp, v: 0 };
    deckEl.setPointerCapture(e.pointerId); top.classList.add('held');
  });
  deckEl.addEventListener('pointermove', (e) => {
    if (!from) return;
    const dt = Math.max(1, e.timeStamp - from.t);
    from.v = 0.6 * from.v + 0.4 * ((e.clientX - from.lx) / dt) * 1000; from.lx = e.clientX; from.t = e.timeStamp;
    place(e.clientX - from.px);
  });
  const drop = (e) => {
    if (!from) return; const v = e.type === 'pointercancel' || e.timeStamp - from.t > 90 ? 0 : from.v; from = null; top.classList.remove('held');
    if (Math.abs(x) > deckEl.offsetWidth * 0.28 || Math.abs(v) > 600) leave(Math.sign(Math.abs(v) > 600 ? v : x), v);
    else spring(0, v);
  };
  deckEl.addEventListener('pointerup', drop); deckEl.addEventListener('pointercancel', drop);

  app.querySelector('.d-pass').onclick = () => leave(-1);
  app.querySelector('.d-page').onclick = () => leave(1);
  app.querySelector('.d-spark').onclick = () => leave(1, 0, true);
  app.querySelector('.app-keep').onclick = closeMatch;
  function setMode(m) { mode = m; at = 0; paint(app, m, true); deal(); document.getElementById('hero-section').dataset.mode = m; }
  app.querySelectorAll('button[data-m]').forEach((b) => { b.onclick = () => b.dataset.m !== mode && setMode(b.dataset.m); });

  // Plays itself until someone touches it, then waits 12 s of quiet
  let timer = 0, seen = false, focusIn = false;
  const wait = (ms) => { clearTimeout(timer); if (!calm.matches && seen && !document.hidden && !focusIn) timer = setTimeout(turn, ms); };
  function turn() {
    if (from) return wait(3000);
    if (match.classList.contains('on')) { closeMatch(); return wait(1700); }
    const last = at % MODES[mode].deck.length === MODES[mode].deck.length - 1;
    leave(1); wait(last ? 6500 : 2300);
  }
  app.addEventListener('pointerdown', () => wait(12000), true);
  app.addEventListener('focusin', (e) => { focusIn = e.target.matches(':focus-visible'); if (focusIn) clearTimeout(timer); });
  app.addEventListener('focusout', () => { focusIn = false; wait(6000); });
  document.addEventListener('visibilitychange', () => (document.hidden ? clearTimeout(timer) : wait(1500)));
  calm.addEventListener('change', () => (calm.matches ? clearTimeout(timer) : wait(1500)));
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; seen ? wait(1900) : clearTimeout(timer); }, { threshold: 0.35 }).observe(app);
  deal();
})();
