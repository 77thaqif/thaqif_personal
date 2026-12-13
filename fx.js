(function () {
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  try { calm = calm || localStorage.getItem('a11y-calm') === '1'; } catch (e) {}
  var BAT = 'M30 10l3-5 1 7c6-8 16-11 26-9-6 3-8 8-8 14-4-4-9-3-11 2-3-4-7-3-11 6-4-9-8-10-11-6-2-5-7-6-11-2 0-6-2-11-8-14 10-2 20 1 26 9l1-7z';
  var home = !!document.querySelector('.hero');
  function add(parent, tag, cls, html) {
    var el = document.createElement(tag);
    el.className = cls || ''; el.innerHTML = html || '';
    parent.appendChild(el);
    return el;
  }
  function deco(cls) { var el = add(document.body, 'div', cls); el.setAttribute('aria-hidden', 'true'); return el; }

  deco('mist'); deco('grain');
  if (!calm) {
    for (var i = 0; i < 26; i++) deco('ember').style.cssText = 'left:' + Math.random() * 100 + 'vw;animation-duration:' + (8 + Math.random() * 10) + 's;animation-delay:-' + Math.random() * 16 + 's';
    [[14, 17, 0, 34], [46, 13, 4, 46], [72, 24, 9, 24]].forEach(function (b) {
      var el = deco('bat');
      el.style.cssText = 'top:' + b[0] + 'vh;animation-duration:' + b[1] + 's;animation-delay:' + b[2] + 's;width:' + b[3] + 'px';
      el.innerHTML = '<svg viewBox="0 0 60 30"><path d="' + BAT + '"/></svg>';
    });
  }

  // Cards rise into view, and lean towards the mouse
  if (!calm && 'IntersectionObserver' in window) {
    var seen = new IntersectionObserver(function (list) {
      list.forEach(function (x) { if (x.isIntersecting) { x.target.classList.remove('wait'); seen.unobserve(x.target); } });
    });
    document.querySelectorAll('.card, .join').forEach(function (el) { el.classList.add('wait'); seen.observe(el); });
    document.querySelectorAll('.setcard, .minis figure, .frame').forEach(function (el) {
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        el.style.transform = 'perspective(700px) rotateY(' + ((e.clientX - r.left) / r.width - .5) * 12 + 'deg) rotateX(' + (.5 - (e.clientY - r.top) / r.height) * 12 + 'deg)';
      });
      el.addEventListener('pointerleave', function () { el.style.transform = ''; });
    });
  }

  // Opening scene: once per visit on the home page, replayable from the footer
  function intro() {
    var box = add(document.body, 'div', '', '<div class="shot"></div><div class="moon"></div><canvas></canvas><div class="title"><p>Beyond these gates lies the legend of</p><h2 aria-label="Thaqif Jazimin">' + 'Thaqif Jazimin'.split('').map(function (c, i) { return '<span aria-hidden="true" style="animation-delay:' + (2 + i * .09) + 's">' + (c === ' ' ? '&nbsp;' : c) + '</span>'; }).join('') + '</h2><button class="btn">Cross the threshold</button><button class="skip-intro">Skip the intro</button></div>');
    box.id = 'intro';
    document.documentElement.classList.remove('pending');
    box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true');
    var rest = [].filter.call(document.body.children, function (el) { return el !== box && el.id !== 'sound'; });
    rest.forEach(function (el) { el.inert = true; }); box.setAttribute('aria-label', 'Introduction');
    document.documentElement.style.overflow = 'hidden';
    var button = box.querySelector('button'), gone = false;
    button.focus();
    function enter() {
      if (gone) return;
      gone = true;
      try { sessionStorage.setItem('entered', '1'); } catch (e) {}
      box.classList.add('go');
      swarm(box.querySelector('canvas'));
      setTimeout(function () { box.remove(); document.documentElement.style.overflow = ''; rest.forEach(function (el) { el.inert = false; }); }, 2300);
    }
    button.onclick = enter;
    box.querySelector('.skip-intro').onclick = function () {
      try { sessionStorage.setItem('entered', '1'); } catch (e) {}
      box.remove(); document.documentElement.style.overflow = ''; rest.forEach(function (el) { el.inert = false; });
    };
    box.onkeydown = function (e) { if (e.key === 'Escape') enter(); };
  }

  // A cloud of bats rushing at the screen
  function swarm(canvas) {
    var ctx = canvas.getContext('2d'), w = canvas.width = innerWidth, h = canvas.height = innerHeight, path = new Path2D(BAT), start = performance.now();
    var bats = [];
    for (var i = 0; i < 130; i++) bats.push({ a: Math.random() * 6.3, d: Math.random() * .25, s: .4 + Math.random() * 1.4, late: Math.random() * .7 });
    (function draw(now) {
      var t = (now - start) / 1000;
      ctx.clearRect(0, 0, w, h);
      bats.forEach(function (b) {
        var p = Math.max(0, t - b.late);
        if (!p) return;
        var far = b.d + p * p * .55, size = b.s * (.4 + p * p * 5);
        ctx.save();
        ctx.translate(w / 2 + Math.cos(b.a) * far * w * .7, h / 2 + Math.sin(b.a) * far * h * .7);
        ctx.scale(size, size * (.6 + .4 * Math.sin(t * 22 + b.a * 5)));
        ctx.translate(-30, -12);
        ctx.fillStyle = '#000';
        ctx.fill(path);
        ctx.restore();
      });
      if (t < 2.3 && canvas.isConnected) requestAnimationFrame(draw);
    })(start);
  }

  if (home && !calm) {
    var done = false;
    try { done = sessionStorage.getItem('entered') === '1'; } catch (e) {}
    if (!done) intro();
    var again = add(document.querySelector('footer'), 'button', 'replay', 'Replay the intro');
    again.onclick = intro;
  }
})();

