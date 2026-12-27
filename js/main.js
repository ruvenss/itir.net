/* Itir Orcun: progressive enhancement only. The page is complete without this file. */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const dpr = () => Math.min(devicePixelRatio || 1, 1.75);

  /* 1. The hero painting opens as a blueprint, blooms into colour and turns slowly above its reflection (WebGL).
        Falls back to the plain image. */
  const water = () => {
    const box = $('.water'), img = $('img', box);
    box.classList.add('plain');
    if (still.matches) return;
    const cv = document.createElement('canvas'), gl = cv.getContext('webgl', { antialias: false });
    if (!gl) return;
    cv.setAttribute('aria-hidden', 'true');
    const shader = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; };
    const p = gl.createProgram();
    gl.attachShader(p, shader(gl.VERTEX_SHADER, 'attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0.,1.);}'));
    gl.attachShader(p, shader(gl.FRAGMENT_SHADER, `precision highp float;varying vec2 v;uniform sampler2D t;uniform vec2 s;uniform float m,k,h,z;
      const vec2 O=vec2(.53,.6);const vec3 I=vec3(.09,.141,.302);
      float lum(vec2 u){return dot(texture2D(t,u).rgb,vec3(.3,.59,.11));}
      void main(){
        vec2 q=vec2(v.x,1.-v.y)*s,p=q;
        float D=max(q.y-h,0.),B=smoothstep(-1.,1.,q.y-h),n=D/(s.y-h);
        if(q.y>h)p.y=h-D*1.15;
        vec2 b=vec2(s.x,h),u=p/b;float c=b.x/b.y;u=c>k?vec2(u.x,(u.y-.5)*k/c+.5):vec2((u.x-.5)*c/k+.5,u.y);
        vec2 y=(u-O)*vec2(k,1.);float R=length(y),A=.05*sin(m*.35)*exp(-R*2.2);
        y=mat2(cos(A),-sin(A),sin(A),cos(A))*y/(1.+z*.9);u=clamp(O+y/vec2(k,1.),.003,.997);
        vec3 col=texture2D(t,u).rgb;vec2 x=vec2(1.1/960.,1.1/350.);
        float G=length(vec2(lum(u+vec2(x.x,0.))-lum(u-vec2(x.x,0.)),lum(u+vec2(0.,x.y))-lum(u-vec2(0.,x.y))));
        vec2 grid=abs(fract(p/38.)-.5);float line=smoothstep(.485,.5,max(grid.x,grid.y));
        vec3 plan=I*1.05+vec3(.78,.86,1.)*smoothstep(.07,.42,G)*.95+line*.07;
        float W=length((p-vec2(.5+(O.x-.5)*max(1.,k/c),O.y)*b)/b.y);W+=min(1.,W*W*4.)*(.05*sin(atan(y.y,y.x)*7.+m)+.03*sin(atan(y.y,y.x)*17.-m*2.));
        float F=max(m-.9,0.);F=F*F*.42;float on=smoothstep(F,F-.22,W);
        col=mix(plan,col,on);col+=vec3(1.,.72,.42)*exp(-pow((W-F+.05)*16.,2.))*.55*step(.01,F);
        vec3 deep=mix(col*vec3(.44,.52,.76),I,.3+.5*n);
        col=mix(col,deep,B);col+=vec3(.75,.85,1.)*exp(-abs(q.y-h)*.55)*.3;
        gl_FragColor=vec4(col,1.);}`));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return;
    gl.useProgram(p);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.bindAttribLocation(p, 0, 'a');
    gl.vertexAttribPointer(gl.getAttribLocation(p, 'a'), 2, gl.FLOAT, false, 0, 0);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    for (const [a, b] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
    try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img); } catch { return; } // file:// blocks textures
    const U = n => gl.getUniformLocation(p, n), us = U('s'), um = U('m'), uk = U('k'), uh = U('h'), uz = U('z');
    let t0 = 0; const now = () => t0 && (performance.now() - t0) / 1000; // the opening waits until the painting is on screen
    let W = 1, H = 1, raf = 0, seen = false;
    const size = () => { W = box.clientWidth; H = box.clientHeight; const s = Math.min(dpr(), 1.5); cv.width = W * s; cv.height = H * s; gl.viewport(0, 0, cv.width, cv.height); };
    const frame = () => {
      const m = now();
      gl.uniform2f(us, W, H); gl.uniform1f(um, m); gl.uniform1f(uk, img.naturalWidth / img.naturalHeight); gl.uniform1f(uh, H * .66); gl.uniform1f(uz, Math.min(1, scrollY / H));
      gl.drawArrays(gl.TRIANGLES, 0, 3); raf = requestAnimationFrame(frame);
    };
    const play = () => { cancelAnimationFrame(raf); if (seen && !still.matches) raf = requestAnimationFrame(frame); };
    box.append(cv); size();
    new ResizeObserver(size).observe(box);
    new IntersectionObserver(e => { const x = e.at(-1); seen = x.isIntersecting; if (x.intersectionRatio >= .5) t0 ||= performance.now(); else if (now() < 4) t0 = 0; play(); }, { threshold: [0, .5] }).observe(box);
    still.addEventListener('change', () => { cv.hidden = still.matches; box.classList.toggle('plain', still.matches); play(); });
    cv.addEventListener('webglcontextlost', () => { cancelAnimationFrame(raf); cv.remove(); box.classList.add('plain'); });
    box.classList.remove('plain'); cv.classList.add('on');
  };
  const h1 = $('h1'); h1.setAttribute('aria-label', h1.textContent);
  h1.replaceChildren(...[...h1.textContent].map((c, i) => { const s = document.createElement('i'); s.textContent = c; s.style.setProperty('--i', i); s.ariaHidden = 'true'; return s; }));
  const hero = $('.water img');
  hero.decode ? hero.decode().then(water, () => {}) : addEventListener('load', water);

  /* Rainbow ring: scroll turns it, each canvas pauses facing the visitor and colours the room */
  const ring = () => {
    const sec = $('.rainbow'), hub = $('.seven'), cards = $$('a', hub), room = ['#38225a', '#0b2f86', '#0c5b6d', '#155634', '#7c5406', '#93380f', '#961f55'];
    let t = 0, raf = 0, seen = false, last = -1;
    cards.forEach((a, i) => a.style.setProperty('--n', i));
    const goal = () => { const r = sec.getBoundingClientRect(), k = Math.min(1, Math.max(0, (60 - r.top) / (r.height - innerHeight + 60))) * 6, i = Math.floor(k), f = k - i; return i + (f < .5 ? 4 * f ** 3 : 1 - (2 - 2 * f) ** 3 / 2); };
    const frame = () => {
      const g = goal(); t += (g - t) * .14; if (Math.abs(g - t) < 5e-4) t = g;
      hub.style.setProperty('--t', t.toFixed(4));
      cards.forEach((a, i) => a.style.setProperty('--o', (.16 + .84 * Math.max(0, Math.cos((i - t) * .8976)) ** 1.6).toFixed(3)));
      const n = Math.round(t); if (n !== last) { last = n; sec.style.backgroundColor = room[n]; cards.forEach((a, i) => { a.style.pointerEvents = i === n ? '' : 'none'; }); }
      raf = seen && !still.matches ? requestAnimationFrame(frame) : 0;
    };
    const set = () => { sec.classList.toggle('ring', !still.matches); if (still.matches) { sec.style.backgroundColor = ''; cards.forEach(a => { a.style.pointerEvents = ''; }); last = -1; } else if (seen && !raf) raf = requestAnimationFrame(frame); };
    set(); still.addEventListener('change', set);
    new IntersectionObserver(e => { seen = e.at(-1).isIntersecting; set(); }).observe(sec);
    cards.forEach((a, i) => a.addEventListener('focus', () => { if (!still.matches && a.matches(':focus-visible')) scrollTo({ top: scrollY + sec.getBoundingClientRect().top - 60 + (sec.offsetHeight - innerHeight + 60) * i / 6 }); }));
  };
  ring();

  /* Exhibitions: her marbled moon of 1993 becomes a globe that visits each solo show in order.
     City positions are true latitudes and longitudes; the list below the globe holds the same facts. */
  const voyage = () => {
    const sec = $('.voyage'), deck = $('.deck'), city = { Ankara: [39.93, 32.86], Tehran: [35.69, 51.39], Paris: [48.86, 2.35], Brussels: [50.85, 4.35] };
    const stops = $$('#solo li').map(li => { const [y, t] = $$('span', li).map(s => s.textContent), c = Object.keys(city).find(k => t.includes(k)); return { y, t, c, p: city[c].map(d => d * Math.PI / 180) }; });
    const back = document.createElement('canvas'), top = document.createElement('canvas'), now = document.createElement('p'), g = top.getContext('2d'), gl = back.getContext('webgl', { alpha: true, premultipliedAlpha: true });
    now.className = 'now'; for (const e of [back, top, now]) e.ariaHidden = 'true'; now.append(document.createElement('b'), document.createElement('span'));
    let W = 0, H = 0, s = 1, raf = 0, seen = false, last = -1, t = 0, ready = false, U;
    const globe = () => {
      if (!gl) return;
      const p = gl.createProgram(), sh = (k, src) => { const o = gl.createShader(k); gl.shaderSource(o, src); gl.compileShader(o); gl.attachShader(p, o); };
      sh(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}');
      sh(gl.FRAGMENT_SHADER, `precision highp float;uniform sampler2D t;uniform vec3 c;uniform vec2 o;uniform float h,m;
        float hs(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
        void main(){vec2 q=(vec2(gl_FragCoord.x,h-gl_FragCoord.y)-c.xy)/c.z;q.y=-q.y;float r=length(q);
          vec2 g=gl_FragCoord.xy/7.;vec2 f=floor(g);float k=hs(f);vec3 col=vec3(.8,.87,1.)*step(.991,k)*smoothstep(.45,.0,length(fract(g)-.5))*(.35+.45*sin(m*1.3+k*900.));float al=0.;
          float glow=exp(-max(r-1.,0.)*7.);col+=vec3(.25,.42,.85)*glow*.55;
          if(r<1.){float z=sqrt(1.-r*r),la=asin(clamp(q.y*cos(o.x)+z*sin(o.x),-1.,1.)),lo=o.y+atan(q.x,z*cos(o.x)-q.y*sin(o.x));
            float dl=lo-.45,A=.62;vec3 w=vec3(cos(la)*sin(dl),sin(la)*cos(A)-cos(la)*cos(dl)*sin(A),sin(la)*sin(A)+cos(la)*cos(dl)*cos(A));
            vec2 u=w.xy*sqrt(2./(1.02+w.z))/1.85;u*=min(1.,.98/max(length(u),.001));vec3 x=texture2D(t,vec2(.48,.483)+vec2(u.x,-u.y)*vec2(.375,.26)).rgb;x=pow(x,vec3(1.45));
            vec3 n=vec3(q,z);float d=clamp(dot(n,normalize(vec3(-.5,.6,.75))),0.,1.);
            x=mix(x*vec3(.42,.5,.85),x*vec3(1.08,1.04,1.),d);x*=.14+.95*d;x+=vec3(.3,.5,1.)*pow(1.-z,2.6)*.7;
            float e=smoothstep(1.,1.-2.5/c.z,r);col=mix(col,x,e);al=e;}
          gl_FragColor=vec4(col,max(al,max(col.r,max(col.g,col.b))));}`);
      gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return;
      gl.useProgram(p); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const l = gl.getAttribLocation(p, 'a'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
      const im = new Image(); im.onload = () => { try { gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); for (const [a, b] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, a, b); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im); ready = true; } catch { /* the drawn globe remains */ } };
      im.src = 'images/marbling-1993.webp'; U = n => gl.getUniformLocation(p, n); U = { c: U('c'), o: U('o'), h: U('h'), m: U('m') };
    };
    const vec = ([a, o]) => [Math.cos(a) * Math.sin(o), Math.sin(a), Math.cos(a) * Math.cos(o)];
    const slerp = (a, b, k) => { const w = Math.acos(Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2])); if (w < 1e-4) return a; const p = Math.sin((1 - k) * w) / Math.sin(w), q = Math.sin(k * w) / Math.sin(w); return a.map((v, i) => v * p + b[i] * q); };
    stops.forEach(o => { o.v = vec(o.p); });
    const frame = ms => {
      const b = sec.getBoundingClientRect(), k = Math.min(1, Math.max(0, (60 - b.top) / (b.height - innerHeight + 60))) * (stops.length - 1), i0 = Math.floor(k), f = k - i0, goal = i0 + (f < .5 ? 4 * f ** 3 : 1 - (2 - 2 * f) ** 3 / 2);
      t += (goal - t) * .12; if (Math.abs(goal - t) < 4e-4) t = goal;
      const m = ms / 1000, i = Math.min(stops.length - 2, Math.floor(t)), u = t - i, A = stops[i], B = stops[i + 1], hop = Math.sin(u * Math.PI), c = slerp(A.v, B.v, u);
      const la = Math.asin(c[1]) - .2, lo = Math.atan2(c[0], c[2]) + .05 * Math.sin(m * .25), wide = W > 820;
      const Z = (wide ? Math.min(H * .6, W * .36) : Math.min(W * .56, H * .33)) * (1 - .12 * hop), X = wide ? W * .71 : W * .5, Y = wide ? H * .54 : H * .39;
      if (ready) { gl.uniform3f(U.c, X * s, Y * s, Z * s); gl.uniform2f(U.o, la, lo); gl.uniform1f(U.h, H * s); gl.uniform1f(U.m, m); gl.drawArrays(gl.TRIANGLES, 0, 3); }
      const cl = Math.cos(la), sl = Math.sin(la), co = Math.cos(lo), so = Math.sin(lo);
      const P = (v, h = 1) => { const x = v[0] * co - v[2] * so, w = v[0] * so + v[2] * co, y = v[1] * cl - w * sl, z = v[1] * sl + w * cl; return [X + x * h * Z, Y - y * h * Z, z > 0 || (x * x + y * y) * h * h > 1]; };
      const path = (n, at, col, lw) => { g.beginPath(); let on = false; for (let j = 0; j <= n; j++) { const q = at(j / n); if (q[2]) on ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); on = q[2]; } g.strokeStyle = col; g.lineWidth = lw; g.stroke(); };
      g.setTransform(s, 0, 0, s, 0, 0); g.clearRect(0, 0, W, H); g.lineCap = 'round';
      const D = Math.PI / 180;
      for (let a = -60; a <= 75; a += 15) path(72, j => P(vec([a * D, j * 2 * Math.PI])), '#ffffff2b', 1);
      for (let o = 0; o < 360; o += 15) path(40, j => P(vec([(j * 150 - 75) * D, o * D])), '#ffffff2b', 1);
      // orbits, after the ellipses in her blue painting
      ['#1f86a8', '#e4e3f5', '#f39443', '#2f8f6b', '#e4e3f5', '#1f86a8'].forEach((col, n) => { const r = 1.14 + n * .07, T = 1.23 + n * .018, R0 = -.32; path(120, j => { const a = j * 2 * Math.PI, x = Math.cos(a) * r, y0 = Math.sin(a) * r, y = y0 * Math.cos(T), z = -y0 * Math.sin(T), X2 = x * Math.cos(R0) - y * Math.sin(R0), Y2 = x * Math.sin(R0) + y * Math.cos(R0); return [X + X2 * Z, Y + Y2 * Z, z > 0 || X2 * X2 + Y2 * Y2 > 1]; }, col + (n % 2 ? '99' : 'cc'), n % 2 ? 1 : 2.4); const a = m * (.22 - n * .02) + n * 1.9, x = Math.cos(a) * r, y0 = Math.sin(a) * r, y = y0 * Math.cos(T), z = -y0 * Math.sin(T), px = x * Math.cos(R0) - y * Math.sin(R0), py = x * Math.sin(R0) + y * Math.cos(R0); if (z > 0 || px * px + py * py > 1) { g.beginPath(); g.arc(X + px * Z, Y + py * Z, 3 + n % 3 * 1.6, 0, 7); g.fillStyle = col; g.fill(); } });
      const arc = (a, b, to, col, lw) => path(48, j => P(slerp(a.v, b.v, j * to), 1 + Math.sin(j * to * Math.PI) * .14), col, lw);
      for (let j = 0; j < i; j++) if (stops[j].c !== stops[j + 1].c) arc(stops[j], stops[j + 1], 1, '#0a113066', 5), arc(stops[j], stops[j + 1], 1, '#ffc58a', 2);
      if (A.c !== B.c && u > .002) { arc(A, B, u, '#0a113088', 11); arc(A, B, u, '#f39443', 5); arc(A, B, u, '#fff1dc', 1.6); }
      const n = Math.round(t), here = stops[n].c, met = new Set(stops.slice(0, n + 1).map(o => o.c));
      g.font = '19px Marcellus, serif'; g.textBaseline = 'middle';
      for (const c of met) { const q = P(vec(city[c].map(d => d * D))); if (!q[2]) continue; const cur = c === here, [al, ox, oy] = { Paris: ['right', -14, 14], Brussels: ['left', 12, -14], Ankara: ['center', 0, 26], Tehran: ['center', 0, -24] }[c];
        if (cur) for (let r = 0; r < 3; r++) { const e = (m * .45 + r / 3) % 1; g.beginPath(); g.arc(q[0], q[1], 6 + e * 46, 0, 7); g.strokeStyle = `rgba(255,190,120,${(1 - e) * .8})`; g.lineWidth = 2; g.stroke(); }
        g.beginPath(); g.arc(q[0], q[1], cur ? 8 : 4.5, 0, 7); g.fillStyle = cur ? '#f39443' : '#fff'; g.fill(); g.lineWidth = 2; g.strokeStyle = '#fff'; g.stroke();
        g.textAlign = al; g.lineWidth = 5; g.strokeStyle = '#0a1130dd'; g.lineJoin = 'round'; const lx = Math.min(q[0] + ox, W - 40), ly = q[1] + oy; g.strokeText(c, lx, ly); g.fillStyle = '#fff'; g.fillText(c, lx, ly); }
      if (n !== last) { last = n; now.firstChild.textContent = stops[n].y; now.lastChild.textContent = stops[n].t; now.classList.remove('a'); void now.offsetWidth; now.classList.add('a'); }
      raf = seen && !still.matches ? requestAnimationFrame(frame) : 0;
    };
    const size = () => { W = deck.clientWidth; H = deck.clientHeight; s = Math.min(dpr(), 1.5); for (const c of [back, top]) { c.width = W * s; c.height = H * s; } gl?.viewport(0, 0, back.width, back.height); };
    const set = () => { const on = !still.matches; sec.classList.toggle('on', on); for (const e of [back, top, now]) e.hidden = !on; if (on) { size(); if (seen && !raf) raf = requestAnimationFrame(frame); } };
    deck.append(back, top, now); set(); still.addEventListener('change', set); new ResizeObserver(() => { if (!still.matches) size(); }).observe(deck);
    let made = false; new IntersectionObserver(e => { seen = e.at(-1).isIntersecting; if (seen && !made) { made = true; globe(); } if (seen && !raf && !still.matches) raf = requestAnimationFrame(frame); }, { rootMargin: '400px' }).observe(sec);
  };
  voyage();

  /* Finale: the sun is one of her Rainbow canvases, the clouds are her coral diptych */
  const sunrise = () => {
    const sec = $('footer'), box = $('.in', sec); if (still.matches) return;
    const c = document.createElement('canvas'), gl = c.getContext('webgl', { antialias: false }); if (!gl) return;
    const p = gl.createProgram(), sh = (k, src) => { const o = gl.createShader(k); gl.shaderSource(o, src); gl.compileShader(o); gl.attachShader(p, o); };
    sh(gl.VERTEX_SHADER, 'attribute vec2 v;void main(){gl_Position=vec4(v,0.,1.);}');
    sh(gl.FRAGMENT_SHADER, `precision highp float;uniform sampler2D a,b;uniform vec2 s;uniform float m,p,r;
      float hs(vec2 q){q=fract(q*vec2(123.34,456.21));q+=dot(q,q+45.32);return fract(q.x*q.y);}
      float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
      float H;
      vec3 sky(vec2 q){float g=clamp(q.y/H,0.,1.);
        vec3 night=mix(vec3(.02,.035,.11),vec3(.09,.13,.32),g);
        vec3 day=mix(vec3(.2,.07,.3),vec3(.56,.11,.2),smoothstep(.0,.55,g));day=mix(day,vec3(.95,.5,.22),smoothstep(.5,.9,g));day=mix(day,vec3(1.,.83,.5),smoothstep(.86,1.,g));
        float k=smoothstep(0.,.75,p);vec3 col=mix(night,day,k);
        vec2 u=vec2(q.x/s.x*.8+.1+m*.004,g*.85+.05)+(vec2(n(q*.004+m*.05),n(q*.004+9.-m*.04))-.5)*.16;
        vec3 t=texture2D(b,vec2(abs(mod(u.x+1.,2.)-1.),u.y)).rgb;col+=(t-vec3(.62,.42,.33))*(.1+.42*k)*smoothstep(0.,.4,g);
        vec2 z=q/6.;float w=hs(floor(z));col+=step(.992,w)*smoothstep(.5,.0,length(fract(z)-.5))*(1.-k)*(1.-g)*.9;
        vec2 e=(q-vec2(s.x*.5,H+r*1.15-r*(s.x>s.y?1.08:1.75)*smoothstep(.05,.95,p)))/r;float d=length(e);
        col+=vec3(1.,.55,.22)*exp(-max(d-1.,0.)*1.9)*.62*(.25+.75*k);
        float ray=n(vec2(atan(e.y,e.x)*9.,m*.25))*.6+n(vec2(atan(e.y,e.x)*21.,-m*.2))*.4;col+=vec3(1.,.7,.35)*pow(ray,2.)*exp(-max(d-1.,0.)*.9)*.4*k*step(1.,d);
        float A=m*.06;vec2 f=mat2(cos(A),-sin(A),sin(A),cos(A))*e;vec3 x=texture2D(a,clamp(f*.5*.98+.5,.004,.996)).rgb;
        x=x*vec3(1.22,1.05,.8)+vec3(.24,.13,.02)+vec3(1.,.72,.36)*pow(min(d,1.),5.)*.5;
        return mix(col,x,smoothstep(1.,1.-3./r,d));}
      void main(){vec2 q=vec2(gl_FragCoord.x,s.y-gl_FragCoord.y);H=s.y*.7;vec3 col;
        if(q.y<H)col=sky(q);
        else{float D=q.y-H,k=D/(s.y-H);vec2 w=q;float z=1./(k+.08);
          float wa=n(vec2(q.x*.006*z*.35+m*.25,z*7.+m*1.1))-.5,wb=n(vec2(q.x*.02*z*.3-m*.3,z*15.+m*1.7))-.5;
          w.y=H-D*1.35-(wa+wb*.6)*(8.+90.*k);w.x+=(wa*1.4+wb)*(10.+110.*k);
          col=sky(vec2(w.x,clamp(w.y,0.,H-1.)))*mix(vec3(.85,.78,.86),vec3(.2,.12,.26),smoothstep(0.,.62,k));
          float gl=smoothstep(.22,.5,wa+wb*.7)*exp(-pow((q.x-s.x*.5)/(r*(.7+k)),2.));col+=vec3(1.,.8,.5)*gl*.5*smoothstep(.1,.8,p)*(1.-smoothstep(.15,.5,k));
          col+=vec3(1.,.85,.6)*exp(-D*.35)*.35*p;}
        gl_FragColor=vec4(col+(hs(q+fract(m))-.5)*.018,1.);}`);
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return;
    gl.useProgram(p); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const l = gl.getAttribLocation(p, 'v'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
    const U = k => gl.getUniformLocation(p, k), us = U('s'), um = U('m'), up = U('p'), ur = U('r');
    const load = (src, unit, name) => new Promise((ok, no) => { const im = new Image(); im.onload = () => { try { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); for (const [x, y] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, x, y); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im); gl.uniform1i(U(name), unit); ok(); } catch (e) { no(e); } }; im.onerror = no; im.src = src; });
    let raf = 0, seen = false, k = 0, on = false;
    const size = () => { const s = Math.min(dpr(), 1.25); c.width = box.clientWidth * s; c.height = box.clientHeight * s; gl.viewport(0, 0, c.width, c.height); };
    const frame = ms => {
      const b = sec.getBoundingClientRect(), g = Math.min(1, Math.max(0, (innerHeight * .5 - b.top) / (b.height - innerHeight * .55)));
      k += (g - k) * .09; sec.classList.toggle('lit', k > .5);
      gl.uniform2f(us, c.width, c.height); gl.uniform1f(um, ms / 1000 % 1000); gl.uniform1f(up, k); gl.uniform1f(ur, Math.min(c.height * .23, c.width * .36)); gl.drawArrays(gl.TRIANGLES, 0, 3);
      raf = seen && on ? requestAnimationFrame(frame) : 0;
    };
    const go = () => { if (seen && on && !raf) raf = requestAnimationFrame(frame); };
    const off = () => { on = false; cancelAnimationFrame(raf); raf = 0; sec.classList.remove('dawn', 'lit'); c.remove(); };
    Promise.all([load('images/rainbow-5.webp', 0, 'a'), load('images/coral-diptych-720.webp', 1, 'b')]).then(() => { c.ariaHidden = 'true'; box.prepend(c); sec.classList.add('dawn'); on = true; size(); new ResizeObserver(size).observe(box); go(); }).catch(() => {});
    new IntersectionObserver(e => { seen = e.at(-1).isIntersecting; go(); }).observe(sec);
    still.addEventListener('change', () => { if (still.matches) off(); }); c.addEventListener('webglcontextlost', off);
  };
  sunrise();

  /* Press cuttings can be picked up, thrown a little and left anywhere on the mat */
  let pile = 2;
  $$('.press figure').forEach(f => {
    let x = 0, y = 0, d = null, vx = 0, vy = 0, moved = false, raf = 0;
    const put = () => { f.style.setProperty('--dx', x + 'px'); f.style.setProperty('--dy', y + 'px'); };
    f.addEventListener('dragstart', e => e.preventDefault());
    f.addEventListener('pointerdown', e => { if (e.button) return; cancelAnimationFrame(raf); d = { x: e.clientX, y: e.clientY, id: e.pointerId }; moved = false; vx = vy = 0; });
    f.addEventListener('pointermove', e => {
      if (!d || e.pointerId !== d.id) return; const a = e.clientX - d.x, b = e.clientY - d.y;
      if (!moved) { if (Math.hypot(a, b) < 7) return; moved = true; f.setPointerCapture(d.id); f.classList.add('held'); f.style.zIndex = ++pile; }
      x += a; y += b; vx = vx * .6 + a * .4; vy = vy * .6 + b * .4; d.x = e.clientX; d.y = e.clientY; put();
    });
    const drop = () => { if (!d) return; d = null; f.classList.remove('held'); if (!moved || still.matches) return; const slide = () => { vx *= .9; vy *= .9; x += vx; y += vy; put(); if (Math.hypot(vx, vy) > .3) raf = requestAnimationFrame(slide); }; slide(); };
    f.addEventListener('pointerup', drop); f.addEventListener('pointercancel', drop);
    f.addEventListener('click', e => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
  });

  /* Keyboard focus inside the scroll-driven river brings its stop on screen */
  $('.river').addEventListener('focusin', e => {
    const sec = $('.life'), li = e.target.closest('li'), ol = $('.river'); if (!li || !e.target.matches(':focus-visible') || getComputedStyle($('.sail')).position !== 'sticky') return;
    const go = Math.min(1, Math.max(0, (li.offsetLeft - (innerWidth - li.offsetWidth) / 2) / (ol.offsetWidth - innerWidth)));
    scrollTo({ top: scrollY + sec.getBoundingClientRect().top + (sec.offsetHeight - innerHeight) * (.02 + .95 * go) });
  });

  /* 2. Lightbox: links open the image file itself when JavaScript is off */
  const box = $('dialog'), glow = $('i', box), cap = $('p', box);
  let set = [], at = 0;
  const show = (i, cls) => {
    at = (i + set.length) % set.length;
    const a = set[at], im = $('img', a), n = document.createElement('img');
    n.src = a.href; n.alt = im.alt; n.draggable = false; n.className = cls || ''; n.style.setProperty('--r', im.getAttribute('width') / im.getAttribute('height'));
    glow.style.backgroundImage = `url("${im.currentSrc || im.src}")`;
    $('img', box).replaceWith(n); cap.textContent = a.dataset.cap; return n;
  };
  const morph = (from, act) => { // the painting itself flies between the wall and the screen
    if (!document.startViewTransition || still.matches) return void act();
    from.style.viewTransitionName = 'art'; let to;
    const v = document.startViewTransition(async () => { from.style.viewTransitionName = ''; to = act(); if (to) { to.style.viewTransitionName = 'art'; await to.decode().catch(() => {}); } });
    v.ready.catch(() => {}); v.finished.finally(() => { if (to) to.style.viewTransitionName = ''; });
  };
  const close = () => { const t = $('img', set[at]), r = t.getBoundingClientRect(), back = r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth; morph($('img', box), () => { box.close(); return back ? t : null; }); };
  $$('[data-set]').forEach(s => { const links = $$('a[data-cap]', s); links.forEach((a, i) => a.addEventListener('click', e => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); set = links; morph($('img', a), () => { const n = show(i); box.showModal(); return n; }); })); });
  $('#prev').addEventListener('click', () => show(at - 1, 'go'));
  $('#next').addEventListener('click', () => show(at + 1, 'go'));
  $('#close').addEventListener('click', close);
  box.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') show(at - 1, 'go'); if (e.key === 'ArrowRight') show(at + 1, 'go'); });
  // tap to look closer, move to explore, swipe to change painting
  let sx = null, sy = 0;
  const aim = (n, e) => { const w = n.offsetWidth, h = n.offsetHeight, l = (box.clientWidth - w) / 2; n.style.transformOrigin = `${Math.min(100, Math.max(0, (e.clientX - l) / w * 100))}% ${Math.min(100, Math.max(0, (e.clientY - n.offsetTop) / h * 100))}%`; };
  box.addEventListener('pointerdown', e => { sx = e.clientX; sy = e.clientY; });
  box.addEventListener('pointermove', e => { const n = $('img', box); if (n.classList.contains('in')) aim(n, e); });
  box.addEventListener('pointerup', e => {
    if (sx === null) return; const dx = e.clientX - sx, dy = e.clientY - sy, n = $('img', box), big = n.classList.contains('in'); sx = null;
    if (!big && Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) return void show(at + (dx < 0 ? 1 : -1), 'go');
    if (Math.hypot(dx, dy) > 8) return;
    if (e.target === n) { aim(n, e); n.classList.toggle('in'); } else if (e.target === box || e.target === glow) close();
  });

  /* Canvases on the wall lean towards the pointer and catch its light */
  if (matchMedia('(hover:hover)').matches) $$('.wall a').forEach(a => {
    const d = $('div', a), wide = a.classList.contains('wide');
    a.addEventListener('pointermove', e => { const r = a.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height; d.style.setProperty('--px', x * 100 + '%'); d.style.setProperty('--py', y * 100 + '%'); if (!wide && !still.matches) { d.style.setProperty('--y', (x - .5) * 14 + 'deg'); d.style.setProperty('--x', (.5 - y) * 12 + 'deg'); } });
    a.addEventListener('pointerleave', () => { d.style.setProperty('--x', '0deg'); d.style.setProperty('--y', '0deg'); });
  });

  /* 3. Film: YouTube is contacted only after a click */
  $('.play').addEventListener('click', e => { e.preventDefault(); const f = document.createElement('iframe'); f.src = 'https://www.youtube-nocookie.com/embed/FXbrgTE8jEY?autoplay=1&rel=0'; f.title = 'Oil Colour over Marbling on Canvas'; f.allow = 'autoplay; fullscreen; encrypted-media'; f.referrerPolicy = 'strict-origin-when-cross-origin'; const d = document.createElement('div'); d.className = 'play'; d.append(f); e.currentTarget.replaceWith(d); });

  /* 4. Current section in the menu; choosing one closes the small-screen menu */
  const menu = $('#menu');
  if (menu.hidePopover) menu.addEventListener('click', e => { if (e.target.closest('a') && menu.matches(':popover-open')) menu.hidePopover(); });
  const nav = new Map($$('nav a').map(a => [a.hash.slice(1), a]));
  const spy = new IntersectionObserver(es => es.forEach(e => { const a = nav.get(e.target.id); e.isIntersecting ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); }), { rootMargin: '-45% 0px -50%' });
  nav.forEach((_, id) => spy.observe(document.getElementById(id)));
})();
