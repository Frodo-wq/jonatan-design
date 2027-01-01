/* V07 Liquid Glass: water. A small wave simulation runs on the graphics card (two height maps that
   take turns). The surface is then drawn as seen from above, bending whatever lies under it.
   1. The ground: V05's wireframe landscape, lying under clear water, across the whole page.
   2. The pictures: the product on screen gets a film of water while it is touched. */
(() => {
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches, touch = matchMedia("(pointer: coarse)").matches;
  const root = document.documentElement, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const HEAD = "#version 300 es\nprecision highp float; precision highp sampler2D;\n", QUAD = "in vec2 a; out vec2 v; void main(){ v = a*.5+.5; gl_Position = vec4(a,0.,1.); }";

  function Water(cv, opt) {
    const g = cv.getContext("webgl2", { alpha: !!opt.alpha, premultipliedAlpha: true, antialias: false, powerPreference: "low-power" });
    if (!g || !(g.getExtension("EXT_color_buffer_float") || g.getExtension("EXT_color_buffer_half_float"))) return null;
    g.getExtension("OES_texture_float_linear");
    const prog = (vs, fs) => {
      const p = g.createProgram(); [[g.VERTEX_SHADER, vs], [g.FRAGMENT_SHADER, fs]].forEach(([k, s]) => { const h = g.createShader(k); g.shaderSource(h, HEAD + s); g.compileShader(h); if (!g.getShaderParameter(h, g.COMPILE_STATUS)) console.error(g.getShaderInfoLog(h)); g.attachShader(p, h); });
      g.bindAttribLocation(p, 0, "a"); g.linkProgram(p); const m = {}; return { p, u: n => m[n] ??= g.getUniformLocation(p, n) };
    };
    const quad = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, quad); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0);
    const full = () => { g.bindBuffer(g.ARRAY_BUFFER, quad); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0); g.drawArrays(g.TRIANGLES, 0, 3); };
    // One step of the wave equation. q: a stroke from the last pointer position to the new one
    const step = prog(QUAD, `in vec2 v; uniform sampler2D s; uniform vec2 px; uniform vec4 q; uniform vec3 k; uniform float lose; out vec4 o;
      float seg(vec2 p, vec2 a, vec2 b){ vec2 d = b-a, e = p-a; float h = clamp(dot(e,d)/max(dot(d,d),1e-7),0.,1.); return length(e-d*h); }
      void main(){ vec2 c = texture(s,v).xy; float n = texture(s,v+vec2(0,px.y)).x + texture(s,v-vec2(0,px.y)).x + texture(s,v+vec2(px.x,0)).x + texture(s,v-vec2(px.x,0)).x;
        float h = (n*.5 - c.y)*lose; vec2 r = vec2(k.z,1.); float d = seg(v*r, q.xy*r, q.zw*r)/k.x; h += k.y*exp(-d*d); h *= smoothstep(0.,.02,min(min(v.x,1.-v.x),min(v.y,1.-v.y)))*.02+.98;
        o = vec4(clamp(h,-3.,3.), c.x, 0., 1.); }`);
    const show = prog(QUAD, opt.fs);
    const tex = (w, h, i, f, t, lin) => { const x = g.createTexture(); g.bindTexture(g.TEXTURE_2D, x); g.texImage2D(g.TEXTURE_2D, 0, i, w, h, 0, f, t, null); [[g.TEXTURE_MIN_FILTER, lin], [g.TEXTURE_MAG_FILTER, lin], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]].forEach(a => g.texParameteri(g.TEXTURE_2D, ...a)); return x; };
    const fbo = x => { const f = g.createFramebuffer(); g.bindFramebuffer(g.FRAMEBUFFER, f); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, x, 0); return f; };
    let sim = [], sw = 0, sh = 0; const drops = [];
    return {
      g, prog, full, tex, fbo, show, ratio: 1,
      fit(w, h) { const k = opt.grid / Math.max(w, h), a = Math.round(w * k), b = Math.round(h * k); this.ratio = w / h; if (a === sw && b === sh) return; sw = a; sh = b; sim.forEach(s => { g.deleteTexture(s.t); g.deleteFramebuffer(s.f); });
        sim = [0, 1].map(() => { const t = tex(sw, sh, g.RGBA16F, g.RGBA, g.HALF_FLOAT, g.LINEAR), f = fbo(t); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); return { t, f }; }); },
      // x and y from 0 to 1, y counted from the top. r: width, s: strength
      drop(x, y, r = .03, s = .5, x0 = x, y0 = y) { if (drops.length < 12) drops.push([x0, 1 - y0, x, 1 - y, r, s]); },
      run(n) { g.disable(g.DEPTH_TEST); g.useProgram(step.p); g.viewport(0, 0, sw, sh); g.uniform2f(step.u("px"), 1 / sw, 1 / sh); g.uniform1f(step.u("lose"), opt.lose);
        for (let i = 0; i < n; i++) { const d = drops.shift() || [0, 0, 0, 0, .01, 0]; g.uniform4f(step.u("q"), d[0], d[1], d[2], d[3]); g.uniform3f(step.u("k"), d[4], d[5], this.ratio); g.bindFramebuffer(g.FRAMEBUFFER, sim[1].f); g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, sim[0].t); full(); sim.reverse(); } },
      draw(set) { g.bindFramebuffer(g.FRAMEBUFFER, null); g.viewport(0, 0, cv.width, cv.height); g.disable(g.DEPTH_TEST); g.useProgram(show.p); g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, sim[0].t); g.uniform1i(show.u("s"), 0); g.uniform2f(show.u("px"), 1 / sw, 1 / sh); set(show.u); full(); }
    };
  }

  /* ---------- 1. The ground ---------- */
  const ground = document.querySelector(".ground");
  const W = Water(ground, { grid: touch ? 220 : 320, lose: .986, fs: `in vec2 v; uniform sampler2D s, u; uniform vec2 px, wh; uniform float t, y; out vec4 o;
    float swell(vec2 p){ return .5*sin(p.x*1.7+t*.5+sin(p.y*1.3-t*.31)*1.2) + .34*sin(p.y*2.6-t*.62+p.x*1.1) + .2*sin((p.x+p.y)*4.1+t*.8+sin(p.x*2.7)*.9); }
    float H(vec2 q){ return texture(s,q).x*.55 + swell(vec2(q.x*wh.x,(1.-q.y)*wh.y+y)/310.)*.34; }
    void main(){
      vec2 e = vec2(2.5)*px; float h = H(v), hx = H(v+vec2(e.x,0))-H(v-vec2(e.x,0)), hy = H(v+vec2(0,e.y))-H(v-vec2(0,e.y)); vec2 n = vec2(hx,hy);
      vec2 f = n*.085; f.x *= wh.y/wh.x; // light bends, blue a little more than red
      vec3 c = vec3(texture(u,v+f*.86).r, texture(u,v+f).g, texture(u,v+f*1.16).b);
      float lap = H(v+vec2(e.x,0))+H(v-vec2(e.x,0))+H(v+vec2(0,e.y))+H(v-vec2(0,e.y))-4.*h;
      float side = dot(n, normalize(vec2(-.6,.8)));
      vec3 ice = vec3(.835,.929,.973), frost = vec3(.616,.804,.859), sea = vec3(.141,.478,.608);
      c *= mix(vec3(1.), ice, clamp(.3+side*2.6,0.,1.));            // the side that turns from the light
      c = mix(c, frost*.97, clamp(side*3.2-.34,0.,.62));
      c = mix(c, sea, clamp(-lap*2.4-.14,0.,.22));                   // thin lines where light is led away
      c += vec3(1.)*clamp(lap*3.,0.,.5)*.5;                          // and where it gathers
      vec3 N = normalize(vec3(-n*7.,1.)); float sp = pow(max(dot(N,normalize(vec3(-.42,.62,.66))),0.),60.); c = mix(c, vec3(1.), clamp(sp*1.2,0.,1.));
      o = vec4(c,1.); }` });
  let covered = false, busy = false; // busy: the picture has the water, so the ground takes it easier
  if (!W) { ground.style.background = "linear-gradient(#fff 40%, #eaf6fb)"; window.ICE = { cover() {}, tone() {} }; }
  else {
    const { g } = W;
    const mesh = W.prog(`in vec2 a; uniform vec2 s; uniform vec4 k; uniform float t; out vec3 w;
      void main(){ float z = 1.05*pow(10.4/1.05,a.y), x = a.x*1.12*s.x*.5*z/k.x, wz = z+k.z;
        float h = .2*sin(x*.75+t*.28+wz*.35)+.17*sin(wz*1.05-t*.22+x*.3)+.07*sin(x*1.9-wz*1.3+t*.35);
        w = vec3(x,wz,z); gl_Position = vec4(x*k.x*2./s.x, z*(1.-2.*k.y/s.y)-(1.2-h)*k.x*2./s.y, z*1.25-2.4, z); }`,
      `in vec3 w; uniform float r; out vec4 o; void main(){ vec2 q = w.xy/.27, e = max(fwidth(q),1e-5), l = abs(fract(q-.5)-.5)/e, c = (1.-smoothstep(vec2(.5*r-.45),vec2(.5*r+.6),l))*(1.-smoothstep(.18,.6,e));
        float a = max(c.x,c.y)*smoothstep(10.2,4.6,w.z)*(.3+.7*smoothstep(1.05,2.2,w.z)), m = smoothstep(7.8,1.6,w.z); o = vec4(mix(vec3(1.), mix(vec3(.72,.87,.93),vec3(.45,.7,.79),m), a),1.); }`);
    const X = 130, Z = 110, vb = g.createBuffer(), ib = g.createBuffer(), V = new Float32Array((X + 1) * (Z + 1) * 2), I = new Uint32Array(X * Z * 6);
    for (let j = 0, n = 0; j <= Z; j++) for (let i = 0; i <= X; i++) { V[n++] = i / X * 2 - 1; V[n++] = j / Z; }
    for (let j = 0, n = 0; j < Z; j++) for (let i = 0; i < X; i++) { const b = j * (X + 1) + i; I.set([b, b + 1, b + X + 1, b + 1, b + X + 2, b + X + 1], n); n += 6; }
    g.bindBuffer(g.ARRAY_BUFFER, vb); g.bufferData(g.ARRAY_BUFFER, V, g.STATIC_DRAW); g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, ib); g.bufferData(g.ELEMENT_ARRAY_BUFFER, I, g.STATIC_DRAW);
    let w = 0, h = 0, R = 1, under, uf, depth, last = 0, next = 1500;
    function size() {
      w = ground.clientWidth; h = ground.clientHeight; R = Math.min(devicePixelRatio || 1, 1.5, Math.sqrt(1.7e6 / (w * h)));
      const a = Math.round(w * R), b = Math.round(h * R); if (ground.width !== a || ground.height !== b || !under) {
        ground.width = a; ground.height = b; if (under) { g.deleteTexture(under); g.deleteFramebuffer(uf); g.deleteRenderbuffer(depth); }
        under = W.tex(a, b, g.RGBA8, g.RGBA, g.UNSIGNED_BYTE, g.LINEAR); uf = W.fbo(under); depth = g.createRenderbuffer(); g.bindRenderbuffer(g.RENDERBUFFER, depth); g.renderbufferStorage(g.RENDERBUFFER, g.DEPTH_COMPONENT16, a, b); g.framebufferRenderbuffer(g.FRAMEBUFFER, g.DEPTH_ATTACHMENT, g.RENDERBUFFER, depth);
      }
      W.fit(w, h); paint(last, 0);
    }
    function paint(ms, n) {
      const t = 40 + ms / 1000; if (n) W.run(n);
      g.bindFramebuffer(g.FRAMEBUFFER, uf); g.viewport(0, 0, ground.width, ground.height); g.clearColor(1, 1, 1, 1); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT); g.enable(g.DEPTH_TEST); g.useProgram(mesh.p);
      g.uniform2f(mesh.u("s"), w, h); g.uniform4f(mesh.u("k"), h * .72, h * .47, (t * .1 + scrollY * .0014) % 1e4, 0); g.uniform1f(mesh.u("t"), t); g.uniform1f(mesh.u("r"), R);
      g.bindBuffer(g.ARRAY_BUFFER, vb); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0); g.drawElements(g.TRIANGLES, I.length, g.UNSIGNED_INT, 0);
      W.draw(u => { g.activeTexture(g.TEXTURE1); g.bindTexture(g.TEXTURE_2D, under); g.uniform1i(u("u"), 1); g.uniform2f(u("wh"), w, h); g.uniform1f(u("t"), t); g.uniform1f(u("y"), scrollY * .22); });
    }
    let px = -1, py = 0;
    const move = (x, y) => { x /= innerWidth; y /= innerHeight; if (px >= 0) { const d = Math.hypot(x - px, y - py); if (d < .002) return; W.drop(x, y, .018, clamp(d * 5, .05, .26), px, py); } px = x; py = y; };
    addEventListener("pointermove", e => move(e.clientX, e.clientY), { passive: true }); addEventListener("touchmove", e => move(e.touches[0].clientX, e.touches[0].clientY), { passive: true });
    addEventListener("touchstart", () => { px = -1; }, { passive: true }); addEventListener("pointerdown", e => W.drop(e.clientX / innerWidth, e.clientY / innerHeight, .028, -1.1), { passive: true });
    let sy = scrollY; addEventListener("scroll", () => { const d = scrollY - sy; if (Math.abs(d) > 60) { sy = scrollY; const x = Math.random(); W.drop(x, d > 0 ? .98 : .02, .03, .22, x - .3, d > 0 ? .98 : .02); } }, { passive: true });
    new ResizeObserver(size).observe(ground); size();
    const loop = ms => { requestAnimationFrame(loop); if (covered || document.hidden || root.classList.contains("moving") || ms - last < (touch || busy ? 30 : 15)) return; const n = clamp(Math.round((ms - last) / 10), 1, 3); last = ms;
      if (ms > next) { next = ms + 2600 + Math.random() * 2600; W.drop(Math.random(), .3 + Math.random() * .7, .022, -.5); } paint(ms, n); };
    if (!calm) requestAnimationFrame(loop); else addEventListener("scroll", () => requestAnimationFrame(() => paint(0, 0)), { passive: true });
    window.ICE = { cover: v => { covered = v; }, tone() {} };
  }

  /* ---------- 2. Water over the product ---------- */
  if (calm) return;
  const cv = document.createElement("canvas"); cv.className = "film-water"; cv.setAttribute("aria-hidden", "true");
  const F = Water(cv, { grid: 240, lose: .98, fs: `in vec2 v; uniform sampler2D s, u; uniform vec2 px; uniform vec4 crop; uniform float on; out vec4 o;
    float H(vec2 q){ return texture(s,q).x; }
    void main(){ vec2 e = 1.5*px; vec2 n = vec2(H(v+vec2(e.x,0))-H(v-vec2(e.x,0)), H(v+vec2(0,e.y))-H(v-vec2(0,e.y))); vec2 f = n*.05, q = vec2(v.x,1.-v.y), d = vec2(f.x,-f.y);
      vec2 a = crop.xy, b = crop.zw; vec3 c = vec3(texture(u,a+b*clamp(q+d*.8,0.,1.)).r, texture(u,a+b*clamp(q+d,0.,1.)).g, texture(u,a+b*clamp(q+d*1.25,0.,1.)).b);
      float sl = length(n); vec3 N = normalize(vec3(-n*5.,1.)); float sp = pow(max(dot(N,normalize(vec3(-.5,.6,.62))),0.),26.), rim = smoothstep(.02,.3,sl);
      c += vec3(.72,.9,.97)*(sp*.5*rim + rim*.05); c *= 1. - .22*clamp(dot(n,vec2(.6,-.8)),0.,1.);
      o = vec4(c,1.)*on; }`, alpha: true });
  if (!F) return;
  const { g } = F, S = window.SITE; let host, box, src, energy = 0, seen = 0, lx = -1, ly = 0, lt = 0, running = false, sent = null, sentAt = -1;
  const pt = F.tex(1, 1, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, g.LINEAR);
  function put(el, where) { // el: what the pointer touches, where: what the canvas lies in
    if (box === where) return; host = el; box = where; where.append(cv); lx = -1; seen = 0; cv.style.opacity = 0; sent = null;
  }
  const source = () => { const v = box.querySelector("video"); if (v && v.readyState > 1 && !v.paused && (box.closest(".live") || !box.closest(".frame"))) return v; if (v && !box.closest(".frame")) return v.readyState > 1 ? v : null; const i = box.querySelector("img"); return i?.complete && i.naturalWidth ? i : null; };
  function wake(e) { energy = Math.max(energy, e); if (!running && box) { running = busy = true; lt = performance.now(); requestAnimationFrame(frame); } }
  function frame(ms) {
    if (energy <= .01 || !box?.isConnected) { running = busy = false; cv.style.opacity = 0; seen = 0; return; }
    requestAnimationFrame(frame); const dt = ms - lt; if (dt < 15) return; lt = ms; energy -= dt / 2600;
    const im = source(); if (!im) return;
    const hv = box.classList.contains("hero") && box.querySelector("video"); cv.style.width = hv ? hv.offsetWidth + "px" : ""; cv.style.height = hv ? hv.offsetHeight + "px" : "";
    const r = { w: cv.clientWidth, h: cv.clientHeight }; if (!r.w) return;
    const k = Math.min(1, 1100 / r.w), a = Math.round(r.w * k / 8) * 8, b = Math.round(r.h * k / 8) * 8; if (Math.abs(cv.width - a) > 24 || Math.abs(cv.height - b) > 24) { cv.width = a; cv.height = b; } F.fit(r.w, r.h);
    g.activeTexture(g.TEXTURE1); g.bindTexture(g.TEXTURE_2D, pt); if (im !== sent || im.videoWidth && im.currentTime !== sentAt) { g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, im); sent = im; sentAt = im.currentTime; } // only when the picture has changed
    const ia = (im.videoWidth || im.naturalWidth) / (im.videoHeight || im.naturalHeight), ca = r.w / r.h, cw = Math.min(1, ca / ia), ch = Math.min(1, ia / ca);
    F.run(clamp(Math.round(dt / 8), 1, 3)); F.draw(u => { g.activeTexture(g.TEXTURE1); g.bindTexture(g.TEXTURE_2D, pt); g.uniform1i(u("u"), 1); g.uniform4f(u("crop"), (1 - cw) / 2, (1 - ch) / 2, cw, ch); g.uniform1f(u("on"), 1); });
    if (!seen) { seen = 1; cv.style.opacity = 1; }
  }
  const at = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; };
  addEventListener("pointermove", e => {
    if (!box || !e.target.closest || !host.contains(e.target)) { lx = -1; return; }
    const [x, y] = at(e); if (lx >= 0) { const d = Math.hypot(x - lx, y - ly); if (d < .002) return; F.drop(x, y, .03, clamp(d * 9, .06, .42), lx, ly); wake(1); } lx = x; ly = y;
  }, { passive: true });
  addEventListener("pointerdown", e => { if (box && host.contains(e.target)) { const [x, y] = at(e); F.drop(x, y, .045, -1.5); wake(1.2); } }, { passive: true });
  // A new project arrives like something set down in water
  addEventListener("site:show", e => { const f = S.frames[e.detail]; put(f, f.querySelector(".lift")); if (!S.inStage) return; setTimeout(() => { if (box !== f.querySelector(".lift")) return; F.drop(.5, .5, .09, -.9); wake(1); }, 320); });
  addEventListener("site:view", () => { const h = S.view.querySelector(".hero"); if (h) { put(h, h); setTimeout(() => { F.drop(.5, .55, .1, -.8); wake(1); }, 900); } else if (S.cur >= 0) { const f = S.frames[S.cur]; put(f, f.querySelector(".lift")); } });
  if (S.cur >= 0) put(S.frames[S.cur], S.frames[S.cur].querySelector(".lift"));
})();
