/* Rosso Espresso: concept prototype. One script for both pages.
   Reads every price and shop detail from js/data.js. */
(function () {
  'use strict';

  var R = window.ROSSO;
  if (!R) return;

  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  var motionOK = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var money = function (n) { return '$' + n.toFixed(2); };
  var DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var DAYS_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var STAMP_ROT = [-9, 6, -4, 10, -7, 3, -11];
  var STORE = 'rosso-fidelite-demo-v1';

  /* ================= Time in Perth ================= */
  function perthParts(date) {
    var f = new Intl.DateTimeFormat('en-AU', {
      timeZone: R.shop.timeZone, year: 'numeric', month: 'numeric', day: 'numeric',
      hour: 'numeric', minute: 'numeric', hourCycle: 'h23'
    });
    var p = {};
    f.formatToParts(date || new Date()).forEach(function (x) { p[x.type] = x.value; });
    var y = +p.year, m = +p.month, d = +p.day;
    return { y: y, m: m, d: d, dow: new Date(Date.UTC(y, m - 1, d)).getUTCDay(), mins: (+p.hour % 24) * 60 + (+p.minute) };
  }
  function iso(y, m, d) { return y + '-' + String(m).padStart(2, '0') + '-' + String(d).padStart(2, '0'); }
  function isHoliday(y, m, d) { return R.shop.holidays.indexOf(iso(y, m, d)) !== -1; }
  function trades(y, m, d, dow) { return R.shop.hours.days.indexOf(dow) !== -1 && !isHoliday(y, m, d); }
  function clock(mins) {
    var h = Math.floor(mins / 60), mi = mins % 60, ap = h >= 12 ? 'pm' : 'am', h12 = ((h + 11) % 12) + 1;
    return mi ? h12 + ':' + String(mi).padStart(2, '0') + ' ' + ap : h12 + ' ' + ap;
  }
  function frClock(mins) {
    var h = Math.floor(mins / 60), mi = mins % 60;
    return mi ? h + 'h' + String(mi).padStart(2, '0') : h + 'h';
  }

  function shopStatus() {
    var H = R.shop.hours, n = perthParts();
    var today = trades(n.y, n.m, n.d, n.dow);
    var holidayToday = R.shop.hours.days.indexOf(n.dow) !== -1 && isHoliday(n.y, n.m, n.d);
    if (today && n.mins >= H.open && n.mins < H.close) {
      var soon = H.close - n.mins <= 30;
      return { open: true, fr: 'Ouvert', text: soon ? 'Closing soon, at ' + clock(H.close) : 'Open until ' + clock(H.close) };
    }
    if (today && n.mins < H.open) return { open: false, fr: 'Fermé', text: 'Opens today ' + clock(H.open) };
    for (var i = 1; i <= 21; i++) {
      var dt = new Date(Date.UTC(n.y, n.m - 1, n.d + i));
      var y = dt.getUTCFullYear(), m = dt.getUTCMonth() + 1, d = dt.getUTCDate(), dow = dt.getUTCDay();
      if (trades(y, m, d, dow)) {
        var when = i === 1 ? 'tomorrow' : i < 7 ? DAYS[dow] : DAYS[dow] + ' ' + d + ' ' + MONTHS[m - 1];
        return { open: false, fr: 'Fermé', text: 'Opens ' + when + ' ' + clock(H.open), holiday: holidayToday };
      }
    }
    return { open: false, fr: 'Fermé', text: 'Closed' };
  }

  function paintStatus() {
    var s = shopStatus(), n = perthParts();
    $$('[data-status]').forEach(function (el) {
      el.classList.toggle('is-open', s.open);
      el.classList.toggle('is-closed', !s.open);
      var t = $('[data-status-text]', el); if (t) t.textContent = s.text;
      var fr = $('[data-status-fr]', el); if (fr) fr.textContent = s.fr;
    });
    $$('[data-holiday-note]').forEach(function (el) { el.hidden = !s.holiday; });
    var hol = isHoliday(n.y, n.m, n.d), weekday = R.shop.hours.days.indexOf(n.dow) !== -1;
    $$('[data-hours-row]').forEach(function (row) {
      var k = row.getAttribute('data-hours-row');
      var match = hol ? k === 'holiday' : (k === 'open' && weekday) || (k === 'closed' && !weekday);
      row.classList.toggle('is-today', match);
    });
  }

  function fillShop() {
    var H = R.shop.hours;
    $$('[data-fill="open-time"]').forEach(function (el) { el.textContent = clock(H.open); });
    $$('[data-fill="hours-en"]').forEach(function (el) { el.textContent = clock(H.open) + ' to ' + clock(H.close); });
    $$('[data-fill="hours-fr"]').forEach(function (el) { el.textContent = frClock(H.open) + ' – ' + frClock(H.close); });
    $$('[data-fill="keepcup"]').forEach(function (el) {
      var v = R.shop.keepCupSaving; el.textContent = v < 1 ? Math.round(v * 100) + 'c' : money(v);
    });
    $$('[data-fill="extras-price"]').forEach(function (el) { el.textContent = money(R.menu.extras.price); });
    $$('[data-link="directions"]').forEach(function (a) { a.href = R.shop.directions; });
    $$('[data-link="instagram"]').forEach(function (a) { a.href = R.shop.instagram; });
    $$('[data-link="facebook"]').forEach(function (a) { a.href = R.shop.facebook; });
  }

  /* ================= Shared: toast, saved card ================= */
  var toastTimer;
  function toast(msg) {
    var t = $('[data-toast]'); if (!t) return;
    t.textContent = msg; t.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('is-on'); }, 2800);
  }
  function loadCard() { try { return JSON.parse(localStorage.getItem(STORE)) || null; } catch (e) { return null; } }
  function saveCard(s) { try { localStorage.setItem(STORE, JSON.stringify(s)); } catch (e) { /* private mode: demo still runs */ } }
  function paintBadge() {
    var s = loadCard(), member = s && s.member;
    $$('[data-card-badge]').forEach(function (b) {
      b.hidden = !member;
      if (member) b.textContent = s.stamps + '/' + R.loyalty.stamps;
    });
    $$('[data-card-cta]').forEach(function (a) { if (member) a.lastChild.textContent = 'See my card (' + s.stamps + '/' + R.loyalty.stamps + ')'; });
  }

  function initTopbar() {
    var bar = $('[data-topbar]'); if (!bar) return;
    var on = function () { bar.classList.toggle('is-scrolled', window.scrollY > 24); };
    on(); window.addEventListener('scroll', on, { passive: true });
  }

  /* ================= Home: beans fall into the cup, the cup gives the stamp ================= */
  function offsetWithin(el, ancestor) {
    var x = 0, y = 0;
    while (el && el !== ancestor) { x += el.offsetLeft; y += el.offsetTop; el = el.offsetParent; }
    return { x: x, y: y };
  }

  function initHero() {
    var hero = $('.hero'), stage = $('[data-hstage]');
    if (!hero || !stage) return;
    var cup = $('.hstage__cup', stage), morph = $('.morph', stage), layer = $('.beans', hero);
    var card = $('.lcard', stage), front = $('.lcard__front', stage);
    var slots = $$('.slot:not(.slot--free)', stage), N = R.loyalty.stamps;
    slots.forEach(function (sl, i) { sl.style.setProperty('--r', STAMP_ROT[i] + 'deg'); });

    // A member sees their own card here: how close am I to my free coffee?
    var saved = loadCard();
    if (saved && saved.member) {
      slots.forEach(function (sl, i) { sl.classList.toggle('is-stamped', i < saved.stamps); });
      var left = N - saved.stamps;
      $('[data-hcard-left]', stage).textContent = saved.member.name;
      $('[data-hcard-right]', stage).textContent = left === 0 ? 'Free coffee ready' : left === 1 ? 'One more to go' : left + ' more to go';
    }
    var member = !!(saved && saved.member);
    var gsap = window.gsap;
    if (!motionOK || typeof gsap === 'undefined') {
      if (!member) slots[0].classList.add('is-stamped');   // the final still
      return;
    }

    var ready = Promise.all([
      document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve(),
      cup.complete ? Promise.resolve() : new Promise(function (res) { cup.addEventListener('load', res, { once: true }); cup.addEventListener('error', res, { once: true }); })
    ]);
    ready.then(function () {
      var hr = hero.getBoundingClientRect(), cr = cup.getBoundingClientRect();
      if (hr.bottom < 0 || hr.top > window.innerHeight) { if (!member) slots[0].classList.add('is-stamped'); return; }

      // 1. Beans fall into the cup, once
      var mouthX = cr.left - hr.left + cr.width * 0.523;
      var mouthY = cr.top - hr.top + cr.height * 0.32;
      layer.style.height = mouthY + 'px';
      var desktop = window.innerWidth >= 960, count = desktop ? 40 : 14, beans = [];
      for (var i = 0; i < count; i++) {
        var b = document.createElement('img');
        b.src = 'assets/bean-' + ((i % 8) + 1) + '.webp'; b.alt = ''; b.className = 'bean';
        b.style.width = (desktop ? 18 + Math.random() * 14 : 14 + Math.random() * 10) + 'px';
        layer.appendChild(b); beans.push(b);
      }
      var tl = gsap.timeline();
      beans.forEach(function (b, i) {
        tl.fromTo(b,
          { x: mouthX + (Math.random() * 2 - 1) * cr.width * 0.9, y: -60 - Math.random() * 160, xPercent: -50, yPercent: -50, rotation: Math.random() * 360, rotationX: Math.random() * 80 - 40, transformPerspective: 400 },
          { x: mouthX + (Math.random() * 2 - 1) * cr.width * 0.18, y: mouthY + 26, rotation: '+=' + (220 + Math.random() * 360), rotationX: '+=' + (Math.random() * 160 - 80), duration: 0.7 + Math.random() * 0.25, ease: 'power2.in' },
          (i / count) * 0.85);
      });
      tl.to(cup, { y: 3, duration: 0.1, ease: 'power1.out' }, 1.62)
        .to(cup, { y: 0, duration: 0.18, ease: 'power2.out' }, 1.72)
        .add(function () { layer.innerHTML = ''; }, 1.85);
      if (member) return;

      // 2. The coffee turns to face you, becomes a red stamp and lands on the card
      var slot = slots[0];
      var c = offsetWithin(cup, stage), sp = offsetWithin(slot, stage);
      var size = slot.offsetWidth + 6;
      var startX = c.x + cup.offsetWidth * 0.523 - size / 2, startY = c.y + cup.offsetHeight * 0.29 - size / 2;
      var endX = sp.x + slot.offsetWidth / 2 - size / 2, endY = sp.y + slot.offsetWidth / 2 - size / 2;
      var crema = (cup.offsetWidth * 0.46) / size;
      gsap.set(morph, { width: size, height: size, x: startX, y: startY, transformPerspective: 500 });
      tl.fromTo(morph, { opacity: 0, rotationX: 78, scale: crema }, { opacity: 1, rotationX: 0, scale: 1, y: startY - size * 0.9, duration: 0.42, ease: 'power2.out' }, 1.9)
        .to(morph, { x: endX, rotation: STAMP_ROT[0], duration: 0.6, ease: 'power1.inOut' }, 2.36)
        .to(morph, { y: endY, duration: 0.6, ease: 'back.in(1.3)' }, 2.36)
        .to(morph, { scale: 1.16, duration: 0.3, ease: 'power1.in' }, 2.36)
        .to(morph, { scale: 1, duration: 0.14, ease: 'power3.out' }, 2.96)
        .to(front, { y: 4, duration: 0.1, ease: 'power1.out' }, 2.96)
        .to(front, { y: 0, duration: 0.2, ease: 'power2.out', clearProps: 'transform' }, 3.06)
        .add(function () { slot.classList.add('is-stamped'); gsap.set(morph, { display: 'none' }); }, 3.12);
    });
  }


  /* ================= Home: the drink switcher ================= */
  function menuItem(id) {
    var M = R.menu, all = M.hot.items.concat(M.short.items, M.cold.items);
    for (var i = 0; i < all.length; i++) if (all[i].id === id) return all[i];
    return null;
  }

  function initSwitcher() {
    var root = $('[data-switcher]'); if (!root) return;
    var drinks = R.drinks.map(function (d) { return Object.assign({}, d, { item: menuItem(d.menu) }); });
    var stage = $('.sw__stage', root), slides = $('.sw__slides', root), ghosts = $('.sw__ghosts', root), floor = $('.sw__floor', root);
    var elFr = $('.sw__fr', root), elName = $('.sw__name', root), elNote = $('.sw__note', root), elPrice = $('.sw__price', root);
    var sizesBox = $('.sizes', root), single = $('.sw__single', root), thumbs = $('.sw__thumbs', root), live = $('.sw__live', root);
    var index = 0, size = 1, curSlide = null, curGhost = null;

    thumbs.innerHTML = drinks.map(function (d, i) {
      return '<button type="button" class="thumb" data-i="' + i + '" aria-pressed="' + (i === 0) + '" aria-label="' + d.name + '">' +
        '<img src="' + d.img.replace('.webp', '-thumb.webp') + '" alt="" width="84" height="84"></button>';
    }).join('');

    sizesBox.innerHTML = '<legend class="sr-only">Size</legend>' + R.menu.hot.sizes.map(function (s, i) {
      return '<input type="radio" name="sw-size" id="sw-size-' + i + '" value="' + i + '"' + (i === size ? ' checked' : '') + '>' +
        '<label for="sw-size-' + i + '"><span>' + s + '</span><small data-size-price="' + i + '"></small></label>';
    }).join('');

    function makeSlide(d, eager) {
      var s = document.createElement('div');
      s.className = 'sw__slide';
      s.innerHTML = '<img src="' + d.img + '" alt="' + d.alt + '" width="800" height="1000" draggable="false"' + (eager ? '' : ' decoding="async"') + '>';
      return s;
    }
    function makeGhost(d) {
      var g = document.createElement('div');
      g.className = 'sw__ghost'; g.setAttribute('aria-hidden', 'true'); g.textContent = d.name;
      return g;
    }
    function priceNow(d) { return d.item.prices ? d.item.prices[size] : d.item.price; }

    function paintInfo(d, dir) {
      elFr.textContent = d.fr; elName.textContent = d.name; elNote.textContent = d.note;
      var it = d.item;
      if (it.prices) {
        sizesBox.hidden = false; single.hidden = true;
        $$('[data-size-price]', sizesBox).forEach(function (el) { el.textContent = money(it.prices[+el.getAttribute('data-size-price')]); });
      } else {
        sizesBox.hidden = true; single.hidden = false;
        single.textContent = it.size + ', one size';
      }
      elPrice.textContent = money(priceNow(d));
      $$('.thumb', thumbs).forEach(function (t, i) { t.setAttribute('aria-pressed', String(i === index)); });
      live.textContent = d.name + ', ' + money(priceNow(d)) + (it.prices ? ', ' + R.menu.hot.sizes[size].toLowerCase() : '');
      if (motionOK && dir) {
        // Motion-blurred type, the way a fast pan smears it
        [elFr, elName, elPrice, elNote].forEach(function (el, k) {
          el.animate([
            { transform: 'translateX(' + (dir * 28) + 'px)', filter: 'blur(8px)', opacity: 0 },
            { transform: 'none', filter: 'blur(0)', opacity: 1 }
          ], { duration: 420, delay: k * 35, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' });
        });
      }
    }

    function go(next, dir, fromX) {
      var n = drinks.length;
      next = ((next % n) + n) % n;
      if (next === index && !fromX) return;
      index = next;
      var d = drinks[index], W = stage.clientWidth;
      var oldSlide = curSlide, oldGhost = curGhost;
      curSlide = makeSlide(d); curGhost = makeGhost(d);
      slides.appendChild(curSlide); ghosts.appendChild(curGhost);
      paintInfo(d, dir);
      if (!motionOK) {
        if (oldSlide) oldSlide.remove();
        if (oldGhost) oldGhost.remove();
        return;
      }
      var dur = 450, ease = 'cubic-bezier(.5,0,.2,1)', from = fromX || 0;
      if (oldSlide) {
        var a = oldSlide.animate([
          { transform: 'translateX(' + from + 'px) rotateY(' + (from * 0.06) + 'deg)', filter: 'blur(0)', opacity: 1 },
          { transform: 'translateX(' + (-dir * W * 0.62) + 'px) rotateY(' + (-dir * 58) + 'deg) scale(.72)', filter: 'blur(6px)', opacity: 0 }
        ], { duration: dur, easing: ease, fill: 'forwards' });
        a.onfinish = function () { oldSlide.remove(); };
      }
      curSlide.animate([
        { transform: 'translateX(' + (dir * W * 0.62) + 'px) rotateY(' + (dir * 58) + 'deg) scale(.72)', filter: 'blur(6px)', opacity: 0 },
        { transform: 'none', filter: 'blur(0)', opacity: 1 }
      ], { duration: dur, easing: ease });
      if (oldGhost) {
        var g = oldGhost.animate([
          { transform: 'translateX(' + (from * 0.25) + 'px)', opacity: 1 },
          { transform: 'translateX(' + (-dir * W * 0.2) + 'px)', opacity: 0 }
        ], { duration: dur, easing: ease, fill: 'forwards' });
        g.onfinish = function () { oldGhost.remove(); };
      }
      curGhost.animate([
        { transform: 'translateX(' + (dir * W * 0.2) + 'px)', opacity: 0 },
        { transform: 'none', opacity: 1 }
      ], { duration: dur, easing: ease });
      floor.animate([{ transform: 'translateX(-50%) scale(1)', opacity: 1 }, { transform: 'translateX(-50%) scale(.55)', opacity: .35 }, { transform: 'translateX(-50%) scale(1)', opacity: 1 }], { duration: dur, easing: 'ease-in-out' });
    }

    // First drink
    curSlide = makeSlide(drinks[0], true); curGhost = makeGhost(drinks[0]);
    slides.appendChild(curSlide); ghosts.appendChild(curGhost);
    paintInfo(drinks[0]);

    thumbs.addEventListener('click', function (e) {
      var b = e.target.closest('.thumb'); if (!b) return;
      var i = +b.getAttribute('data-i'); if (i === index) return;
      go(i, i > index ? 1 : -1);
    });
    $('.sw__arrow--prev', root).addEventListener('click', function () { go(index - 1, -1); });
    $('.sw__arrow--next', root).addEventListener('click', function () { go(index + 1, 1); });
    stage.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); go(index + 1, 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(index - 1, -1); }
    });
    sizesBox.addEventListener('change', function (e) {
      size = +e.target.value;
      var d = drinks[index];
      elPrice.textContent = money(priceNow(d));
      live.textContent = d.name + ', ' + money(priceNow(d)) + ', ' + R.menu.hot.sizes[size].toLowerCase();
      if (motionOK) elPrice.animate([{ transform: 'translateY(10px)', filter: 'blur(4px)', opacity: .2 }, { transform: 'none', filter: 'blur(0)', opacity: 1 }], { duration: 260, easing: 'cubic-bezier(.2,.7,.2,1)' });
    });

    // Swipe. Vertical movement is left to the browser, so page scroll is never taken over.
    var sx = 0, sy = 0, dx = 0, pid = null, tracking = false, horizontal = false;
    stage.addEventListener('pointerdown', function (e) {
      if (e.button !== 0 || e.target.closest('button')) return;
      sx = e.clientX; sy = e.clientY; dx = 0; pid = e.pointerId; tracking = true; horizontal = false;
    });
    stage.addEventListener('pointermove', function (e) {
      if (!tracking || e.pointerId !== pid) return;
      var mx = e.clientX - sx, my = e.clientY - sy;
      if (!horizontal) {
        if (Math.abs(mx) < 8 && Math.abs(my) < 8) return;
        if (Math.abs(my) > Math.abs(mx)) { tracking = false; return; }
        horizontal = true;
        try { stage.setPointerCapture(pid); } catch (err) { /* ignore */ }
        stage.classList.add('is-dragging');
      }
      dx = mx;
      if (curSlide) curSlide.style.transform = 'translateX(' + (dx * 0.85) + 'px) rotateY(' + (dx * 0.06) + 'deg)';
      if (curGhost) curGhost.style.transform = 'translateX(' + (dx * 0.25) + 'px)';
    });
    function endDrag(e) {
      if (!tracking || e.pointerId !== pid) return;
      tracking = false; stage.classList.remove('is-dragging');
      if (!horizontal) return;
      var threshold = Math.min(70, stage.clientWidth * 0.16);
      if (Math.abs(dx) > threshold) {
        var dir = dx < 0 ? 1 : -1;
        go(index + dir, dir, dx * 0.85);
      } else if (curSlide) {
        var s = curSlide, g = curGhost, from = dx;
        s.style.transform = ''; if (g) g.style.transform = '';
        if (motionOK) {
          s.animate([{ transform: 'translateX(' + (from * 0.85) + 'px) rotateY(' + (from * 0.06) + 'deg)' }, { transform: 'none' }], { duration: 300, easing: 'cubic-bezier(.2,.9,.3,1.2)' });
          if (g) g.animate([{ transform: 'translateX(' + (from * 0.25) + 'px)' }, { transform: 'none' }], { duration: 300, easing: 'ease-out' });
        }
      }
      dx = 0;
    }
    stage.addEventListener('pointerup', endDrag);
    stage.addEventListener('pointercancel', endDrag);

    // Warm the cache so swipes never wait on an image
    var warm = function () { drinks.forEach(function (d) { var i = new Image(); i.src = d.img; }); };
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { warm(); io.disconnect(); } }, { rootMargin: '400px' });
      io.observe(root);
    } else warm();
  }

  /* ================= Home: the full price list ================= */
  function initMenu() {
    var root = $('[data-menu]'); if (!root) return;
    var M = R.menu;
    var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
    var names = function (it) {
      var list = it.names.map(function (n, i) { return i ? n.charAt(0).toLowerCase() + n.slice(1) : n; });
      return '<span class="mname">' + esc(list.join(', ')) + '</span>' + (it.options ? '<span class="mopts">' + esc(it.options.join(', ')) + '</span>' : '');
    };
    var html = '';

    html += '<section class="mgroup" id="m-hot" aria-labelledby="m-hot-t">' +
      '<h3 class="mgroup__t" id="m-hot-t"><span lang="fr">' + M.hot.fr + '</span> <small>' + M.hot.en + '</small></h3>' +
      '<table class="mtable"><caption class="sr-only">Hot drinks, price by size</caption><thead><tr><td></td>' +
      M.hot.sizes.map(function (s) { return '<th scope="col">' + s + '</th>'; }).join('') + '</tr></thead><tbody>' +
      M.hot.items.map(function (it) {
        return '<tr><th scope="row">' + names(it) + '</th>' + it.prices.map(function (p) { return '<td>' + money(p) + '</td>'; }).join('') + '</tr>';
      }).join('') + '</tbody></table>' +
      '<h4 class="msub"><span lang="fr">' + M.short.fr + '</span> <small>' + M.short.en + '</small></h4>' +
      '<table class="mtable"><caption class="sr-only">Short drinks, one size</caption><tbody>' +
      M.short.items.map(function (it) { return '<tr><th scope="row">' + names(it) + '</th><td>' + money(it.price) + '</td></tr>'; }).join('') +
      '</tbody></table></section>';

    html += '<section class="mgroup" id="m-cold" aria-labelledby="m-cold-t">' +
      '<h3 class="mgroup__t" id="m-cold-t"><span lang="fr">' + M.cold.fr + '</span> <small>' + M.cold.en + '</small></h3>' +
      '<table class="mtable"><caption class="sr-only">Cold drinks, size and price</caption><tbody>' +
      M.cold.items.map(function (it) {
        return '<tr><th scope="row">' + names(it) + '</th><td class="msize">' + esc(it.size) + '</td><td>' + money(it.price) + '</td></tr>';
      }).join('') + '</tbody></table></section>';

    html += '<section class="mgroup" id="m-extras" aria-labelledby="m-extras-t">' +
      '<h3 class="mgroup__t" id="m-extras-t"><span lang="fr">' + M.extras.fr + '</span> <small>' + M.extras.en + '</small></h3>' +
      '<p class="extras__price">' + money(M.extras.price) + ' each, on any drink.</p>' +
      '<ul class="chips">' + M.extras.items.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' +
      '<div class="keepcup"><svg class="icon" aria-hidden="true"><use href="#i-keepcup"/></svg>' +
      '<p><b>Bring your own cup</b>and save ' + (R.shop.keepCupSaving < 1 ? Math.round(R.shop.keepCupSaving * 100) + 'c' : money(R.shop.keepCupSaving)) + '. You still get your stamp.</p></div>' +
      '</section>';

    root.innerHTML = html;

    // Pinned category tabs follow the reader
    var tabs = $$('.menu-tabs a');
    if ('IntersectionObserver' in window && tabs.length) {
      var groups = $$('.mgroup', root);
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          tabs.forEach(function (t) {
            var on = t.getAttribute('href') === '#' + en.target.id;
            t.classList.toggle('is-active', on);
            if (on) t.setAttribute('aria-current', 'true'); else t.removeAttribute('aria-current');
          });
        });
      }, { rootMargin: '-35% 0px -60% 0px' });
      groups.forEach(function (g) { io.observe(g); });
    }
  }

  /* ================= Page 2: La carte de fidélité ================= */
  function qrSVG(seedStr) {
    var N = 25, seed = 2166136261;
    for (var i = 0; i < seedStr.length; i++) { seed ^= seedStr.charCodeAt(i); seed = Math.imul(seed, 16777619); }
    var rnd = function () { seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5; return ((seed >>> 0) % 1000) / 1000; };
    var grid = [], fixed = [];
    for (var r = 0; r < N; r++) { grid.push(new Array(N).fill(0)); fixed.push(new Array(N).fill(false)); }
    var finder = function (r0, c0) {
      for (var r = -1; r <= 7; r++) for (var c = -1; c <= 7; c++) {
        var rr = r0 + r, cc = c0 + c; if (rr < 0 || cc < 0 || rr >= N || cc >= N) continue;
        fixed[rr][cc] = true;
        var ring = r >= 0 && r <= 6 && c >= 0 && c <= 6 && (r === 0 || r === 6 || c === 0 || c === 6);
        var core = r >= 2 && r <= 4 && c >= 2 && c <= 4;
        grid[rr][cc] = ring || core ? 1 : 0;
      }
    };
    finder(0, 0); finder(0, N - 7); finder(N - 7, 0);
    for (var k = 8; k < N - 8; k++) { grid[6][k] = grid[k][6] = k % 2 === 0 ? 1 : 0; fixed[6][k] = fixed[k][6] = true; }
    for (var ar = 16; ar <= 20; ar++) for (var ac = 16; ac <= 20; ac++) {
      fixed[ar][ac] = true;
      grid[ar][ac] = (ar === 16 || ar === 20 || ac === 16 || ac === 20 || (ar === 18 && ac === 18)) ? 1 : 0;
    }
    var d = '';
    for (var y = 0; y < N; y++) for (var x = 0; x < N; x++) {
      if (!fixed[y][x]) grid[y][x] = rnd() > 0.52 ? 1 : 0;
      if (grid[y][x]) d += 'M' + (x + 4) + ' ' + (y + 4) + 'h1v1h-1z';
    }
    return '<svg viewBox="0 0 ' + (N + 8) + ' ' + (N + 8) + '" shape-rendering="crispEdges" role="img" aria-label="Your card code (demo)">' +
      '<rect width="100%" height="100%" fill="#fff"/><path d="' + d + '" fill="#000"/></svg>';
  }

  function whenText(t) {
    var p = perthParts(new Date(t));
    var dow = new Date(Date.UTC(p.y, p.m - 1, p.d)).getUTCDay();
    return DAYS_SHORT[dow] + ' ' + p.d + ' ' + MONTHS[p.m - 1] + ', ' + frClock(p.mins);
  }

  function randomDrink() {
    var pool = [];
    R.menu.hot.items.forEach(function (it) { it.names.forEach(function (n) { pool.push({ n: n, sized: true }); }); });
    R.menu.short.items.forEach(function (it) { it.names.forEach(function (n) { pool.push({ n: n }); }); });
    ['Iced latte', 'Iced mocha'].forEach(function (n) { pool.push({ n: n }); });
    var pick = pool[Math.floor(Math.random() * pool.length)];
    return pick.sized ? pick.n + ', ' + R.menu.hot.sizes[Math.floor(Math.random() * 3)].toLowerCase() : pick.n;
  }

  function initFidelite() {
    var root = $('[data-fidelite]'); if (!root) return;
    var N = R.loyalty.stamps, HAB = R.loyalty.habitue;
    var state = loadCard() || { member: null, stamps: 0, full: 0, history: [] };
    var card = $('.lcard', root);
    var slots = $$('.slot:not(.slot--free)', card);
    slots.forEach(function (s, i) { s.style.setProperty('--r', STAMP_ROT[i] + 'deg'); });

    var vJoin = $('[data-view="join"]'), vMember = $('[data-view="member"]');
    var title = $('[data-fid-title]'), progress = $('[data-progress]');
    var cardName = $('[data-card-name]'), cardNum = $('[data-card-num]'), cardTier = $('[data-card-tier]');
    var histSection = $('[data-history-section]'), histList = $('[data-history]'), histEmpty = $('[data-history-empty]');
    var habText = $('[data-habitue-text]'), habPips = $('[data-habitue-pips]');
    var demoAdd = $('[data-demo-add]'), sheet = $('#codesheet');

    function cardNumber(id) { return 'Nº ' + id.slice(0, 4) + ' ' + id.slice(4, 8); }

    function paint() {
      var m = state.member;
      vJoin.hidden = !!m; vMember.hidden = !m;
      if (m) title.textContent = 'Bonjour, ' + m.name + '.';
      else title.innerHTML = '<span>Seven coffees.</span> <span>The eighth is ours.</span>';
      slots.forEach(function (s, i) { s.classList.toggle('is-stamped', i < state.stamps); });
      cardName.textContent = m ? m.name : 'Your name';
      cardNum.textContent = m ? cardNumber(m.id) : 'Nº 0000 0000';
      cardTier.textContent = state.full >= HAB ? "L'Habitué" : 'Carte de fidélité';
      if (m) {
        var left = N - state.stamps;
        progress.textContent = state.stamps === 0 ? 'Your first stamp is waiting at the counter.'
          : left === 0 ? 'Card full. Show your code for your free coffee.'
          : left === 1 ? 'One more to go.' : left + ' more to go.';
        demoAdd.textContent = state.stamps >= N ? 'Demo: redeem free coffee' : 'Demo: add a coffee';
        var toGo = Math.max(HAB - state.full, 0);
        habText.textContent = state.full >= HAB ? "You're L'Habitué: a free extra with every coffee."
          : state.full === 0 ? "Fill " + HAB + " cards to become L'Habitué: a free extra with every coffee."
          : (state.full === 1 ? 'One full card' : state.full + ' full cards') + ' so far. ' + (toGo === 1 ? 'One more' : toGo + ' more') + " to become L'Habitué.";
        habPips.innerHTML = '';
        for (var i = 0; i < HAB; i++) { var p = document.createElement('i'); if (i < state.full) p.className = 'on'; habPips.appendChild(p); }
      }
      histSection.hidden = !m;
      histList.innerHTML = '';
      state.history.slice(0, 15).forEach(function (h) {
        var li = document.createElement('li');
        var a = document.createElement('span'), b = document.createElement('span');
        a.textContent = h.kind === 'redeem' ? 'Free coffee, redeemed' : h.drink;
        b.textContent = whenText(h.t);
        if (h.kind === 'redeem') li.className = 'is-redeem';
        li.appendChild(a); li.appendChild(b); histList.appendChild(li);
      });
      histEmpty.hidden = state.history.length > 0;
      paintBadge();
    }

    // The card stays flat (crisp text) and only becomes 3D while it turns over.
    var inner = $('.lcard__inner', card), flipTimer = 0;
    function flatten() { clearTimeout(flipTimer); card.classList.remove('is-3d'); }
    inner.addEventListener('transitionend', function (e) {
      if (e.target === inner && e.propertyName === 'transform') flatten();
    });
    function setFlip(on, instant) {
      var was = card.classList.contains('is-flipped');
      if (instant || !motionOK || was === on) { flatten(); card.classList.toggle('is-flipped', on); return; }
      clearTimeout(flipTimer);
      card.classList.add('is-3d', 'no-anim');   // 3D on, still showing the current side
      void inner.offsetWidth;
      card.classList.remove('no-anim');
      card.classList.toggle('is-flipped', on);  // now turn
      flipTimer = setTimeout(flatten, 900);
    }

    function addStamp() {
      if (!state.member) return;
      if (state.stamps >= N) { redeem(); return; }
      state.stamps++;
      state.history.unshift({ t: Date.now(), kind: 'stamp', drink: randomDrink() });
      saveCard(state);
      paint();
      var slot = slots[state.stamps - 1];
      slot.classList.add('is-new');
      setTimeout(function () { slot.classList.remove('is-new'); }, 400);
      if (motionOK) { card.classList.remove('is-dip'); void card.offsetWidth; card.classList.add('is-dip'); }
      if (state.stamps >= N) {
        setTimeout(function () { setFlip(true); }, motionOK ? 600 : 0);
        toast('Card full. Your next coffee is on us.');
      } else {
        var left = N - state.stamps;
        toast('Stamp added. ' + (left === 1 ? 'One more to go.' : left + ' more to go.'));
      }
    }

    function redeem() {
      if (state.stamps < N) return;
      state.full++; state.stamps = 0;
      state.history.unshift({ t: Date.now(), kind: 'redeem' });
      saveCard(state);
      paint();          // clears the front while the back is showing
      setFlip(false);   // then turn over to a fresh card
      toast(state.full === HAB ? "Free coffee redeemed. You're now L'Habitué." : 'Free coffee redeemed. A fresh card has started.');
    }

    // Join
    var form = $('[data-join]');
    function setErr(input, msg) {
      var err = document.getElementById(input.getAttribute('aria-describedby'));
      input.setAttribute('aria-invalid', msg ? 'true' : 'false');
      if (err) { err.textContent = msg; err.hidden = !msg; }
    }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var fName = form.elements.namedItem('firstname'), fMob = form.elements.namedItem('mobile');
      var name = fName.value.trim().replace(/\s+/g, ' ');
      var digits = fMob.value.replace(/[\s().-]/g, '');
      var okName = name.length > 0 && name.length <= 30;
      var okMob = /^(?:04\d{8}|\+?614\d{8})$/.test(digits);
      setErr(fName, okName ? '' : 'Enter your first name.');
      setErr(fMob, okMob ? '' : 'Enter an Australian mobile number, like 0412 345 678.');
      if (!okName) { fName.focus(); return; }
      if (!okMob) { fMob.focus(); return; }
      name = name.charAt(0).toUpperCase() + name.slice(1);
      var id = String(Math.floor(10000000 + Math.random() * 89999999));
      state = { member: { name: name, id: id, joined: Date.now() }, stamps: 0, full: 0, history: [] };
      saveCard(state);
      paint(); setFlip(false);
      toast('Welcome, ' + name + '. Your card is ready.');
      card.scrollIntoView({ behavior: motionOK ? 'smooth' : 'auto', block: 'center' });
    });

    // Code for the barista
    function openSheet() {
      var m = state.member; if (!m) return;
      $('[data-sheet-name]').textContent = m.name + "'s card";
      $('[data-sheet-num]').textContent = cardNumber(m.id);
      $('[data-sheet-qr]').innerHTML = qrSVG(m.id);
      $('[data-sheet-stamps]').textContent = state.stamps >= N ? 'Card full: this one is free.' : state.stamps + ' of ' + N + ' stamps';
      $('[data-demo-scan]').textContent = state.stamps >= N ? 'Demo: barista redeems it' : 'Demo: barista scans it';
      if (sheet.showModal) sheet.showModal(); else sheet.setAttribute('open', '');
    }
    function closeSheet() { if (sheet.close) sheet.close(); else sheet.removeAttribute('open'); }
    $$('[data-open-code]').forEach(function (b) { b.addEventListener('click', openSheet); });
    $('[data-close-code]').addEventListener('click', closeSheet);
    $('[data-demo-scan]').addEventListener('click', function () {
      closeSheet();
      setTimeout(addStamp, motionOK ? 280 : 0);
    });

    demoAdd.addEventListener('click', addStamp);
    $('[data-demo-reset]').addEventListener('click', function () {
      try { localStorage.removeItem(STORE); } catch (e) { /* ignore */ }
      state = { member: null, stamps: 0, full: 0, history: [] };
      setFlip(false, true);
      paint();
      window.scrollTo({ top: 0, behavior: motionOK ? 'smooth' : 'auto' });
      toast('Demo reset. Join again to start a new card.');
    });

    // First paint: show a full card already turned over, without the flip
    paint(); setFlip(!!state.member && state.stamps >= N, true);
  }

  /* ================= Start ================= */
  function start() {
    fillShop();
    paintStatus();
    setInterval(paintStatus, 60000);
    paintBadge();
    initTopbar();
    initMenu();
    initSwitcher();
    initHero();
    initFidelite();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
