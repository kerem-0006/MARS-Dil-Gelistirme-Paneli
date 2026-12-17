 
var GEZEGEN = (function () {
  var az = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var SOZ = [
    ['Hello', 'Good morning', 'How are you?', 'Nice to meet you', 'Thank you', 'Where are you from?', 'See you later', 'Welcome'],
    ['Привет', 'Доброе утро', 'Как дела?', 'Хорошо, спасибо', 'Очень приятно', 'Откуда ты?', 'Большое спасибо', 'До свидания'],
    ['¡Hola!', 'Buenos días', '¿Qué tal?', 'Muy bien', 'Mucho gusto', '¿De dónde eres?', 'Muchas gracias', 'Hasta luego'],
    ['مرحبًا', 'صباح الخير', 'كيف حالك؟', 'أهلًا', 'تشرفنا', 'من أين أنت؟', 'شكرًا جزيلًا', 'مع السلامة'],
    ['Hallo', 'Guten Morgen', 'Wie geht es Ihnen?', 'Gut, danke', 'Freut mich', 'Woher kommst du?', 'Vielen Dank', 'Bis später']];
  var KOD = ['en', 'ru', 'es', 'ar', 'de'];                       // SOZ sırası

  var ADLAR = [{ d: 'en', ad: 'English', lo: 0, en: 0, s: 0 }, { d: 'de', ad: 'Deutsch', lo: .13, en: .385, s: 4 }, { d: 'es', ad: 'Español', lo: -.13, en: .76, s: 2 },
    { d: 'ru', ad: 'Русский', lo: .14, en: -.385, s: 1 }, { d: 'ar', ad: 'العربية', lo: -.08, en: -.76, s: 3 }];
  var EM = .0375, SATIR = 120, EMK = .047, EMA = .165;            // harf boyları (radyan): ufuk, küredeki sözler, küredeki adlar
  var LATIN = '"Helvetica Neue", "Segoe UI", Roboto, Arial, sans-serif', ARAP = '"Geeza Pro", "Noto Naskh Arabic", "Segoe UI", Arial, sans-serif';

  var tuval = null, gl = null, ufukP, kureP, adP, zeminP, agU, agK, agA, agT, dokuS, dokuA;
  var W = 1, H = 1, GH = 1, oran = 1, kare = 0, son = 0, bas = 0, sonCizim = 0, hazir = false;
  var D = null, gec = null, hedef = 'giris', dogusT = 0, dogusS = 1900;
  var aci = Date.now() / 1000 * .017 % (Math.PI * 2), hiz = 0, itki = 0, boy = 0, boyItki = 0, isik = 0, isikH = 1, parla = 0, kizil = 0, yesil = 0;
  var gx = 0, gxH = 0, gy = 0, gyH = 0, dalga = [-1e6, -1e6, -1e6, -1e6], di = 0, hareketZ = 0;
  var agir = [1, 1, 1, 1, 1], agirH = [1, 1, 1, 1, 1], adI = [0, 0, 0, 0, 0], adH = [0, 0, 0, 0, 0], adT = [0, 0, 0, 0, 0], vurgulu = -1, secilen = -1, egim = 0, egimH = 0, yerCb = null;

  var KURE = 'float nv(vec3 q,float p){return (q.z/p-1.)/length(vec3(-q.xy,1./p-q.z));}';
  var AG = 'attribute float s;uniform float ag[5];varying float w5;float agr(){float r=1.;for(int i=0;i<5;i++)if(abs(s-float(i))<.5)r=ag[i];return r;}';
  var RENK = 'vec3 rnk(float L,float kz,float ys){vec3 c=mix(vec3(.62,.20,.075),vec3(1.,.56,.33),smoothstep(.04,.42,L));c=mix(c,vec3(1.,.93,.86),smoothstep(.42,.95,L));' +
    'c=mix(c,vec3(1.,.22,.12),kz*.75);return mix(c,vec3(.52,1.,.66)*(.35+L),ys*.6);}';
  var UV = 'attribute vec4 a;uniform vec2 b;uniform vec4 g;uniform float d;uniform vec2 e;varying vec2 u;varying vec3 n;varying float k;' + KURE + AG +
    'void main(){float l=a.y+d;vec3 q=vec3(sin(a.x),cos(a.x)*cos(l),cos(a.x)*sin(l));q.xy=vec2(q.x*e.x-q.y*e.y,q.x*e.y+q.y*e.x);w5=agr();' +
    'float t=1./(1.-g.w*q.z);vec2 p=g.xy+vec2(q.x,-q.y)*g.z*t;k=nv(q,g.w);n=q;u=a.zw;gl_Position=vec4(p.x/b.x*2.-1.,1.-p.y/b.y*2.,0.,1.);}';
  var UF = 'precision highp float;uniform sampler2D t;uniform float i,x,kz,ys,op;uniform vec4 w;varying vec2 u;varying vec3 n;varying float k,w5;' + RENK +
    'void main(){if(k<=.004)discard;float m=texture2D(t,u).a;float r=1.-k;float y=exp(-pow((n.x-x)*1.25,2.));' +
    'float L=((pow(r,7.)*.95+pow(r,2.4)*.34)*(.16+.84*y)*i+.07*i)*w5;' +
    'float D=acos(clamp(dot(n,normalize(vec3(x,.866,.5))),-1.,1.));vec4 f=(vec4(D)-w*.95)*8.;vec4 z=exp(-f*f)*exp(-w*1.9)*step(0.,w);L+=min(dot(z,vec4(.42)),.62);' +
    'float o=clamp(L*1.25,0.,1.)*m*smoothstep(.004,.05,k)*op;gl_FragColor=vec4(rnk(L,kz,ys)*o,o);}';
  var KV = 'attribute vec4 a;uniform vec2 b;uniform vec4 g,m;uniform float d;varying vec2 u;varying vec3 n,o;varying float k;' + KURE + AG +
    'void main(){float l=a.x+d;vec3 q=vec3(cos(a.y)*sin(l),sin(a.y),cos(a.y)*cos(l));o=q;q.yz=vec2(q.y*m.x-q.z*m.y,q.y*m.y+q.z*m.x);q.xy=vec2(q.x*m.z-q.y*m.w,q.x*m.w+q.y*m.z);w5=agr();' +
    'float t=1./(1.-g.w*q.z);vec2 p=g.xy+vec2(q.x,-q.y)*g.z*t;k=nv(q,g.w);n=q;u=a.zw;gl_Position=vec4(p.x/b.x*2.-1.,1.-p.y/b.y*2.,0.,1.);}';
  var KF = 'precision highp float;uniform sampler2D t;uniform float i,kz,ys,op,ml,mg;uniform vec3 ma[5];varying vec2 u;varying vec3 n,o;varying float k,w5;' + RENK +
    'void main(){if(k<=.01)discard;float m=texture2D(t,u).a,lo=atan(o.x,o.z),la=asin(clamp(o.y,-1.,1.)),mk=1.;' +
    'for(int j=0;j<5;j++){float dd=max(abs(lo-ma[j].x-ml)-ma[j].z,abs(la-ma[j].y)-.115);mk*=mix(1.,smoothstep(0.,.12,dd),mg);}' +
    'float r=1.-k,us=smoothstep(-1.05,.85,n.y*.9-n.x*.22+.12);float L=(.15+.66*pow(r,2.3))*(.30+.80*us)*w5*i;' +
    'float al=clamp(L*1.7,0.,1.)*m*mk*smoothstep(.01,.11,k)*op;gl_FragColor=vec4(rnk(L,kz,ys)*al,al);}';
  var AF = 'precision highp float;uniform sampler2D t;uniform float op;varying vec2 u;varying vec3 n,o;varying float k,w5;' +
    'void main(){if(k<=.01)discard;float m=texture2D(t,u).a,h=texture2D(t,u,4.6).a,f=smoothstep(.02,.16,k)*op;vec3 c=mix(vec3(.98,.60,.40),vec3(1.,.965,.93),smoothstep(.45,1.,w5));' +
    'float al=m*clamp(w5,0.,1.)*f;gl_FragColor=vec4(c*al,al);}';
  var ZV = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  var ZF = 'precision highp float;uniform vec2 b;uniform vec4 g;uniform float i,x,kz,ys,o,ku,kr;' +
    'float h(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}' +
    'void main(){vec2 p=vec2(gl_FragCoord.x,b.y*o-gl_FragCoord.y)/o;float R=g.z/sqrt(1.-g.w*g.w);vec2 q=p-g.xy;float d=length(q)-R;' +
    'float y=exp(-pow((q.x/R-x)*1.45,2.));float us=smoothstep(-1.15,.95,-q.y/R*.92-q.x/R*.24);y=mix(y,.10+.90*us*us,ku);' +
    'float u=max(d,0.)/R,v=max(-d,0.)/R;vec3 T=mix(vec3(1.,.46,.21),vec3(1.,.16,.08),kz);T=mix(T,vec3(.30,.95,.50),ys*.7);' +
    'vec3 s=(vec3(.060,.048,.045)+vec3(.030,.012,.006)*p.y/b.y)*mix(1.,.5,kr)+T*(exp(-u/.010)*.50+exp(-u/.045)*.17+exp(-u/.19)*.085)*y*i;' +
    'vec3 c=vec3(.040,.030,.028)*mix(1.,.6,kr)+T*(exp(-v/.012)*.36+exp(-v/.085)*.10)*(.12+.88*y)*i;' +
    'c=mix(c,s,smoothstep(-.6,.6,d*o));c+=mix(vec3(1.,.86,.74),vec3(.72,1.,.80),ys*.7)*exp(-d*d*1.1)*(.05+.80*y)*i*(1.-kz*.5);' +
    'gl_FragColor=vec4(c+(h(gl_FragCoord.xy)-.5)/160.,1.);}';

  function program(v, f) {
    var p = gl.createProgram();
    [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(function (x) { var s = gl.createShader(x[0]); gl.shaderSource(s, x[1]); gl.compileShader(s); gl.attachShader(p, s); });
    gl.bindAttribLocation(p, 0, 'a'); gl.bindAttribLocation(p, 1, 's'); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('sahne: ' + gl.getProgramInfoLog(p));
    var d = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (var i = 0; i < n; i++) { var ad = gl.getActiveUniform(p, i).name; d[ad.replace('[0]', '')] = gl.getUniformLocation(p, ad); }
    d.p = p; return d;
  }
  function dokuYap(c) {
    var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.ALPHA, gl.ALPHA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    var an = gl.getExtension('EXT_texture_filter_anisotropic'); if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(an.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
    return t;
  }

  function sozDoku() {
    var K = W * oran > 1400 && gl.getParameter(gl.MAX_TEXTURE_SIZE) >= 4096 ? 2 : 1, B = 2048 * K, Y = 1024 * K, F = 54 * K, S = 100 * K, c = document.createElement('canvas'); c.width = B; c.height = Y;
    var k = c.getContext('2d'), x = 8, y = 0; k.fillStyle = '#fff'; k.textBaseline = 'alphabetic'; k.textAlign = 'center';
    var yer = SOZ.map(function (dil, j) {
      k.font = j === 3 ? '700 ' + Math.round(F * 1.1) + 'px ' + ARAP : '700 ' + F + 'px ' + LATIN; k.direction = j === 3 ? 'rtl' : 'ltr';
      return dil.map(function (s) {
        var w = Math.ceil(k.measureText(s).width) + 12 * K; if (x + w > B - 8) { x = 8; y += S; }
        k.fillText(s, x + w / 2, y + 66 * K); var r = [x / B, (y + 7 * K) / Y, (x + w) / B, (y + 92 * K) / Y, w / F]; x += w + 10 * K; return r;
      });
    });
    dokuS = dokuYap(c); return yer;
  }
  function adDoku() {
    var B = 2048, Y = 512, F = 150, c = document.createElement('canvas'); c.width = B; c.height = Y; var k = c.getContext('2d'); k.fillStyle = '#fff'; k.textBaseline = 'alphabetic'; k.textAlign = 'center';
    var yer = ADLAR.map(function (a, i) {
      var ar = a.d === 'ar', sx = i % 3, sy = i < 3 ? 0 : 1, cx = 341 + sx * 682, cy = sy * 256; k.font = ar ? '700 168px ' + ARAP : '700 ' + F + 'px ' + LATIN; k.direction = ar ? 'rtl' : 'ltr';
      k.fillText(a.ad, cx, cy + 172); a.yari = k.measureText(a.ad).width / F * EMA / 2;
      return [(cx - 330) / B, (cy + 8) / Y, (cx + 330) / B, (cy + 248) / Y, 660 / F, 240 / F, (172 - 8) / F];
    });
    dokuA = dokuYap(c); return yer;
  }
  function tampon(v) { var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW); b.n = v.length; return b; }
  function kur() {
    gl = tuval.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' }); if (!gl) throw new Error('webgl');
    ufukP = program(UV, UF); kureP = program(KV, KF); adP = program(KV, AF); zeminP = program(ZV, ZF);
    var yer = sozDoku(), v = [], t = 7, rast = function () { t = (t * 16807) % 2147483647; return t / 2147483647; }, i, j, n;
    for (j = 0; j < SATIR; j++) {
      var dil = yer[j % 5], l = j / SATIR * Math.PI * 2, b = -1.3 - rast() * .25, s = Math.floor(rast() * 8);
      while (b < 1.3) {
        var r = dil[s++ % 8], w = r[4] * EM; n = Math.ceil(w / .05); var ust = l - EM * 1.093, alt = l + EM * .481;
        for (i = 0; i < n; i++) {
          var b0 = b + w * i / n, b1 = b + w * (i + 1) / n, u0 = r[0] + (r[2] - r[0]) * i / n, u1 = r[0] + (r[2] - r[0]) * (i + 1) / n, d = j % 5;
          v.push(b0, ust, u0, r[1], d, b1, ust, u1, r[1], d, b0, alt, u0, r[3], d, b0, alt, u0, r[3], d, b1, ust, u1, r[1], d, b1, alt, u1, r[3], d);
        }
        b += w + EM * .95;
      }
    }
    agU = tampon(v); v = [];

    for (var la = -1.41; la <= 1.41; la += .083) {
      var yakin = 0; ADLAR.forEach(function (a, q) { if (Math.abs(a.en - la) < Math.abs(ADLAR[yakin].en - la)) yakin = q; });
      var c = Math.cos(la), tur = Math.PI * 2, lo = 0, q0 = Math.floor(rast() * 8), kelimeler = [], top = 0;
      while (true) { var rr = yer[ADLAR[yakin].s][q0++ % 8], ww = rr[4] * EMK / c; if (top + ww + EMK / c > tur) break; kelimeler.push([rr, ww]); top += ww; }
      var ara = kelimeler.length ? (tur - top) / kelimeler.length : 0; lo = rast() * tur;
      kelimeler.forEach(function (x) {
        var R = x[0], en = x[1], N = Math.ceil(en / .07), a0 = la + EMK * 1.093, a1 = la - EMK * .481;
        for (var m = 0; m < N; m++) {
          var l0 = lo + en * m / N, l1 = lo + en * (m + 1) / N, U0 = R[0] + (R[2] - R[0]) * m / N, U1 = R[0] + (R[2] - R[0]) * (m + 1) / N;
          v.push(l0, a0, U0, R[1], yakin, l1, a0, U1, R[1], yakin, l0, a1, U0, R[3], yakin, l0, a1, U0, R[3], yakin, l1, a0, U1, R[1], yakin, l1, a1, U1, R[3], yakin);
        }
        lo += en + ara;
      });
    }
    agK = tampon(v); v = [];
    adDoku().forEach(function (r, q) {
      var a = ADLAR[q], c2 = Math.cos(a.en), en = r[4] * EMA / c2, ust2 = a.en + (r[6] - .36) * EMA, boyu = r[5] * EMA, N = 20, M = 6;   // .36 em: büyük harfin ortası enlemin üstünde
      for (var m = 0; m < N; m++) for (var y = 0; y < M; y++) {
        var f = function (p, z) { v.push(a.lo - en / 2 + en * p / N, ust2 - boyu * z / M, r[0] + (r[2] - r[0]) * p / N, r[1] + (r[3] - r[1]) * z / M, q); };
        f(m, y); f(m + 1, y); f(m, y + 1); f(m, y + 1); f(m + 1, y); f(m + 1, y + 1);
      }
      a.yariL = a.yari / c2;
    });
    agA = tampon(v);
    agT = tampon([-1, -1, 3, -1, -1, 3]);
    gl.enable(gl.BLEND); gl.enableVertexAttribArray(0); hazir = true;
  }

  function hesapla(ad) {
    var dar = GH < 440, tel = W < 600, R = Math.max(W * .74, Math.min(W * 1.15, H * .6));
    if (ad === 'secim') { var r = Math.min(W * .435, GH * (dar ? .40 : .365)); return { ust: GH * (dar ? .54 : .53) - r, R: r, P: .2, isik: 1, kure: 1, kara: 0 }; }
    var u = ad === 'giris' ? (dar ? .74 : tel ? .575 : .615) : ad === 'liste' ? (dar ? .90 : tel ? .86 : .80) : (dar ? .97 : tel ? .93 : .90);
    return { ust: (ad === 'giris' ? H : GH) * u, R: R, P: .5, isik: ad === 'giris' ? 1 : ad === 'liste' ? .86 : .70, kure: 0, kara: ad === 'giris' ? 0 : ad === 'liste' ? .6 : 1 };
  }
  function olc() {
    if (!tuval) return;
    var w = document.documentElement.clientWidth || innerWidth, h = tuval.clientHeight || innerHeight; oran = Math.min(devicePixelRatio || 1, 2);
    GH = window.visualViewport ? visualViewport.height * visualViewport.scale : innerHeight; W = w; H = h;
    if (gl) { var tw = Math.round(W * oran), th = Math.round(H * oran); if (tuval.width !== tw || tuval.height !== th) { tuval.width = tw; tuval.height = th; gl.viewport(0, 0, tw, th); } }
    var y = hesapla(hedef); if (gec) gec.b = y; else D = y;
    uyan(); if (gl && bas) ciz(performance.now(), true);
  }
  function poz(ad, sure) {
    hedef = ad; var y = hesapla(ad), z = performance.now();
    if (!D || !sure || az) { D = y; gec = null; } else gec = { a: { ust: D.ust, R: D.R, P: D.P, isik: D.isik, kure: D.kure, kara: D.kara }, b: y, t0: z, sure: sure };
    if (ad === 'secim') { secilen = -1; ADLAR.forEach(function (a, i) { adH[i] = .78; adT[i] = z + (sure ? sure * .5 : 250) + i * 70; }); egimH = 0; }
    else if (secilen < 0) ADLAR.forEach(function (a, i) { adH[i] = 0; adT[i] = 0; });
    uyan(); if (az && gl) ciz(z, true);
  }

  var yumusa = function (x) { x = Math.min(1, Math.max(0, x)); return 1 - Math.pow(1 - x, 4); };
  var iki = function (x) { x = Math.min(1, Math.max(0, x)); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
  var kay = function (a, b, x) { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  function bagla(p, b, n) { gl.useProgram(p.p); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.vertexAttribPointer(0, n, gl.FLOAT, false, n === 2 ? 0 : 20, 0); if (n === 4) { gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 1, gl.FLOAT, false, 20, 16); } else gl.disableVertexAttribArray(1); gl.uniform2f(p.b, W, H); }

  function ciz(z, zorla) {
    if (!gl || !D) return;
    var calisiyor = gec || Math.abs(itki) > .03 || z - hareketZ < 2200 || dogusT && z - dogusT < dogusS + 100 || hedef === 'giris' || hedef === 'secim';
    if (!zorla && !calisiyor && z - sonCizim < 31) return;        // alıştırma sırasında sakin: saniyede 30 kare yeter
    sonCizim = z;
    var dt = Math.min(.05, (z - son) / 1000 || 0), gecen = (z - bas) / 1000, i; son = z;
    if (gec) {
      var t = (z - gec.t0) / gec.sure, e = iki(t), a = gec.a, b = gec.b;
      D.ust = a.ust + (b.ust - a.ust) * e; D.R = Math.exp(Math.log(a.R) + (Math.log(b.R) - Math.log(a.R)) * e); D.P = a.P + (b.P - a.P) * e; D.isik = a.isik + (b.isik - a.isik) * e; D.kara = a.kara + (b.kara - a.kara) * e;
      D.kure = a.kure + (b.kure - a.kure) * (b.kure > a.kure ? kay(.42, .86, t) : kay(.10, .52, t)); if (t >= 1) { D = b; gec = null; if (hedef !== 'secim') secilen = -1; }
    }
    var dg = az || !dogusT ? 1 : yumusa((z - dogusT) / dogusS);
    hiz += ((az ? 0 : .017) - hiz) * Math.min(1, dt * 2.2); aci += (hiz + itki) * dt; boy += ((az ? 0 : .055) + boyItki + itki * .55) * dt;
    itki *= Math.exp(-dt * 2.7); boyItki *= Math.exp(-dt * 1.9); parla *= Math.exp(-dt * 2.4);
    isikH += (1 - isikH) * Math.min(1, dt * 1.6); isik += ((isikH * dg + Math.min(.55, Math.abs(itki) * .2) + parla) - isik) * Math.min(1, dt * 7); kizil *= Math.exp(-dt * 2.4); yesil *= Math.exp(-dt * 1.7);
    gx += (gxH + (az ? 0 : Math.sin(gecen * .13) * .10) - gx) * Math.min(1, dt * 1.8); gy += (gyH - gy) * Math.min(1, dt * 1.8); egim += (egimH - egim) * Math.min(1, dt * 3);
    for (i = 0; i < 5; i++) { agir[i] += (agirH[i] - agir[i]) * Math.min(1, dt * 5); if (z >= adT[i]) adI[i] += ((vurgulu >= 0 && secilen < 0 && adH[i] ? (i === vurgulu ? 1.25 : .42) : adH[i]) - adI[i]) * Math.min(1, dt * (secilen >= 0 ? 9 : 6)); }
    if (az) { isik = 1; for (i = 0; i < 5; i++) { agir[i] = agirH[i]; adI[i] = vurgulu >= 0 && adH[i] ? (i === vurgulu ? 1.25 : .42) : adH[i]; } }
    var ust = D.ust + (1 - dg) * H * .14, R = D.R, gr = R * Math.sqrt(1 - D.P * D.P), cy = ust + R, I = isik * D.isik, ku = D.kure;
    gl.disable(gl.BLEND); bagla(zeminP, agT, 2);
    gl.uniform4f(zeminP.g, W / 2, cy, gr, D.P); gl.uniform1f(zeminP.i, I); gl.uniform1f(zeminP.x, gx); gl.uniform1f(zeminP.kz, kizil); gl.uniform1f(zeminP.ys, yesil); gl.uniform1f(zeminP.o, oran); gl.uniform1f(zeminP.ku, ku); gl.uniform1f(zeminP.kr, D.kara);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (ust > H + 4) return;
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    if (ku < .999) {
      var eg = -.10 + gx * .06; bagla(ufukP, agU, 4); gl.bindTexture(gl.TEXTURE_2D, dokuS);
      gl.uniform4f(ufukP.g, W / 2, cy, gr, D.P); gl.uniform1f(ufukP.d, aci); gl.uniform2f(ufukP.e, Math.cos(eg), Math.sin(eg)); gl.uniform1fv(ufukP.ag, agir);
      gl.uniform1f(ufukP.i, I); gl.uniform1f(ufukP.x, gx); gl.uniform1f(ufukP.kz, kizil); gl.uniform1f(ufukP.ys, yesil); gl.uniform1f(ufukP.op, 1 - ku);
      gl.uniform4f(ufukP.w, (z - dalga[0]) / 1000, (z - dalga[1]) / 1000, (z - dalga[2]) / 1000, (z - dalga[3]) / 1000);
      gl.drawArrays(gl.TRIANGLES, 0, agU.n / 5);
    }
    if (ku > .001) {
      var sal = (az ? 0 : Math.sin(gecen * .31) * .030) + gx * .42, yt = -.02 + gy * .34 + egim, rl = -.085 + gx * .05, M = [Math.cos(yt), Math.sin(yt), Math.cos(rl), Math.sin(rl)], ma = [], w = [];
      ADLAR.forEach(function (x, j) { ma.push(x.lo, x.en, x.yariL + .02); w.push(vurgulu < 0 ? 1 : j === vurgulu ? 2.1 : .5); });
      var adG = Math.max.apply(null, adI); if (!ciz.w) ciz.w = [1, 1, 1, 1, 1]; for (i = 0; i < 5; i++) ciz.w[i] += (w[i] - ciz.w[i]) * Math.min(1, az ? 1 : dt * 6);
      bagla(kureP, agK, 4); gl.bindTexture(gl.TEXTURE_2D, dokuS); gl.uniform4f(kureP.g, W / 2, cy, gr, D.P); gl.uniform4f(kureP.m, M[0], M[1], M[2], M[3]); gl.uniform1f(kureP.d, boy + gx * .42); gl.uniform1fv(kureP.ag, ciz.w);
      gl.uniform3fv(kureP.ma, ma); gl.uniform1f(kureP.ml, sal); gl.uniform1f(kureP.mg, Math.min(1, adG * 1.6)); gl.uniform1f(kureP.i, I); gl.uniform1f(kureP.kz, kizil); gl.uniform1f(kureP.ys, yesil); gl.uniform1f(kureP.op, ku);
      gl.drawArrays(gl.TRIANGLES, 0, agK.n / 5);
      bagla(adP, agA, 4); gl.bindTexture(gl.TEXTURE_2D, dokuA); gl.uniform4f(adP.g, W / 2, cy, gr, D.P); gl.uniform4f(adP.m, M[0], M[1], M[2], M[3]); gl.uniform1f(adP.d, sal); gl.uniform1fv(adP.ag, adI); gl.uniform1f(adP.op, ku * dg);
      gl.drawArrays(gl.TRIANGLES, 0, agA.n / 5);
      if (yerCb) yerCb(ADLAR.map(function (x) {
        var lo = x.lo + sal, qx = Math.cos(x.en) * Math.sin(lo), qy = Math.sin(x.en), qz = Math.cos(x.en) * Math.cos(lo), y2 = qy * M[0] - qz * M[1], z2 = qy * M[1] + qz * M[0], x3 = qx * M[2] - y2 * M[3], y3 = qx * M[3] + y2 * M[2], s = gr / (1 - D.P * z2);
        return { x: W / 2 + x3 * s, y: cy - y3 * s };
      }), { cx: W / 2, cy: cy, R: R });
    }
  }
  function dongu(z) { if (!gl) return; kare = requestAnimationFrame(dongu); ciz(z); }
  function uyan() { hareketZ = performance.now(); }

  return {
    ADLAR: ADLAR, az: az,

    baslat: function (ad) {
      if (tuval) return tuval;
      tuval = document.createElement('canvas'); tuval.id = 'sahne'; tuval.setAttribute('aria-hidden', 'true'); document.body.prepend(tuval); hedef = ad || 'giris';
      W = document.documentElement.clientWidth || innerWidth; oran = Math.min(devicePixelRatio || 1, 2);
      try { kur(); } catch (e) { gl = null; tuval.remove(); tuval = null; document.documentElement.classList.add('yalin'); return null; }
      tuval.addEventListener('webglcontextlost', function () { gl = null; cancelAnimationFrame(kare); document.documentElement.classList.add('yalin'); });
      bas = son = performance.now(); D = null; olc(); return tuval;
    },
    var_: function () { return !!gl; },
    dogus: function (sure) { dogusT = performance.now(); dogusS = sure || 1900; isik = 0; uyan(); if (gl) { cancelAnimationFrame(kare); if (az) { isik = 1; ciz(dogusT, true); } else kare = requestAnimationFrame(dongu); } },

    sok: function () { if (tuval && tuval.parentNode) tuval.remove(); },
    tak: function () {
      if (!tuval) { document.documentElement.classList.add('yalin'); return; }
      document.body.prepend(tuval); if (!gl) { document.documentElement.classList.add('yalin'); tuval.remove(); return; }
      olc(); cancelAnimationFrame(kare); ciz(performance.now(), true); if (!az) kare = requestAnimationFrame(dongu);
    },
    olc: olc, poz: poz, hedef: function () { return hedef; }, ufuk: function () { return D ? D.ust : innerHeight; },

    donus: function (yon, guc) { if (az) return; itki = yon * (guc || 2.2); uyan(); },
    dalga: function (guc) { if (az) return; dalga[di++ % 4] = performance.now(); isikH = Math.min(1.35, isikH + (guc || .09)); uyan(); },
    dogru: function (oran_) { if (az) return; yesil = Math.max(yesil, .9 * (oran_ == null ? 1 : oran_)); parla = .30; dalga[di++ % 4] = performance.now(); uyan(); },
    yanlis: function () { if (az) return; hiz = -.34; kizil = 1; isikH = .55; uyan(); },
    dil: function (kod) { KOD.forEach(function (k, i) { agirH[i] = !kod ? 1 : k === kod ? 1.45 : .30; }); uyan(); },
    vurgu: function (i) { if (vurgulu === i) return; vurgulu = i; if (i >= 0) egimH = -ADLAR[i].en * .10; else egimH = 0; uyan(); if (az && gl) ciz(performance.now(), true); },

    sec: function (i) { secilen = i; vurgulu = -1; ADLAR.forEach(function (a, j) { adH[j] = j === i ? 1.4 : 0; adT[j] = 0; }); egimH = -ADLAR[i].en * .55; parla = .25; uyan(); },
    yerler: function (f) { yerCb = f; },
    cevir: function (dx) { if (az) return; boyItki = Math.max(-5, Math.min(5, boyItki + dx * .02)); uyan(); },
    kaydir: function (dy) { if (az || !D) return; aci -= dy / D.R * .55; uyan(); },
    fare: function (x, y) { gxH = (x - .5) * .55; gyH = (y - .5) * .55; }
  };
})();
