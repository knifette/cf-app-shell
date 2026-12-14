/* Carbon Freaks storefront v2 - the public web at every width. (v3.0.0: redesign v4 homepage + mega menu, kill switch ?cf_v3=off)
 *
 * One file draws the header, footer, homepage, shop grid, product page,
 * cart and checkout styling for phones and desktops alike. app-shell.js
 * loads it for every visitor who is not inside the native app; the old
 * phone skin and cf-web.js now run only in the app or with ?cf_v2=off.
 *
 * Product photos are vendor shots on white, so every part sits on a white
 * plate with object-fit:contain - the whole part always shows, never cropped.
 */
(function () {
  'use strict';
  if (window.__cfStore) return;
  window.__cfStore = 1;

  var D = document, R = D.documentElement;
  var FREESHIP = 2000; // live WooCommerce free-shipping rule (600 -> 1500 on 2026-11-08 -> 2000 on 2026-12-12; free shipping covers up to $300, see Shipping Policy)
  var LOGO = '/wp-content/uploads/2026/11/cf-logo-480.webp';
  var GENS = [
    { slug: 's1000rr-2019-2022', label: 'S1000RR 2019–2022', from: 2019, to: 2022, hero: 964 },
    { slug: 's1000rr-2023-2024', label: 'S1000RR 2023–2024', from: 2023, to: 2024, hero: 3596 },
    { slug: 's1000rr-2025', label: 'S1000RR 2025+', from: 2025, to: 0, hero: 3640 }
  ];
  var GEN_URL = '/product-category/bmw/s1000rr/';
  var AREAS = [
    ['fairings-bodywork', 'Fairings and bodywork'],
    ['tank', 'Tank'],
    ['seat-tail', 'Seat and tail'],
    ['fenders-huggers', 'Fenders and huggers'],
    ['engine-covers', 'Engine and covers'],
    ['guards-swingarm', 'Guards and swingarm'],
    ['belly-sub-frame', 'Belly and sub-frame'],
    ['winglets-aero', 'Winglets and aero'],
    ['windshields', 'Windshields'],
    ['mirrors', 'Mirrors']
  ];
  /* sets: parts for the same area of the same bike, sold together at the plain sum of their prices */
  var KITS = [
    { area: 'Front fairing', gen: 's1000rr-2019-2022', ids: [948, 952, 950, 958] },
    { area: 'Front fairing', gen: 's1000rr-2025', ids: [3626, 3629, 3632] },
    { area: 'Side panel', gen: 's1000rr-2023-2024', ids: [3596, 3549] },
    { area: 'Side panel', gen: 's1000rr-2025', ids: [3640, 3549] },
    { area: 'Tail', gen: 's1000rr-2019-2022', ids: [972, 974, 976, 3560] },
    { area: 'Tank', gen: 's1000rr-2019-2022', ids: [962, 956, 3544] },
    { area: 'Tank', gen: 's1000rr-2023-2024', ids: [3592, 3544] },
    { area: 'Belly and subframe', gen: 's1000rr-2023-2024', ids: [3603, 3605] },
    { area: 'Belly and subframe', gen: 's1000rr-2025', ids: [3603, 3605] },
    { area: 'Engine guard', gen: 's1000rr-2019-2022', ids: [986, 990, 3572, 988, 3532] }
  ];
  var FEATURED = [964, 3636, 3520, 3589, 3554, 974, 3567, 3524];

  R.classList.add('cfv2');

  /* ------------------------------------------------------------------ */
  /* helpers                                                             */
  /* ------------------------------------------------------------------ */
  function $(s, r) { return (r || D).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); }
  function h(tag, cls, html) {
    var e = D.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function decode(s) { var t = D.createElement('textarea'); t.innerHTML = s || ''; return t.value; }
  function money(n) {
    return '$' + Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
  function short(name) {
    return decode(name).replace(/^BMW\s+S1000RR\s+Carbon\s+Fib(?:er|re)\s+/i, '').replace(/\s{2,}/g, ' ').trim();
  }
  function priceOf(p) {
    var pr = p.prices || {};
    return (+pr.price || 0) / Math.pow(10, pr.currency_minor_unit || 2);
  }
  function gensOf(slugs) {
    return GENS.filter(function (g) { return slugs.indexOf(g.slug) > -1; });
  }
  function slugsOf(p) { return (p.categories || []).map(function (c) { return c.slug; }); }
  function fitLabel(gens) {
    if (!gens.length) return '';
    var a = gens[0].from, last = gens[gens.length - 1];
    var b = last.to ? String(last.to) : '';
    if (gens.length === 1) return 'Fits ' + gens[0].label;
    return 'Fits S1000RR ' + a + '–' + (b || (last.from + '+'));
  }
  /* the visitor's bike, remembered on this device once they pick a year */
  function genBySlug(sl) { return GENS.filter(function (g) { return g.slug === sl; })[0] || null; }
  function myBike() {
    try { return genBySlug(localStorage.getItem('cfv2_bike')); } catch (e) { return null; }
  }
  function setBike(sl) {
    try { if (sl) localStorage.setItem('cfv2_bike', sl); else localStorage.removeItem('cfv2_bike'); } catch (e) {}
  }
  function fitsMine(slugs) {
    var b = myBike();
    return b ? slugs.indexOf(b.slug) > -1 : null;
  }
  function payIn4(n) {
    if (!(n >= 35 && n <= 2000)) return '';
    return 'or 4 interest-free payments of ' + money(Math.ceil(n / 4 * 100) / 100) + ' with Klarna or Afterpay';
  }
  /* v3.2: Woo hard-crops thumbnails to squares (-300x300), cutting off wide parts. Use the original file; CSS object-fit:contain fits it. */
  function uncrop(u) { return String(u || '').replace(/-\d+x\d+(\.(?:jpe?g|png|webp))(\?.*)?$/i, '$1$2'); }
  function uncropImg(i) {
    if (!i || i.__uc) return; i.__uc = 1;
    var u = uncrop(i.getAttribute('src'));
    if (u && u !== i.getAttribute('src')) { i.removeAttribute('srcset'); i.removeAttribute('sizes'); i.src = u; }
  }
  function imgOf(p, big) {
    var im = p.images && p.images[0];
    if (!im) return '';
    return im.src || uncrop(im.thumbnail);
  }
  var ICON = {
    cart: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 4h2.2l2.1 11.2a1.5 1.5 0 0 0 1.5 1.3h8.6a1.5 1.5 0 0 0 1.5-1.2L20.5 8H6.1"/><circle cx="9.5" cy="20" r="1.3"/><circle cx="17" cy="20" r="1.3"/></svg>',
    menu: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
    close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    truck: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h11v10H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="18" r="1.6"/><circle cx="17.5" cy="18" r="1.6"/></svg>',
    split: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="6" width="18" height="12" rx="2"/><path d="M3 10h18M7 15h3"/></svg>',
    check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5 10 17l9-10"/></svg>',
    chat: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z"/></svg>',
    lock: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="1.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
    search: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/></svg>',
    bike: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="5.5" cy="16" r="3.5"/><circle cx="18.5" cy="16" r="3.5"/><path d="M5.5 16 10 9h5l3.5 7M10 9 8 6H6M15 9l1-3h2"/></svg>',
    grid: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="6.5" height="6.5" rx="1"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1"/></svg>',
    share: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V4M7.5 8.5 12 4l4.5 4.5M5 13v6h14v-6"/></svg>',
    down: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>'
  };

  /* ------------------------------------------------------------------ */
  /* store data (Store API, cached for the visit)                        */
  /* ------------------------------------------------------------------ */
  var productsP = null;
  function products() {
    if (productsP) return productsP;
    try {
      var c = JSON.parse(sessionStorage.getItem('cfv2_products') || 'null');
      if (c && Date.now() - c.t < 10 * 60 * 1000) return (productsP = Promise.resolve(c.d));
    } catch (e) {}
    productsP = fetch('/wp-json/wc/store/v1/products?per_page=100').then(function (r) { return r.json(); }).then(function (d) {
      try { sessionStorage.setItem('cfv2_products', JSON.stringify({ t: Date.now(), d: d })); } catch (e) {}
      return d;
    });
    return productsP;
  }

  var nonce = null, cartState = null;
  function api(method, path, body) {
    var hd = { 'Content-Type': 'application/json' };
    if (nonce) hd.Nonce = nonce;
    return fetch('/wp-json/wc/store/v1/' + path, {
      method: method, credentials: 'same-origin', headers: hd,
      body: body ? JSON.stringify(body) : undefined
    }).then(function (r) {
      var n = r.headers.get('Nonce');
      if (n) nonce = n;
      return r.json().then(function (j) {
        if (!r.ok) throw j;
        return j;
      });
    });
  }
  function loadCart() {
    return api('GET', 'cart').then(function (c) { setCart(c); return c; });
  }
  function cartTotal(c) {
    var t = c && c.totals;
    if (!t) return 0;
    return (+t.total_items || 0) / Math.pow(10, t.currency_minor_unit || 2);
  }
  function setCart(c) {
    cartState = c;
    var n = c ? c.items_count : 0;
    $$('.cfv2-count').forEach(function (e) {
      var was = +e.textContent || 0;
      e.textContent = n; e.hidden = !n;
      if (n > was && was >= 0 && e.__seen) { e.classList.remove('pop'); void e.offsetWidth; e.classList.add('pop'); }
      e.__seen = 1;
    });
    $$('.cfv2-ctotal').forEach(function (e) { e.textContent = n ? money(cartTotal(c)) : 'Cart'; });
  }
  function vin0(f) { return !!$('input[name="variation_id"]', f); }
  function addToCart(id, qty, variation) {
    return (nonce ? Promise.resolve() : loadCart()).then(function () {
      var b = { id: +id, quantity: qty || 1 }; if (variation) b.variation = variation;
      return api('POST', 'cart/add-item', b);
    }).then(function (c) { setCart(c); return c; });
  }

  /* ------------------------------------------------------------------ */
  /* upsells: parts that fit the same bike, other areas first            */
  /* ------------------------------------------------------------------ */
  function suggest(all, baseSlugs, excludeIds, n) {
    var gens = gensOf(baseSlugs).map(function (g) { return g.slug; });
    var areas = AREAS.map(function (a) { return a[0]; }).filter(function (a) { return baseSlugs.indexOf(a) > -1; });
    return all.filter(function (p) {
      if (excludeIds.indexOf(p.id) > -1 || !p.is_purchasable || !p.is_in_stock) return false;
      var s = slugsOf(p);
      return !gens.length || gens.some(function (g) { return s.indexOf(g) > -1; });
    }).map(function (p) {
      var s = slugsOf(p);
      var same = areas.some(function (a) { return s.indexOf(a) > -1; });
      return { p: p, k: (same ? 1 : 0) * 10000 - Math.min(priceOf(p), 600) };
    }).sort(function (a, b) { return a.k - b.k; }).slice(0, n).map(function (x) { return x.p; });
  }

  /* one product card - used on home, the drawer, PDP and cart */
  function card(p, small) {
    var a = h('article', 'cfv2-card' + (small ? ' is-small' : ''));
    var fit = fitLabel(gensOf(slugsOf(p)));
    var mine = fitsMine(slugsOf(p));
    var buy = p.is_purchasable && p.is_in_stock && p.type === 'simple';
    a.innerHTML =
      '<a class="plate" href="' + esc(p.permalink) + '" tabindex="-1" aria-hidden="true"><img src="' + esc(imgOf(p)) + '" alt="" loading="lazy" width="600" height="600"></a>' +
      '<div class="meta"><h3><a href="' + esc(p.permalink) + '">' + esc(short(p.name)) + '</a></h3>' +
      (fit ? '<p class="fit' + (mine ? ' is-mine' : '') + '">' + (mine ? ICON.check + 'Fits your bike' : esc(fit)) + '</p>' : '') +
      (payIn4(priceOf(p)) ? '<p class="p4">or 4 × ' + money(Math.ceil(priceOf(p) / 4 * 100) / 100) + '</p>' : '') +
      '<div class="buy"><span class="price">' + money(priceOf(p)) + '</span>' +
      (buy ? '<button type="button" class="cfv2-add" data-id="' + p.id + '">Add to cart</button>'
           : '<a class="cfv2-add" href="' + esc(p.permalink) + '">View</a>') +
      '</div></div>';
    return a;
  }

  /* ------------------------------------------------------------------ */
  /* the "added to cart" drawer                                          */
  /* ------------------------------------------------------------------ */
  var drawer, lastFocus;
  function buildDrawer() {
    drawer = h('div', 'cfv2-drawer');
    drawer.hidden = true;
    drawer.innerHTML =
      '<div class="scrim" data-close></div>' +
      '<aside class="panel" role="dialog" aria-modal="true" aria-labelledby="cfv2-dt" tabindex="-1">' +
        '<div class="dhead"><h2 id="cfv2-dt">Added to your cart</h2><button type="button" class="x" data-close aria-label="Close">' + ICON.close + '</button></div>' +
        '<div class="dbody"></div>' +
      '</aside>';
    D.body.appendChild(drawer);
    drawer.addEventListener('click', function (e) { if (e.target.closest('[data-close]')) closeDrawer(); });
    D.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !drawer.hidden) closeDrawer(); });
  }
  function closeDrawer() {
    drawer.classList.remove('open');
    R.classList.remove('cfv2-lock');
    setTimeout(function () { drawer.hidden = true; }, 220);
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  function shipLine(total) {
    var left = FREESHIP - total;
    var pct = Math.max(0, Math.min(100, total / FREESHIP * 100));
    return '<div class="ship"><p>' + (left > 0
      ? 'Add <b>' + money(left) + '</b> more for free shipping.'
      : '<b>Free shipping</b> is on for this order.') +
      '</p><span class="bar"><i style="width:' + pct.toFixed(1) + '%"></i></span></div>';
  }
  function openDrawer(addedId, cart) {
    lastFocus = D.activeElement;
    var body = $('.dbody', drawer);
    var added = [].concat(addedId).map(Number);
    addedId = added[0];
    var lines = (cart.items || []).filter(function (i) { return added.indexOf(i.id) > -1; });
    var item = lines[0];
    var total = cartTotal(cart);
    var html = '';
    lines.forEach(function (it) {
      var im = it.images && it.images[0];
      html += '<div class="line"><span class="thumb">' + (im ? '<img src="' + esc(im.src || uncrop(im.thumbnail)) + '" alt="">' : '') + '</span>' +
        '<div><p class="nm">' + esc(short(it.name)) + '</p><p class="qt">Qty ' + it.quantity + '</p></div>' +
        '<p class="pr">' + money((+it.totals.line_subtotal) / Math.pow(10, it.totals.currency_minor_unit || 2)) + '</p></div>';
    });
    var bike = myBike();
    if (item && bike && cart.__slugs && cart.__slugs.indexOf(bike.slug) < 0) {
      html += '<p class="cfv2-warn">This part is listed for ' + esc(fitLabel(gensOf(cart.__slugs)).replace(/^Fits /, '')) +
        ', not your ' + esc(bike.label) + '. Sales are final, so <a href="/contact/">ask us</a> if you are not sure.</p>';
    }
    html += '<div class="sub"><span>Cart subtotal (' + cart.items_count + (cart.items_count === 1 ? ' item' : ' items') + ')</span><b>' + money(total) + '</b></div>';
    html += shipLine(total);
    html += '<div class="acts"><a class="cfv2-btn" href="/checkout/">Check out</a><a class="cfv2-btn ghost" href="/cart/">View cart</a></div>';
    html += '<div class="more"><h3>Fits the same bike</h3><div class="mgrid" aria-busy="true"></div></div>';
    body.innerHTML = html;
    drawer.hidden = false;
    R.classList.add('cfv2-lock');
    requestAnimationFrame(function () { drawer.classList.add('open'); $('.panel', drawer).focus(); });

    products().then(function (all) {
      var base = all.filter(function (p) { return p.id === +addedId; })[0];
      var inCart = (cart.items || []).map(function (i) { return i.id; });
      var list = suggest(all, base ? slugsOf(base) : [], inCart, 3);
      if (added.length > 1) list = [];
      var g = $('.mgrid', drawer);
      if (!g) return;
      g.removeAttribute('aria-busy');
      if (!list.length) { $('.more', drawer).remove(); return; }
      list.forEach(function (p) { g.appendChild(card(p, true)); });
    });
  }

  /* every "Add to cart" on the site goes through here */
  function wireAdds() {
    D.addEventListener('click', function (e) {
      var b = e.target.closest('button.cfv2-add[data-id], a.add_to_cart_button[data-product_id]');
      if (!b) return;
      var id = b.getAttribute('data-id') || b.getAttribute('data-product_id');
      if (!id) return;
      e.preventDefault();
      e.stopPropagation();
      busy(b, true);
      addToCart(id, 1).then(withSlugs(id)).then(function (c) { busy(b, false); openDrawer(id, c); })
        .catch(function () { busy(b, false); location.href = '/?add-to-cart=' + id; });
    }, true);
  }
  function kitParts(k, byId) {
    return k.ids.map(function (id) { return byId[id]; }).filter(function (p) { return p && p.is_purchasable && p.is_in_stock; });
  }
  function kitTotal(parts) { return parts.reduce(function (t, p) { return t + priceOf(p); }, 0); }
  function kitsFor(gen, partId) {
    return KITS.filter(function (k) { return (!gen || k.gen === gen) && (!partId || k.ids.indexOf(partId) > -1); });
  }
  D.addEventListener('click', function (e) {
    var b = e.target.closest('button[data-kit]');
    if (!b) return;
    var ids = b.getAttribute('data-kit').split(',').map(Number);
    busy(b, true);
    loadCart().then(function (c) {
      var have = (c.items || []).map(function (i) { return i.id; });
      return ids.filter(function (id) { return have.indexOf(id) < 0; }).reduce(function (pr, id) {
        return pr.then(function () { return addToCart(id, 1); });
      }, Promise.resolve(c));
    }).then(withSlugs(ids[0])).then(function (c) { busy(b, false); openDrawer(ids, c); })
      .catch(function () { busy(b, false); location.href = '/cart/'; });
  });
  /* v2.9: the full carbon build - every set for one bike year, stacked, no part twice */
  function fullKit(gen) {
    var ids = [];
    kitsFor(gen).forEach(function (k) { k.ids.forEach(function (i) { if (ids.indexOf(i) < 0) ids.push(i); }); });
    return { area: 'Full carbon build', gen: gen, ids: ids, full: true };
  }
  function kitCard(k, parts) {
    var g = genBySlug(k.gen), t = kitTotal(parts);
    var a = h('article', 'cfv2-kit');
    a.innerHTML = '<div class="ims">' + parts.slice(0, 4).map(function (p) {
        return '<a href="' + esc(p.permalink) + '" tabindex="-1" aria-hidden="true"><img src="' + esc(imgOf(p)) + '" alt="" loading="lazy" width="300" height="300"></a>';
      }).join('') + '</div>' +
      '<h3>' + esc(k.full ? k.area : k.area + ' set') + '</h3><p class="kb">' + esc(g.label) + ' · ' + parts.length + ' parts' + (k.full ? ', every set for this bike' : '') + '</p>' +
      (k.full ? '<details><summary>See all ' + parts.length + ' parts</summary>' : '') +
      '<ul>' + parts.map(function (p) {
        return '<li><a href="' + esc(p.permalink) + '">' + esc(short(p.name)) + '</a><span>' + money(priceOf(p)) + '</span></li>';
      }).join('') + '</ul>' + (k.full ? '</details>' : '') +
      '<p class="kt"><b>' + money(t) + '</b>' + (t >= FREESHIP ? '<span class="free">' + ICON.truck + 'Ships free</span>' : '') + '</p>' +
      '<button type="button" class="kadd" data-kit="' + parts.map(function (p) { return p.id; }).join(',') + '">Add all ' + parts.length + ' to cart</button>';
    return a;
  }

  /* attach the added part's categories so the drawer can check it against the visitor's bike */
  function withSlugs(id) {
    return function (c) {
      return products().then(function (all) {
        var p = all.filter(function (x) { return x.id === +id; })[0];
        c.__slugs = p ? slugsOf(p) : null;
        return c;
      }, function () { return c; });
    };
  }
  function busy(b, on) {
    if (on) { b.setAttribute('aria-busy', 'true'); b.__t = b.textContent; b.textContent = 'Adding…'; b.disabled = true; }
    else { b.removeAttribute('aria-busy'); b.textContent = b.__t || 'Add to cart'; b.disabled = false; }
  }

  /* ------------------------------------------------------------------ */
  /* header + footer (every page)                                        */
  /* ------------------------------------------------------------------ */
  function chrome() {
    var bar = h('div', 'cfv2-ann', '<b>Fast shipping, US only.</b> Free shipping over ' + money(FREESHIP).replace('.00', '') + '<span> Pay over time with Klarna, Affirm or Afterpay</span>');
    var head = h('header', 'cfv2-head');
    head.innerHTML =
      '<div class="w">' +
        '<a class="logo" href="/" aria-label="Carbon Freaks home"><img src="' + LOGO + '" alt="Carbon Freaks" width="160" height="30"></a>' +
        '<nav class="main" aria-label="Main">' +
          '<a href="/shop/">Shop all</a>' +
          GENS.map(function (g) { return '<a href="' + GEN_URL + g.slug + '/">' + g.label.replace('S1000RR ', '') + '</a>'; }).join('') +
          '<a href="/contact/">Fitment help</a>' +
        '</nav>' +
        '<button type="button" class="srch" data-search aria-label="Search parts">' + ICON.search + '</button>' +
        '<a class="cart" href="/cart/" aria-label="Cart">' + ICON.cart + '<span class="cfv2-count" hidden>0</span><span class="cfv2-ctotal">Cart</span></a>' +
        '<button type="button" class="burger" aria-label="Menu" aria-expanded="false" aria-controls="cfv2-menu">' + ICON.menu + '</button>' +
      '</div>' +
      '<div class="menu" id="cfv2-menu" hidden>' +
        '<p class="mh">Shop by bike</p>' +
        GENS.map(function (g) { return '<a class="mg" href="' + GEN_URL + g.slug + '/">' + g.label + '</a>'; }).join('') +
        '<a class="mg" href="/shop/">All parts</a>' +
        '<p class="mh">Help</p>' +
        '<a href="/contact/">Fitment help</a><a href="/shipping-policy/">Shipping</a><a href="/track-order/">Track an order</a>' +
      '</div>';
    D.body.insertBefore(head, D.body.firstChild);
    D.body.insertBefore(bar, head);

    bikeBar(head);
    tabBar();

    var burger = $('.burger', head), menu = $('.menu', head);
    burger.addEventListener('click', function () {
      var open = menu.hidden;
      menu.hidden = !open;
      burger.setAttribute('aria-expanded', String(open));
      burger.innerHTML = open ? ICON.close : ICON.menu;
    });
    var here = location.pathname;
    $$('.main a, .menu a', head).forEach(function (a) {
      if (a.getAttribute('href') === here) a.setAttribute('aria-current', 'page');
    });

    var foot = h('footer', 'cfv2-foot');
    foot.innerHTML =
      '<div class="w">' +
        '<div class="fb"><img src="' + LOGO + '" alt="Carbon Freaks" width="140" height="26">' +
        '<p>Carbon fiber parts for the BMW S1000RR, shipped anywhere in the United States.</p></div>' +
        '<nav aria-label="Shop"><p>Shop</p><a href="/shop/">All parts</a>' +
          GENS.map(function (g) { return '<a href="' + GEN_URL + g.slug + '/">' + g.label + '</a>'; }).join('') + '</nav>' +
        '<nav aria-label="Help"><p>Help</p><a href="/contact/">Fitment help</a><a href="/shipping-policy/">Shipping</a><a href="/refund-returns/">Final sale policy</a><a href="/track-order/">Track an order</a><a href="/about/">About</a><a href="/wholesale/">Wholesale</a></nav>' +
        '<div class="pay"><p>Pay with</p><span>Visa, Mastercard, Amex, Discover, Google Pay, PayPal, Venmo, Klarna, Affirm, Afterpay</span></div>' +
      '</div>' +
      '<p class="copy">© ' + new Date().getFullYear() + ' Carbon Freaks</p>';
    D.body.appendChild(foot);
  }

  /* "Your bike" bar: shows the remembered year, or asks for it */
  function bikeBar(head) {
    var m = location.pathname.match(/\/product-category\/bmw\/s1000rr\/([\w-]+)\//);
    if (m && genBySlug(m[1])) setBike(m[1]);
    var bc = D.body.className;
    if (/woocommerce-(cart|checkout)/.test(bc)) return;
    var quiet = /(^|\s)home(\s|$)|post-type-archive-product|tax-product_cat|woocommerce-shop/.test(bc);
    var bar = h('div', 'cfv2-bike');
    function draw(picking) {
      var b = myBike();
      if (!b && quiet && !picking) { bar.hidden = true; return; }
      bar.hidden = false;
      if (b && !picking) {
        bar.innerHTML = '<div class="w one"><p>Your bike: <b>' + esc(b.label) + '</b></p>' +
          '<a href="' + GEN_URL + b.slug + '/">Shop its parts</a>' +
          '<button type="button" data-pick>Change</button></div>';
      } else {
        bar.innerHTML = '<div class="w"><p>' + (b ? 'Change your bike:' : 'Pick your bike:') + '</p><div class="opts">' +
          GENS.map(function (g) {
            return '<button type="button" data-bike="' + g.slug + '"' + (b && b.slug === g.slug ? ' aria-pressed="true"' : '') + '>' + g.label.replace('S1000RR ', '') + '</button>';
          }).join('') + (b ? '<button type="button" data-bike="">Clear</button>' : '') + '</div></div>';
      }
    }
    bar.addEventListener('click', function (e) {
      var t = e.target.closest('button');
      if (!t) return;
      if (t.hasAttribute('data-pick')) { draw(true); return; }
      var sl = t.getAttribute('data-bike');
      setBike(sl);
      if (sl) location.href = GEN_URL + sl + '/';
      else location.reload();
    });
    draw(false);
    head.parentNode.insertBefore(bar, head.nextSibling);
  }

  /* ------------------------------------------------------------------ */
  /* homepage                                                            */
  /* ------------------------------------------------------------------ */
  function home() {
    var page = $('[data-elementor-type="wp-page"]');
    var host = $('#content') || (page && page.parentNode);
    if (!host || $('#cfv2-home')) return;
    R.classList.add('cfv2-home');
    var root = h('main', null);
    root.id = 'cfv2-home';
    root.innerHTML =
      '<section class="hero"><div class="w">' +
        '<p class="huge" aria-hidden="true">S1000RR</p>' +
        '<h1>Carbon fiber parts for the BMW S1000RR</h1>' +
        '<p class="lede">Pick your bike. You only see parts that fit it.</p>' +
        '<div class="gens">' + GENS.map(function (g) {
          return '<a class="gen" href="' + GEN_URL + g.slug + '/" data-gen="' + g.slug + '">' +
            '<span class="plate"><img alt="" width="600" height="600"></span>' +
            '<span class="gt"><b>' + g.label + '</b><span class="gs">&nbsp;</span></span>' +
            '<span class="go">Shop parts</span></a>';
        }).join('') + '</div>' +
        '<p class="ask">Not sure which year you ride? <a href="/contact/">Ask us first</a>. Every sale is final, so we confirm fit before you buy.</p>' +
      '</div></section>' +
      '<section class="sec"><div class="w"><div class="sh"><h2>Featured parts</h2><a href="/shop/">See all 53 parts</a></div><div class="grid" aria-busy="true"></div></div></section>' +
      '<section class="sec kits" hidden><div class="w"><div class="sh"><h2>Buy it as a set</h2></div><p class="kl">Parts for the same area of your bike, added to your cart in one tap. The set price is the parts added up.</p><div class="cfv2-kits"></div></div></section>' +
      '<section class="sec"><div class="w"><div class="sh"><h2>Shop by part</h2></div><div class="cfv2-finder" hidden></div><div class="areas" aria-busy="true"></div></div></section>' +
      '<section class="facts"><div class="w">' +
        '<p>' + ICON.truck + '<span><b>Free US shipping over ' + money(FREESHIP).replace('.00', '') + '</b>We ship to all 50 states. Smaller orders pay shipping at checkout.</span></p>' +
        '<p>' + ICON.split + '<span><b>Pay over time</b>Klarna, Affirm and Afterpay at checkout.</span></p>' +
        '<p>' + ICON.chat + '<span><b>Fit confirmed first</b>Sales are final. <a href="/contact/">Send us your year</a> and we check it.</span></p>' +
        '<p>' + ICON.lock + '<span><b>Secure checkout</b>Cards, Google Pay and PayPal.</span></p>' +
      '</div></section>';
    if (page) page.parentNode.insertBefore(root, page);
    else host.insertBefore(root, host.firstChild);

    products().then(function (all) {
      var byId = {};
      all.forEach(function (p) { byId[p.id] = p; });

      var bike = myBike();
      $$('.gen', root).forEach(function (a) {
        var g = GENS.filter(function (x) { return x.slug === a.getAttribute('data-gen'); })[0];
        if (bike && bike.slug === g.slug) { a.classList.add('is-mine'); $('.gt', a).insertAdjacentHTML('afterbegin', '<span class="tag">Your bike</span>'); }
        var list = all.filter(function (p) { return slugsOf(p).indexOf(g.slug) > -1; });
        var low = Math.min.apply(null, list.map(priceOf));
        var hp = byId[g.hero] || list[0];
        if (hp) $('img', a).src = imgOf(hp, true);
        if (list.length) $('.gs', a).textContent = list.length + ' parts from ' + money(low).replace(/\.\d\d$/, '');
      });

      var grid = $('.grid', root);
      var picks = FEATURED.map(function (id) { return byId[id]; }).filter(Boolean);
      if (bike) {
        var fits = function (p) { return slugsOf(p).indexOf(bike.slug) > -1 && p.is_purchasable && p.is_in_stock; };
        var rest = all.filter(function (p) { return fits(p) && FEATURED.indexOf(p.id) < 0; })
          .sort(function (a, b) { return priceOf(b) - priceOf(a); });
        picks = picks.filter(fits).concat(rest).slice(0, 8);
        var sh = grid.parentNode;
        $('.sh h2', sh).textContent = 'Parts for your ' + bike.label;
        $('.sh a', sh).href = GEN_URL + bike.slug + '/';
        $('.sh a', sh).textContent = 'See all parts for your bike';
      }
      picks.forEach(function (p) { grid.appendChild(card(p)); });
      grid.removeAttribute('aria-busy');

      // sets: the visitor's bike only, or a mix across the three years
      var ks = bike ? [fullKit(bike.slug)].concat(kitsFor(bike.slug)) : GENS.reduce(function (acc, g, i) {
        return acc.concat(kitsFor(g.slug).slice(0, 2));
      }, []);
      var kbox = $('.cfv2-kits', root);
      ks.slice(0, 6).forEach(function (k) {
        var parts = kitParts(k, byId);
        if (parts.length > 1) kbox.appendChild(kitCard(k, parts));
      });
      if (kbox.children.length) $('.kits', root).hidden = false;

      var box = $('.areas', root);
      AREAS.forEach(function (ar) {
        var list = all.filter(function (p) { return slugsOf(p).indexOf(ar[0]) > -1; });
        if (!list.length) return;
        var pick = list.slice().sort(function (a, b) { return priceOf(b) - priceOf(a); })[0];
        var a = h('a', 'area');
        a.href = '/product-category/' + ar[0] + '/';
        a.innerHTML = '<span class="plate"><img src="' + esc(imgOf(pick)) + '" alt="" loading="lazy" width="300" height="300"></span>' +
          '<span class="an">' + ar[1] + '</span><span class="ac">' + list.length + (list.length === 1 ? ' part' : ' parts') + '</span>';
        box.appendChild(a);
      });
      box.removeAttribute('aria-busy');
      finder($('.cfv2-finder', root), all);
    }).catch(function () {
      $('.grid', root).innerHTML = '<p>Parts did not load. <a href="/shop/">Open the full parts list</a>.</p>';
    });
  }

  /* ------------------------------------------------------------------ */
  /* shop + category pages                                               */
  /* ------------------------------------------------------------------ */
  function shop() {
    R.classList.add('cfv2-shop');
    var path = location.pathname;
    var list = $('ul.products');
    var anchor = $('.woocommerce-products-header') || $('.woocommerce-notices-wrapper') || (list && list.parentNode.firstChild);
    if (anchor && !$('.cfv2-chips')) {
      var chips = h('nav', 'cfv2-chips');
      chips.setAttribute('aria-label', 'Filter by bike');
      chips.innerHTML = '<a href="/shop/">All bikes</a>' + GENS.map(function (g) {
        return '<a href="' + GEN_URL + g.slug + '/">' + g.label + '</a>';
      }).join('');
      var areas = h('nav', 'cfv2-chips is-area');
      areas.setAttribute('aria-label', 'Filter by part');
      areas.innerHTML = AREAS.map(function (a) { return '<a href="/product-category/' + a[0] + '/">' + a[1] + '</a>'; }).join('');
      $$('a', chips).concat($$('a', areas)).forEach(function (a) {
        if (a.getAttribute('href') === path) a.setAttribute('aria-current', 'page');
      });
      anchor.parentNode.insertBefore(areas, anchor.nextSibling);
      anchor.parentNode.insertBefore(chips, areas);
    }
    decorateCards();
    // v2.9.2: on phones the category intro goes under the parts, so the parts come first
    var desc = $('.woocommerce-products-header .term-description');
    if (desc && list && window.matchMedia && window.matchMedia('(max-width: 768px)').matches) {
      var below = $('.woocommerce-pagination') || list;
      desc.classList.add('is-below');
      below.parentNode.insertBefore(desc, below.nextSibling);
    }
    var g = GENS.filter(function (x) { return path.indexOf(GEN_URL + x.slug + '/') === 0; })[0];
    if (g && list && !$('.cfv2-full')) {
      products().then(function (all) {
        var byId = {};
        all.forEach(function (p) { byId[p.id] = p; });
        var parts = kitParts(fullKit(g.slug), byId);
        if (parts.length < 2) return;
        var sec = h('section', 'cfv2-full');
        sec.innerHTML = '<h2>Want the lot?</h2><p>Every set we make for the ' + esc(g.label) + ', in one cart. The price is the parts added up.</p><div class="cfv2-kits"></div>';
        $('.cfv2-kits', sec).appendChild(kitCard(fullKit(g.slug), parts));
        var after = $('.woocommerce-pagination') || list;
        after.parentNode.insertBefore(sec, after.nextSibling);
      }).catch(function () {});
    }
  }
  function decorateCards() {
    $$('ul.products li.product').forEach(function (li) {
      if (li.__cf) return;
      li.__cf = 1;
      $$('img', li).forEach(uncropImg);
      var t = $('.woocommerce-loop-product__title', li);
      if (t) t.textContent = short(t.textContent);
      var m = (li.className.match(/product_cat-[\w-]+/g) || []).map(function (c) { return c.slice(12); });
      var fit = fitLabel(gensOf(m));
      if (fit && t && !$('.fit', li)) {
        var f = h('p', 'fit');
        if (fitsMine(m)) { f.className = 'fit is-mine'; f.innerHTML = ICON.check + 'Fits your bike'; }
        else f.textContent = fit;
        t.parentNode.insertBefore(f, t.nextSibling);
      }
    });
  }

  /* ------------------------------------------------------------------ */
  /* product page                                                        */
  /* ------------------------------------------------------------------ */
  /* v2.9: a soft light band slides across the carbon as the phone tilts (or the mouse moves).
     Skipped for reduced motion, and on iPhone, which would need a permission prompt. */
  function sheen() {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var box = $('.woocommerce-product-gallery .flex-viewport') || $('.woocommerce-product-gallery__wrapper');
    if (!box || $('.cfv2-sheen', box)) return;
    var sh = h('span', 'cfv2-sheen');
    sh.setAttribute('aria-hidden', 'true');
    box.appendChild(sh);
    var x = 50, raf = 0;
    function put(v) {
      x = Math.max(0, Math.min(100, v));
      if (!raf) raf = requestAnimationFrame(function () { raf = 0; sh.style.setProperty('--sx', x + '%'); });
    }
    box.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      var r = box.getBoundingClientRect();
      put((e.clientX - r.left) / r.width * 100);
    });
    var DOE = window.DeviceOrientationEvent;
    if (DOE && typeof DOE.requestPermission !== 'function') {
      window.addEventListener('deviceorientation', function (e) {
        if (e.gamma == null) return;
        put(50 + e.gamma * 2.5);
      });
    }
  }
  function pdp() {
    R.classList.add('cfv2-pdp');
    var prod = $('div.product[id^="product-"]') || $('div.product');
    if (!prod) return;
    var id = +((prod.id || '').replace('product-', '')) || 0;
    var cats = (prod.className.match(/product_cat-[\w-]+/g) || []).map(function (c) { return c.slice(12); });
    var gens = gensOf(cats);

    var title = $('.product_title', prod);
    if (title) title.textContent = short(title.textContent);

    var summary = $('.summary', prod);
    var sd = summary && $('.woocommerce-product-details__short-description', summary);
    if (sd && title && sd.textContent.length < 120 && sd.textContent.toLowerCase().indexOf(title.textContent.toLowerCase()) > -1) sd.hidden = true;
    var price = summary && $('p.price', summary);
    if (price && !$('.cfv2-fit', summary)) {
      var fit = h('div', 'cfv2-fit');
      var bike = myBike(), mine = fitsMine(cats);
      if (bike && mine === false && gens.length) {
        fit.className = 'cfv2-fit is-no';
        fit.innerHTML = '<span class="ic">!</span><p><b>Not for your ' + esc(bike.label) + '</b>' +
          '<span>This part is listed for ' + esc(fitLabel(gens).replace(/^Fits /, '')) + '. <a href="' + GEN_URL + bike.slug + '/">See parts for your bike</a> or <a href="/contact/">ask us</a>.</span></p>';
      } else {
        fit.innerHTML = ICON.check + '<p><b>' + esc(mine ? 'Fits your ' + bike.label : (gens.length ? fitLabel(gens) : 'Check fitment')) + '</b>' +
          '<span>Not sure? <a href="/contact/">Ask us to confirm</a> before you buy. Sales are final.</span></p>';
      }
      price.parentNode.insertBefore(fit, price.nextSibling);
      products().then(function (all) {
        var me = all.filter(function (p) { return p.id === id; })[0];
        var line = me && payIn4(priceOf(me));
        if (line && !$('.cfv2-p4', summary)) price.insertAdjacentHTML('afterend', '<p class="cfv2-p4">' + esc(line) + '</p>');
      }).catch(function () {});
    }

    var form = summary && $('form.cart', summary);
    if (form) {
      var btn = $('button[name="add-to-cart"], button.single_add_to_car_button, button.single_add_to_cart_button', form);
      if (btn) btn.textContent = 'Add to cart';
      var pts = h('ul', 'cfv2-points');
      pts.innerHTML =
        '<li>' + ICON.truck + 'Free US shipping over ' + money(FREESHIP).replace('.00', '') + '</li>' +
        '<li>' + ICON.split + 'Pay over time with Klarna, Affirm or Afterpay</li>' +
        '<li>' + ICON.lock + 'Secure checkout</li>';
      form.parentNode.insertBefore(pts, form.nextSibling);
      if (vin0(form)) { // v3.7: custom weaves and colors, special order
        var cw = h('details', 'cfv2-cw');
        cw.innerHTML = '<summary>Want another weave or color?</summary><p>Glossy twill ships from stock. These are special order: ask us for a price.</p>' +
          '<p><b>Weaves:</b> 3K twill, plain, forged, diamond (honeycomb), 12K plaid, herringbone, aircraft, 3D.</p>' +
          '<p><b>Colored carbon:</b> 1K, 1.5K and 3K twill or plain in blue, red, gold, silver, green, purple and brown.</p>' +
          '<p><b>Flake colors:</b> pink, burgundy, red, purple, blue, green, turquoise, silver, gold and more.</p>' +
          '<p><b>Finish:</b> glossy or matte.</p><a class="cfv2-btn" href="/contact/">Ask for a special order</a>';
        pts.parentNode.insertBefore(cw, pts.nextSibling);
      }

      form.addEventListener('submit', function (e) {
        var pid = (btn && btn.value) || id, vr = null;
        var vin = $('input[name="variation_id"]', form); // v3.7: finish picker (variable products)
        if (vin) {
          if (!+vin.value) return; // no finish picked: let WooCommerce show its message
          pid = vin.value;
          vr = $$('select[name^="attribute_"]', form).map(function (sl) { return { attribute: sl.getAttribute('data-attribute_name') ? sl.getAttribute('data-attribute_name').replace(/^attribute_/, '') : sl.name.replace(/^attribute_/, ''), value: sl.value }; });
        }
        if (!pid) return;
        e.preventDefault();
        var q = +(($('input.qty', form) || {}).value) || 1;
        busy(btn, true);
        addToCart(pid, q, vr).then(withSlugs(pid)).then(function (c) { busy(btn, false); openDrawer(pid, c); })
          .catch(function () { busy(btn, false); form.submit(); });
      });

      /* phone: keep the buy button in reach once the real one scrolls away */
      if (btn && 'IntersectionObserver' in window) {
        var sticky = h('div', 'cfv2-sticky');
        sticky.innerHTML = '<div><p class="sn">' + esc(title ? title.textContent : '') + '</p><p class="sp">' + (price ? esc(price.textContent.trim()) : '') + '</p></div>' +
          '<button type="button" class="cfv2-btn">Add to cart</button>';
        D.body.appendChild(sticky);
        $('button', sticky).addEventListener('click', function () {
          if (form.requestSubmit) form.requestSubmit(btn); else btn.click();
        });
        new IntersectionObserver(function (en) {
          var on = !en[0].isIntersecting && en[0].boundingClientRect.top < 0;
          sticky.classList.toggle('on', on);
          R.classList.toggle('cfv2-stickyon', on);
        }).observe(btn);
      }
    }

    /* the set this part belongs to */
    if (summary && form) products().then(function (all) {
      var byId = {};
      all.forEach(function (p) { byId[p.id] = p; });
      var bike = myBike();
      var ks = kitsFor(null, id).sort(function (a, b) { return (bike && b.gen === bike.slug) - (bike && a.gen === bike.slug); });
      var k = ks[0], parts = k && kitParts(k, byId);
      if (!parts || parts.length < 2 || $('.cfv2-kitbox', summary)) return;
      var t = kitTotal(parts), box = h('div', 'cfv2-kitbox');
      box.innerHTML = '<p class="kh"><b>Make it a set</b><span>' + esc(k.area) + ' set · ' + esc(genBySlug(k.gen).label) + '</span></p>' +
        '<ul>' + parts.map(function (p) {
          return '<li' + (p.id === id ? ' class="is-this"' : '') + '><img src="' + esc(imgOf(p)) + '" alt="" loading="lazy" width="80" height="80"><span>' + esc(short(p.name)) + (p.id === id ? ' <i>this part</i>' : '') + '</span><b>' + money(priceOf(p)) + '</b></li>';
        }).join('') + '</ul>' +
        '<p class="kt"><span>' + parts.length + ' parts</span><b>' + money(t) + '</b></p>' +
        (t >= FREESHIP ? '<p class="free">' + ICON.truck + 'The set ships free</p>' : '') +
        '<button type="button" class="kadd" data-kit="' + parts.map(function (p) { return p.id; }).join(',') + '">Add the set to cart</button>';
      form.parentNode.insertBefore(box, form.nextSibling);
    }).catch(function () {});

    /* "Complete the build": parts that fit the same bike, from other areas */
    var after = $('.woocommerce-tabs', prod) || $('.related', prod) || prod.lastElementChild;
    products().then(function (all) {
      var list = suggest(all, cats, [id], 4);
      if (!list.length || !after) return;
      var sec = h('section', 'cfv2-more');
      sec.innerHTML = '<h2>Complete the build</h2><p>More carbon for the same bike.</p><div class="grid"></div>';
      list.forEach(function (p) { $('.grid', sec).appendChild(card(p)); });
      after.parentNode.insertBefore(sec, after.nextSibling);
    });
  }

  /* ------------------------------------------------------------------ */
  /* cart                                                                */
  /* ------------------------------------------------------------------ */
  function cart() {
    R.classList.add('cfv2-cart');
    var host = $('.entry-content > .woocommerce') || $('.woocommerce');
    if (!host) return;
    sharedBuild(host);
    loadCart().then(function (c) {
      if (!c.items_count) return;
      shareButton(host, c);
      var head = $('.cart-collaterals', host);
      if (head && !$('.cfv2-ship', host)) {
        var s = h('div', 'cfv2-ship');
        s.innerHTML = shipLine(cartTotal(c));
        head.insertBefore(s, head.firstChild);
      }
      return products().then(function (all) {
        var ids = c.items.map(function (i) { return i.id; });
        var slugs = [];
        all.forEach(function (p) { if (ids.indexOf(p.id) > -1) slugs = slugs.concat(slugsOf(p)); });
        var list = suggest(all, slugs, ids, 4);
        if (!list.length) return;
        var sec = h('section', 'cfv2-more');
        sec.innerHTML = '<h2>Add to this order</h2><p>These fit the same bike.</p><div class="grid"></div>';
        list.forEach(function (p) { $('.grid', sec).appendChild(card(p)); });
        host.appendChild(sec);
      });
    }).catch(function () {});
  }

  /* v2.8: thank-you page - more parts for the bike they just bought for (a new order, nothing is added to the paid one) */
  function thankYou() {
    var table = $('.woocommerce-table--order-details') || $('.woocommerce-order-details');
    if (!table || $('.cfv2-more')) return;
    var norm = function (u) { return String(u || '').split('?')[0].split('#')[0].replace(/\/?$/, '/'); };
    var urls = $$('.product-name a', table).map(function (a) { return norm(a.href); });
    if (!urls.length) return;
    products().then(function (all) {
      var ids = [], slugs = [];
      all.forEach(function (p) { if (urls.indexOf(norm(p.permalink)) > -1) { ids.push(p.id); slugs = slugs.concat(slugsOf(p)); } });
      if (!ids.length) return;
      var list = suggest(all, slugs, ids, 4);
      if (!list.length) return;
      var sec = h('section', 'cfv2-more');
      sec.innerHTML = '<h2>Finish the build</h2><p>More parts that fit the same bike. These go in a new order.</p><div class="grid"></div>';
      list.forEach(function (p) { $('.grid', sec).appendChild(card(p)); });
      var box = table.closest('section') || table;
      box.parentNode.insertBefore(sec, box.nextSibling);
    }).catch(function () {});
  }

  /* ------------------------------------------------------------------ */
  /* phone tab bar: Shop, Your bike, Search, Cart                        */
  /* ------------------------------------------------------------------ */
  function tabBar() {
    if (/woocommerce-(cart|checkout)/.test(D.body.className) || $('.cfv2-tabs')) return;
    var b = myBike(), here = location.pathname;
    var nav = h('nav', 'cfv2-tabs');
    nav.setAttribute('aria-label', 'Quick links');
    nav.innerHTML =
      '<a href="/shop/"' + (here === '/shop/' ? ' aria-current="page"' : '') + '>' + ICON.grid + '<span>Shop</span></a>' +
      '<button type="button" data-bikes>' + ICON.bike + '<span>' + (b ? esc(b.label.replace('S1000RR ', '')) : 'My bike') + '</span></button>' +
      '<button type="button" data-search>' + ICON.search + '<span>Search</span></button>' +
      '<a href="/cart/">' + ICON.cart + '<span>Cart</span><span class="cfv2-count" hidden>0</span></a>';
    D.body.appendChild(nav);
    R.classList.add('cfv2-hastabs');
    $('[data-bikes]', nav).addEventListener('click', function () {
      var sheet = h('div', 'cfv2-search cfv2-bikes');
      sheet.innerHTML = '<div class="scrim" data-close></div><div class="sbox" role="dialog" aria-modal="true" aria-label="Pick your bike">' +
        '<div class="shead"><p class="st">Which S1000RR do you ride?</p><button type="button" class="x" data-close aria-label="Close">' + ICON.close + '</button></div>' +
        '<div class="opts">' + GENS.map(function (g) {
          return '<a href="' + GEN_URL + g.slug + '/" data-bike="' + g.slug + '"' + (b && b.slug === g.slug ? ' aria-current="true"' : '') + '>' + g.label + (b && b.slug === g.slug ? '<i>Your bike</i>' : '') + '</a>';
        }).join('') + '</div>' +
        '<p class="sn">We remember it on this phone and show what fits.</p></div>';
      openSheet(sheet);
      sheet.addEventListener('click', function (e) {
        var a = e.target.closest('[data-bike]');
        if (a) setBike(a.getAttribute('data-bike'));
      });
    });
  }

  function openSheet(el, focusSel) {
    var back = D.activeElement;
    D.body.appendChild(el);
    R.classList.add('cfv2-lock');
    requestAnimationFrame(function () { el.classList.add('open'); var f = $(focusSel || '.sbox', el); if (f) f.focus(); });
    function close() {
      el.classList.remove('open');
      R.classList.remove('cfv2-lock');
      D.removeEventListener('keydown', key);
      setTimeout(function () { el.remove(); }, 200);
      if (back && back.focus) back.focus();
    }
    function key(e) { if (e.key === 'Escape') close(); }
    D.addEventListener('keydown', key);
    el.addEventListener('click', function (e) { if (e.target.closest('[data-close]')) close(); });
    $('.sbox', el).setAttribute('tabindex', '-1');
    return close;
  }

  /* ------------------------------------------------------------------ */
  /* instant search over the whole catalogue (53 parts, in the browser)  */
  /* ------------------------------------------------------------------ */
  D.addEventListener('click', function (e) {
    if (!e.target.closest('[data-search]')) return;
    e.preventDefault();
    var el = h('div', 'cfv2-search');
    el.innerHTML = '<div class="scrim" data-close></div><div class="sbox" role="dialog" aria-modal="true" aria-label="Search parts">' +
      '<div class="shead"><label class="sf">' + ICON.search + '<input type="search" placeholder="Search parts, like tank or fairing" aria-label="Search parts" autocomplete="off" enterkeyhint="search"></label>' +
      '<button type="button" class="x" data-close aria-label="Close">' + ICON.close + '</button></div>' +
      '<div class="sres" aria-live="polite"></div></div>';
    openSheet(el, 'input');
    var inp = $('input', el), res = $('.sres', el), all = [];
    function areaName(p) {
      var s = slugsOf(p);
      var a = AREAS.filter(function (x) { return s.indexOf(x[0]) > -1; })[0];
      return a ? a[1] : '';
    }
    function draw() {
      var q = inp.value.toLowerCase().trim(), bike = myBike();
      var words = q.split(/\s+/).filter(Boolean);
      var list = all.filter(function (p) {
        var hay = (short(p.name) + ' ' + areaName(p) + ' ' + fitLabel(gensOf(slugsOf(p)))).toLowerCase();
        return words.every(function (w) { return hay.indexOf(w) > -1; });
      });
      if (bike) list.sort(function (a, b2) { return (slugsOf(b2).indexOf(bike.slug) > -1) - (slugsOf(a).indexOf(bike.slug) > -1); });
      if (!q) list = list.slice(0, 6);
      res.innerHTML = (!q ? '<p class="sh">' + (bike ? 'Popular for your ' + esc(bike.label) : 'Popular parts') + '</p>' : '') +
        (list.length ? list.slice(0, 20).map(function (p) {
          var mine = fitsMine(slugsOf(p));
          return '<a class="sr" href="' + esc(p.permalink) + '"><img src="' + esc(imgOf(p)) + '" alt="" width="56" height="56" loading="lazy">' +
            '<span><b>' + esc(short(p.name)) + '</b><i' + (mine ? ' class="is-mine"' : '') + '>' + (mine ? 'Fits your bike' : esc(fitLabel(gensOf(slugsOf(p))))) + '</i></span>' +
            '<em>' + money(priceOf(p)) + '</em></a>';
        }).join('') : '<p class="none">No parts match “' + esc(inp.value) + '”. Try a shorter word, or <a href="/contact/">ask us</a> if you need something we don’t list.</p>');
    }
    products().then(function (d) {
      all = d.filter(function (p) { return p.is_purchasable; });
      if (!inp.value) {
        var byId = {};
        all.forEach(function (p) { byId[p.id] = p; });
        var feat = FEATURED.map(function (id) { return byId[id]; }).filter(Boolean);
        all = feat.concat(all.filter(function (p) { return FEATURED.indexOf(p.id) < 0; }));
      }
      draw();
    });
    inp.addEventListener('input', draw);
    inp.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { var f = $('.sr', res); if (f) location.href = f.href; }
    });
  });

  /* ------------------------------------------------------------------ */
  /* tap-the-bike part finder (home)                                     */
  /* ------------------------------------------------------------------ */
  /* a plain line drawing of a sport bike, front to the right; each zone is one part area */
  var ZONES = [
    ['seat-tail', 'M58 112 C110 118 200 124 262 130 L268 152 C220 160 170 166 122 160 C96 142 76 126 58 112 Z'],
    ['tank', 'M262 130 C285 96 330 88 368 98 L372 150 C330 156 300 158 268 152 Z'],
    ['fairings-bodywork', 'M372 98 C405 92 440 92 470 108 C492 122 506 140 512 158 C488 186 466 206 440 222 C410 228 380 230 356 228 C352 200 360 168 372 150 Z'],
    ['windshields', 'M440 92 C460 70 482 60 502 62 C500 80 490 98 470 108 C460 100 450 95 440 92 Z'],
    ['mirrors', 'M432 86 L452 78 L458 88 L438 95 Z'],
    ['winglets-aero', 'M420 164 C440 158 460 152 482 148 L476 168 C456 172 438 176 422 178 Z'],
    ['fenders-huggers', 'M428 196 C452 176 504 176 532 196 L524 206 C500 190 456 190 436 206 Z M76 192 C100 176 156 176 180 192 L172 202 C150 188 106 188 84 202 Z'],
    ['engine-covers', 'M270 176 C300 172 330 172 352 176 L350 230 C324 236 298 238 276 234 Z'],
    ['belly-sub-frame', 'M280 242 C316 247 356 245 394 236 C412 232 428 227 440 222 C430 248 410 262 380 268 C340 273 302 269 286 262 Z'],
    ['guards-swingarm', 'M130 236 L272 204 L278 222 L138 252 Z']
  ];
  function finder(box, all) {
    if (!box) return;
    var count = {};
    AREAS.forEach(function (a) { count[a[0]] = all.filter(function (p) { return slugsOf(p).indexOf(a[0]) > -1; }).length; });
    var name = {};
    AREAS.forEach(function (a) { name[a[0]] = a[1]; });
    var zones = ZONES.filter(function (z) { return count[z[0]]; });
    if (zones.length < 4) return;
    box.innerHTML = '<div class="fi"><p class="ft">Tap the part of the bike you want to cover.</p><p class="fo" aria-live="polite">&nbsp;</p></div>' +
      '<svg viewBox="40 46 520 270" role="group" aria-label="Bike part finder">' +
        '<defs><pattern id="cfv2-weave" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="8" height="8" fill="#26292E"/><rect width="4" height="4" fill="#30343A"/><rect x="4" y="4" width="4" height="4" fill="#30343A"/></pattern></defs>' +
        '<g class="frame" aria-hidden="true">' +
          '<circle cx="130" cy="240" r="62"/><circle cx="130" cy="240" r="44" class="rim"/><circle cx="478" cy="240" r="62"/><circle cx="478" cy="240" r="44" class="rim"/>' +
          '<path d="M478 240 L462 112 M452 106 L478 98 M186 192 L262 180 M170 166 L268 204"/>' +
        '</g>' +
        zones.map(function (z) {
          return '<a href="/product-category/' + z[0] + '/" data-z="' + z[0] + '" aria-label="' + esc(name[z[0]]) + ', ' + count[z[0]] + ' parts"><path d="' + z[1] + '"/></a>';
        }).join('') +
      '</svg>';
    var out = $('.fo', box);
    function show(a) { out.innerHTML = a ? '<b>' + esc(name[a]) + '</b> · ' + count[a] + (count[a] === 1 ? ' part' : ' parts') : '&nbsp;'; }
    $$('a[data-z]', box).forEach(function (a) {
      var z = a.getAttribute('data-z');
      a.addEventListener('mouseenter', function () { show(z); });
      a.addEventListener('focus', function () { show(z); });
      a.addEventListener('mouseleave', function () { show(null); });
    });
    box.hidden = false;
  }

  /* ------------------------------------------------------------------ */
  /* share a build: the cart as a link a friend (or partner) can open    */
  /* ------------------------------------------------------------------ */
  function shareButton(host, c) {
    if ($('.cfv2-share', host)) return;
    var ids = c.items.map(function (i) { return i.id; });
    var url = location.origin + '/cart/?cf_build=' + ids.join('-');
    var b = h('button', 'cfv2-share', ICON.share + '<span>Share this build</span>');
    b.type = 'button';
    b.addEventListener('click', function () {
      var done = function () { $('span', b).textContent = 'Link copied'; setTimeout(function () { $('span', b).textContent = 'Share this build'; }, 2500); };
      if (navigator.share) navigator.share({ title: 'My S1000RR carbon build', url: url }).catch(function () {});
      else if (navigator.clipboard) navigator.clipboard.writeText(url).then(done, function () { prompt('Copy this link', url); });
      else prompt('Copy this link', url);
    });
    var at = $('.cart-collaterals', host) || host;
    at.insertBefore(b, at.firstChild);
  }
  function sharedBuild(host) {
    var m = location.search.match(/[?&]cf_build=([\d-]+)/);
    if (!m) return;
    var ids = m[1].split('-').map(Number).filter(Boolean).slice(0, 20);
    products().then(function (all) {
      var byId = {};
      all.forEach(function (p) { byId[p.id] = p; });
      var parts = ids.map(function (id) { return byId[id]; }).filter(function (p) { return p && p.is_purchasable && p.is_in_stock; });
      if (!parts.length) return;
      var t = kitTotal(parts), box = h('section', 'cfv2-kitbox cfv2-build');
      box.innerHTML = '<p class="kh"><b>A shared build</b><span>' + parts.length + (parts.length === 1 ? ' part' : ' parts') + ' someone sent you</span></p>' +
        '<ul>' + parts.map(function (p) {
          return '<li><img src="' + esc(imgOf(p)) + '" alt="" loading="lazy" width="80" height="80"><span><a href="' + esc(p.permalink) + '">' + esc(short(p.name)) + '</a></span><b>' + money(priceOf(p)) + '</b></li>';
        }).join('') + '</ul>' +
        '<p class="kt"><span>Total</span><b>' + money(t) + '</b></p>' +
        '<button type="button" class="kadd" data-kit="' + parts.map(function (p) { return p.id; }).join(',') + '">Add ' + (parts.length === 1 ? 'it' : 'all ' + parts.length) + ' to my cart</button>';
      host.insertBefore(box, host.firstChild);
    }).catch(function () {});
  }

  /* ------------------------------------------------------------------ */
  /* checkout: optional fields tucked behind one link                    */
  /* ------------------------------------------------------------------ */
  function slimCheckout() {
    ['billing', 'shipping'].forEach(function (k) {
      var fields = ['#' + k + '_company_field', '#' + k + '_address_2_field'].map(function (s) { return $(s); })
        .filter(function (f) { return f && !f.classList.contains('validate-required') && !($('input', f) || {}).value; });
      if (!fields.length || $('#cfv2-more-' + k)) return;
      var b = h('button', 'cfv2-opt', '+ Add apartment, suite or company');
      b.type = 'button';
      b.id = 'cfv2-more-' + k;
      fields.forEach(function (f) { f.hidden = true; });
      var row = $('#' + k + '_address_1_field');
      if (!row) { fields.forEach(function (f) { f.hidden = false; }); return; }
      row.appendChild(b); /* inside the row, so WooCommerce's field reordering carries it along */
      b.addEventListener('click', function () {
        fields.forEach(function (f) { f.hidden = false; });
        b.remove();
        var i = $('input', fields[fields.length - 1]);
        if (i) i.focus();
      });
    });
  }

  /* ------------------------------------------------------------------ */
  /* stylesheet                                                          */
  /* ------------------------------------------------------------------ */
  var CSS = `
html.cfv2{--ink:#141518;--mute:#565A62;--line:#D9DBDF;--ground:#EEEFF1;--plate:#FFFFFF;--night:#17181B;--night2:#212328;--night-ink:#E8E9EC;--night-mute:#A2A6AE;--red:#D0140C;--red2:#A80F08;--g:clamp(16px,4vw,48px);--r:6px;--disp:"Archivo",system-ui,sans-serif;}
html.cfv2,html.cfv2 body{background:var(--ground)!important;}
html.cfv2 body{font-family:var(--disp)!important;color:var(--ink);font-size:16px;line-height:1.55;-webkit-font-smoothing:antialiased;}
html.cfv2 body *{font-family:inherit;}
/* the site's custom CSS paints #page/#content dark; take them back */
html.cfv2 #page,html.cfv2 #content,html.cfv2 .site-content,html.cfv2 #primary,html.cfv2 .ast-container,html.cfv2 .site-main,html.cfv2 article{background:transparent!important;color:var(--ink)!important;}
html.cfv2 #page{background:var(--ground)!important;}
html.cfv2 #content,html.cfv2 #content .woocommerce-Tabs-panel,html.cfv2 #content .summary{color:var(--ink)!important;}
html.cfv2 #content .price,html.cfv2 #content .price .amount,html.cfv2 #content .price bdi{color:var(--ink)!important;}
#cfv2-home .hero::before,#cfv2-home .hero::after{content:none!important;display:none!important;background:none!important;}
#cfv2-home .hero h1{color:#fff!important;}
html.cfv2 #primary,html.cfv2 #secondary{border:0!important;}
html.cfv2 #cf-filter-btn{display:none!important;}
html.cfv2-cart .cart_totals .StripeElement,html.cfv2-cart .cart_totals [id*="bnpl"],html.cfv2-cart .cart_totals [class*="bnpl"]{display:none!important;}
.cfv2-more{clear:both;}
html.cfv2 .shop_table .product-quantity{margin-left:4px;}
html.cfv2 .woocommerce-message:focus,html.cfv2 .woocommerce-info:focus,html.cfv2 .woocommerce-notices-wrapper:focus{outline:none!important;}
/* sets */
#cfv2-home .kl{margin:-6px 0 20px;color:var(--mute);font-size:15px;max-width:60ch;}
.cfv2-kits{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:16px;}
.cfv2-kit{display:flex;flex-direction:column;gap:10px;background:#fff;border-radius:var(--r);box-shadow:0 0 0 1px var(--line);padding:16px;}
.cfv2-kit .ims{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-bottom:4px;}
.cfv2-kit .ims a{display:block;aspect-ratio:1/1;background:#fff;border-radius:4px;box-shadow:0 0 0 1px #EEF0F2;}
html.cfv2 #ast-scroll-top{background:var(--ink)!important;color:#fff!important;border-radius:var(--r)!important;}
.cfv2-kit .ims img{width:100%;height:100%;object-fit:contain;padding:8%;box-sizing:border-box;display:block;}
.cfv2-kit h3{margin:0;font-size:21px;font-weight:800;font-style:italic;font-stretch:112%;letter-spacing:-.01em;}
.cfv2-kit .kb{margin:-6px 0 0;font-size:14px;color:var(--mute);}
.cfv2-kit ul{list-style:none;margin:0;padding:0;border-top:1px solid var(--line);}
.cfv2-kit li{display:flex;justify-content:space-between;gap:12px;padding:7px 0;border-bottom:1px solid #EEF0F2;font-size:14.5px;}
.cfv2-kit li a{color:var(--ink)!important;text-decoration:none;}
.cfv2-kit li a:hover{text-decoration:underline;}
.cfv2-kit li span{color:var(--mute);font-variant-numeric:tabular-nums;white-space:nowrap;}
.cfv2-kit .kt,.cfv2-kitbox .kt{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:2px 0 0;margin-top:auto;}
.cfv2-kit .kt b{font-size:22px;font-weight:800;font-variant-numeric:tabular-nums;}
.cfv2-kit .free,.cfv2-kitbox .free{display:inline-flex;align-items:center;gap:6px;color:#17803D;font-weight:650;font-size:14px;}
.cfv2-kit .free svg,.cfv2-kitbox .free svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:2;}
.cfv2 .kadd{min-height:48px;width:100%;border:0;border-radius:var(--r);background:var(--ink);color:#fff;font:inherit;font-size:16px;font-weight:700;cursor:pointer;}
.cfv2 .kadd:hover{background:#000;}
.cfv2 .kadd[aria-busy]{opacity:.7;}
.cfv2-kitbox{margin:18px 0;padding:16px;background:#fff;border-radius:var(--r);box-shadow:0 0 0 1px var(--line);}
.cfv2-kitbox .kh{margin:0 0 8px;display:flex;flex-direction:column;}
.cfv2-kitbox .kh b{font-size:18px;font-weight:800;font-style:italic;font-stretch:112%;}
.cfv2-kitbox .kh span{font-size:14px;color:var(--mute);}
.cfv2-kitbox ul{list-style:none;margin:0 0 10px!important;padding:0;}
.cfv2-kitbox li{display:flex;align-items:center;gap:10px;padding:6px 0;border-bottom:1px solid #EEF0F2;font-size:14.5px;margin:0!important;}
.cfv2-kitbox li img{width:44px;height:44px;object-fit:contain;background:#fff;box-shadow:0 0 0 1px #EEF0F2;border-radius:4px;padding:3px;box-sizing:border-box;flex:0 0 auto;}
.cfv2-kitbox li span{flex:1;min-width:0;}
.cfv2-kitbox li i{font-style:normal;font-size:12.5px;color:var(--mute);margin-left:4px;}
.cfv2-kitbox li b{font-weight:600;font-variant-numeric:tabular-nums;}
.cfv2-kitbox .kt span{color:var(--mute);}
.cfv2-kitbox .kt b{font-size:20px;font-weight:800;font-variant-numeric:tabular-nums;}
.cfv2-kitbox .free{margin:4px 0 10px;}
.cfv2-kitbox .kadd{margin-top:8px;}
html.cfv2 .woocommerce-message .button,html.cfv2 .woocommerce-info .button{background:var(--ink)!important;color:#fff!important;border-radius:var(--r)!important;font-weight:650!important;}
html.cfv2-cart .cart_totals td{text-align:right!important;}
html.cfv2-cart .coupon .button{white-space:nowrap;}
@media (min-width:901px){
  .cfv2-chips{flex-wrap:wrap;overflow:visible;}
}
@media (max-width:900px){
  .cfv2-chips{-webkit-mask-image:linear-gradient(90deg,#000 85%,transparent);mask-image:linear-gradient(90deg,#000 85%,transparent);padding-right:32px;}
}
@media (max-width:640px){
  .cfv2-bike .one{flex-wrap:nowrap;}
  .cfv2-bike .one p{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
  .cfv2-bike .one > a{display:none;}
}
/* your-bike bar */
.cfv2-bike{background:#fff;box-shadow:inset 0 -1px 0 var(--line);}
.cfv2-bike .w{display:flex;align-items:center;gap:8px 16px;flex-wrap:wrap;min-height:52px;padding-top:6px;padding-bottom:6px;}
.cfv2-bike p{margin:0;font-size:15px;color:var(--mute);}
.cfv2-bike p b{color:var(--ink);}
.cfv2-bike a,.cfv2-bike button{min-height:40px;display:inline-flex;align-items:center;padding:0 14px;border-radius:999px;font:inherit;font-size:14px;font-weight:600;cursor:pointer;text-decoration:none;}
.cfv2-bike a{background:var(--ink);color:#fff!important;}
.cfv2-bike button{background:transparent;border:0;box-shadow:inset 0 0 0 1px var(--line);color:var(--ink);}
.cfv2-bike button:hover{box-shadow:inset 0 0 0 1.5px var(--ink);}
.cfv2-bike button[aria-pressed="true"]{background:var(--ink);color:#fff;box-shadow:none;}
.cfv2-bike .opts{display:flex;gap:8px;flex-wrap:wrap;}
.cfv2 .fit.is-mine{display:flex;align-items:center;gap:4px;color:#17803D!important;font-weight:600;}
.cfv2 .fit.is-mine svg{width:15px;height:15px;fill:none;stroke:currentColor;stroke-width:2.5;flex:0 0 auto;}
#cfv2-home .gen.is-mine{box-shadow:0 0 0 3px var(--red);}
#cfv2-home .gen .tag{align-self:flex-start;margin-bottom:4px;padding:2px 8px;border-radius:999px;background:var(--red);color:#fff;font-size:12px;font-weight:700;}
html.cfv2-pdp .cfv2-p4{margin:-6px 0 14px!important;font-size:15px;color:var(--mute);}
html.cfv2-pdp .cfv2-fit.is-no{box-shadow:0 0 0 1.5px var(--red);}
html.cfv2-pdp .cfv2-fit.is-no .ic{flex:0 0 24px;width:24px;height:24px;border-radius:50%;background:var(--red);color:#fff;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:15px;}
.cfv2-warn{margin:0 0 14px;padding:12px 14px;border-radius:var(--r);background:#FDECEB;color:#7A0D07!important;font-size:14px;line-height:1.45;}
.cfv2-warn a{color:inherit!important;font-weight:700;}
/* product page: one buy button; description sits under the photos */
html.cfv2-pdp .summary > .ppc-button-wrapper,html.cfv2-pdp .summary > .ppcp-messages{display:none!important;}
html.cfv2-pdp div.product > .summary{grid-row:1 / span 2;}
html.cfv2-pdp div.product > .woocommerce-tabs{grid-column:1;margin-top:8px!important;}
/* cart: free-shipping box fills the space left of the totals */
html.cfv2-cart .cart-collaterals{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:24px;align-items:start;}
html.cfv2-cart .cart-collaterals .cart_totals{width:auto!important;float:none!important;grid-column:2;grid-row:1;}
html.cfv2-cart .cart-collaterals .cfv2-ship{grid-column:1;grid-row:1;margin:0;}
html.cfv2-cart .cart-collaterals::before,html.cfv2-cart .cart-collaterals::after{display:none!important;}
html.cfv2 #billing_company_field{display:none!important;}
/* fitment page is its own Elementor canvas: drop its header/footer, fix its colours */
body.page-template-elementor_canvas .elementor header.head,body.page-template-elementor_canvas .elementor footer.foot{display:none!important;}
body.page-template-elementor_canvas section.intro{padding-top:72px!important;padding-bottom:64px!important;min-height:0!important;}
body.page-template-elementor_canvas section.intro h1{color:#fff!important;}
body.page-template-elementor_canvas .form-card h2{color:#fff!important;}
body.page-template-elementor_canvas .cinfo .block > :first-child{color:var(--mute)!important;}
/* contact page: same type and colours as the rest of the store */
body.page-template-elementor_canvas section.intro{background:var(--night)!important;background-image:none!important;}
body.page-template-elementor_canvas section.intro .eyebrow{display:none!important;}
body.page-template-elementor_canvas section.intro h1{font-family:var(--disp)!important;font-size:clamp(40px,6vw,76px)!important;line-height:.95!important;font-weight:850!important;font-style:italic!important;font-stretch:118%;letter-spacing:-.025em!important;}
body.page-template-elementor_canvas section.intro p{color:var(--night-mute)!important;}
body.page-template-elementor_canvas .cinfo .k{font-family:var(--disp)!important;font-size:14px!important;font-weight:600!important;text-transform:none!important;letter-spacing:0!important;}
body.page-template-elementor_canvas .cinfo .v,body.page-template-elementor_canvas .cinfo .v a{font-family:var(--disp)!important;font-size:20px!important;font-weight:700!important;color:var(--ink)!important;}
body.page-template-elementor_canvas .cinfo .d{font-size:15px!important;color:var(--mute)!important;}
body.page-template-elementor_canvas .form-card{background:var(--night)!important;}
body.page-template-elementor_canvas .form-card h2{font-family:var(--disp)!important;font-style:italic;font-weight:800!important;font-stretch:112%;}
body.page-template-elementor_canvas .form-card .fsub{font-size:15px!important;color:var(--night-mute)!important;}
body.page-template-elementor_canvas .form-card label{font-size:14px!important;font-weight:600!important;text-transform:none!important;letter-spacing:0!important;color:var(--night-ink)!important;}
body.page-template-elementor_canvas .form-card input,body.page-template-elementor_canvas .form-card textarea{background:var(--night2)!important;font-size:16px!important;}
body.page-template-elementor_canvas .form-card ::placeholder{color:#8F939B!important;opacity:1;}
body.page-template-elementor_canvas .form-card .formnote{font-size:13px!important;color:var(--night-mute)!important;}
@media (max-width:640px){
  html.cfv2-cart table.cart tr.cart_item{display:grid!important;grid-template-columns:72px 1fr auto;grid-template-areas:"img name rm" "img qty sub";column-gap:14px;row-gap:8px;align-items:center;padding:14px!important;}
  html.cfv2-cart table.cart tr.cart_item td{display:block!important;padding:0!important;border:0!important;text-align:left!important;background:none!important;min-height:0!important;}
  html.cfv2-cart table.cart tr.cart_item td::before{display:none!important;}
  html.cfv2-cart table.cart td.product-thumbnail{grid-area:img;}
  html.cfv2-cart table.cart td.product-thumbnail img{width:72px!important;height:72px!important;}
  html.cfv2-cart table.cart td.product-name{grid-area:name;font-weight:650;}
  html.cfv2-cart table.cart td.product-remove{grid-area:rm;}
  html.cfv2-cart table.cart tr.cart_item td.product-price{display:none!important;}
  html.cfv2-cart table.cart td.product-quantity{grid-area:qty;}
  html.cfv2-cart table.cart td.product-quantity .quantity{margin:0!important;}
  html.cfv2-cart table.cart td.product-subtotal{grid-area:sub;font-weight:700;text-align:right!important;}
}
html.cfv2 .woocommerce-info,html.cfv2 .woocommerce-message,html.cfv2 .woocommerce-error,html.cfv2 .wc-block-components-notice-banner{background:#fff!important;color:var(--ink)!important;border:0!important;border-left:4px solid var(--ink)!important;border-radius:var(--r)!important;box-shadow:0 0 0 1px var(--line);}
html.cfv2 .woocommerce-error,html.cfv2 .wc-block-components-notice-banner.is-error{border-left-color:var(--red)!important;}
html.cfv2 .woocommerce-info::before,html.cfv2 .woocommerce-message::before{color:var(--ink)!important;}
html.cfv2 .return-to-shop .button{background:var(--red)!important;color:#fff!important;border:0!important;border-radius:var(--r)!important;min-height:48px;display:inline-flex!important;align-items:center;padding:0 24px!important;font-weight:700!important;}
html.cfv2-pdp .summary > .StripeElement,html.cfv2-pdp .summary > .single-product-category{display:none!important;}
html.cfv2 #cfv2-home .sec h2,html.cfv2 .cfv2-more h2,html.cfv2 .cfv2-drawer h2,html.cfv2 .cfv2-drawer h3{color:var(--ink)!important;}
html.cfv2 .cfv2-card,html.cfv2 .cfv2-card *{text-align:left!important;}
html.cfv2 .cfv2-card .ct,html.cfv2 .cfv2-card > div{background:#fff;}
#cfv2-home .gen .plate,.cfv2-card .plate{position:relative;overflow:hidden;}
#cfv2-home .gen .plate img,.cfv2-card .plate img{position:absolute;inset:0;margin:auto;width:84%!important;height:84%!important;max-width:none;object-fit:contain!important;}
#cfv2-home,.cfv2-drawer,.cfv2-head,.cfv2-foot,.cfv2-related,.cfv2-cartx{text-align:left;}
html.cfv2 .cfv2-drawer,html.cfv2 .cfv2-drawer h2,html.cfv2 .cfv2-drawer h3,html.cfv2 .cfv2-drawer p,html.cfv2 .cfv2-drawer b,html.cfv2 .cfv2-drawer span{color:var(--ink);}
html.cfv2-cart #secondary,html.cfv2-checkout #secondary,html.cfv2 .woocommerce-cart #secondary,html.cfv2 .woocommerce-checkout #secondary,body.woocommerce-cart #secondary,body.woocommerce-checkout #secondary,body.woocommerce-account #secondary{display:none!important;}
body.woocommerce-cart #primary,body.woocommerce-checkout #primary,body.woocommerce-account #primary{width:100%!important;float:none!important;}
html.cfv2 h1,html.cfv2 h2,html.cfv2 h3,html.cfv2 .product_title{font-family:var(--disp)!important;color:var(--ink);text-transform:none;letter-spacing:-.01em;}
html.cfv2 :focus-visible{outline:2px solid var(--red)!important;outline-offset:2px;}
html.cfv2.cfv2-lock{overflow:hidden;}
.cfv2 .w{max-width:1320px;margin:0 auto;padding:0 var(--g);}

/* hide the theme chrome this file replaces */
html.cfv2 #masthead,html.cfv2 .site-header,html.cfv2 .ast-mobile-header-wrap,html.cfv2 footer.site-footer,html.cfv2 .site-footer,html.cfv2 .ast-above-header-wrap{display:none!important;}
html.cfv2-home [data-elementor-type="wp-page"],html.cfv2-home .entry-header{display:none!important;}
html.cfv2-home #content > .ast-container{display:block!important;max-width:none!important;padding:0!important;}
html.cfv2-home #content{padding:0!important;}

/* announcement + header */
.cfv2-ann{background:var(--night2);color:#fff;text-align:center;font-size:14px;line-height:1.4;padding:9px var(--g);}
.cfv2-ann span{color:var(--night-mute);margin-left:10px;}
.cfv2-ann b{font-weight:800;margin-right:6px;}
.cfv2-head{background:var(--night);color:var(--night-ink);position:sticky;top:0;z-index:900;border-bottom:1px solid #000;}
.cfv2-head .w{display:flex;align-items:center;gap:28px;min-height:68px;}
.cfv2-head .logo img{height:30px;width:auto;display:block;}
.cfv2-head .main{display:flex;gap:4px 26px;margin-left:auto;font-size:15px;font-weight:500;}
.cfv2-head .main a,.cfv2-head .menu a{color:var(--night-ink);text-decoration:none;min-height:44px;display:flex;align-items:center;}
.cfv2-head .main a:hover,.cfv2-head .main a[aria-current]{color:#fff;text-decoration:underline;text-underline-offset:7px;text-decoration-thickness:2px;text-decoration-color:var(--red);}
.cfv2-head .cart{display:flex;align-items:center;gap:8px;min-height:44px;padding:0 14px;border:1px solid #3A3D44;border-radius:999px;color:#fff;text-decoration:none;font-weight:600;font-size:15px;font-variant-numeric:tabular-nums;position:relative;}
.cfv2-head .cart:hover{border-color:#fff;}
.cfv2-head svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;}
.cfv2-count{background:var(--red);color:#fff;font-size:12px;font-weight:700;min-width:20px;height:20px;border-radius:10px;display:inline-flex;align-items:center;justify-content:center;padding:0 5px;}
.cfv2-count[hidden]{display:none;}
.cfv2-head .burger{display:none;background:none;border:0;color:#fff;width:44px;height:44px;padding:0;align-items:center;justify-content:center;cursor:pointer;}
.cfv2-head .menu{background:var(--night);border-top:1px solid #2A2C31;padding:8px var(--g) 20px;}
.cfv2-head .menu[hidden]{display:none;}
.cfv2-head .menu .mh{margin:14px 0 2px;font-size:13px;color:var(--night-mute);}
.cfv2-head .menu a{font-size:17px;border-bottom:1px solid #26282D;}
.cfv2-head .menu a.mg{font-weight:600;}

/* buttons */
.cfv2-btn,.cfv2 .cfv2-add{display:inline-flex;align-items:center;justify-content:center;min-height:48px;padding:0 22px;background:var(--red);color:#fff!important;border:0;border-radius:var(--r);font-weight:700;font-size:16px;text-decoration:none;cursor:pointer;line-height:1.1;text-transform:none;letter-spacing:0;transition:background .15s;}
.cfv2-btn:hover,.cfv2 .cfv2-add:hover{background:var(--red2);}
.cfv2-btn.ghost{background:transparent;color:var(--ink)!important;box-shadow:inset 0 0 0 1.5px var(--ink);}
.cfv2-btn.ghost:hover{background:var(--ink);color:#fff!important;}
.cfv2 [aria-busy="true"].cfv2-add,.cfv2 button[aria-busy="true"]{opacity:.7;cursor:progress;}

/* product card - used everywhere */
.cfv2-card{display:flex;flex-direction:column;background:var(--plate);border-radius:var(--r);overflow:hidden;box-shadow:0 0 0 1px var(--line);transition:box-shadow .2s;}
.cfv2-card:hover{box-shadow:0 0 0 1px var(--ink);}
.cfv2-card .plate{display:block;aspect-ratio:1/1;background:#fff;padding:8%;}
.cfv2-card .plate img{width:100%;height:100%;object-fit:contain;display:block;transition:transform .35s cubic-bezier(.2,.7,.2,1);}
.cfv2-card:hover .plate img{transform:scale(1.04);}
.cfv2-card .meta{display:flex;flex-direction:column;gap:4px;padding:4px 16px 16px;flex:1;border-top:1px solid #F0F1F3;}
.cfv2-card h3{margin:10px 0 0;font-size:16px;line-height:1.3;font-weight:650;}
.cfv2-card h3 a{color:var(--ink);text-decoration:none;}
.cfv2-card h3 a:hover{text-decoration:underline;}
.cfv2-card .fit{margin:0;font-size:13.5px;color:var(--mute);}
.cfv2-card .buy{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:auto;padding-top:12px;flex-wrap:wrap;}
.cfv2-card .price{font-size:19px;font-weight:750;font-variant-numeric:tabular-nums;}
.cfv2-card .cfv2-add{min-height:44px;padding:0 16px;font-size:15px;}
.cfv2-card.is-small{flex-direction:row;}
.cfv2-card.is-small .plate{width:92px;flex:0 0 92px;padding:8px;}
.cfv2-card.is-small .meta{border-top:0;border-left:1px solid #F0F1F3;padding:4px 12px 12px;}
.cfv2-card.is-small h3{font-size:15px;margin-top:8px;}
.cfv2-card.is-small .price{font-size:16px;}
.cfv2-card.is-small .cfv2-add{min-height:40px;font-size:14px;padding:0 12px;}

/* homepage */
#cfv2-home{display:block;}
#cfv2-home .hero{background:var(--night);color:#fff;overflow:hidden;position:relative;padding:56px 0 64px;}
#cfv2-home .hero .w{position:relative;}
#cfv2-home .huge{position:absolute;right:calc(var(--g) * -1);top:-34px;margin:0;font-size:clamp(120px,19vw,300px);line-height:.8;font-weight:900;font-style:italic;font-stretch:125%;letter-spacing:-.03em;color:#1F2125;pointer-events:none;user-select:none;white-space:nowrap;}
#cfv2-home h1{position:relative;margin:0;max-width:15ch;font-size:clamp(40px,6vw,84px);line-height:.95;font-weight:850;font-style:italic;font-stretch:118%;letter-spacing:-.025em;color:#fff!important;}
#cfv2-home .lede{position:relative;margin:18px 0 32px;font-size:clamp(17px,1.6vw,20px);color:#C9CCD2;}
#cfv2-home .gens{position:relative;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px;}
#cfv2-home .gen{display:flex;flex-direction:column;background:#fff;color:var(--ink);text-decoration:none;border-radius:8px;overflow:hidden;transition:transform .2s cubic-bezier(.2,.7,.2,1),box-shadow .2s;}
#cfv2-home .gen:hover{transform:translateY(-3px);box-shadow:0 0 0 3px var(--red);}
#cfv2-home .gen .plate{display:block;aspect-ratio:16/10;padding:6% 10%;background:#fff;}
#cfv2-home .gen .plate img{width:100%;height:100%;object-fit:contain;display:block;}
#cfv2-home .gt{display:flex;flex-direction:column;gap:2px;padding:14px 18px 0;border-top:1px solid #EEF0F2;}
#cfv2-home .gt b{font-size:clamp(19px,1.8vw,23px);font-weight:800;font-style:italic;font-stretch:112%;letter-spacing:-.01em;}
#cfv2-home .gs{font-size:15px;color:var(--mute);font-variant-numeric:tabular-nums;}
#cfv2-home .go{margin:14px 18px 18px;min-height:48px;display:flex;align-items:center;justify-content:center;background:var(--red);color:#fff;border-radius:var(--r);font-weight:700;}
#cfv2-home .gen:hover .go{background:var(--red2);}
#cfv2-home .ask{position:relative;margin:22px 0 0;font-size:15px;color:var(--night-mute);}
#cfv2-home .ask a{color:#fff;}
#cfv2-home .sec{padding:64px 0 0;}
#cfv2-home .sh{display:flex;justify-content:space-between;align-items:baseline;gap:8px 24px;flex-wrap:wrap;margin-bottom:20px;}
#cfv2-home h2{margin:0;font-size:clamp(28px,3.2vw,40px);line-height:1;font-weight:850;font-style:italic;font-stretch:115%;letter-spacing:-.02em;}
#cfv2-home .sh a{color:var(--ink);font-weight:650;min-height:44px;display:inline-flex;align-items:center;}
#cfv2-home .grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px;}
#cfv2-home .grid[aria-busy]{min-height:480px;}
#cfv2-home .areas{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:12px;}
#cfv2-home .areas[aria-busy]{min-height:260px;}
#cfv2-home .area{display:grid;grid-template-columns:72px 1fr;grid-template-rows:auto auto;column-gap:14px;align-items:center;background:#fff;border-radius:var(--r);padding:10px 14px 10px 10px;color:var(--ink);text-decoration:none;box-shadow:0 0 0 1px var(--line);min-height:92px;}
#cfv2-home .area:hover{box-shadow:0 0 0 1px var(--ink);}
#cfv2-home .area .plate{grid-row:1 / 3;width:72px;height:72px;display:block;}
#cfv2-home .area .plate img{width:100%;height:100%;object-fit:contain;display:block;}
#cfv2-home .an{font-weight:650;font-size:15.5px;line-height:1.25;align-self:end;}
#cfv2-home .ac{font-size:14px;color:var(--mute);align-self:start;}
#cfv2-home .facts{margin-top:72px;background:#fff;border-top:1px solid var(--line);}
#cfv2-home .facts .w{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:24px 32px;padding-top:36px;padding-bottom:36px;}
#cfv2-home .facts p{margin:0;display:flex;gap:14px;font-size:15px;color:var(--mute);line-height:1.5;}
#cfv2-home .facts svg{flex:0 0 26px;width:26px;height:26px;fill:none;stroke:var(--red);stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round;margin-top:1px;}
#cfv2-home .facts b{display:block;color:var(--ink);font-size:16px;margin-bottom:2px;}
#cfv2-home .facts a{color:var(--ink);}

/* footer */
.cfv2-foot{background:var(--night);color:var(--night-mute);margin-top:0;font-size:15px;}
.cfv2-foot .w{display:grid;grid-template-columns:1.4fr 1fr 1fr 1.2fr;gap:32px;padding-top:48px;padding-bottom:32px;}
.cfv2-foot img{height:26px;width:auto;display:block;margin-bottom:14px;}
.cfv2-foot .fb p{margin:0;max-width:34ch;}
.cfv2-foot nav p,.cfv2-foot .pay p{margin:0 0 8px;color:#fff;font-weight:650;}
.cfv2-foot nav a{display:flex;align-items:center;min-height:36px;color:var(--night-mute);text-decoration:none;}
.cfv2-foot nav a:hover{color:#fff;text-decoration:underline;}
@media (max-width:900px){ .cfv2-foot nav a{min-height:44px;} .cfv2-head .logo{display:inline-flex;align-items:center;min-height:44px;} } /* v2.6: 44px tap targets on phones */
.cfv2-foot .copy{margin:0;padding:16px var(--g) 24px;max-width:1320px;margin-inline:auto;border-top:1px solid #2A2C31;font-size:14px;}

/* page shell for every Woo page */
html.cfv2 #content > .ast-container{max-width:1320px!important;width:100%!important;padding:0 var(--g)!important;margin:0 auto!important;}
html.cfv2 #primary{margin-top:28px!important;margin-bottom:64px!important;}
html.cfv2 .woocommerce-breadcrumb{font-size:14px!important;color:var(--mute)!important;margin-bottom:10px!important;}
html.cfv2 .woocommerce-breadcrumb a{color:var(--mute)!important;}
html.cfv2 .ast-separate-container .ast-article-single,html.cfv2 .ast-separate-container .ast-article-post,html.cfv2 .ast-separate-container #primary .ast-woocommerce-container{background:transparent!important;padding:0!important;}
html.cfv2 .entry-title,html.cfv2 .woocommerce-products-header__title{font-size:clamp(30px,4vw,48px)!important;line-height:1!important;font-weight:850!important;font-style:italic;font-stretch:115%;letter-spacing:-.02em;margin:0 0 18px!important;}
html.cfv2 .entry-content a{color:var(--ink);}

/* shop grid */
html.cfv2-shop #secondary{display:none!important;}
html.cfv2-shop #primary{width:100%!important;float:none!important;padding:0!important;}
html.cfv2-shop #content > .ast-container{display:block!important;}
.cfv2-chips{display:flex;gap:8px;overflow-x:auto;scrollbar-width:none;padding:2px 2px 4px;margin:0 0 10px;}
.cfv2-chips::-webkit-scrollbar{display:none;}
.cfv2-chips a{flex:0 0 auto;min-height:44px;display:flex;align-items:center;padding:0 16px;border-radius:999px;background:#fff;box-shadow:inset 0 0 0 1px var(--line);color:var(--ink)!important;text-decoration:none;font-weight:600;font-size:15px;white-space:nowrap;}
.cfv2-chips a:hover{box-shadow:inset 0 0 0 1.5px var(--ink);}
.cfv2-chips a[aria-current]{background:var(--ink);color:#fff!important;box-shadow:none;}
.cfv2-chips.is-area a{font-weight:500;font-size:14px;min-height:40px;background:transparent;}
.cfv2-chips.is-area{margin-bottom:22px;}
html.cfv2-shop .woocommerce-result-count{font-size:14px;color:var(--mute);margin:12px 0 18px!important;}
html.cfv2-shop .woocommerce-ordering{margin:4px 0 18px!important;}
html.cfv2-shop .woocommerce-ordering select{min-height:44px;border:1px solid var(--line);border-radius:var(--r);background:#fff;padding:0 36px 0 14px;font-size:15px;color:var(--ink);}
html.cfv2 ul.products{display:grid!important;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px!important;margin:0!important;padding:0!important;}
html.cfv2 ul.products::before,html.cfv2 ul.products::after{display:none!important;}
html.cfv2 ul.products li.product{width:auto!important;margin:0!important;float:none!important;padding:0!important;background:#fff;border-radius:var(--r);overflow:hidden;box-shadow:0 0 0 1px var(--line);display:flex!important;flex-direction:column;text-align:left!important;}
html.cfv2 ul.products li.product:hover{box-shadow:0 0 0 1px var(--ink);}
html.cfv2 ul.products li.product .astra-shop-thumbnail-wrap,html.cfv2 ul.products li.product > a:first-child{display:block;aspect-ratio:1/1;background:#fff;padding:8%;margin:0!important;}
html.cfv2 ul.products li.product img{width:100%!important;height:100%!important;object-fit:contain!important;margin:0!important;aspect-ratio:1/1;}
html.cfv2 ul.products li.product .astra-shop-summary-wrap{display:flex;flex-direction:column;gap:4px;padding:12px 16px 16px!important;flex:1;border-top:1px solid #F0F1F3;}
html.cfv2 ul.products li.product .ast-woo-product-category,html.cfv2 ul.products li.product .onsale,html.cfv2 ul.products li.product .ast-shop-product-out-of-stock{display:none!important;}
html.cfv2 ul.products li.product .woocommerce-loop-product__title{font-size:16px!important;line-height:1.3!important;font-weight:650!important;color:var(--ink)!important;margin:0!important;padding:0!important;}
html.cfv2 ul.products li.product .fit{margin:0;font-size:13.5px;color:var(--mute);}
html.cfv2 ul.products li.product .price{font-size:19px!important;font-weight:750!important;color:var(--ink)!important;margin:8px 0 10px!important;font-variant-numeric:tabular-nums;}
html.cfv2 ul.products li.product .button{margin-top:auto!important;min-height:44px;display:flex!important;align-items:center;justify-content:center;background:var(--red)!important;color:#fff!important;border-radius:var(--r)!important;font-weight:700!important;font-size:15px!important;padding:0 14px!important;width:100%;text-transform:none!important;letter-spacing:0!important;}
html.cfv2 ul.products li.product .button:hover{background:var(--red2)!important;}
html.cfv2 ul.products li.product .added_to_cart{display:none!important;}
html.cfv2 .woocommerce-pagination{margin-top:32px!important;}
html.cfv2 .woocommerce-pagination ul{border:0!important;display:flex!important;gap:8px;justify-content:center;}
html.cfv2 .woocommerce-pagination ul li{border:0!important;}
html.cfv2 .woocommerce-pagination a,html.cfv2 .woocommerce-pagination span{min-width:44px;min-height:44px;display:flex!important;align-items:center;justify-content:center;border-radius:var(--r);background:#fff!important;box-shadow:inset 0 0 0 1px var(--line);color:var(--ink)!important;font-weight:600;}
html.cfv2 .woocommerce-pagination .current{background:var(--ink)!important;color:#fff!important;box-shadow:none;}

/* product page */
html.cfv2-pdp #secondary{display:none!important;}
html.cfv2-pdp #primary{width:100%!important;float:none!important;}
html.cfv2-pdp div.product{display:grid!important;grid-template-columns:minmax(0,1.1fr) minmax(0,.9fr);gap:24px 56px;align-items:start;}
html.cfv2-pdp div.product > *{grid-column:1 / -1;}
html.cfv2-pdp div.product > .woocommerce-product-gallery{grid-column:1;width:100%!important;float:none!important;margin:0!important;}
html.cfv2-pdp div.product > .summary{grid-column:2;width:100%!important;float:none!important;margin:0!important;position:sticky;top:96px;}
html.cfv2-pdp div.product > .summary:has(.cfv2-kitbox){position:static;}
html.cfv2-pdp .woocommerce-product-gallery__wrapper{background:#fff;border-radius:8px;box-shadow:0 0 0 1px var(--line);overflow:hidden;}
html.cfv2-pdp .woocommerce-product-gallery__image img{width:100%!important;aspect-ratio:1/1;object-fit:contain!important;background:#fff;padding:6%;box-sizing:border-box;}
html.cfv2-pdp .flex-control-thumbs{display:grid!important;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px;margin-top:10px!important;}
html.cfv2-pdp .flex-control-thumbs li{width:auto!important;margin:0!important;float:none!important;}
html.cfv2-pdp .flex-control-thumbs img{aspect-ratio:1/1;object-fit:contain;background:#fff;border-radius:4px;box-shadow:0 0 0 1px var(--line);padding:6%;opacity:.85;}
html.cfv2-pdp .flex-control-thumbs img.flex-active,html.cfv2-pdp .flex-control-thumbs img:hover{opacity:1;box-shadow:0 0 0 2px var(--ink);}
html.cfv2-pdp .woocommerce-product-gallery__trigger{display:none!important;}
html.cfv2-pdp .summary .woocommerce-breadcrumb{margin-bottom:12px!important;}
html.cfv2-pdp .product_title{font-size:clamp(30px,3.6vw,46px)!important;line-height:1!important;font-weight:850!important;font-style:italic;font-stretch:115%;letter-spacing:-.02em;margin:0 0 14px!important;}
html.cfv2-pdp .summary p.price{font-size:30px!important;font-weight:750!important;color:var(--ink)!important;margin:0 0 16px!important;font-variant-numeric:tabular-nums;}
html.cfv2-pdp .summary .woocommerce-product-details__short-description{color:var(--mute);margin-bottom:18px;}
html.cfv2-pdp .summary .ast-single-product-category,html.cfv2-pdp .summary .ast-woo-product-category,html.cfv2-pdp .summary .product_meta,html.cfv2-pdp .summary .ast-product-subtitle{display:none!important;}
.cfv2-fit{display:flex;gap:12px;align-items:flex-start;background:#fff;border-radius:var(--r);box-shadow:0 0 0 1px var(--line);padding:14px 16px;margin:0 0 18px;}
.cfv2-fit svg{flex:0 0 24px;width:24px;height:24px;fill:none;stroke:#fff;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round;background:#1F7A3D;border-radius:50%;padding:4px;}
.cfv2-fit p{margin:0;font-size:14.5px;color:var(--mute);line-height:1.45;}
.cfv2-fit b{display:block;color:var(--ink);font-size:16px;}
.cfv2-fit a{color:var(--ink);}
html.cfv2-pdp form.cart{display:flex!important;gap:10px;align-items:stretch;flex-wrap:wrap;margin:0 0 14px!important;}
html.cfv2-pdp form.cart .quantity{margin:0!important;}
html.cfv2-pdp form.variations_form{display:block!important;}
html.cfv2-pdp form.variations_form .single_variation_wrap .woocommerce-variation-add-to-cart{display:flex;gap:10px;align-items:stretch;flex-wrap:wrap;}
html.cfv2-pdp table.variations select{min-height:48px;border-radius:12px;padding:0 14px;font-size:16px;width:100%;}
html.cfv2-pdp .woocommerce-variation-description p{margin:6px 0;font-weight:600;}
.cfv2-cw{margin:0 0 16px;border:1px solid #E4E4E7;border-radius:14px;padding:12px 16px;}
.cfv2-cw summary{cursor:pointer;font-weight:700;min-height:28px;}
.cfv2-cw p{margin:8px 0;font-size:15px;line-height:1.5;}
.cfv2-cw .cfv2-btn{display:inline-flex;margin-top:6px;}
html.cfv2-pdp form.cart .quantity input.qty{width:76px!important;min-height:56px;border:1px solid var(--line)!important;border-radius:var(--r)!important;background:#fff!important;color:var(--ink)!important;font-size:17px!important;text-align:center;}
html.cfv2-pdp form.cart .single_add_to_cart_button{flex:1 1 200px;min-height:56px;background:var(--red)!important;color:#fff!important;border-radius:var(--r)!important;font-size:18px!important;font-weight:750!important;text-transform:none!important;letter-spacing:0!important;padding:0 24px!important;}
html.cfv2-pdp form.cart .single_add_to_cart_button:hover{background:var(--red2)!important;}
.cfv2-points{list-style:none;margin:16px 0 0!important;padding:0!important;display:grid;gap:6px;}
.cfv2-points li{display:flex;gap:10px;align-items:center;font-size:15px;color:var(--mute);margin:0!important;}
.cfv2-points svg{width:20px;height:20px;flex:0 0 20px;fill:none;stroke:var(--ink);stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round;}
html.cfv2-pdp .woocommerce-tabs{margin-top:40px!important;padding-top:0!important;border:0!important;}
html.cfv2-pdp .woocommerce-tabs ul.tabs{display:none!important;}
html.cfv2-pdp .woocommerce-tabs .panel{display:block!important;max-width:72ch;margin:0!important;padding:0!important;}
html.cfv2-pdp .woocommerce-tabs #tab-reviews,html.cfv2-pdp .woocommerce-tabs .woocommerce-Tabs-panel--reviews{display:none!important;}
html.cfv2-pdp .woocommerce-tabs h2{font-size:24px!important;font-weight:800!important;font-style:italic;font-stretch:112%;margin:0 0 10px!important;}
html.cfv2-pdp .related.products,html.cfv2-pdp .upsells.products{display:none!important;}
.cfv2-more{grid-column:1 / -1;margin-top:48px;}
.cfv2-more h2{margin:0;font-size:clamp(26px,3vw,36px);font-weight:850;font-style:italic;font-stretch:115%;letter-spacing:-.02em;}
.cfv2-more > p{margin:4px 0 18px;color:var(--mute);}
.cfv2-more .grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px;}
.cfv2-sticky{position:fixed;left:0;right:0;bottom:0;z-index:950;background:#fff;box-shadow:0 -1px 0 var(--line),0 -8px 24px rgba(20,21,24,.08);padding:10px var(--g) calc(10px + env(safe-area-inset-bottom,0px));display:none;align-items:center;gap:14px;transform:translateY(110%);transition:transform .25s cubic-bezier(.2,.7,.2,1);}
.cfv2-sticky.on{transform:none;}
.cfv2-sticky > div{flex:1;min-width:0;}
.cfv2-sticky p{margin:0;}
.cfv2-sticky .sn{font-size:14px;color:var(--mute);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
.cfv2-sticky .sp{font-size:18px;font-weight:750;font-variant-numeric:tabular-nums;}

/* drawer */
.cfv2-drawer[hidden]{display:none;}
.cfv2-drawer .scrim{position:fixed;inset:0;background:rgba(10,10,12,.5);z-index:1000;opacity:0;transition:opacity .2s;}
.cfv2-drawer .panel{position:fixed;top:0;right:0;bottom:0;width:min(440px,100%);background:var(--ground);z-index:1001;display:flex;flex-direction:column;transform:translateX(100%);transition:transform .25s cubic-bezier(.2,.7,.2,1);outline:none;}
.cfv2-drawer.open .scrim{opacity:1;}
.cfv2-drawer.open .panel{transform:none;}
.cfv2-drawer .dhead{display:flex;align-items:center;justify-content:space-between;padding:14px 20px;background:#fff;border-bottom:1px solid var(--line);}
.cfv2-drawer h2{margin:0;font-size:20px;font-weight:800;}
.cfv2-drawer .x{width:44px;height:44px;border:0;background:none;display:flex;align-items:center;justify-content:center;cursor:pointer;color:var(--ink);padding:0;}
.cfv2-drawer .x svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;}
.cfv2-drawer .dbody{overflow-y:auto;padding:18px 20px 28px;display:flex;flex-direction:column;gap:16px;}
.cfv2-drawer .line{display:grid;grid-template-columns:72px 1fr auto;gap:14px;align-items:center;background:#fff;border-radius:var(--r);padding:10px;box-shadow:0 0 0 1px var(--line);}
.cfv2-drawer .thumb{width:72px;height:72px;display:block;}
.cfv2-drawer .thumb img{width:100%;height:100%;object-fit:contain;}
.cfv2-drawer .line p{margin:0;}
.cfv2-drawer .nm{font-weight:650;line-height:1.3;}
.cfv2-drawer .qt{font-size:14px;color:var(--mute);}
.cfv2-drawer .pr{font-weight:750;font-variant-numeric:tabular-nums;}
.cfv2-drawer .sub{display:flex;justify-content:space-between;font-size:16px;}
.cfv2-drawer .sub b{font-size:19px;font-variant-numeric:tabular-nums;}
.ship p{margin:0 0 8px;font-size:14.5px;color:var(--mute);}
.ship b{color:var(--ink);}
.ship .bar{display:block;height:6px;border-radius:3px;background:#DCDEE2;overflow:hidden;}
.ship .bar i{display:block;height:100%;background:var(--red);border-radius:3px;}
.cfv2-drawer .acts{display:grid;gap:10px;}
.cfv2-drawer .acts .cfv2-btn{min-height:54px;font-size:17px;}
.cfv2-drawer .more h3{margin:8px 0 10px;font-size:17px;font-weight:800;}
.cfv2-drawer .mgrid{display:grid;gap:10px;}
.cfv2-drawer .mgrid[aria-busy]{min-height:200px;}

/* cart */
.cfv2-ship{background:#fff;border-radius:var(--r);box-shadow:0 0 0 1px var(--line);padding:16px 18px;margin-bottom:20px;}
html.cfv2-cart .woocommerce{display:block;}
html.cfv2-cart table.shop_table{background:#fff;border-radius:var(--r)!important;border:0!important;box-shadow:0 0 0 1px var(--line);overflow:hidden;border-collapse:separate!important;}
html.cfv2-cart table.shop_table th{background:#fff!important;color:var(--mute)!important;font-size:13.5px!important;font-weight:600!important;border-color:#EEF0F2!important;}
html.cfv2-cart table.shop_table td{background:#fff!important;color:var(--ink)!important;border-color:#EEF0F2!important;}
html.cfv2-cart table.shop_table td.product-name a{color:var(--ink)!important;font-weight:650;text-decoration:none;}
html.cfv2-cart table.shop_table img{width:84px!important;height:84px!important;object-fit:contain;background:#fff;}
html.cfv2-cart table.shop_table input.qty{width:70px;min-height:44px;border:1px solid var(--line)!important;border-radius:var(--r);background:#fff!important;color:var(--ink)!important;}
html.cfv2-cart .coupon input.input-text{min-height:44px!important;border:1px solid var(--line)!important;border-radius:var(--r)!important;background:#fff!important;color:var(--ink)!important;width:180px!important;}
html.cfv2-cart table.shop_table button.button,html.cfv2-cart .coupon .button{min-height:44px;background:#fff!important;color:var(--ink)!important;box-shadow:inset 0 0 0 1.5px var(--ink);border-radius:var(--r)!important;font-weight:650!important;text-transform:none!important;letter-spacing:0!important;opacity:1!important;}
html.cfv2-cart .cart-collaterals .cart_totals{background:#fff;border-radius:var(--r);box-shadow:0 0 0 1px var(--line);padding:20px!important;}
html.cfv2-cart .cart_totals h2{font-size:22px!important;font-weight:800!important;margin:0 0 8px!important;padding:0!important;background:none!important;color:var(--ink)!important;}
html.cfv2-cart .cart_totals table.shop_table{box-shadow:none;}
html.cfv2-cart .cart_totals th,html.cfv2-cart .cart_totals td{color:var(--ink)!important;}
html.cfv2-cart .wc-proceed-to-checkout .checkout-button{min-height:56px;display:flex!important;align-items:center;justify-content:center;background:var(--red)!important;color:#fff!important;font-size:18px!important;font-weight:750!important;border-radius:var(--r)!important;text-transform:none!important;letter-spacing:0!important;}
html.cfv2-cart .wc-proceed-to-checkout .checkout-button:hover{background:var(--red2)!important;}
html.cfv2-cart .cross-sells{display:none!important;}
html.cfv2-cart .woocommerce-message{background:#fff!important;color:var(--ink)!important;border-top-color:#1F7A3D!important;}
html.cfv2-cart .woocommerce-message .button{display:none!important;}

/* checkout - light, labelled, white fields */
html.cfv2 .woocommerce-checkout h3,html.cfv2 #order_review_heading{font-size:22px!important;font-weight:800!important;color:var(--ink)!important;margin:0 0 14px!important;}
html.cfv2 .woocommerce form .form-row label,html.cfv2 .woocommerce-checkout label{color:var(--ink)!important;font-size:14.5px!important;font-weight:600!important;opacity:1!important;}
html.cfv2 .woocommerce form .form-row .required{color:var(--red)!important;}
html.cfv2 .woocommerce form .form-row input.input-text,html.cfv2 .woocommerce form .form-row textarea,html.cfv2 .woocommerce form .form-row select,html.cfv2 .select2-container--default .select2-selection--single{background:#fff!important;color:var(--ink)!important;border:1px solid #C5C8CE!important;border-radius:var(--r)!important;min-height:50px!important;font-size:16px!important;box-shadow:none!important;}
html.cfv2 .woocommerce form .form-row input.input-text:focus,html.cfv2 .woocommerce form .form-row select:focus{border-color:var(--ink)!important;}
html.cfv2 .select2-container--default .select2-selection--single .select2-selection__rendered{color:var(--ink)!important;line-height:48px!important;padding-left:14px!important;}
html.cfv2 .select2-container--default .select2-selection--single .select2-selection__arrow{height:48px!important;}
html.cfv2 .woocommerce form .form-row input::placeholder{color:#8A8E96!important;opacity:1;}
html.cfv2 .woocommerce-checkout .woocommerce-additional-fields{display:none!important;}
html.cfv2 .woocommerce-checkout #customer_details{background:#fff;border-radius:8px;box-shadow:0 0 0 1px var(--line);padding:24px!important;}
html.cfv2 .woocommerce-checkout #order_review,html.cfv2 .woocommerce-checkout #order_review_heading{background:#fff!important;color:var(--ink)!important;}
html.cfv2 .woocommerce-checkout #order_review{border-radius:0 0 8px 8px;box-shadow:0 0 0 1px var(--line);padding:0 24px 24px!important;}
html.cfv2 .woocommerce-checkout #order_review_heading{border-radius:8px 8px 0 0;box-shadow:0 0 0 1px var(--line);padding:20px 24px 4px!important;margin:0!important;border:0!important;}
html.cfv2 .woocommerce-checkout-review-order-table,html.cfv2 .woocommerce-checkout-review-order-table th,html.cfv2 .woocommerce-checkout-review-order-table td{background:#fff!important;color:var(--ink)!important;border-color:#EEF0F2!important;}
html.cfv2 .woocommerce-checkout-review-order-table .order-total th,html.cfv2 .woocommerce-checkout-review-order-table .order-total td{font-size:19px!important;font-weight:800!important;}
html.cfv2 #payment{background:#fff!important;border-radius:0!important;color:var(--ink)!important;}
html.cfv2 #payment ul.payment_methods{border-color:#EEF0F2!important;padding:12px 0!important;}
html.cfv2 #payment ul.payment_methods li{color:var(--ink)!important;}
html.cfv2 #payment ul.payment_methods li label{color:var(--ink)!important;}
html.cfv2 #payment div.payment_box{background:#F5F6F8!important;color:var(--ink)!important;border-radius:var(--r);}
html.cfv2 #payment div.payment_box::before{border-bottom-color:#F5F6F8!important;}
html.cfv2 .woocommerce-privacy-policy-text,html.cfv2 .woocommerce-terms-and-conditions-wrapper,html.cfv2 .woocommerce-terms-and-conditions-wrapper *{color:var(--mute)!important;}
html.cfv2 .woocommerce-terms-and-conditions-wrapper a{color:var(--ink)!important;}
html.cfv2 #place_order{width:100%;min-height:58px;background:var(--red)!important;color:#fff!important;font-size:18px!important;font-weight:750!important;border-radius:var(--r)!important;text-transform:none!important;letter-spacing:0!important;}
html.cfv2 #place_order:hover{background:var(--red2)!important;}
html.cfv2 .woocommerce-form-coupon-toggle .woocommerce-info{background:#fff!important;color:var(--ink)!important;border-top-color:var(--ink)!important;}
html.cfv2 .woocommerce-form-coupon-toggle .woocommerce-info a{color:var(--ink)!important;}

/* --- tablet --- */
@media (max-width:1100px){
  .cfv2-head .main{gap:4px 18px;font-size:14.5px;}
  #cfv2-home .areas{grid-template-columns:repeat(3,minmax(0,1fr));}
  html.cfv2 ul.products,#cfv2-home .grid,.cfv2-more .grid{grid-template-columns:repeat(3,minmax(0,1fr));}
  #cfv2-home .facts .w{grid-template-columns:repeat(2,minmax(0,1fr));}
  .cfv2-foot .w{grid-template-columns:1fr 1fr;}
}
@media (max-width:900px){
  .cfv2-head .main{display:none;}
  .cfv2-head .cart{margin-left:auto;}
  .cfv2-head .burger{display:flex;}
  html.cfv2-pdp div.product{grid-template-columns:1fr;}
  html.cfv2-pdp div.product > .woocommerce-product-gallery,html.cfv2-pdp div.product > .summary{grid-column:1;position:static;}
  html.cfv2-pdp div.product > .summary{grid-row:auto;}
  html.cfv2-cart .cart-collaterals{grid-template-columns:1fr;}
  html.cfv2-cart .cart-collaterals .cart_totals,html.cfv2-cart .cart-collaterals .cfv2-ship{grid-column:1;grid-row:auto;}
  .cfv2-sticky{display:flex;}
}
/* --- phone --- */
@media (max-width:640px){
  html.cfv2 body{font-size:16px;}
  .cfv2-ann{font-size:13px;padding:8px 16px;}
  .cfv2-ann span{display:block;margin:2px 0 0;}
  .cfv2-head .w{min-height:60px;gap:10px;}
  .cfv2-head .logo img{height:26px;}
  .cfv2-head .cart{padding:0 12px;gap:6px;}
  .cfv2-head .cart .cfv2-ctotal{display:none;}
  #cfv2-home .hero{padding:32px 0 36px;}
  #cfv2-home .huge{top:-14px;font-size:120px;}
  #cfv2-home .lede{margin:12px 0 20px;}
  #cfv2-home .gens{grid-template-columns:1fr;gap:10px;}
  #cfv2-home .gen{display:grid;grid-template-columns:118px 1fr;grid-template-rows:auto auto;}
  #cfv2-home .gen .plate{grid-row:1 / 3;aspect-ratio:auto;height:100%;min-height:118px;padding:10px;border-right:1px solid #EEF0F2;}
  #cfv2-home .gt{border-top:0;padding:12px 14px 0;}
  #cfv2-home .gt b{font-size:19px;}
  #cfv2-home .gs{font-size:14px;}
  #cfv2-home .go{margin:10px 14px 12px;min-height:44px;font-size:15px;}
  #cfv2-home .sec{padding-top:44px;}
  #cfv2-home .sh{margin-bottom:14px;}
  html.cfv2 ul.products,#cfv2-home .grid,.cfv2-more .grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px!important;}
  #cfv2-home .areas{grid-template-columns:1fr 1fr;gap:8px;}
  #cfv2-home .area{grid-template-columns:52px 1fr;column-gap:10px;padding:8px 10px 8px 8px;min-height:72px;}
  #cfv2-home .area .plate{width:52px;height:52px;}
  #cfv2-home .an{font-size:14.5px;}
  #cfv2-home .ac{font-size:13px;}
  #cfv2-home .facts{margin-top:48px;}
  #cfv2-home .facts .w{grid-template-columns:1fr;gap:18px;padding-top:28px;padding-bottom:28px;}
  .cfv2-card .meta,html.cfv2 ul.products li.product .astra-shop-summary-wrap{padding:10px 12px 12px!important;}
  .cfv2-card h3,html.cfv2 ul.products li.product .woocommerce-loop-product__title{font-size:15px!important;}
  .cfv2-card .fit,html.cfv2 ul.products li.product .fit{font-size:13px;}
  .cfv2-card .price,html.cfv2 ul.products li.product .price{font-size:17px!important;}
  .cfv2-card .buy{flex-direction:column;align-items:stretch;gap:8px;}
  .cfv2-card .cfv2-add{width:100%;}
  .cfv2-card.is-small .buy{flex-direction:row;align-items:center;}
  .cfv2-card.is-small .cfv2-add{width:auto;}
  .cfv2-foot .w{grid-template-columns:1fr;gap:24px;padding-top:36px;}
  .cfv2-drawer .panel{top:auto;height:min(88vh,760px);width:100%;border-radius:14px 14px 0 0;transform:translateY(100%);}
  html.cfv2-pdp .product_title{font-size:30px!important;}
  html.cfv2-pdp .summary p.price{font-size:26px!important;}
  html.cfv2 .woocommerce-checkout #customer_details,html.cfv2 .woocommerce-checkout #order_review{padding-left:16px!important;padding-right:16px!important;}
  html.cfv2 .woocommerce-checkout #order_review_heading{padding-left:16px!important;}
  html.cfv2-cart .coupon input.input-text{width:100%!important;}
}
/* v2.5: pay-in-4 on cards */
.cfv2-card .p4{margin:2px 0 0;font-size:13px;color:var(--mute);font-variant-numeric:tabular-nums;}
/* v2.5: header search */
.cfv2-head .srch{display:inline-flex;align-items:center;justify-content:center;width:44px;height:44px;margin-left:auto;border:1px solid #3A3D44;border-radius:999px;background:transparent;color:#fff;cursor:pointer;padding:0;}
.cfv2-head .srch:hover{border-color:#fff;}
.cfv2-head .srch svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;}
.cfv2-head .srch + .cart{margin-left:10px!important;}
/* v2.5: cart count pops when something is added */
@keyframes cfv2pop{0%{transform:scale(1)}40%{transform:scale(1.45)}100%{transform:scale(1)}}
.cfv2-count.pop{animation:cfv2pop .38s cubic-bezier(.2,.7,.2,1);}
/* v2.5: phone tab bar */
.cfv2-tabs{display:none;}
@media (max-width:900px){
  .cfv2-tabs{display:grid;grid-template-columns:repeat(4,1fr);position:fixed;left:0;right:0;bottom:0;z-index:940;background:var(--night);border-top:1px solid #000;padding:0 0 env(safe-area-inset-bottom,0px);transition:transform .22s cubic-bezier(.2,.7,.2,1);}
  .cfv2-tabs a,.cfv2-tabs button{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;min-height:58px;padding:6px 2px;background:none;border:0;color:var(--night-mute)!important;text-decoration:none;font:inherit;font-size:12px;font-weight:600;cursor:pointer;touch-action:manipulation;}
  .cfv2-tabs [aria-current]{color:#fff!important;}
  .cfv2-tabs a:active,.cfv2-tabs button:active{color:#fff!important;background:var(--night2);}
  .cfv2-tabs svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;}
  .cfv2-tabs span:not(.cfv2-count){max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
  .cfv2-tabs .cfv2-count{position:absolute;top:5px;left:calc(50% + 6px);min-width:18px;height:18px;font-size:11px;}
  html.cfv2-hastabs body{padding-bottom:calc(58px + env(safe-area-inset-bottom,0px))!important;}
  html.cfv2-stickyon .cfv2-tabs{transform:translateY(110%);}
  html.cfv2-hastabs #ast-scroll-top{bottom:76px!important;}
}
@media (max-width:640px){ .cfv2-head .srch{display:none;} }
/* v2.5: search + bike sheets */
.cfv2-search{position:fixed;inset:0;z-index:1100;}
.cfv2-search .scrim{position:absolute;inset:0;background:rgba(10,11,13,.55);opacity:0;transition:opacity .2s;}
.cfv2-search.open .scrim{opacity:1;}
.cfv2-search .sbox{position:absolute;left:50%;top:8vh;width:min(640px,calc(100% - 32px));max-height:80vh;display:flex;flex-direction:column;background:var(--ground);border-radius:12px;box-shadow:0 20px 60px rgba(0,0,0,.35);transform:translate(-50%,-12px);opacity:0;transition:transform .2s cubic-bezier(.2,.7,.2,1),opacity .2s;outline:none;overflow:hidden;}
.cfv2-search.open .sbox{transform:translate(-50%,0);opacity:1;}
.cfv2-search .shead{display:flex;align-items:center;gap:8px;padding:12px;background:#fff;border-bottom:1px solid var(--line);}
.cfv2-search .sf{flex:1;display:flex;align-items:center;gap:10px;min-height:48px;padding:0 12px;border:2px solid var(--ink);border-radius:var(--r);background:#fff;}
.cfv2-search .sf svg{width:20px;height:20px;fill:none;stroke:var(--mute);stroke-width:2;flex:0 0 auto;}
.cfv2-search .sf:focus-within{box-shadow:0 0 0 3px rgba(208,20,12,.25);}
html.cfv2 .cfv2-search .sf input:focus,html.cfv2 .cfv2-search .sf input:focus-visible{outline:none!important;}
.cfv2-search input{flex:1;min-width:0;border:0!important;outline:none!important;box-shadow:none!important;background:transparent!important;font:inherit;font-size:17px!important;color:var(--ink);padding:0!important;height:44px;}
.cfv2-search .x{width:44px;height:44px;flex:0 0 auto;border:0;background:none;color:var(--ink);cursor:pointer;padding:10px;}
.cfv2-search .x svg{width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:2;}
.cfv2-search .sres{overflow:auto;padding:8px 12px 16px;-webkit-overflow-scrolling:touch;}
.cfv2-search .sh{margin:6px 4px 8px;font-size:13px;font-weight:700;color:var(--mute);}
.cfv2-search .sr{display:flex;align-items:center;gap:12px;padding:8px;border-radius:var(--r);text-decoration:none;color:var(--ink)!important;}
.cfv2-search .sr:hover,.cfv2-search .sr:focus{background:#fff;outline:none;box-shadow:0 0 0 1px var(--line);}
.cfv2-search .sr img{width:56px;height:56px;object-fit:contain;background:#fff;border-radius:4px;box-shadow:0 0 0 1px #EEF0F2;padding:4px;box-sizing:border-box;flex:0 0 auto;}
.cfv2-search .sr span{flex:1;min-width:0;display:flex;flex-direction:column;}
.cfv2-search .sr b{font-weight:650;font-size:15.5px;line-height:1.3;}
.cfv2-search .sr i{font-style:normal;font-size:13px;color:var(--mute);}
.cfv2-search .sr i.is-mine{color:#17803D;font-weight:650;}
.cfv2-search .sr em{font-style:normal;font-weight:700;font-variant-numeric:tabular-nums;white-space:nowrap;}
.cfv2-search .none{padding:16px 4px;color:var(--mute);}
.cfv2-bikes .st{flex:1;margin:0 0 0 4px;font-size:18px;font-weight:800;}
.cfv2-bikes .opts{display:flex;flex-direction:column;gap:8px;padding:14px 12px 4px;}
.cfv2-bikes .opts a{display:flex;align-items:center;justify-content:space-between;min-height:56px;padding:0 16px;background:#fff;border-radius:var(--r);box-shadow:0 0 0 1px var(--line);color:var(--ink)!important;text-decoration:none;font-weight:700;font-size:17px;}
.cfv2-bikes .opts a[aria-current]{box-shadow:0 0 0 2px var(--ink);}
.cfv2-bikes .opts i{font-style:normal;font-size:13px;font-weight:650;color:#17803D;}
.cfv2-bikes .sn{margin:6px 16px 16px;font-size:14px;color:var(--mute);}
@media (max-width:640px){
  .cfv2-search .sbox{left:0;right:0;top:auto;bottom:0;width:100%;max-height:88vh;height:88vh;border-radius:14px 14px 0 0;transform:translateY(100%);opacity:1;padding-bottom:env(safe-area-inset-bottom,0px);}
  .cfv2-search.open .sbox{transform:none;}
  .cfv2-bikes .sbox{height:auto;}
}
/* v2.5: bike part finder */
.cfv2-finder{display:grid;grid-template-columns:minmax(220px,1fr) 2fr;align-items:center;gap:16px 32px;margin:0 0 24px;padding:20px 24px;background:var(--night);border-radius:8px;color:var(--night-ink);}
.cfv2-finder[hidden]{display:none;}
.cfv2-finder .ft{margin:0;font-size:20px;font-weight:800;font-style:italic;font-stretch:112%;line-height:1.25;color:#fff;}
.cfv2-finder .fo{margin:8px 0 0;min-height:1.5em;color:var(--night-mute);font-size:15px;}
.cfv2-finder .fo b{color:#fff;}
.cfv2-finder svg{width:100%;height:auto;display:block;}
.cfv2-finder .frame{fill:none;stroke:#3E424A;stroke-width:5;stroke-linecap:round;}
.cfv2-finder .frame .rim{stroke-width:2;stroke:#33363D;}
.cfv2-finder a path{fill:url(#cfv2-weave);stroke:#8A8F99;stroke-width:1.5;stroke-linejoin:round;transition:fill .15s;cursor:pointer;}
.cfv2-finder a:hover path,.cfv2-finder a:focus path{fill:var(--red);stroke:#fff;}
.cfv2-finder a:focus{outline:none;}
@media (max-width:700px){
  .cfv2-finder{grid-template-columns:1fr;padding:16px;}
  .cfv2-finder .ft{font-size:18px;}
}
/* v2.5: shared builds + checkout */
.cfv2-share{display:inline-flex;align-items:center;gap:8px;min-height:44px;margin:0 0 14px;padding:0 16px;border:1px solid var(--line);border-radius:999px;background:#fff;color:var(--ink);font:inherit;font-size:15px;font-weight:650;cursor:pointer;}
.cfv2-share:hover{border-color:var(--ink);}
.cfv2-share svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;}
.cfv2-build{margin:0 0 24px;max-width:640px;}
.cfv2-build li a{color:var(--ink)!important;}
html.cfv2 .woocommerce-checkout .form-row[hidden]{display:none!important;}
.cfv2-opt{display:block;margin:6px 0 0;padding:8px 0;min-height:44px;border:0!important;background:none!important;box-shadow:none!important;color:var(--ink);font:inherit;font-size:15px;font-weight:650;text-decoration:underline;cursor:pointer;clear:both;}
html.cfv2 .term-description a{color:var(--ink)!important;text-decoration:underline;font-weight:650;}
.term-description.is-below{margin:28px 0 0;padding-top:20px;border-top:1px solid var(--line);font-size:15px;color:var(--mute);}
html.cfv2 .woocommerce-terms-and-conditions-wrapper label.checkbox{display:flex!important;align-items:flex-start;gap:10px;min-height:44px;padding:10px 0;font-size:15.5px;line-height:1.45;color:var(--ink);cursor:pointer;}
html.cfv2 .woocommerce-terms-and-conditions-wrapper #terms{flex:none;width:22px;height:22px;margin:1px 0 0;accent-color:var(--ink);}
html.cfv2 .woocommerce-terms-and-conditions-checkbox-text a{color:var(--ink)!important;text-decoration:underline;font-weight:650;}
.cfv2-full{margin:32px 0 8px;}
.cfv2-full h2{margin:0 0 4px;font-size:26px;font-weight:800;font-style:italic;font-stretch:112%;}
.cfv2-full > p{margin:0 0 14px;color:var(--mute);font-size:15.5px;}
.cfv2-full .cfv2-kits{grid-template-columns:minmax(0,520px);}
.cfv2-kit details summary{min-height:44px;display:flex;align-items:center;cursor:pointer;font-size:15px;font-weight:650;color:var(--ink);}
.cfv2-kit details[open] summary{margin-bottom:4px;}
.cfv2-kit details summary{list-style:none;gap:8px;}
.cfv2-kit details summary::-webkit-details-marker{display:none;}
.cfv2-kit details summary::after{content:'+';font-size:20px;line-height:1;color:var(--mute);}
.cfv2-kit details[open] summary::after{content:'−';}
html.cfv2-pdp .woocommerce-product-gallery .flex-viewport,html.cfv2-pdp .woocommerce-product-gallery__wrapper{position:relative;}
.cfv2-sheen{position:absolute;inset:0;pointer-events:none;z-index:2;mix-blend-mode:overlay;opacity:.55;
  background:linear-gradient(105deg,transparent calc(var(--sx,50%) - 22%),rgba(255,255,255,.75) var(--sx,50%),transparent calc(var(--sx,50%) + 22%));}
@media (prefers-reduced-motion:reduce){
  .cfv2-sheen{display:none;}
  .cfv2-card .plate img,#cfv2-home .gen,.cfv2-drawer .panel,.cfv2-drawer .scrim,.cfv2-sticky,.cfv2-tabs,.cfv2-search .sbox,.cfv2-count.pop{transition:none!important;animation:none!important;}
  .cfv2-card:hover .plate img{transform:none;}
  #cfv2-home .gen:hover{transform:none;}
}
`;

  function css() {
    if (D.getElementById('cfv2-css')) return;
    var f = D.createElement('link');
    f.rel = 'stylesheet';
    f.href = 'https://fonts.googleapis.com/css2?family=Archivo:ital,wdth,wght@0,62..125,100..900;1,62..125,100..900&display=swap';
    (D.head || R).appendChild(f);
    var s = D.createElement('style');
    s.id = 'cfv2-css';
    s.textContent = CSS;
    (D.head || R).appendChild(s);
    // the old dark theme in Additional CSS fights every colour here; switch it off on this page only
    var old = D.getElementById('wp-custom-css');
    if (old) old.media = 'not all';
  }

  /* v2.10: the checkout terms box says what it is: every sale is final (Woo still requires the tick server-side) */
  function finalSaleTerms() {
    var t = $('.woocommerce-terms-and-conditions-checkbox-text');
    if (!t || t.getAttribute('data-cf')) return;
    var a = $('a.woocommerce-terms-and-conditions-link', t);
    t.setAttribute('data-cf', '1');
    t.innerHTML = 'I understand every sale is final, and I agree to the ' +
      (a ? '<a href="' + esc(a.getAttribute('href')) + '" class="woocommerce-terms-and-conditions-link" target="_blank">Final Sale policy</a>' : 'Final Sale policy') + '.';
  }
  function shortNames() {
    $$('.shop_table .product-name').forEach(function (td) {
      var t = $('a', td) || td;
      [].forEach.call(t.childNodes, function (n) {
        if (n.nodeType === 3 && /^\s*BMW\s+S1000RR\s+Carbon/i.test(n.nodeValue)) n.nodeValue = short(n.nodeValue) + ' ';
      });
    });
    $$('.woocommerce-message').forEach(function (m) {
      [].forEach.call(m.childNodes, function (n) {
        if (n.nodeType === 3) n.nodeValue = n.nodeValue.replace(/BMW\s+S1000RR\s+Carbon\s+Fib(?:er|re)\s+/gi, '');
      });
    });
  }

  /* ------------------------------------------------------------------ */
  /* v3.0 (2026-12-12): redesign v4 - photo homepage, BMW mega menu,      */
  /* tap-the-bike part map, stock-or-carbon slider. Off: ?cf_v3=off       */
  /* ------------------------------------------------------------------ */
  var V3 = (function () {
    try {
      var q = location.search;
      if (q.indexOf('cf_v3=off') > -1) sessionStorage.setItem('cf_v3', 'off');
      if (q.indexOf('cf_v3=on') > -1) sessionStorage.removeItem('cf_v3');
      return sessionStorage.getItem('cf_v3') !== 'off';
    } catch (e) { return true; }
  })();
  var UP = '/wp-content/uploads/2026/12/';
  var M4 = {
    hero: UP + 'cf4-hero-desktop.webp', heroPh: UP + 'cf4-hero-phone.webp', video: UP + 'cf4-hero.mp4',
    side: UP + 'cf4-side-carbon.webp', stock: UP + 'cf4-side-stock.webp', weave: UP + 'cf4-weave.webp',
    tail: UP + 'cf4-tail.webp', front: UP + 'cf4-front.webp', garage: UP + 'cf4-garage.webp',
    gen: { 's1000rr-2019-2022': UP + 'cf-real-s1000rr-2019-2022.webp', 's1000rr-2023-2024': UP + 'cf-real-s1000rr-2023-2024.webp', 's1000rr-2025': UP + 'cf-real-s1000rr-2025.webp' } // v3.6: real photos (Wikimedia Commons, CC BY-SA 4.0, credited under the year cards)
  };
  var ZONES = [
    ['front', 'Front', /fender|winglet|spoiler|windscreen|windshield|mirror|front fairing|intake|radiator|brake cool|dash|yoke|air damper/i, [80, 34]],
    ['tank', 'Tank', /tank|frame cover/i, [52, 25]],
    ['sides', 'Sides and belly', /side panel|belly/i, [62, 56]],
    ['engine', 'Engine covers', /alternator|clutch|starter|water pump|sprocket|engine/i, [47, 62]],
    ['tail', 'Tail', /tail|seat cowl|undertail|subframe|sub-frame|bi-posto/i, [20, 21]],
    ['chain', 'Wheel and chain', /hugger|chain|swing ?arm|heel/i, [23, 47]]
  ];
  function zoneOf(p) {
    var n = decode(p.name);
    for (var i = 0; i < ZONES.length; i++) if (ZONES[i][2].test(n)) return ZONES[i][0];
    return '';
  }
  function zl(z) { for (var i = 0; i < ZONES.length; i++) if (ZONES[i][0] === z) return ZONES[i]; return null; }
  var RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';

  /* header: "Shop by bike" opens a mega menu of year cards with photos */
  function mega4(head) {
    var nav = head && $('.main', head);
    if (!nav) return;
    $$('a', nav).forEach(function (a) { if (/\/product-category\/bmw\/s1000rr\//.test(a.getAttribute('href'))) a.remove(); });
    var btn = h('button', 'cf4-shopbtn', 'Shop by bike' + ICON.down);
    btn.type = 'button'; btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-controls', 'cf4-mega');
    nav.insertBefore(btn, nav.firstChild);
    var cards = function (cls) {
      return GENS.map(function (g) {
        return '<a class="' + cls + '" href="' + GEN_URL + g.slug + '/" data-gen4="' + g.slug + '">' + (g.to ? '' : '<span class="nw">New</span>') +
          '<img src="' + M4.gen[g.slug] + '" alt="BMW ' + esc(g.label) + '" width="1000" height="560" loading="lazy">' +
          '<span class="t"><b>' + esc(g.label.replace('S1000RR ', '')) + '</b><small data-cnt="' + g.slug + '">S1000RR</small></span></a>';
      }).join('');
    };
    var m = h('div', 'cf4-mega');
    m.id = 'cf4-mega'; m.hidden = true;
    m.innerHTML = '<div class="w"><div class="col"><p class="k">Make</p><span class="on">BMW</span><p class="k">Model</p><span class="on">S1000RR</span>' +
      '<a class="all" href="/shop/">All parts</a></div><div><p class="k">Pick your year</p><div class="yrs">' + cards('yc4') + '</div></div></div>';
    head.appendChild(m);
    function set(o) { m.hidden = !o; btn.setAttribute('aria-expanded', String(o)); }
    btn.addEventListener('click', function () { set(m.hidden); });
    D.addEventListener('click', function (e) { if (!m.hidden && !e.target.closest('.cf4-mega,.cf4-shopbtn')) set(false); });
    D.addEventListener('keydown', function (e) { if (e.key === 'Escape') set(false); });
    var menu = $('.menu', head);
    if (menu) {
      $$('a.mg', menu).forEach(function (a) { if (/\/product-category\/bmw\/s1000rr\//.test(a.getAttribute('href'))) a.remove(); });
      var mh = $('.mh', menu);
      var box = h('div', 'cf4-menuyrs', cards('yc4 sm'));
      if (mh) mh.parentNode.insertBefore(box, mh.nextSibling);
    }
    D.addEventListener('click', function (e) { var a = e.target.closest('[data-gen4]'); if (a) setBike(a.getAttribute('data-gen4')); });
    products().then(function (all) {
      $$('[data-cnt]').forEach(function (s) {
        var n = all.filter(function (p) { return slugsOf(p).indexOf(s.getAttribute('data-cnt')) > -1; }).length;
        if (n) s.textContent = n + ' carbon parts';
      });
    }).catch(function () {});
  }

  function home4() {
    var page = $('[data-elementor-type="wp-page"]');
    var host = $('#content') || (page && page.parentNode);
    if (!host || $('#cf4')) return;
    R.classList.add('cfv2-home', 'cf4-home');
    var root = h('main', null);
    root.id = 'cf4';
    var mq = '';
    for (var i = 0; i < 3; i++) mq += '<b>100% carbon fiber</b><i>/</i>S1000RR 2019 and newer<i>/</i><b>Fast US shipping</b><i>/</i>Free shipping over ' + money(FREESHIP).replace('.00', '') + '<i>/</i>Pay over time with Klarna, Affirm or Afterpay<i>/</i>';
    root.innerHTML =
      '<div class="fr hero" id="cf4-top">' +
        '<img class="poster" src="' + M4.hero + '" alt="Carbon fiber BMW S1000RR in a black studio" width="2000" height="1125" fetchpriority="high">' +
        '<img class="poster ph" src="' + M4.heroPh + '" alt="Carbon fiber BMW S1000RR, front three-quarter view" width="1100" height="1467">' +
        '<div class="light idle"></div>' +
        '<div class="hc"><h1><span>Dressed in</span> <span>carbon.</span></h1>' +
        '<p>Carbon fiber parts made for the BMW S1000RR, 2019 and newer, with fast shipping anywhere in the US. Pick your year and see every part that fits.</p>' +
        '<div class="btns"><a class="b1" href="#cf4-years">Shop your year</a><a class="b2" href="#cf4-where">See where it goes</a></div></div>' +
      '</div>' +
      '<div class="mq" aria-hidden="true"><div>' + mq + '</div></div>' +
      '<section id="cf4-years"><div class="sh"><h2 class="rv">Pick your S1000RR.</h2><p>Every part is matched to its year. Choose yours and the store only shows what fits.</p></div><div class="years">' +
        GENS.slice().reverse().map(function (g) { // v3.6: newest first (focus 2023+)
          return '<a class="yc" href="' + GEN_URL + g.slug + '/" data-gen4="' + g.slug + '">' + (g.to ? '' : '<span class="nw">New</span>') +
            '<span class="im"><img src="' + M4.gen[g.slug] + '" alt="BMW ' + esc(g.label) + '" width="1000" height="560" loading="lazy"></span>' +
            '<span class="t"><span><b>' + esc(g.label.replace('S1000RR ', '')) + '</b><small data-cnt4="' + g.slug + '">S1000RR</small></span><span class="go">' + ARROW + '</span></span></a>';
        }).join('') + '</div><p class="cr">Photos: <a href="https://commons.wikimedia.org/wiki/File:Clarkinternationalspeedway-californiasuperbikeschool-trackday-2025-bmw-s1000rr-7605.jpg" rel="noopener" target="_blank">Monkinvideos</a>, <a href="https://commons.wikimedia.org/wiki/File:BMW_MOTORRAD_S1000RR_at_50th_Tokyo_Motorcycle_Show_(2023).jpg" rel="noopener" target="_blank">Ohgud.kibn7ewyu2</a>, <a href="https://commons.wikimedia.org/wiki/File:2022_BMW_S1000RR.jpg" rel="noopener" target="_blank">Samihasib</a> / Wikimedia Commons, <a href="https://creativecommons.org/licenses/by-sa/4.0/" rel="noopener" target="_blank">CC BY-SA 4.0</a>, cropped.</p></section>' +
      '<section id="cf4-where"><div class="sh"><h2 class="rv">Tap the bike. Find the part.</h2><p>Each red point is an area with carbon parts for your bike. Tap one to see them.</p></div>' +
        '<div class="gp" role="group" aria-label="Your bike">' + GENS.map(function (g) { return '<button type="button" data-g4="' + g.slug + '">' + esc(g.label.replace('S1000RR ', '')) + '</button>'; }).join('') + '</div>' +
        '<div class="mw"><div class="mi" style="background-image:linear-gradient(100deg,rgba(14,14,16,.92),rgba(14,14,16,.8)),url(' + M4.weave + ')"><p class="mk">BMW</p><h3 class="mt">S1000RR</h3>' +
          '<dl><div><dt>Model years</dt><dd data-mi="y"></dd></div><div><dt>Carbon parts</dt><dd data-mi="n"></dd></div></dl>' +
          '<p class="md">Dry carbon parts that bolt on at the stock mounting points. Tap a red point on the bike to see the parts for that area.</p></div>' +
          '<div class="fr map"><img src="' + M4.side + '" alt="BMW S1000RR side view in carbon fiber" width="1600" height="895" loading="lazy"></div>' +
        '<div class="dw" role="dialog" aria-label="Parts for this area" aria-live="polite"><div class="dwh"><h3></h3><button type="button" class="dwx" aria-label="Close parts">&times;</button><span></span></div><div class="tabs" role="group" aria-label="Bike areas"></div><div class="reel" aria-busy="true"></div></div></div>' +
      '</section>' +
      '<section id="cf4-vs"><div class="sh"><h2 class="rv">Stock or carbon?</h2><p>Drag across the bike to see the same S1000RR before and after.</p></div>' +
        '<div class="fr cmp"><img src="' + M4.side + '" alt="S1000RR with carbon fiber bodywork" width="1600" height="895" loading="lazy"><div class="cb"><img src="' + M4.stock + '" alt="S1000RR with stock painted bodywork" width="1600" height="895" loading="lazy"></div>' +
        '<span class="hdl"></span><span class="lb l">Stock</span><span class="lb r">Carbon</span><input type="range" min="0" max="100" value="50" aria-label="Compare stock and carbon"></div></section>' +
      '<div class="fr macro"><img src="' + M4.weave + '" alt="Close-up of gloss twill carbon fiber weave" width="1800" height="1012" loading="lazy"><div class="c"><h2 class="rv">Real carbon. Every weave.</h2><p>Each part is 100% carbon fiber, made to replace the stock piece on your bike.</p></div></div>' +
      '<section id="cf4-picks"><div class="sh"><h2 class="rv">Big-impact parts.</h2><p>The pieces that change how the bike looks the most.</p></div><div class="grid" aria-busy="true"></div>' +
        '<div class="duo"><button type="button" class="dt" data-z4="tail"><img src="' + M4.tail + '" alt="Carbon fiber tail section and seat cowl" width="1100" height="1375" loading="lazy"><span class="c"><span><b>The tail</b><small data-zc="tail"></small></span><span class="go gw">' + ARROW + '</span></span></button>' +
        '<button type="button" class="dt" data-z4="front"><img src="' + M4.front + '" alt="Carbon fiber front fairing and winglets" width="1100" height="1375" loading="lazy"><span class="c"><span><b>The front</b><small data-zc="front"></small></span><span class="go gw">' + ARROW + '</span></span></button></div></section>' +
      '<section class="kits4" hidden><div class="sh"><h2>Buy it as a set.</h2><p>Parts for the same area of your bike, added to your cart in one tap. The set price is the parts added up.</p></div><div class="cfv2-kits"></div></section>' +
      '<div class="fr garage"><img src="' + M4.garage + '" alt="Carbon fiber superbike in a private garage at night" width="1800" height="1012" loading="lazy"><div class="c"><h2 class="rv">Build it your way.</h2>' +
        '<ul><li>Fast shipping within the US</li><li>Free shipping on orders over ' + money(FREESHIP).replace('.00', '') + '</li><li>Pay over time with Klarna, Affirm or Afterpay</li><li>Not sure of your year? <a href="/contact/">We confirm fit first</a>. Every sale is final.</li></ul>' +
        '<div class="btns"><a class="b1" href="#cf4-where">Start your build</a></div></div></div>';
    if (page) page.parentNode.insertBefore(root, page);
    else host.insertBefore(root, host.firstChild);

    // hero film: desktop only
    var hero = $('.hero', root);
    if (false) { // v3.4: hero film removed (Joaquin 12-14: 'the ai video too ai'); still photo only
      var v = D.createElement('video');
      v.muted = true; v.loop = true; v.playsInline = true; v.autoplay = true; v.preload = 'auto';
      v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.poster = M4.hero; v.src = M4.video;
      v.addEventListener('playing', function () { v.classList.add('on'); });
      hero.insertBefore(v, $('.light', hero));
    }
    var lt = $('.light', hero);
    hero.addEventListener('pointermove', function (e) {
      var r = hero.getBoundingClientRect(); lt.classList.remove('idle');
      lt.style.setProperty('--x', ((e.clientX - r.left) / r.width * 100) + '%');
      lt.style.setProperty('--y', ((e.clientY - r.top) / r.height * 100) + '%');
    });
    hero.addEventListener('pointerleave', function () { lt.classList.add('idle'); });

    // marquee + macro zoom follow the scroll
    var mqt = $('.mq div', root), mc = $('.macro', root), mi = $('img', mc), tick = false;
    if (!RM) addEventListener('scroll', function () {
      if (tick) return; tick = true;
      requestAnimationFrame(function () {
        tick = false;
        mqt.style.transform = 'translateX(' + (-(scrollY * .35) % (mqt.scrollWidth / 3)) + 'px)';
        var r = mc.getBoundingClientRect(), k = Math.min(1, Math.max(0, 1 - (r.top + r.height / 2) / innerHeight));
        mi.style.transform = 'scale(' + (1.2 - k * .2).toFixed(3) + ')';
      });
    }, { passive: true });

    // compare slider
    var cmp = $('.cmp', root), cr = $('input', cmp);
    function setP(v) { cmp.style.setProperty('--p', v + '%'); }
    cr.addEventListener('input', function () { setP(cr.value); });
    if (!RM && window.IntersectionObserver) {
      var once = new IntersectionObserver(function (en) {
        if (!en[0].isIntersecting) return; once.disconnect();
        var s = null;
        requestAnimationFrame(function a(ts) { s = s || ts; var k = (ts - s) / 1400, v = 50 + 30 * Math.sin(k * Math.PI * 2) * (1 - k); setP(v.toFixed(1)); cr.value = v; if (k < 1) requestAnimationFrame(a); else setP(50); });
      }, { threshold: .5 });
      once.observe(cmp);
    }

    // headings rise word by word
    $$('.rv', root).forEach(function (el) {
      el.innerHTML = el.textContent.split(' ').map(function (w, i) { return '<span class="w"><span style="transition-delay:' + (i * 70) + 'ms">' + esc(w) + '</span></span>'; }).join(' ');
    });
    if (window.IntersectionObserver && !RM) {
      var io = new IntersectionObserver(function (en) { en.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } }); }, { threshold: .3 });
      $$('.rv', root).forEach(function (el) { io.observe(el); });
    } else $$('.rv', root).forEach(function (el) { el.classList.add('in'); });

    var st = { g: (myBike() || genBySlug('s1000rr-2023-2024')).slug, z: 'front' };
    var map = $('.map', root), dw = $('.dw', root);
    products().then(function (all) {
      var byId = {};
      all.forEach(function (p) { byId[p.id] = p; p.__z = zoneOf(p); });
      var fits = function (g) { return all.filter(function (p) { return slugsOf(p).indexOf(g) > -1; }); };
      $$('[data-cnt4]', root).forEach(function (s) { var n = fits(s.getAttribute('data-cnt4')).length; if (n) s.textContent = n + ' carbon parts'; });
      function cnt() { var c = {}; fits(st.g).forEach(function (p) { if (p.__z) c[p.__z] = (c[p.__z] || 0) + 1; }); return c; }
      function draw() {
        var c = cnt();
        if (!c[st.z]) st.z = ZONES.filter(function (z) { return c[z[0]]; }).map(function (z) { return z[0]; })[0] || 'front';
        $$('[data-g4]', root).forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-g4') === st.g)); });
        $$('.hs', map).forEach(function (n) { n.remove(); });
        ZONES.forEach(function (z) {
          if (!c[z[0]]) return;
          var b = h('button', 'hs' + (z[0] === st.z ? ' on' : ''), '<i>' + z[1] + ' ' + c[z[0]] + '</i>');
          b.type = 'button'; b.setAttribute('data-z4', z[0]);
          b.style.left = z[3][0] + '%'; b.style.top = z[3][1] + '%';
          b.setAttribute('aria-label', z[1] + ', ' + c[z[0]] + ' parts');
          map.appendChild(b);
        });
        var gl = genBySlug(st.g).label, list = fits(st.g).filter(function (p) { return p.__z === st.z; });
        var my = $('[data-mi=y]', root), mn = $('[data-mi=n]', root);
        if (my) my.textContent = gl.replace('S1000RR ', '');
        if (mn) mn.textContent = fits(st.g).length;
        $('h3', dw).textContent = zl(st.z)[1];
        $('.dwh span', dw).textContent = list.length + ' parts fit your ' + gl;
        $('.tabs', dw).innerHTML = ZONES.map(function (z) { return '<button type="button" data-z4="' + z[0] + '" aria-pressed="' + (z[0] === st.z) + '">' + z[1] + ' ' + (c[z[0]] || 0) + '</button>'; }).join('');
        var reel = $('.reel', dw);
        reel.innerHTML = list.map(function (p) {
          var buy = p.is_purchasable && p.is_in_stock && p.type === 'simple';
          return '<div class="pc"><a href="' + esc(p.permalink) + '" class="pim"><img src="' + esc(imgOf(p)) + '" alt="' + esc(short(p.name)) + '" loading="lazy" width="300" height="300"></a>' +
            '<a class="pn" href="' + esc(p.permalink) + '">' + esc(short(p.name)) + '</a><div class="row"><span class="pr">' + money(priceOf(p)) + '</span>' +
            (buy ? '<button type="button" class="cfv2-add" data-id="' + p.id + '">Add</button>' : '<a class="cfv2-add" href="' + esc(p.permalink) + '">View</a>') + '</div></div>';
        }).join('');
        reel.removeAttribute('aria-busy');
        $$('[data-zc]', root).forEach(function (s) { s.textContent = (c[s.getAttribute('data-zc')] || 0) + ' parts for your bike'; });
      }
      draw();
      root.addEventListener('click', function (e) {
        var g = e.target.closest('[data-g4]');
        if (g) { st.g = g.getAttribute('data-g4'); setBike(st.g); draw(); return; }
        if (e.target.closest('.dwx')) { dw.classList.remove('open'); return; }
        var z = e.target.closest('[data-z4]');
        if (z) {
          st.z = z.getAttribute('data-z4'); draw();
          dw.classList.add('open'); $('.reel', dw).scrollTop = 0; // v3.6: parts pop out on the side (phone: bottom sheet)
          if (z.classList.contains('dt')) $('#cf4-where').scrollIntoView({ behavior: RM ? 'auto' : 'smooth' });
        }
      });
      D.addEventListener('keydown', function (e) { if (e.key === 'Escape') dw.classList.remove('open'); });

      // big-impact parts: same picks as before, for the visitor's bike when known
      var grid = $('.grid', root), bike = myBike();
      var picks = FEATURED.map(function (id) { return byId[id]; }).filter(Boolean);
      if (bike) {
        var ok = function (p) { return slugsOf(p).indexOf(bike.slug) > -1 && p.is_purchasable && p.is_in_stock; };
        picks = picks.filter(ok).concat(all.filter(function (p) { return ok(p) && FEATURED.indexOf(p.id) < 0; }).sort(function (a, b) { return priceOf(b) - priceOf(a); })).slice(0, 8);
      }
      picks.forEach(function (p) { grid.appendChild(card(p)); });
      grid.removeAttribute('aria-busy');

      var ks = bike ? [fullKit(bike.slug)].concat(kitsFor(bike.slug)) : GENS.reduce(function (acc, g) { return acc.concat(kitsFor(g.slug).slice(0, 2)); }, []);
      var kbox = $('.cfv2-kits', root);
      ks.slice(0, 6).forEach(function (k) { var parts = kitParts(k, byId); if (parts.length > 1) kbox.appendChild(kitCard(k, parts)); });
      if (kbox.children.length) $('.kits4', root).hidden = false;
    }).catch(function () {
      $('.reel', dw).innerHTML = '<p>Parts did not load. <a href="/shop/">Open the full parts list</a>.</p>';
    });

    // parts fly into the cart
    if (!RM) D.addEventListener('click', function (e) {
      var a = e.target.closest('#cf4 button.cfv2-add[data-id]');
      if (!a) return;
      var im = $('img', a.closest('.pc,.cfv2-card') || a);
      var cart = $('.cfv2-head .cart');
      if (!im || !cart) return;
      var r = im.getBoundingClientRect(), b = cart.getBoundingClientRect();
      var f = im.cloneNode(); f.className = 'cf4-fly';
      f.style.cssText = 'left:' + r.left + 'px;top:' + r.top + 'px;width:' + r.width + 'px;height:' + r.height + 'px';
      D.body.appendChild(f);
      requestAnimationFrame(function () { requestAnimationFrame(function () {
        f.style.transform = 'translate(' + (b.left + b.width / 2 - r.left - r.width / 2) + 'px,' + (b.top + b.height / 2 - r.top - r.height / 2) + 'px) scale(.08)';
        f.style.opacity = '.3';
      }); });
      setTimeout(function () { f.remove(); }, 750);
    }, true);
  }

  var CSS4 = `
html.cf4-home #cfv2-home{display:none!important;}
#cf4{display:block;padding:12px 12px 0;max-width:1440px;margin:0 auto;--r4:28px;}
#cf4 .fr{position:relative;border-radius:var(--r4);overflow:hidden;}
#cf4 h1,#cf4 h2,#cf4 h3{margin:0;line-height:1;font-stretch:125%;letter-spacing:-.02em;font-weight:800;font-style:normal;color:var(--ink)!important;text-transform:none;}
#cf4 .hero{height:min(62vh,600px);min-height:420px;background:#000;}
#cf4 .hero .poster,#cf4 .hero video{position:absolute;inset:0;width:100%!important;height:100%!important;max-width:none;object-fit:cover;}
#cf4 .hero .poster.ph{display:none;}
#cf4 .hero video{opacity:0;transition:opacity .6s;}
#cf4 .hero video.on{opacity:1;}
#cf4 .hero::after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,rgba(0,0,0,.72) 0%,rgba(0,0,0,.15) 55%,rgba(0,0,0,0) 75%),linear-gradient(180deg,rgba(0,0,0,.25) 0%,rgba(0,0,0,0) 30%,rgba(0,0,0,0) 55%,rgba(0,0,0,.6) 100%);pointer-events:none;}
#cf4 .light{position:absolute;inset:0;z-index:2;pointer-events:none;mix-blend-mode:screen;background:radial-gradient(420px 260px at var(--x,30%) var(--y,40%),rgba(255,255,255,.2),rgba(255,255,255,0) 70%);}
@property --x{syntax:'<percentage>';inherits:false;initial-value:30%}
#cf4 .light.idle{animation:cf4sweep 6s ease-in-out infinite;}
@keyframes cf4sweep{0%,100%{--x:20%}50%{--x:85%}}
#cf4 .hc{position:absolute;z-index:3;left:0;right:0;bottom:0;padding:0 44px 46px;}
#cf4 .hero h1{font-size:clamp(44px,6.2vw,96px);max-width:9ch;color:#fff!important;}
#cf4 .hero h1 span{display:inline-block;animation:cf4up .7s cubic-bezier(.2,.7,.2,1) both;}
#cf4 .hero h1 span+span{animation-delay:.12s;}
@keyframes cf4up{from{opacity:0;transform:translateY(30px)}}
#cf4 .hc p{max-width:420px;margin:18px 0 22px;font-size:17px;color:#E6E7E8;}
#cf4 .btns{display:flex;gap:10px;flex-wrap:wrap;}
#cf4 .b1,#cf4 .b2{border-radius:999px;min-height:52px;padding:0 24px;font-weight:800;font-size:15px;display:inline-flex;align-items:center;text-decoration:none;}
#cf4 .b1{background:var(--red);color:#fff!important;}
#cf4 .b1:hover{background:var(--red2);}
#cf4 .b2{background:rgba(255,255,255,.16);color:#fff!important;backdrop-filter:blur(8px);}
#cf4 .mq{overflow:hidden;white-space:nowrap;padding:22px 0 0;font-stretch:125%;font-weight:800;font-size:clamp(26px,4vw,52px);color:#C3C5CA;}
#cf4 .mq div{display:inline-block;will-change:transform;}
#cf4 .mq b{color:var(--ink);font-weight:800;}
#cf4 .mq i{color:var(--red);font-style:normal;margin:0 .35em;}
#cf4 section{margin:0;}
#cf4 .sh{display:flex;justify-content:space-between;align-items:flex-end;gap:20px;flex-wrap:wrap;padding:64px 14px 22px;}
#cf4 .sh h2{font-size:clamp(36px,5.4vw,76px);max-width:12ch;}
#cf4 .sh p{max-width:380px;color:var(--mute);margin:0;font-size:17px;}
#cf4 .rv .w{display:inline-block;overflow:hidden;vertical-align:top;padding:0 0 .12em;margin:0 0 -.12em;max-width:none;}
#cf4 .rv .w>span{display:inline-block;transform:translateY(105%);transition:transform .7s cubic-bezier(.2,.7,.2,1);}
#cf4 .rv.in .w>span{transform:none;}
#cf4 .years{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;}
#cf4 .cr{margin:10px 14px 0;font-size:12px;color:var(--mute);}#cf4 .cr a{color:inherit;}
#cf4 .yc{position:relative;display:block;border-radius:var(--r4);overflow:hidden;background:#fff;color:var(--ink);text-decoration:none;}
#cf4 .yc .im{display:block;overflow:hidden;background:#E4E2DE;}
#cf4 .yc img{display:block;width:100%;aspect-ratio:4/3;object-fit:cover;transition:transform .5s cubic-bezier(.2,.7,.2,1);}
#cf4 .yc:hover img{transform:scale(1.04);}
#cf4 .yc .t{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:16px 20px 18px;}
#cf4 .yc b{display:block;font-size:30px;font-weight:800;font-stretch:125%;letter-spacing:-.02em;line-height:1.05;}
#cf4 .yc small{display:block;color:var(--mute);font-size:15px;margin-top:4px;}
#cf4 .nw,.cf4-mega .nw,.cf4-menuyrs .nw{position:absolute;z-index:2;top:14px;left:14px;background:var(--red);color:#fff;font-size:12px;font-weight:800;border-radius:999px;padding:3px 10px;}
#cf4 .go{width:48px;height:48px;border-radius:999px;background:var(--ink);color:#fff;display:grid;place-items:center;flex:none;}
#cf4 .go svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round;}
#cf4 .go.gw{background:#fff;color:var(--ink);}
#cf4 .gp{display:flex;gap:8px;flex-wrap:wrap;padding:0 14px 14px;}
#cf4 .gp button,#cf4 .tabs button{flex:none;border:1.5px solid var(--line);background:#fff;color:var(--ink);border-radius:999px;min-height:44px;padding:0 18px;font-weight:700;font-size:15px;cursor:pointer;}
#cf4 .gp button[aria-pressed=true],#cf4 .tabs button[aria-pressed=true]{background:var(--ink);color:#fff;border-color:var(--ink);}
#cf4 .map{background:#DCDAD6;}
#cf4 .mw{display:grid;gap:12px;position:relative;}
#cf4 .dw{position:fixed;left:0;right:0;bottom:0;z-index:1001;margin:0;max-height:78vh;display:flex;flex-direction:column;border-radius:var(--r4) var(--r4) 0 0;box-shadow:0 -12px 40px rgba(0,0,0,.28);transform:translateY(105%);visibility:hidden;transition:transform .3s cubic-bezier(.2,.7,.2,1),visibility 0s .3s;}
#cf4 .dw.open{transform:none;visibility:visible;transition:transform .3s cubic-bezier(.2,.7,.2,1);}
#cf4 .dwh{position:relative;padding-right:52px;}
#cf4 .dwx{position:absolute;right:0;top:-4px;width:44px;height:44px;border-radius:999px;border:0;background:#F3F3F4;color:var(--ink);font-size:26px;line-height:1;cursor:pointer;}
#cf4 .dw .reel{flex-direction:column;overflow-x:hidden;overflow-y:auto;scroll-snap-type:none;min-height:0;flex:1;gap:10px;}
#cf4 .dw .pc{width:auto;display:grid;grid-template-columns:84px 1fr;grid-template-rows:auto auto;column-gap:12px;row-gap:6px;align-items:start;}
#cf4 .dw .pim{grid-row:1 / 3;}
#cf4 .dw .pc .row{margin-top:0;}
@media (min-width:1024px){
 #cf4 .dw{position:absolute;left:auto;right:16px;top:16px;bottom:16px;width:400px;max-height:none;border-radius:20px;box-shadow:0 18px 50px rgba(0,0,0,.35);transform:translateX(calc(100% + 24px));}
 #cf4 .dw .dwh h3{font-size:26px;}
}
#cf4 .mi{border-radius:var(--r4);background-color:#141416;background-size:cover;background-position:center;color:#fff;padding:24px 22px;}
#cf4 .mi .mk{margin:0 0 4px;color:#B9BCC2;font-weight:700;font-size:14px;}
#cf4 .mw .mi h3.mt{margin:0;color:#fff!important;font-size:34px;line-height:1.05;}
#cf4 .mi dl{display:flex;margin:18px 0 0;border-top:1px solid rgba(255,255,255,.16);border-bottom:1px solid rgba(255,255,255,.16);}
#cf4 .mi dl div{flex:1;padding:12px 0;}
#cf4 .mi dl div+div{border-left:1px solid rgba(255,255,255,.16);padding-left:18px;}
#cf4 .mi dt{color:#B9BCC2;font-size:13px;font-weight:700;}
#cf4 .mi dd{margin:4px 0 0;font-size:24px;font-weight:800;font-variant-numeric:tabular-nums;}
#cf4 .mi .md{margin:16px 0 0;color:#D5D7DB;font-size:15px;line-height:1.55;max-width:44ch;}
@media (min-width:1024px){
 #cf4 .mw{grid-template-columns:minmax(320px,36%) 1fr;gap:0;border-radius:var(--r4);overflow:hidden;background:#DCDAD6;}
 #cf4 .mi{border-radius:0;padding:36px 36px 32px;display:flex;flex-direction:column;justify-content:center;}
 #cf4 .mw .map{border-radius:0;align-self:center;}
}
@media (max-width:640px){#cf4 .mi .md{display:none;}#cf4 .mi{padding:18px 16px;}#cf4 .mw .mi h3.mt{font-size:28px;}#cf4 .mi .mk{display:none;}}
#cf4 .map>img,#cf4 .cmp img{display:block;width:100%!important;height:auto!important;max-width:none;aspect-ratio:1344/752;object-fit:cover;}
#cf4 .hs{position:absolute;transform:translate(-50%,-50%);width:46px;height:46px;border-radius:999px;border:0;background:transparent;padding:0;cursor:pointer;}
#cf4 .hs::before{content:"";position:absolute;inset:11px;border-radius:999px;background:var(--red);box-shadow:0 0 0 4px #fff;}
#cf4 .hs::after{content:"";position:absolute;inset:0;border-radius:999px;border:2px solid var(--red);animation:cf4ping 1.8s ease-out infinite;}
#cf4 .hs.on::before{background:#fff;box-shadow:0 0 0 6px var(--red);}
@keyframes cf4ping{0%{transform:scale(.5);opacity:1}100%{transform:scale(1.5);opacity:0}}
#cf4 .hs i{position:absolute;left:50%;top:-34px;transform:translateX(-50%);white-space:nowrap;background:var(--ink);color:#fff;font-style:normal;font-size:13px;font-weight:700;border-radius:999px;padding:4px 10px;pointer-events:none;}
#cf4 .dw{background:#fff;padding:22px 22px 18px;}
#cf4 .dwh{display:flex;justify-content:space-between;align-items:baseline;gap:12px;flex-wrap:wrap;}
#cf4 .dwh h3{font-size:34px;}
#cf4 .dwh span{color:var(--mute);}
#cf4 .tabs{display:flex;gap:8px;overflow-x:auto;padding:14px 0 4px;}
#cf4 .reel{display:flex;gap:12px;overflow-x:auto;scroll-snap-type:x mandatory;padding:12px 0 6px;min-height:200px;}
#cf4 .pc{flex:none;width:220px;scroll-snap-align:start;background:#F3F3F4;border-radius:20px;padding:10px;display:flex;flex-direction:column;gap:8px;}
#cf4 .pim{display:block;background:#fff;border-radius:14px;overflow:hidden;}
#cf4 .pim img{display:block;width:100%!important;height:auto!important;aspect-ratio:1;object-fit:contain;padding:8%;}
#cf4 .pn{font-size:15px;line-height:1.25;font-weight:700;color:var(--ink);text-decoration:none;}
#cf4 .pc .row{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:auto;}
#cf4 .pr{font-weight:800;font-variant-numeric:tabular-nums;}
#cf4 .pc .cfv2-add{border:0;background:var(--red);color:#fff;border-radius:999px;min-height:44px;padding:0 18px;font-weight:800;cursor:pointer;text-decoration:none;display:inline-flex;align-items:center;}
#cf4 .cmp{background:#DCDAD6;touch-action:pan-y;user-select:none;}
#cf4 .cb{position:absolute;inset:0;clip-path:inset(0 calc(100% - var(--p,50%)) 0 0);}
#cf4 .hdl{position:absolute;top:0;bottom:0;left:var(--p,50%);width:3px;background:#fff;transform:translateX(-50%);pointer-events:none;}
#cf4 .hdl::after{content:"";position:absolute;top:50%;left:50%;width:54px;height:54px;border-radius:999px;background:#fff url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M9 6l-5 6 5 6M15 6l5 6-5 6' fill='none' stroke='%23141518' stroke-width='2.4'/%3E%3C/svg%3E") center/26px no-repeat;transform:translate(-50%,-50%);box-shadow:0 8px 24px rgba(0,0,0,.25);}
#cf4 .cmp input{position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:ew-resize;margin:0;}
#cf4 .lb{position:absolute;top:18px;background:#fff;color:var(--ink);border-radius:999px;padding:6px 14px;font-weight:800;font-size:14px;pointer-events:none;}
#cf4 .lb.l{left:18px;}#cf4 .lb.r{right:18px;background:var(--ink);color:#fff;}
#cf4 .macro{height:min(78vh,720px);min-height:460px;margin-top:12px;background:#000;}
#cf4 .macro img,#cf4 .garage img{position:absolute;inset:0;width:100%!important;height:100%!important;max-width:none;object-fit:cover;transform:scale(1.2);}
#cf4 .garage img{transform:none;}
#cf4 .macro .c{position:absolute;inset:auto 0 0 0;padding:44px;background:linear-gradient(0deg,rgba(0,0,0,.75),rgba(0,0,0,0));}
#cf4 .macro h2,#cf4 .garage h2{color:#fff!important;font-size:clamp(42px,7vw,108px);max-width:10ch;}
#cf4 .macro p{max-width:460px;color:#D9DBDD;font-size:17px;margin:14px 0 0;}
#cf4 .grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;}
#cf4 .grid .cfv2-card{border-radius:22px;overflow:hidden;}
#cf4 .duo{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin-top:12px;}
#cf4 .dt{position:relative;display:block;border-radius:var(--r4);overflow:hidden;border:0;padding:0;background:#000;color:#fff;text-align:left;cursor:pointer;width:100%;}
#cf4 .dt img{display:block;width:100%!important;height:auto!important;max-width:none;aspect-ratio:4/5;object-fit:cover;transition:transform .6s cubic-bezier(.2,.7,.2,1);}
#cf4 .dt:hover img{transform:scale(1.04);}
#cf4 .dt .c{position:absolute;left:0;right:0;bottom:0;padding:26px;display:flex;justify-content:space-between;align-items:flex-end;background:linear-gradient(0deg,rgba(0,0,0,.7),rgba(0,0,0,0));}
#cf4 .dt b{display:block;font-size:clamp(32px,4vw,56px);font-weight:800;font-stretch:125%;letter-spacing:-.02em;line-height:1;color:#fff;}
#cf4 .dt small{display:block;color:#D0D3D6;font-size:15px;margin-top:6px;}
#cf4 .garage{height:min(70vh,640px);min-height:460px;margin:12px 0 0;background:#000;}
#cf4 .garage .c{position:absolute;inset:0;padding:44px;display:flex;flex-direction:column;justify-content:center;background:linear-gradient(90deg,rgba(0,0,0,.78) 0%,rgba(0,0,0,.2) 55%,rgba(0,0,0,0));}
#cf4 .garage ul{list-style:none;padding:0;margin:22px 0 26px;display:grid;gap:10px;font-size:17px;max-width:520px;}
#cf4 .garage li{color:#fff;}
#cf4 .garage li a{color:#fff;text-decoration:underline;text-decoration-color:var(--red);text-underline-offset:4px;}
#cf4 .garage li::before{content:"";display:inline-block;width:8px;height:8px;border-radius:2px;background:var(--red);margin-right:12px;vertical-align:middle;}
html.cf4-home .cfv2-foot{margin-top:12px;}
.cf4-fly{position:fixed;z-index:2000;border-radius:14px;pointer-events:none;background:#fff;object-fit:contain;transition:transform .7s cubic-bezier(.5,0,.2,1),opacity .7s;}
.cfv2-head .cf4-shopbtn{background:none;border:0;color:var(--night-ink);font:inherit;font-size:15px;font-weight:500;min-height:44px;display:flex;align-items:center;gap:6px;cursor:pointer;padding:0;}
.cfv2-head .cf4-shopbtn svg{width:16px;height:16px;transition:transform .2s;}
.cfv2-head .cf4-shopbtn[aria-expanded=true]{color:#fff;}
.cfv2-head .cf4-shopbtn[aria-expanded=true] svg{transform:rotate(180deg);}
.cf4-mega{position:absolute;left:0;right:0;top:100%;background:#fff;color:var(--ink);box-shadow:0 30px 60px rgba(0,0,0,.35);border-radius:0 0 22px 22px;}
.cf4-mega[hidden]{display:none;}
.cfv2-head .cf4-mega>.w{display:grid;grid-template-columns:180px minmax(0,1fr);gap:24px;padding-top:22px;padding-bottom:24px;min-height:0;align-items:start;}
.cf4-mega .k{margin:0 0 8px;font-size:13px;color:var(--mute);font-weight:600;}
.cf4-mega .col .on{display:block;background:var(--ink);color:#fff;border-radius:12px;padding:11px 14px;font-weight:800;margin-bottom:16px;}
.cfv2-head .cf4-mega a.all{color:var(--ink);font-weight:700;text-decoration:underline;text-decoration-color:var(--red);text-underline-offset:5px;min-height:44px;display:flex;align-items:center;}
.cf4-mega .yrs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;}
.cfv2-head a.yc4{position:relative;display:block;border:1px solid var(--line);background:#F4F4F5;border-radius:16px;overflow:hidden;color:var(--ink);text-decoration:none;min-height:0;}
.cfv2-head a.yc4:hover{border-color:var(--red);}
.yc4 img{display:block;width:100%;aspect-ratio:16/10;object-fit:cover;}
.yc4 .t{display:flex;justify-content:space-between;align-items:baseline;gap:8px;padding:10px 14px 12px;}
.yc4 b{font-size:18px;font-weight:800;font-stretch:118%;}
.yc4 small{font-size:13px;color:var(--mute);}
.cf4-menuyrs{display:grid;gap:10px;margin:8px 0 6px;}
.cfv2-head .cf4-menuyrs a.yc4{display:grid;grid-template-columns:120px minmax(0,1fr);align-items:center;border:1px solid #2A2C31;background:#202227;color:#fff;font-size:inherit;}
.cf4-menuyrs .yc4 img{height:100%;}
.cf4-menuyrs .yc4 .t{flex-direction:column;gap:2px;}
.cf4-menuyrs .yc4 small{color:var(--night-mute);}
.cf4-menuyrs .nw{top:6px;left:6px;font-size:11px;padding:2px 8px;}
@media (max-width:900px){
 .cfv2-head .cf4-shopbtn{display:none;}
 #cf4 .years{grid-template-columns:minmax(0,1fr);}
 #cf4 .grid{grid-template-columns:repeat(2,minmax(0,1fr));}
}
@media (max-width:640px){
 #cf4{padding:8px 8px 0;--r4:22px;}
 #cf4 .hero{height:calc((100svh - 190px) * .75);min-height:400px;}
 #cf4 .hero .poster{display:none;}#cf4 .hero .poster.ph{display:block;}
 #cf4 .hero::after{background:linear-gradient(180deg,rgba(0,0,0,.2) 0%,rgba(0,0,0,0) 35%,rgba(0,0,0,.75) 100%);}
 #cf4 .hc{padding:0 20px 26px;}
 #cf4 .sh{padding:48px 6px 16px;}
 #cf4 .gp{padding:0 0 12px;}
 #cf4 .hs i{display:none;}
 #cf4 .hs{width:38px;height:38px;}#cf4 .hs::before{inset:10px;box-shadow:0 0 0 3px #fff;}
 #cf4 .dw{padding:18px 14px 14px;}
 #cf4 .dwh h3{font-size:28px;}
 #cf4 .pc{width:178px;}
 #cf4 .duo{grid-template-columns:minmax(0,1fr);}
 #cf4 .dt img{aspect-ratio:1;}
 #cf4 .macro .c,#cf4 .garage .c{padding:24px;}
 #cf4 .garage .c{background:linear-gradient(0deg,rgba(0,0,0,.85),rgba(0,0,0,.25));justify-content:flex-end;}
 #cf4 .lb{top:12px;font-size:13px;}#cf4 .lb.l{left:12px;}#cf4 .lb.r{right:12px;}
}
@media (prefers-reduced-motion:reduce){#cf4 *,#cf4 *::before,#cf4 *::after{animation:none!important;transition:none!important;}#cf4 .rv .w>span{transform:none;}#cf4 .light{display:none;}}
`;
  function css4() {
    if (D.getElementById('cf4-css')) return;
    var s = D.createElement('style'); s.id = 'cf4-css'; s.textContent = CSS4;
    (D.head || R).appendChild(s);
  }

  /* ------------------------------------------------------------------ */
  /* boot                                                                */
  /* ------------------------------------------------------------------ */
  css();
  if (V3) css4();
  function boot() {
    var b = D.body.className || '';
    chrome();
    if (V3) mega4($('.cfv2-head'));
    buildDrawer();
    wireAdds();
    loadCart().catch(function () {});
    if (/(^|\s)home(\s|$)/.test(b)) { if (V3) home4(); else home(); }
    else if (/single-product/.test(b)) { pdp(); if (D.readyState === 'complete') setTimeout(sheen, 300); else window.addEventListener('load', function () { setTimeout(sheen, 300); }); }
    else if (/(post-type-archive-product|tax-product_cat|woocommerce-shop)/.test(b)) shop();
    else if (/woocommerce-cart/.test(b)) cart();
    if (/woocommerce-order-received/.test(b)) thankYou();
    else if (/woocommerce-checkout/.test(b)) slimCheckout();
    if (/woocommerce-(cart|checkout)/.test(b)) {
      shortNames(); finalSaleTerms();
      var ot = $('#order_review') || $('.entry-content > .woocommerce');
      if (ot && window.MutationObserver) new MutationObserver(function () { shortNames(); finalSaleTerms(); }).observe(ot, { childList: true, subtree: true });
    }

    $$('ul.products li.product img').forEach(uncropImg);
    var gal = $('.woocommerce-product-gallery');
    if (gal) {
      var fixThumbs = function () { $$('.flex-control-thumbs img', gal).forEach(uncropImg); };
      fixThumbs();
      if (window.MutationObserver) new MutationObserver(fixThumbs).observe(gal, { childList: true, subtree: true });
    }
    var grid = $('ul.products');
    if (grid && window.MutationObserver) {
      new MutationObserver(decorateCards).observe(grid.parentNode, { childList: true, subtree: true });
    }
  }
  /* v2.7: the head snippet "CF early paint" hides the page (html.cfv2-wait) until the new layout is built, so it does not jump */
  function ready() { R.classList.add('cfv2-ready'); R.classList.remove('cfv2-wait'); }
  function start() {
    try { boot(); } finally {
      // wait (at most 1 s) for the Archivo font, so text does not re-flow after the page shows
      var f = D.fonts && D.fonts.ready ? Promise.race([D.fonts.ready, new Promise(function (r) { setTimeout(r, 1000); })]) : Promise.resolve();
      f.then(function () { requestAnimationFrame(ready); }, ready);
    }
  }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', start);
  else start();
})();