// Music and sounds, all generated in the browser (no audio files)
(function () {
  var AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  var ctx, out, on = true;
  var wings = new Audio('media/bats.mp3');
  wings.preload = 'auto';
  var song = new Audio('media/theme.mp3');
  song.loop = true;
  song.volume = .4;
  try { var v = localStorage.getItem('volume'); if (v !== null) song.volume = +v; } catch (e) {}
  try { var t = +sessionStorage.getItem('songTime'); if (t) song.currentTime = t; } catch (e) {}
  addEventListener('pagehide', function () { try { sessionStorage.setItem('songTime', song.currentTime); } catch (e) {} });
  try { on = localStorage.getItem('sound') !== 'off'; } catch (e) {}
  var btn = document.createElement('button');
  btn.id = 'sound';
  document.body.appendChild(btn);
  function label() { btn.textContent = on ? '♪ Sound on' : '♪ Sound off'; btn.setAttribute('aria-pressed', on); }
  label();

  function tone(freq, at, len, vol, type, dest) {
    var o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(vol, at + Math.min(len / 4, type === 'sawtooth' ? 1.2 : .01));
    g.gain.exponentialRampToValueAtTime(.0001, at + len);
    o.connect(g); g.connect(dest || out);
    o.start(at); o.stop(at + len);
  }
  function videoPlaying() { return [].some.call(document.querySelectorAll('video'), function (v) { return !v.paused; }); }
  function start() {
    if (!ctx) { ctx = new AC(); out = ctx.createGain(); out.connect(ctx.destination); }
    if (!on) return;
    ctx.resume();
    if (song.paused && !videoPlaying()) song.play().catch(function () {});
  }
  function live() { return on && ctx && ctx.state === 'running'; }
  function bell() {
    [1, 2.4, 3, 4.2].forEach(function (m, i) { tone(146.8 * m, ctx.currentTime, 4 - i * .7, .16 / (i + 1), 'sine'); });
  }

  document.addEventListener('volume', function (e) { song.volume = e.detail; });

  // Browsers only allow sound after a click or key press
  start();
  addEventListener('pointerdown', start);
  addEventListener('keydown', start);
  btn.addEventListener('click', function () {
    on = !on; label();
    try { localStorage.setItem('sound', on ? 'on' : 'off'); } catch (e) {}
    if (on) start(); else { song.pause(); if (ctx) ctx.suspend(); }
  });
  document.addEventListener('click', function (e) {
    if (!on || e.target.closest('#sound')) return;
    start();
    if (e.target.closest('#intro .btn')) { bell(); wings.volume = .9; wings.currentTime = 0; wings.play().catch(function () {}); }
    else if (e.target.closest('a, button, .media img')) tone(587, ctx.currentTime, .5, .08, 'sine');
  });
  document.addEventListener('pointerover', function (e) {
    var el = e.target.closest('a, .btn, .tiles li');
    if (live() && el && !el.contains(e.relatedTarget)) tone(1175, ctx.currentTime, .12, .025, 'sine');
  });
  // Hush the music while a video plays
  function duck() {
    if (videoPlaying()) song.pause(); else if (on) start();
  }
  ['play', 'pause', 'ended'].forEach(function (t) { document.addEventListener(t, duck, true); });
  document.querySelectorAll('.back').forEach(function (a) { a.addEventListener('click', function () { document.querySelectorAll('video').forEach(function (v) { v.pause(); }); }); });
})();

