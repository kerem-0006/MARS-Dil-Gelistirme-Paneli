 
(function () {
  'use strict';
  var W = window, D = document, K = W.KABUK, G = W.GEZEGEN, az = G.az, KOK = location.pathname.replace(/[^/]*$/, '');
  var Y = { st: W.setTimeout.bind(W), ct: W.clearTimeout.bind(W), si: W.setInterval.bind(W), ci: W.clearInterval.bind(W), raf: W.requestAnimationFrame.bind(W), caf: W.cancelAnimationFrame.bind(W), Audio: W.Audio };
  var el = function (i) { return D.getElementById(i); }, bekle = function (ms) { return new Promise(function (r) { Y.st(r, ms); }); };
  var dinle = function (o, ad, f, s) { o.addEventListener(ad, f, s); };
  var oturum = function (k, v) { try { if (v === undefined) return sessionStorage.getItem(k); if (v === null) sessionStorage.removeItem(k); else sessionStorage.setItem(k, v); } catch (e) {} return null; };
  var kalici = function (k, v) { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} return null; };

  var ANAHTAR = 'hazirlik-anahtar', CIHAZ = 'hazirlik-cihaz', anahtar = null, H = null, depo = {}, ham = {}, betik = {};
  function bayt(s) { var b = atob(s), a = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a; }
  function coz(a) { return crypto.subtle.decrypt({ name: 'AES-GCM', iv: a.subarray(0, 12) }, anahtar, a.subarray(12)).then(function (d) { return new TextDecoder().decode(d); }); }

  function anahtarKur(h) {
    return haritaAl().then(function (b) {
      return crypto.subtle.importKey('raw', h, 'AES-GCM', false, ['decrypt']).then(function (k) { anahtar = k; return coz(new Uint8Array(b)); }).then(function (j) { H = JSON.parse(j); }, function () { anahtar = null; throw new Error('sifre'); });
    });
  }
  var haritaSoz = null;
  function indir(ad) { return fetch(KOK + ad, { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error(ad + ' ' + r.status); return r; }); }
  function haritaAl() { return haritaSoz || (haritaSoz = indir('harita.bin').then(function (r) { return r.arrayBuffer(); }).catch(function (e) { haritaSoz = null; throw e; })); }
  function adi(yol) { var s = decodeURIComponent(yol.split('/').pop()) || 'index.html'; return /\.html$/.test(s) ? s : s + '.html'; }
  function hamAl(ad) {
    return ham[ad] || (ham[ad] = indir(ad.replace(/\.html$/, '.bin')).then(function (r) { return r.arrayBuffer(); }).catch(function (e) { delete ham[ad]; throw e; }));
  }
  function betikAl(ad) { return betik[ad] || (betik[ad] = indir(ad).then(function (r) { return r.text(); }).catch(function (e) { delete betik[ad]; throw e; })); }
  function getir(ad) {
    return depo[ad] || (depo[ad] = Promise.all([hamAl(ad).then(function (b) { return coz(new Uint8Array(b)); }), betikAl('mars.js'), betikAl('alistirma.js')]).then(function (x) { delete ham[ad]; return hazirla(x[0], x[1], x[2]); })
      .catch(function (e) { delete depo[ad]; throw e; }));
  }

  function hazirla(html, mars, alis) {
    var bas = html.indexOf('</head>'), ust = html.slice(0, bas), alt = html.slice(bas), gom = function (s) { return '<script>' + s.replace(/<\/script/gi, '<\\/script') + '</' + 'script>'; };
    ust = ust.replace(/<link[^>]+fonts\.(googleapis|gstatic)\.com[^>]*>\s*/g, '');
    function ekle(alt){return alt.replace(/<script src="mars\.js"><\/script>/, function () { return gom(mars); }).replace(/<script src="alistirma\.js"><\/script>/, function () { return gom(alis); });}
    ust=ekle(ust);alt=ekle(alt);
    return ust + '<meta name="theme-color" content="#0b0908"><style id="tema">' + K.tema + '</style>' + alt;
  }

  var saat = { t: {}, i: {}, r: {} }, sesler = [], taban = null, yazilar = null;
  function sarmala() {
    var kur = function (ad, sil, tur, ver, birak, tek) {
      W[ad] = function (f) { var a = [].slice.call(arguments), id; if (typeof f === 'function') a[0] = function () { if (tek) delete saat[tur][id]; return f.apply(this, arguments); }; id = ver.apply(W, a); saat[tur][id] = 1; return id; };
      W[sil] = function (id) { delete saat[tur][id]; birak(id); };
    };
    kur('setTimeout', 'clearTimeout', 't', Y.st, Y.ct, true); kur('setInterval', 'clearInterval', 'i', Y.si, Y.ci); kur('requestAnimationFrame', 'cancelAnimationFrame', 'r', Y.raf, Y.caf, true);
    W.Audio = function (u) { var a = u === undefined ? new Y.Audio() : new Y.Audio(u); sesler.push(a); return a; }; W.Audio.prototype = Y.Audio.prototype;
    taban = {}; Object.getOwnPropertyNames(W).forEach(function (n) { taban[n] = 1; });
  }
  function temizle() {
    Object.keys(saat.t).forEach(function (i) { Y.ct(+i); }); Object.keys(saat.i).forEach(function (i) { Y.ci(+i); }); Object.keys(saat.r).forEach(function (i) { Y.caf(+i); }); saat = { t: {}, i: {}, r: {} };
    sesler.forEach(function (a) { try { a.pause(); a.removeAttribute('src'); } catch (e) {} }); sesler = [];
    [].forEach.call(D.querySelectorAll('audio,video'), function (a) { try { a.pause(); } catch (e) {} });
    try { if (W.speechSynthesis) speechSynthesis.cancel(); } catch (e) {}
    if (gozcu) { gozcu.disconnect(); gozcu = null; }
    Object.getOwnPropertyNames(W).forEach(function (n) { if (!taban[n] && !/^\d+$/.test(n)) try { if (!delete W[n]) W[n] = undefined; } catch (e) { try { W[n] = undefined; } catch (h) {} } });
  }
  function yaziTak() {
    if (!W.FontFace) return;
    if (!yazilar) yazilar = K.yazi.map(function (y) { return new FontFace(y.a, 'url(' + (/^data:/.test(y.d) ? y.d : KOK + y.d) + ')', { weight: y.w, style: y.s, unicodeRange: y.u || 'U+0-10FFFF', display: 'swap' }); });
    yazilar.forEach(function (f) { try { D.fonts.add(f); } catch (e) {} });
  }
  function yaz(html) {
    if (!taban) sarmala();
    temizle(); G.yerler(null); G.sok(); if (U) { U.querySelector('.sag').textContent = ''; U.remove(); } D.open(); D.write(html); D.close(); yaziTak(); G.tak(); kur();
  }

  var suan = { ad: K.ad }, konum = 0;
  function tur() { return suan.ad === 'index.html' ? (kure() ? 'secim' : konuda() ? 'calisma' : 'liste') : H[suan.ad].k ? 'liste' : 'calisma'; }
  function kure() { var s = el('dil-sec'); return suan.ad === 'index.html' && !!s && !s.hidden; }
  function konuda() { return /-(tem|ilt|dua)$/.test((gorunen().pop() || {}).id || ''); }
  function gorunen() { return suan.ad !== 'index.html' || !D.body ? [] : [].filter.call(D.querySelectorAll('.bolum'), function (b) { return b.id && b.offsetParent; }); }

  function zincir() {
    var z = [], g, n = 0, b;
    if (suan.ad === 'index.html') {
      g = gorunen().pop(); if (!g) return z;
      while (g && n++ < 6) { b = g.querySelector('.back'); if (!b) break; var h = b.getAttribute('href').slice(1); z.unshift({ ad: b.textContent.replace(/^[←\s]+/, ''), h: 'index.html#' + h }); g = bolumBul(h); }
      return z;
    }
    var u = H[suan.ad].u; while (u && n++ < 8) { var s = u.split('#'); if (H[u] || H[s[0]]) { var q = H[u] || H[s[0]]; z.unshift({ ad: q.b, h: u }); u = q.u; } else break; }
    return z;
  }
  function bolumBul(h) { var m = { baslangic: 'bas', temel: 'tem', iletisim: 'ilt', dualar: 'dua', elementary: 'el', 'pre-intermediate': 'pre' }, p = h.split('-'), d = p.shift(), k = p.join('-'); return el(k ? d + '-' + (m[k] || k) : d + '-liste'); }
  function derinlik(ad, h) { var n = 0, u = ad + (h && H[ad + h] ? h : ''); while (u && H[u] && n++ < 9) u = H[u].u; return n; }
  function kardes() { var u = H[suan.ad] && H[suan.ad].u, q = u && H[u], i; if (!q || !q.k || suan.ad === 'index.html') return {}; i = q.k.indexOf(suan.ad); return i < 0 ? {} : { o: q.k[i - 1], s: q.k[i + 1] }; }

  var sayac = 0, cikan = [], ILERI = 'cubic-bezier(.16,1,.3,1)';
  function gorulur(x) { var r = x.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.bottom > -60 && r.top < innerHeight + 60; }
  function bloklar() {
    var v = [], ac = function (x, d) {
      if (x.id === 'ust' || x.id === 'sahne' || x.hidden || !gorulur(x)) return;
      var r = x.getBoundingClientRect(), c = x.children;
      if (d < 4 && c.length && (d === 0 || x.matches('header,ul,ol,.wrap,.bolum,.grid,.qs,#alistirma,section:not([class]),.panel,main,.tiles') && (c.length > 1 || d < 2) && r.height > 90)) [].forEach.call(c, function (y) { ac(y, d + 1); }); else v.push(x);
    };
    [].forEach.call(D.body.children, function (x) { if (!/^(SCRIPT|STYLE|CANVAS|NOSCRIPT)$/.test(x.tagName)) ac(x, x.classList.contains('wrap') ? 0 : 1); });
    return v.filter(function (x) { return !/^(SCRIPT|STYLE)$/.test(x.tagName); }).slice(0, 26);
  }
  function duzlem(x, y) { var r = x.getBoundingClientRect(); x.style.transformOrigin = (innerWidth / 2 - r.left).toFixed(1) + 'px ' + (innerHeight * y - r.top).toFixed(1) + 'px'; }
  var YAKIN = 'perspective(1100px) translate3d(0,46px,120px) rotateX(-9deg)', UZAK = 'perspective(1100px) translate3d(0,70px,-210px) rotateX(13deg)';
  function cikis(yon, secim) {
    if (az) return Promise.resolve();
    G.donus(yon, 2.5); var b = secim || bloklar(), son = yon > 0 ? YAKIN : UZAK;
    b.forEach(function (x) { duzlem(x, .86); cikan.push([x, x.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: son }], { duration: 250, easing: 'cubic-bezier(.5,0,.85,.45)', fill: 'forwards' })]); });
    return bekle(235);
  }
  function cikisSil() { cikan.forEach(function (c) { c[1].cancel(); c[0].style.transformOrigin = ''; }); cikan = []; }
  function giris(yon, gecikme, secim) {
    if (az) return; var b = secim || bloklar(), bas = yon > 0 ? UZAK : YAKIN, g0 = gecikme || 0;
    b.forEach(function (x, i) {
      duzlem(x, .86);
      var a = x.animate([{ opacity: 0, transform: bas }, { opacity: 1, offset: .55 }, { opacity: 1, transform: 'none' }], { duration: 820, delay: g0 + Math.min(i, 12) * 38, easing: ILERI, fill: 'backwards' });
      a.onfinish = function () { x.style.transformOrigin = ''; };
    });
  }
  function yerSakla() { oturum('yer-' + konum, String(Math.round(W.scrollY))); }
  function git(ad, h, o) {
    o = o || {}; var is = ++sayac, hazir = false, bilgi = getir(ad).then(function (x) { hazir = true; return x; }); bilgi.catch(function () {});
    if (!o.geri) yerSakla();
    var c = cikis(o.yon || 1); c.then(function bekleme() { if (!hazir && is === sayac) { G.dalga(.2); Y.st(bekleme, 620); } });
    Promise.all([bilgi, c]).then(function (x) {
      var html = x[0];
      if (is !== sayac) return;
      if (!o.geri) { konum++; history.pushState({ i: konum, k: o.kure ? 1 : 0 }, '', KOK + (ad === 'index.html' && !h ? '' : ad) + (h || '')); }
      suan = { ad: ad }; yaz(html); durus(900); giris(o.yon || 1);
      if (o.geri) W.scrollTo(0, +(oturum('yer-' + konum) || 0)); else if (h && ad !== 'index.html') { var y = el(h.slice(1)); if (y) y.scrollIntoView(); }
    }).catch(function (e) { if (is === sayac) location.href = KOK + ad + (h || ''); });
  }
  function durus(sure) { var t = tur(); G.poz(t, sure); D.documentElement.setAttribute('data-tur', t); }

  var indexYon = 0, indexOnce = '', indexBekle = null;
  function imza() { return kure() ? 'kure' : gorunen().map(function (b) { return b.id; }).join(' '); }
  function indexSonra() {   // hashchange: sayfanın kendi kodu bölümü değiştirdi
    if (suan.ad !== 'index.html' || !H) return;
    if (indexBekle) { Y.ct(indexBekle); indexBekle = null; }
    if (!history.state) { konum++; history.replaceState({ i: konum, k: kure() ? 1 : 0 }, ''); }
    var simdi = imza(), y = indexYon || 1; indexYon = 0; ustKur(); durus(kure() ? 1500 : 1100);
    cikisSil(); if (simdi !== indexOnce) { indexOnce = simdi; if (kure()) kureKur(); else { G.yerler(null); giris(y); } }
    G.dil(kure() ? null : aktifDil());
  }
  function aktifDil() { var b = D.querySelector('#dil-bar button[aria-pressed="true"]'); return suan.ad === 'index.html' ? (b ? b.getAttribute('data-dil') : null) : 'en'; }
  function indexGit(h, yon) { indexYon = yon; yerSakla(); cikis(yon).then(function () { location.hash = h; indexBekle = Y.st(indexSonra, 80); }); }
  function dilTik(e) {
    var b = e.target.closest && e.target.closest('[data-dil]'); if (!b || b.gecti || suan.ad !== 'index.html') return;
    e.stopPropagation(); e.preventDefault(); if (gitti) return;
    var d = b.getAttribute('data-dil'), i = G.ADLAR.map(function (a) { return a.d; }).indexOf(d), bas = function () { b.gecti = true; b.click(); b.gecti = false; indexBekle = Y.st(indexSonra, 80); gitti = false; };
    gitti = true; indexYon = 1; yerSakla();
    if (kure()) { D.documentElement.classList.add('dalis'); if (az || !G.var_()) { bas(); return; } G.sec(i); G.dil(d); Y.st(function () { G.poz('liste', 1250); }, 190); Y.st(bas, 660); }
    else { var eski = aktifDil(), s = G.ADLAR.map(function (a) { return a.d; }); indexYon = s.indexOf(eski) > i ? -1 : 1; cikis(indexYon).then(bas); }
  }
  var gitti = false;
  function kureyeDon() {
    if (kure()) return; oturum('mars-dil', null);
    if (suan.ad !== 'index.html') { git('index.html', '', { yon: -1, kure: 1 }); return; }
    yerSakla(); cikis(-1).then(function () { konum++; history.pushState({ i: konum, k: 1 }, '', KOK); indexYon = -1; W.dispatchEvent(new HashChangeEvent('hashchange')); });
  }

  function kureKur() {
    var d = [].slice.call(D.querySelectorAll('.dil-t')); D.documentElement.classList.remove('dalis'); if (!G.var_()) return;
    var ver = function (i) { return function () { G.vurgu(i); }; }, al = function () { G.vurgu(-1); };
    if (!d[0].kuruldu) d.forEach(function (b, i) { b.kuruldu = 1; dinle(b, 'pointerenter', function (e) { if (e.pointerType !== 'touch') ver(i)(); }); dinle(b, 'pointerleave', al); dinle(b, 'focus', function () { if (b.matches(':focus-visible')) ver(i)(); }); dinle(b, 'blur', al); });
    al(); G.yerler(function (y, g) { for (var i = 0; i < d.length; i++) d[i].style.transform = 'translate(' + (y[i].x).toFixed(1) + 'px,' + (y[i].y).toFixed(1) + 'px) translate(-50%,-50%)'; D.documentElement.style.setProperty('--ad', (g.R * .235).toFixed(1) + 'px'); D.documentElement.style.setProperty('--en', (g.R * 1.05).toFixed(1) + 'px'); });
  }

  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var OK = function (d) { return '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="' + (d < 0 ? 'M10 3 5 8l5 5' : 'M6 3l5 5-5 5') + '"/></svg>'; };
  var U = null;
  function ustKur() {
    if (!U) { U = D.createElement('nav'); U.id = 'ust'; U.setAttribute('aria-label', 'Yol'); U.innerHTML = '<a class="logo" href="' + KOK + '" aria-label="Dil seçimi"><img class="m" src="' + KOK + 'ma-logo.png" alt=""><span class="a">dil geliştirme<br>paneli</span></a><span class="iz-yol"></span><span class="sag"></span>'; }
    var u = U, z = zincir(), k = kardes(), bar = el('dil-bar'), sag = u.querySelector('.sag'); if (u.parentNode !== D.body) D.body.insertBefore(u, D.body.firstChild);
    var sabit = bar && sag.contains(bar), acilis = bar && !bar.hidden && (!sabit || u.classList.contains("kok"));
    u.querySelector('.iz-yol').innerHTML = z.map(function (x, i) { return '<a href="' + esc(x.h) + '"' + (i === z.length - 1 ? ' class="son"' : '') + '>' + esc(x.ad) + '</a>'; }).join('<i>/</i>');
    if (!sabit) sag.innerHTML = (k.o ? '<a class="yan" data-y="-1" href="' + k.o + '" aria-label="Önceki: ' + esc(H[k.o].b) + '" title="' + esc(H[k.o].b) + '">' + OK(-1) + '</a>' : '') + (k.s ? '<a class="yan" data-y="1" href="' + k.s + '" aria-label="Sonraki: ' + esc(H[k.s].b) + '" title="' + esc(H[k.s].b) + '">' + OK(1) + '</a>' : '');
    if (bar && !sabit) sag.appendChild(bar); u.classList.toggle('dilli', !!bar && !bar.hidden);
    u.classList.toggle('kok', kure());
    if (!az && acilis) {
      u.animate([{transform:'translateY(-100%)',opacity:0},{transform:'translateY(0)',opacity:1}],{duration:650,easing:ILERI});
      bar.animate([{transform:'translateX(32px) scale(.91)',opacity:0},{transform:'none',opacity:1}],{duration:640,delay:90,easing:ILERI,fill:'backwards'});
      bar.querySelectorAll('button').forEach(function(b,i){
        b.animate([{opacity:0,transform:'translateY(-7px)'},{opacity:1,transform:'none'}],{duration:440,delay:150+i*52,easing:ILERI,fill:'backwards'});
      });
    }
  }
  function sonrakiKur() {   // sayfanın sonunda yan sayfalara geçiş
    var k = kardes(), w = D.querySelector('.wrap'); if (!w || !k.o && !k.s || el('yan-sayfa')) return;
    var n = D.createElement('nav'); n.id = 'yan-sayfa'; n.setAttribute('aria-label', 'Yan sayfalar');
    n.innerHTML = (k.o ? '<a data-y="-1" href="' + k.o + '">' + OK(-1) + '<span>' + esc(H[k.o].b) + '</span></a>' : '<i></i>') + (k.s ? '<a data-y="1" class="s" href="' + k.s + '"><span>' + esc(H[k.s].b) + '</span>' + OK(1) + '</a>' : '');
    w.appendChild(n);
  }

  function izOku() { try { return JSON.parse(kalici('hazirlik-iz') || '{}') || {}; } catch (e) { return {}; } }
  function izYaz(ad, v) { var z = izOku(); z[ad] = Object.assign(z[ad] || {}, v); kalici('hazirlik-iz', JSON.stringify(z)); }
  function oran(v) { var d = 0, t = 0; if (!v) return null; if (v.parca) v.parca.forEach(function (p) { d += p.dogru + (p.yarim || 0) / 2; t += p.sorulan; }); else { d = v.dogru; t = v.toplam; } return t ? Math.round(d / t * 100) : null; }
  function sonucSar() {
    if (!W.MARS || MARS.sarili) return; var eski = MARS.tuslar; MARS.sarili = true;
    MARS.tuslar = function (kutu, veri, metin) { var r = eski.apply(this, arguments); try { var o = oran(veri()); if (o != null) { izYaz(suan.ad, { o: o, z: Date.now() }); if (o >= 50) G.dogru(o / 100); } } catch (e) {} return r; };
  }
  function izGoster() {
    var z = izOku();
    [].forEach.call(D.querySelectorAll('a.item'), function (a) {
      var ad = adi(new URL(a.href, location.href).pathname), v = z[ad]; if (a.querySelector('.iz') || !/\.html/.test(a.getAttribute('href')) || ad === 'index.html') return;
      var q = H[ad]; if (q && q.k) { var l = q.k.map(function (x) { return z[x] && z[x].o; }).filter(function (x) { return x != null; }); v = l.length ? { o: Math.round(l.reduce(function (p, c) { return p + c; }, 0) / l.length), n: l.length + ' / ' + q.k.length } : null; }
      if (!v || v.o == null) return; var e = D.createElement('em'); e.className = 'iz'; e.style.setProperty('--o', v.o); e.title = 'Son sonuç'; e.textContent = '%' + v.o; a.appendChild(e);
    });
  }

  var gozcu = null, biriken = null, sonY = 0;
  var IYI = /(^| )(ok|right)( |$)/, KOTU = /(^| )(no|wrong)( |$)/, CEVAP = '.ans-in,.al-in,.al-op,.sec,.opt,.verdict,.res,.fl-in,input,label';
  function tepki(kay) {
    kay.forEach(function (m) {
      var x = m.target, o = m.oldValue || '', s = typeof x.className === 'string' ? x.className : ''; if (!x.matches || !x.matches(CEVAP) || x.matches('.stat,.tally span')) return;
      var iyi = IYI.test(s) && !IYI.test(o), kotu = KOTU.test(s) && !KOTU.test(o); if (!iyi && !kotu) return;
      if (!biriken) { biriken = { i: 0, k: 0 }; Y.st(function () { var b = biriken; biriken = null; if (b.i >= b.k) G.dogru(Math.max(.45, b.i / (b.i + b.k))); else G.yanlis(); }, 40); }
      if (iyi) biriken.i++; if (kotu) biriken.k++;
    });
  }
  function kaydi() { var y = W.scrollY, d = y - sonY; sonY = y; if (Math.abs(d) < 400) G.kaydir(d); }
  function farede(e) { if (e.pointerType !== 'touch') G.fare(e.clientX / innerWidth, e.clientY / innerHeight); if (tutulan) { G.cevir(e.clientX - tutulan.x); tutulan.x = e.clientX; } }
  var tutulan = null;

  function tik(e) {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest && e.target.closest('a[href]'); if (!a || a.target && a.target !== '_self' || a.hasAttribute('download')) return;
    var u; try { u = new URL(a.href, location.href); } catch (h) { return; } if (u.origin !== location.origin || u.pathname.replace(/[^/]*$/, '') !== KOK) return;
    var ad = adi(u.pathname), hs = u.hash, yon = +(a.getAttribute('data-y') || 0); if (!H[ad]) return;
    if (a.matches('#ust .logo')) { e.preventDefault(); kureyeDon(); return; }
    if (ad !== suan.ad) { e.preventDefault(); git(ad, hs, { yon: yon || (derinlik(ad, hs) < derinlik(suan.ad, suan.ad === 'index.html' ? location.hash : '') ? -1 : 1) }); return; }
    if (ad !== 'index.html') return;
    var hd = el(hs.slice(1)); if (hd && hd.offsetParent) { D.documentElement.style.scrollBehavior = 'smooth'; Y.st(function () { D.documentElement.style.scrollBehavior = ''; }, 900); return; }
    e.preventDefault(); if (hs === location.hash) return; indexGit(hs, derinlik(ad, hs) < derinlik(ad, location.hash) || a.matches('.back,#ust a') ? -1 : 1);
  }
  function gezinti(e) {   // geri ve ileri tuşları
    var ad = adi(location.pathname), s = e.state, yeni = s ? s.i : null, yon = yeni != null && yeni < konum ? -1 : 1;
    if (!H || !H[ad]) return; if (s && s.k) oturum('mars-dil', null);
    if (ad === suan.ad) { if (yeni != null) { konum = yeni; indexYon = yon; } return; }
    if (yeni != null) { yerSakla(); konum = yeni; } git(ad, location.hash, { yon: yon, geri: 1 });
  }
  function onden(e) { var a = e.target.closest && e.target.closest('a[href]'); if (!a || !H) return; var ad; try { var u = new URL(a.href, location.href); if (u.origin !== location.origin) return; ad = adi(u.pathname); } catch (h) { return; } if (H[ad] && ad !== suan.ad && !depo[ad]) getir(ad).catch(function () {}); }
  function klavye() {
    var v=W.visualViewport, yerel=location.origin==='http://localhost:8879' && W.parent!==W, hedef='http://localhost:8892', zaman;
    function yazi(x){return x && x.matches && x.matches('textarea,input:not([type]),input:is([type=text],[type=password],[type=search],[type=email],[type=tel],[type=url],[type=number])') && !x.readOnly && !x.disabled;}
    function bildir(b){if(yerel) W.parent.postMessage({tip:'onizleme-odak',acik:!!b},hedef);}
    function duzen(){
      var x=D.activeElement, h=v?v.height:innerHeight, y=v?v.offsetTop:0;
      if(!yazi(x)||x.id==='s'&&el('giris')||(!yerel&&innerWidth>1024))return;
      var r=x.getBoundingClientRect(), ust=el('ust'), top=y+(ust?ust.offsetHeight:0)+10, bottom=y+h-18;
      if(r.bottom>bottom||r.top<top)W.scrollBy(0,Math.round(r.top-top-Math.max(0,(bottom-top-r.height)*.55)));
    }
    function sonra(){Y.ct(zaman);zaman=Y.st(duzen,100);}
    dinle(D,'focusin',function(e){if(yazi(e.target)){bildir(true);sonra();}});
    dinle(D,'click',function(e){if(yazi(e.target)){bildir(true);sonra();}});
    dinle(D,'focusout',function(){Y.st(function(){if(!yazi(D.activeElement))bildir(false);},60);});
    dinle(W,'resize',sonra);if(v)dinle(v,'resize',sonra);
    if(yerel){
      bildir(false);
      dinle(W,'message',function(e){
        if(e.source!==W.parent||e.origin!==hedef||!e.data||e.data.tip!=='onizleme-tus')return;
        var x=D.activeElement,k=e.data.k;
        if(!yazi(x))return;
        if(k==='Bitti'){x.blur();return;}
        if(k==='Boşluk')k=' ';
        if(typeof k!=='string'||!/^([a-z., ]|⌫)$/.test(k)||x.selectionStart==null)return;
        var a=x.selectionStart,b=x.selectionEnd;
        if(k==='⌫'){if(a===b)a=Math.max(0,a-1);k='';}
        if(x.maxLength>=0&&x.value.length-b+a+k.length>x.maxLength)return;
        x.setRangeText(k,a,b,'end');x.dispatchEvent(new Event('input',{bubbles:true}));
      });
    }
  }
  function kur() {
    klavye();
    dinle(D, 'click', dilTik, true); dinle(D, 'click', tik); dinle(W, 'popstate', gezinti); dinle(W, 'hashchange', indexSonra);
    dinle(W, 'resize', G.olc); if (W.visualViewport) dinle(visualViewport, 'resize', G.olc); dinle(W, 'scroll', kaydi, { passive: true }); sonY = W.scrollY;
    dinle(W, 'pointermove', farede, { passive: true }); dinle(W, 'pointerdown', function (e) { if (kure()) tutulan = { x: e.clientX }; onden(e); }, { passive: true }); dinle(W, 'pointerup', function () { tutulan = null; }); dinle(D, 'pointerover', onden, { passive: true });
    dinle(D, 'input', function (e) { if (e.target.matches('input:not([type=radio]):not([type=checkbox]),textarea')) G.dalga(.07); });
    dinle(D, 'keydown', function (e) { if (e.key === 'Escape' && kure()) G.vurgu(-1); });
    dinle(W, 'pagehide', yerSakla);
    gozcu = new MutationObserver(tepki); gozcu.observe(D.body, { subtree: true, attributes: true, attributeFilter: ['class'], attributeOldValue: true });
    D.documentElement.setAttribute('data-sayfa', suan.ad.replace('.html', '')); ustKur(); sonrakiKur(); sonucSar(); izGoster(); izYaz(suan.ad, { g: Date.now() });
    indexOnce = imza(); if (kure()) kureKur(); G.dil(kure() ? null : aktifDil());
    Y.st(function () { var k = kardes(); [k.s, H[suan.ad].u && H[suan.ad].u.split('#')[0]].forEach(function (x) { if (x && H[x] && H[x].m < 400 && !depo[x]) getir(x).catch(function () {}); }); }, 1600);
  }

  history.scrollRestoration = 'manual';
  if (history.state && history.state.i != null) konum = history.state.i; else history.replaceState({ i: 0 }, '');
  hamAl(K.ad).catch(function () {}); betikAl('mars.js').catch(function () {}); betikAl('alistirma.js').catch(function () {});

  kalici(ANAHTAR, null);

  var hatirla = location.hash === '#bu-cihazi-hatirla';
  if (location.hash === '#bu-cihazi-unut') { kalici(CIHAZ, null); oturum(ANAHTAR, null); }
  if (hatirla || location.hash === '#bu-cihazi-unut') history.replaceState(history.state, '', location.pathname + location.search);


  var ozel = null, m = location.hash.match(/^#k=([A-Za-z0-9_-]{43})$/);
  if (m) { ozel = m[1].replace(/-/g, '+').replace(/_/g, '/') + '='; hatirla = true; history.replaceState(history.state, '', location.pathname + location.search); }
  function sakla(s) { oturum(ANAHTAR, s); if (hatirla) kalici(CIHAZ, s); }
  var kayitli = ozel || kalici(CIHAZ) || oturum(ANAHTAR), sayfaHazir = new Promise(function (r) { if (D.readyState === 'complete') r(); else dinle(W, 'load', function () { r(); }, { once: true }); });

  function ilkYaz(html, girisli) {   // sayfa tam yüklenmeden document.open çağrılırsa şifre ekranı silinmez, içerik altına eklenir; yüklenmeyi bekle
    return sayfaHazir.then(function () {
      var l = girisli && D.querySelector('#giris .logo'), r0 = l && l.getBoundingClientRect(); yaz(html);
      if (history.state && history.state.i != null && kure()) history.replaceState({ i: konum, k: 1 }, '');
      durus(girisli ? 1650 : 0); if (!girisli) G.dogus(1500);
      var y = oturum('yer-' + konum); if (!girisli && y && !location.hash) W.scrollTo(0, +y); else if (location.hash && suan.ad !== 'index.html') { var h = el(location.hash.slice(1)); if (h) h.scrollIntoView(); }
      if (!kure()) giris(1, girisli ? 520 : 120);
      var u = el('ust'); if (az) return;
      if (r0) { var yl = u.querySelector('.logo'), r1 = yl.getBoundingClientRect(); yl.animate([{ transform: 'translate(' + (r0.left - r1.left).toFixed(1) + 'px,' + (r0.top - r1.top).toFixed(1) + 'px)' }, { transform: 'none' }], { duration: 1250, easing: 'cubic-bezier(.65,0,.2,1)' }); [].forEach.call(u.children, function (x) { if (x !== yl) x.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500, delay: 900, fill: 'backwards' }); }); }
      else u.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 600, fill: 'backwards' });
    });
  }
  function girisGoster() {
    klavye();
    var kok = el('giris'), kutu = el('s'), hata = el('hata'), dugme = el('b'), olc = function () { D.documentElement.style.setProperty('--gy', (W.visualViewport ? visualViewport.height : innerHeight) + 'px'); G.olc(); };
    kok.hidden = false; yaziTak(); G.poz('giris', 0); olc(); G.dogus(1900);
    dinle(W, 'resize', olc); if (W.visualViewport) dinle(visualViewport, 'resize', olc); dinle(W, 'pointermove', farede, { passive: true });
    dinle(kutu, 'input', function () { hata.textContent = ''; kok.classList.remove('yanlis'); G.dalga(.09); });
    Y.raf(function () { Y.raf(function () { kok.classList.add('hazir'); }); }); kutu.focus({ preventScroll: true });
    dinle(el('f'), 'submit', function (e) {
      e.preventDefault(); if (dugme.disabled) return; var bekleyen = function (a) { dugme.disabled = a; kok.classList.toggle('bekle', a); }, hamA; bekleyen(true);
      crypto.subtle.importKey('raw', new TextEncoder().encode(kutu.value), 'PBKDF2', false, ['deriveBits'])
        .then(function (k) { return crypto.subtle.deriveBits({ name: 'PBKDF2', salt: bayt(K.tuz), iterations: K.tekrar, hash: 'SHA-256' }, k, 256); })
        .then(function (h) { hamA = h; return anahtarKur(h); })
        .then(function () { sakla(btoa(String.fromCharCode.apply(null, new Uint8Array(hamA)))); kutu.blur(); kok.classList.add('aciliyor'); G.dalga(.3); return Promise.all([getir(K.ad), bekle(az ? 60 : 420)]).then(function (x) { return ilkYaz(x[0], true); }, function () { bekleyen(false); kok.classList.remove('aciliyor'); hata.textContent = 'İçerik yüklenemedi, bağlantını kontrol et.'; }); },
          function () { bekleyen(false); hata.textContent = 'Şifre yanlış, tekrar dene.'; kok.classList.remove('yanlis'); void kok.offsetWidth; kok.classList.add('yanlis'); G.yanlis(); kutu.focus({ preventScroll: true }); kutu.select(); });
    });
  }
  G.baslat('giris');
  if (!kayitli) girisGoster();
  else anahtarKur(bayt(kayitli)).then(function () { return getir(K.ad).then(function (html) { return ilkYaz(html, false).then(function () { sakla(kayitli); }); }); }).catch(function (e) { if (!anahtar) girisGoster(); else { D.documentElement.classList.add('hata'); Y.st(function () { location.reload(); }, 4000); } });
})();
