/* The three interactive backgrounds. <html data-bg="waves|plus|contours"> picks one.
   Each draws on the fixed canvas behind the page, opaque white first. Nothing runs while the
   film covers the page or the tab is hidden, and reduced motion gets one still picture. */
window.ICE = (() => {
  const kind = document.documentElement.dataset.bg, cv = document.querySelector(".ground");
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches, touch = matchMedia("(pointer: coarse)").matches;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), ease = (a, b, v) => { v = clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
  // Ground, far lines and near lines, in the light and in the dark
  const TONE = [[[1, 1, 1], [.835, .929, .973], [.616, .804, .859]], [[.043, .059, .071], [.09, .145, .176], [.235, .38, .45]]];
  let tone = 0, want = 0; const shock = { x: 0, z: 1, t: -1e5 };
  let W = 0, H = 0, R = 1, draw = () => {}, covered = false, last = 0;
  // Pointer, smoothed. "on" fades the reaction in and out. Touch: follows the finger, then lets go.
  const p = { x: 0, y: 0, tx: 0, ty: 0, on: 0, ton: 0 };
  const at = e => { p.tx = e.clientX; p.ty = e.clientY; if (!p.ton && p.on < .05) { p.x = p.tx; p.y = p.ty; } p.ton = 1; };
  addEventListener("pointermove", at, { passive: true }); addEventListener("pointerdown", at, { passive: true });
  addEventListener("touchmove", e => at(e.touches[0]), { passive: true }); addEventListener("touchend", () => { p.ton = 0; }, { passive: true });
  document.addEventListener("pointerleave", () => { p.ton = 0; });

  /* WebGL helper: compiles a program and looks up its uniforms */
  function gpu(vs, fs, opt) {
    const g = cv.getContext("webgl2", { alpha: false, powerPreference: "low-power", ...opt }); if (!g) return null;
    const pr = g.createProgram(); [[g.VERTEX_SHADER, vs], [g.FRAGMENT_SHADER, fs]].forEach(([k, src]) => { const sh = g.createShader(k); g.shaderSource(sh, "#version 300 es\nprecision highp float;\n" + src); g.compileShader(sh); if (!g.getShaderParameter(sh, g.COMPILE_STATUS)) console.error(g.getShaderInfoLog(sh)); g.attachShader(pr, sh); });
    g.bindAttribLocation(pr, 0, "a"); g.linkProgram(pr); g.useProgram(pr); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
    const memo = {}; return { g, u: n => memo[n] ??= g.getUniformLocation(pr, n) };
  }

  /* V05: a rolling mesh in perspective. The surface itself is white, so hills hide the lines behind them */
  function waves() {
    const vs = `in vec2 a; uniform vec2 s; uniform vec4 k; uniform vec4 p; uniform vec4 q; uniform float t; out vec3 w; out float lit;
      void main(){ // k: focal, horizon, travel, camera x. p: pointer x, z, strength, reach
        float z = 1.05 * pow(10.4 / 1.05, a.y), x = a.x * 1.12 * s.x * .5 * z / k.x + k.w, wz = z + k.z; vec2 d = vec2(x, z) - p.xy;
        float h = .2*sin(x*.75 + t*.28 + wz*.35) + .17*sin(wz*1.05 - t*.22 + x*.3) + .07*sin(x*1.9 - wz*1.3 + t*.35) + .42*p.z*exp(-dot(d,d)/(p.w*p.w));
        lit = p.z*exp(-dot(d,d)/(p.w*p.w*5.)); float n = length(vec2(x+k.w*0., z)-q.xy) - q.z*3.4; h += q.w*.34*cos(n*5.)*exp(-n*n*2.6)*exp(-q.z*1.1);
        w = vec3(x, wz, z); gl_Position = vec4((x - k.w)*k.x*2./s.x, z*(1. - 2.*k.y/s.y) - (1.2 - h)*k.x*2./s.y, z*1.25 - 2.4, z); }`;
    const fs = `in vec3 w; in float lit; uniform float r; uniform vec3 c3; uniform vec3 c0, c1, c2; out vec4 o;
      void main(){ vec2 q = w.xy / .27, e = max(fwidth(q), 1e-5), l = abs(fract(q - .5) - .5) / e, c = (1. - smoothstep(vec2(.5*r - .45), vec2(.5*r + .6), l)) * (1. - smoothstep(.18, .6, e));
        float a = max(c.x, c.y) * smoothstep(10.2, 4.6, w.z) * (.3 + .7*smoothstep(1.05, 2.2, w.z)), m = smoothstep(7.8, 1.6, w.z);
        o = vec4(mix(c0, mix(mix(c1, c2, m), c3, clamp(lit,0.,1.)*.85), min(1., a*(1.+lit*.6))), 1.); }`;
    const G = gpu(vs, fs, { antialias: true, depth: true }); if (!G) return () => {};
    const { g, u } = G, X = 150, Z = 130, v = new Float32Array((X + 1) * (Z + 1) * 2), id = new Uint32Array(X * Z * 6);
    for (let j = 0, n = 0; j <= Z; j++) for (let i = 0; i <= X; i++) { v[n++] = i / X * 2 - 1; v[n++] = j / Z; }
    for (let j = 0, n = 0; j < Z; j++) for (let i = 0; i < X; i++) { const b = j * (X + 1) + i; id.set([b, b + 1, b + X + 1, b + 1, b + X + 2, b + X + 1], n); n += 6; }
    g.bufferData(g.ARRAY_BUFFER, v, g.STATIC_DRAW); g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ELEMENT_ARRAY_BUFFER, id, g.STATIC_DRAW);
    g.enable(g.DEPTH_TEST); g.clearColor(1, 1, 1, 1);
    return t => {
      const f = H * .72, hor = H * .47, camx = ((p.x || W / 2) / W - .5) * .55 * p.on, pz = clamp(1.2 * f / Math.max(30, p.y - hor), 1.05, 10.4);
      const C = TONE[0].map((c, i) => c.map((v, k) => v + (TONE[1][i][k] - v) * tone)); g.clearColor(...C[0], 1); g.uniform3f(u("c3"), ...[.141, .478, .608].map((v, i) => v + ([.72, .92, 1][i] - v) * tone)); const age = (performance.now() - shock.t) / 1000; g.uniform4f(u("q"), shock.x, shock.z, age, age < 4 ? 1 : 0);
      ["c0", "c1", "c2"].forEach((n, i) => g.uniform3f(u(n), ...C[i]));
      g.viewport(0, 0, cv.width, cv.height); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT);
      g.uniform2f(u("s"), W, H); g.uniform4f(u("k"), f, hor, (t * .1 + scrollY * .0014) % 1e4, camx); g.uniform4f(u("p"), (p.x - W / 2) * pz / f + camx, pz, p.on, .55 + pz * .1); g.uniform1f(u("t"), t); g.uniform1f(u("r"), R);
      g.drawElements(g.TRIANGLES, id.length, g.UNSIGNED_INT, 0);
    };
  }

  /* V06: drafting-table plus signs. A slow swell lets some rest; near the pointer they turn, grow and step aside */
  function plus() {
    const c = cv.getContext("2d", { alpha: false }), T = ["#d5edf8", "#b9dde9", "#9dcddb", "#5fa3bb", "#247a9b"];
    return t => {
      const G = W < 760 ? 44 : 58, reach = W < 760 ? 130 : 210, off = (scrollY * .12) % G, base = Math.floor(scrollY * .12 / G);
      c.setTransform(R, 0, 0, R, 0, 0); c.fillStyle = "#fff"; c.fillRect(0, 0, W, H); c.lineWidth = 1.15;
      const paths = T.map(() => new Path2D());
      for (let j = -1; j * G < H + G; j++) for (let i = 0; i * G < W + G; i++) {
        let x = i * G + (W % G) / 2, y = j * G - off + G / 2; const jj = j + base;
        const s = .5 + .5 * Math.sin(i * .37 + t * .32 + Math.sin(jj * .29 - t * .21) * 2.1), dx = x - p.x, dy = y - p.y, d = Math.hypot(dx, dy) || 1;
        const k = p.on * ease(reach, 0, d), l = 1.2 + 3.4 * ease(.15, .9, s) + 6 * k; if (l < 1.7) continue;
        x += dx / d * 13 * k * (1 - k) * 2; y += dy / d * 13 * k * (1 - k) * 2;
        const a = k * Math.PI / 2, u = Math.cos(a) * l, v = Math.sin(a) * l, q = paths[clamp(Math.round(s * 1.6 + k * 3.4), 0, 4)];
        q.moveTo(x - u, y - v); q.lineTo(x + u, y + v); q.moveTo(x + v, y - u); q.lineTo(x - v, y + u);
      }
      paths.forEach((q, i) => { c.strokeStyle = T[i]; c.stroke(q); });
    };
  }

  /* V07: height curves of a slowly changing terrain, drawn per pixel. The pointer raises a hill */
  function contours() {
    const vs = `in vec2 a; void main(){ gl_Position = vec4(a,0.,1.); }`;
    const fs = `uniform vec2 s; uniform vec3 p; uniform float t, y, r; out vec4 o;
      vec2 g2(vec2 i){ uvec2 q = uvec2(ivec2(i) + 32768) * uvec2(1597334673u, 3812015801u); uint n = (q.x ^ q.y) * 1597334673u; float a = float(n >> 8) * 3.7450704e-7; return vec2(cos(a), sin(a)); }
      float ns(vec2 x){ vec2 i = floor(x), f = x - i, u = f*f*f*(f*(f*6.-15.)+10.);
        return mix(mix(dot(g2(i),f), dot(g2(i+vec2(1,0)),f-vec2(1,0)),u.x), mix(dot(g2(i+vec2(0,1)),f-vec2(0,1)), dot(g2(i+vec2(1,1)),f-vec2(1,1)),u.x),u.y); }
      void main(){
        vec2 q = vec2(gl_FragCoord.x, s.y - gl_FragCoord.y) / r, w = q + vec2(0., y * .16); w /= 430.;
        vec2 b = vec2(ns(w*.8 + t*.018), ns(w*.8 + 9.3 - t*.015));
        float h = ns(w + b*.9 + vec2(t*.012, -t*.009)) + .32 * ns(w*2.1 - b + 4.7);
        vec2 d = q - p.xy; h += .5 * p.z * exp(-dot(d,d) / 26000.);
        float v = h * 15., e = max(fwidth(v), 1e-4), l = abs(fract(v - .5) - .5) / e, m = abs(fract(v/5. - .5) - .5) * 5. / e;
        float thin = 1. - smoothstep(.35, 1.15, l / r * 1.2), bold = 1. - smoothstep(.6, 1.5, m / r * 1.2);
        float near = p.z * exp(-dot(d,d) / 42000.), calmArea = .5 + .5 * smoothstep(-.25, .3, ns(w*.55 + 21.));
        vec3 ice = vec3(.835,.929,.973), frost = vec3(.616,.804,.859), sea = vec3(.141,.478,.608);
        vec3 c = mix(vec3(1.), mix(ice, frost, near), thin * calmArea); c = mix(c, mix(frost, sea, near * .8), bold * calmArea);
        o = vec4(c, 1.); }`;
    const G = gpu(vs, fs, { antialias: false }); if (!G) return () => {};
    const { g, u } = G; g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
    return t => { g.viewport(0, 0, cv.width, cv.height); g.uniform2f(u("s"), cv.width, cv.height); g.uniform3f(u("p"), p.x, p.y, p.on); g.uniform1f(u("t"), t); g.uniform1f(u("y"), scrollY); g.uniform1f(u("r"), R); g.drawArrays(g.TRIANGLES, 0, 3); };
  }

  const T0 = 40; // start some way into the movement, so the first picture is already a landscape
  function size() {
    W = cv.clientWidth; H = cv.clientHeight; R = Math.min(devicePixelRatio || 1, touch ? 2 : 1.75, Math.sqrt(4.2e6 / (W * H)));
    const w = Math.round(W * R), h = Math.round(H * R); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    draw(calm ? T0 : T0 + last / 1000);
  }
  function loop(ms) {
    requestAnimationFrame(loop); if (covered || document.hidden || ms - last < (touch ? 30 : 14)) return; const gap = Math.min(80, ms - last); last = ms;
    p.x += (p.tx - p.x) * .09; p.y += (p.ty - p.y) * .09; p.on += (p.ton - p.on) * .05; tone += (want - tone) * (1 - Math.exp(-gap / 220)); draw(T0 + ms / 1000);
  }
  draw = ({ waves, plus, contours }[kind] || waves)(); size();
  new ResizeObserver(size).observe(cv);
  if (!calm) requestAnimationFrame(loop); else addEventListener("scroll", () => requestAnimationFrame(() => draw(T0)), { passive: true });
  return { cover: v => { covered = v; }, shock: (x, y) => { const f = H * .72, z = clamp(1.2 * f / Math.max(30, y - H * .47), 1.05, 10.4); shock.x = (x - W / 2) * z / f; shock.z = z; shock.t = performance.now(); }, tone: (v, now) => { want = v; if (now || calm) { tone = v; size(); } } };
})();