// Accessibility: skip link, settings panel, keyboard-friendly gallery
(function () {
  var root = document.documentElement, main = document.querySelector('main');
  main.id = 'content'; main.tabIndex = -1;
  document.body.insertAdjacentHTML('afterbegin', '<a class="skip" href="#content">Skip to content</a>');
  document.querySelector('.skip').onclick = function (e) { e.preventDefault(); main.focus(); main.scrollIntoView(); };
  document.querySelector('nav').setAttribute('aria-label', 'Main');

  var opts = { calm: 'Reduce motion and flashes', contrast: 'High contrast', plain: 'Easy-to-read font', large: 'Larger text', links: 'Underline all links' };
  var wrap = document.createElement('aside');
  wrap.id = 'a11y'; wrap.setAttribute('aria-label', 'Accessibility');
  var html = '<button aria-expanded="false" aria-controls="panel">Accessibility</button><div id="panel" hidden>';
  for (var k in opts) html += '<label><input type="checkbox" data-k="' + k + '"> ' + opts[k] + '</label>';
  wrap.innerHTML = html + '<label>Music volume <input type="range" min="0" max="1" step="0.05"></label></div>';
  document.body.appendChild(wrap);
  var open = wrap.querySelector('button'), panel = wrap.querySelector('#panel');
  function show(yes) { panel.hidden = !yes; open.setAttribute('aria-expanded', yes); }
  open.onclick = function () { show(panel.hidden); };
  wrap.addEventListener('keydown', function (e) { if (e.key === 'Escape') { show(false); open.focus(); } });
  wrap.querySelectorAll('[data-k]').forEach(function (box) {
    var k = box.dataset.k, on = false;
    try { on = localStorage.getItem('a11y-' + k) === '1'; } catch (e) {}
    if (k === 'calm' && matchMedia('(prefers-reduced-motion: reduce)').matches) { on = true; box.disabled = true; }
    box.checked = on; root.classList.toggle(k, on);
    box.onchange = function () {
      root.classList.toggle(k, box.checked);
      try { localStorage.setItem('a11y-' + k, box.checked ? '1' : '0'); } catch (e) {}
    };
  });
  var range = wrap.querySelector('[type=range]');
  try { range.value = localStorage.getItem('volume') || .4; } catch (e) {}
  range.oninput = function () {
    document.dispatchEvent(new CustomEvent('volume', { detail: +range.value }));
    try { localStorage.setItem('volume', range.value); } catch (e) {}
  };

  // Gallery photos open with Enter or Space, and focus comes back after closing
  var lb = document.getElementById('lb'), last;
  if (!lb) return;
  lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-label', 'Enlarged photo');
  lb.insertAdjacentHTML('beforeend', '<button>Close</button>');
  document.querySelectorAll('.media img').forEach(function (img) {
    img.tabIndex = 0; img.setAttribute('role', 'button');
    img.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); img.click(); } });
  });
  new MutationObserver(function () {
    if (!lb.hidden) { last = document.activeElement; lb.firstChild.alt = last && last.alt || 'Enlarged photo'; lb.querySelector('button').focus(); }
    else if (last) last.focus();
  }).observe(lb, { attributes: true, attributeFilter: ['hidden'] });
  lb.addEventListener('keydown', function (e) { if (e.key === 'Tab') e.preventDefault(); });
  addEventListener('hashchange', function () {
    var h = document.querySelector('.set:not([hidden]) h3, #hub:not([hidden]) h3');
    if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
  });
})();
