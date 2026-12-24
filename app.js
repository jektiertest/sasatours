/* Sasa Tours — public page */
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var CAT = { sea: 'Sea & reef', culture: 'Culture', desert: 'Desert', beach: 'Beach' };
  var ORDER = ['sea', 'culture', 'desert', 'beach'];
  var DATA = null;

  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function wa(number, text) {
    var digits = String(number || '').replace(/[^\d]/g, '');
    return 'https://wa.me/' + digits + (text ? '?text=' + encodeURIComponent(text) : '');
  }
  function money(v) {
    if (v == null || v === '' || isNaN(Number(v))) return '';
    var n = Math.round(Number(v) * 100) / 100;
    return '€' + (n % 1 === 0 ? String(n) : n.toFixed(2));
  }
  function titleHTML(t) {
    return esc(t).replace(/\*(.+?)\*/g, '<em>$1</em>').replace(/\n/g, '<br>');
  }

  function renderHero(s) {
    document.title = (s.brand || 'Sasa Tours') + ' — Red Sea trips from Marsa Alam';
    var h1 = $('#heroTitle');
    if (h1) h1.innerHTML = titleHTML(s.heroTitle || '');
    if (s.heroEyebrow) $('#heroEyebrow').textContent = s.heroEyebrow;
    if (s.heroSub) $('#heroSub').textContent = s.heroSub;
    if (s.heroImage) $('#heroImg').src = '' + encodeURIComponent(s.heroImage) + '.webp';
    var link = wa(s.whatsapp, s.waHello);
    ['#waTop', '#waHero', '#waContact', '#waFloat'].forEach(function (sel) {
      var el = $(sel); if (el) el.href = link;
    });
    var facts = (s.stats || []).filter(function (x) { return x && (x.value || x.label); });
    $('#heroFacts').innerHTML = facts.map(function (x) {
      return '<li><b>' + esc(x.value) + '</b><span>' + esc(x.label) + '</span></li>';
    }).join('');
    if (s.footerNote) $('#footerNote').textContent = s.footerNote;
    $('#year').textContent = new Date().getFullYear();
    if (s.priceNote) $('#priceNote').textContent = s.priceNote;
    if (s.payNote) $('#payNote').textContent = s.payNote;
  }

  function tourRow(t, i) {
    var p = money(t.price);
    var unit = t.unit && t.unit !== 'person' ? 'per ' + t.unit : 'per person';
    var priceHTML = p || 'On request';
    var childHTML = (p && t.unit === 'person' && t.childPrice) ? '<span class="child">child 6-10 · ' + money(t.childPrice) + '</span>' : '';
    var msg = 'Hello ' + (DATA.settings.brand || 'Sasa Tours') + ', I would like to book: ' + (t.en || t.ar) + '.';
    return '<li class="row rv" data-cat="' + esc(t.cat) + '">' +
      '<span class="num">' + String(i + 1).padStart(2, '0') + '</span>' +
      '<div class="thumb"><img src="' + encodeURIComponent(t.img || 'hero') + '.webp" alt="' + esc(t.en || t.ar) + '" loading="lazy"></div>' +
      '<div class="row-main">' +
        '<h3>' + esc(t.en || t.ar) + '</h3>' +
        '<p class="meta">' + [esc(t.dur), esc(t.loc)].filter(Boolean).join(' · ') + '</p>' +
        '<p class="desc">' + esc(t.desc) + '</p>' +
        (t.note ? '<p class="note-sm">' + esc(t.note) + '</p>' : '') +
      '</div>' +
      '<div class="row-buy">' +
        '<span class="price' + (p ? '' : ' price-req') + '">' + priceHTML + '</span>' +
        (p ? '<span class="unit">' + esc(unit) + '</span>' : '') +
        childHTML +
        '<a class="ask" href="' + wa(DATA.settings.whatsapp, msg) + '" target="_blank" rel="noopener">Ask on WhatsApp</a>' +
      '</div>' +
    '</li>';
  }

  function renderTrips() {
    var tours = (DATA.tours || []).filter(function (t) { return !t.hidden; });
    var present = ORDER.filter(function (c) { return tours.some(function (t) { return t.cat === c; }); });
    var others = tours.filter(function (t) { return ORDER.indexOf(t.cat) === -1; });
    if (others.length) present.push('other');

    var counts = {};
    tours.forEach(function (t) { counts[t.cat] = (counts[t.cat] || 0) + 1; });
    var chips = ['<button class="chip" role="tab" aria-selected="true" data-cat="all">All trips <span>(' + tours.length + ')</span></button>'];
    present.forEach(function (c) {
      var label = c === 'other' ? 'More' : (CAT[c] || c);
      var n = c === 'other' ? others.length : counts[c];
      chips.push('<button class="chip" role="tab" aria-selected="false" data-cat="' + esc(c) + '">' + esc(label) + ' <span>(' + n + ')</span></button>');
    });
    $('#filters').innerHTML = chips.join('');

    var idx = 0;
    $('#menu').innerHTML = tours.map(function (t) { return tourRow(t, idx++); }).join('');

    $$('#filters .chip').forEach(function (chip) {
      chip.addEventListener('click', function () {
        var c = chip.getAttribute('data-cat');
        $$('#filters .chip').forEach(function (x) { x.setAttribute('aria-selected', String(x === chip)); });
        $$('#menu .row').forEach(function (row) {
          var show = c === 'all' || row.getAttribute('data-cat') === c;
          row.style.display = show ? '' : 'none';
        });
        renumber();
      });
    });
    renumber();
    observe();
  }

  function renumber() {
    var n = 0;
    $$('#menu .row').forEach(function (row) {
      if (row.style.display === 'none') return;
      n++;
      var el = $('.num', row);
      if (el) el.textContent = String(n).padStart(2, '0');
    });
  }

  function renderRest(s) {
    $('#why').innerHTML = (s.why || []).map(function (w) {
      return '<div class="why-item rv"><h3>' + esc(w.title) + '</h3><p>' + esc(w.text) + '</p></div>';
    }).join('');
    $('#contactRows').innerHTML = (s.contactRows || []).map(function (r) {
      return '<div><dt>' + esc(r.label) + '</dt><dd>' + esc(r.value) + '</dd></div>';
    }).join('');
    var o = s.owner || {};
    $('#owner').innerHTML =
      (o.image ? '<img src="' + encodeURIComponent(o.image) + '.webp" alt="' + esc(o.name) + '">' : '') +
      '<h3>' + esc(o.name || s.brand) + '</h3>' +
      (o.role ? '<p class="role">' + esc(o.role) + '</p>' : '') +
      '<p>' + esc(o.text || '') + '</p>';
    observe();
  }

  var io = null;
  function observe() {
    if (!('IntersectionObserver' in window)) {
      $$('.rv').forEach(function (e) { e.classList.add('in'); });
      return;
    }
    if (!io) {
      io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
        });
      }, { rootMargin: '0px 0px -8% 0px' });
    }
    $$('.rv:not(.in)').forEach(function (e) { io.observe(e); });
  }

  fetch('data.json', { headers: { accept: 'application/json' } })
    .then(function (r) { return r.json(); })
    .then(function (d) {
      DATA = d;
      var s = d.settings || {};
      renderHero(s);
      renderTrips();
      renderRest(s);
    })
    .catch(function () {
      $('#menu').innerHTML = '<li class="row"><div class="row-main"><h3>Could not load trips</h3><p class="desc">Please refresh the page, or message us on WhatsApp.</p></div></li>';
    });
})();
