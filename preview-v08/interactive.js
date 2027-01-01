/* V08 Interactive Experience.
   1. Studio light: the pointer is the lamp. The picture is relit on the graphics card.
   2. One interaction per product, made from Jonatan's own animations:
      camera: focus follows the pointer, press the shutter for a print
      drill: hold to take it apart, let go to put it together
      shoes: drag to turn them all the way round
      headphones: sound spreads through the room, hold for silence
   3. Magnetic links, a pointer that closes around what it touches, and parallax.
   4. The room goes dark while the work is on stage. */
(() => {
  const S = window.SITE, root = document.documentElement, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), fine = matchMedia("(hover: hover) and (pointer: fine)");
  const DO = {
    camera: { mode: 1, ring: "Press\nshutter", hint: "Move to focus. Press to take a picture.", btn: "Take a picture" },
    drill: { mode: 2, ring: "Hold", hint: "Hold to take it apart. Let go to put it together.", btn: "Take apart", btn2: "Put together", film: "drill-apart", frames: 23 },
    shoes: { mode: 3, ring: "Drag", hint: "Drag to turn the shoe.", btn: "Turn", film: "shoes-turn", frames: 120 },
    headphones: { mode: 4, ring: "Hold for\nsilence", hint: "Hold for silence.", btn: "Silence", btn2: "Sound" }
  };

  /* ---------- The picture, relit ---------- */
  const cv = document.createElement("canvas"); cv.className = "studio"; cv.setAttribute("aria-hidden", "true");
  let g = null, U, tried = false;
  // Built the first time it is needed, so the page itself opens without waiting for it
  function build() {
    if (tried) return g; tried = true; g = !S.calm && cv.getContext("webgl2", { alpha: false, antialias: false, powerPreference: "low-power" }); if (!g) return null;
    const p = g.createProgram(), H = "#version 300 es\nprecision highp float;\n";
    [[g.VERTEX_SHADER, "in vec2 a; out vec2 v; void main(){ v = vec2(a.x*.5+.5,.5-a.y*.5); gl_Position = vec4(a,0.,1.); }"], [g.FRAGMENT_SHADER, `in vec2 v; uniform sampler2D u; uniform vec4 crop; uniform vec3 m; uniform float asp, on, t, iris, quiet; uniform int mode; out vec4 o;
      vec3 T(vec2 q){ return textureLod(u, crop.xy + crop.zw*clamp(q,0.,1.), 0.).rgb; } float L(vec2 q){ return dot(T(q), vec3(.3,.59,.11)); }
      float noise(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
      void main(){
        vec2 q = v, r = vec2(asp,1.), d = (v-m.xy)*r; float dist = length(d); vec3 c;
        if (mode==4){ vec2 k = (v-vec2(.5,.56))*r; float e = length(k*vec2(1.,.85)), w = e*46.-t*5.; float amp = (1.-quiet)*smoothstep(.2,.42,e)*exp(-e*1.1); float s = sin(w)*amp; q += normalize(k+1e-5)/r*s*.011; c = T(q)*(1.+s*.16) + vec3(.55,.78,.88)*pow(max(s,0.),3.)*.16; }
        else if (mode==1){ float b = smoothstep(.1,.62,dist)*.017*on; c = vec3(0.); float n = 0.; if (b < .0006) c = T(q); else { float a0 = noise(gl_FragCoord.xy)*6.283; for (int i=0;i<28;i++){ float f = sqrt((float(i)+.5)/28.), a = float(i)*2.39996+a0; vec3 s = T(q+vec2(cos(a),sin(a))*f*b/r); float w = 1.+dot(s,s)*3.; c += s*w; n += w; } c /= n; } }
        else c = T(q);
        // Shape read from the brightness of the render: enough to let light glance off it
        vec2 e = vec2(.006/asp,.006); float l = L(q); vec3 N = normalize(vec3((L(q-vec2(e.x,0))-L(q+vec2(e.x,0)))*2.6, (L(q-vec2(0,e.y))-L(q+vec2(0,e.y)))*2.6, 1.));
        vec3 D = normalize(vec3(-d, .34)), V = vec3(0,0,1); float fall = exp(-dist*dist*3.4), dif = max(dot(N,D),0.), sp = pow(max(dot(N,normalize(D+V)),0.),38.);
        float key = mode==1 ? 2.1 : mode==3 ? .9 : 1.02; vec3 lamp = vec3(1.,1.015,1.03);
        vec3 lit = c*(mix(.3,.58,float(mode==3)) + key*fall*dif*1.25) + lamp*sp*fall*(.05+smoothstep(.02,.5,l)*.3)*.55 + vec3(.5,.72,.82)*fall*.028;
        lit = mix(lit, 1.-exp(-lit*1.35), smoothstep(.5,1.1,max(lit.r,max(lit.g,lit.b)))); // bright parts roll off instead of burning out
        c = mix(c, lit, on) + (noise(gl_FragCoord.xy+fract(t))-.5)/200.;
        // Shutter: six blades
        if (iris > .001){ vec2 h = (v-.5)*r; float a = iris*1.1, s = sin(a), k = cos(a); h = mat2(k,-s,s,k)*h; float hx = 0.; for (int i=0;i<6;i++){ float b = float(i)*1.0472; hx = max(hx, dot(h, vec2(cos(b),sin(b)))); } float R = (1.-iris)*1.15; float edge = smoothstep(R, R+.004, hx); c = mix(c, vec3(.018,.022,.026)+.05*smoothstep(.02,0.,abs(hx-R)), edge); }
        o = vec4(c,1.); }`]].forEach(([k, s]) => { const h = g.createShader(k); g.shaderSource(h, H + s); g.compileShader(h); if (!g.getShaderParameter(h, g.COMPILE_STATUS)) console.error(g.getShaderInfoLog(h)); g.attachShader(p, h); });
    g.bindAttribLocation(p, 0, "a"); g.linkProgram(p); g.useProgram(p); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
    g.bindTexture(g.TEXTURE_2D, g.createTexture()); [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]].forEach(a => g.texParameteri(g.TEXTURE_2D, ...a));
    const m = {}; U = n => m[n] ??= g.getUniformLocation(p, n); return g;
  }

  let sent = null, sentAt = -1, box, el, id, job, hero = false, running = false, last = 0, over = false, held = false, seen = true;
  let on = 0, mx = .5, my = .4, tx = .5, ty = .4, val = 0, turn = 0, spin = 0, quiet = 0, iris = 0, shut = -1, want = null, fresh = false, toggled = false, lastInput = 0;
  const own = document.createElement("video"); Object.assign(own, { muted: true, playsInline: true, preload: "auto" }); own.setAttribute("playsinline", ""); own.setAttribute("muted", ""); let ownName = "";
  const films = () => job.film && hero || job.film && S.desk;
  function load() { const n = S.clip(job.film); if (ownName !== n) { ownName = n; own.src = n; own.load(); } }
  function mount(where, touchArea, name, isHero) {
    if (box === where || !build()) return; sent = null; want = null; cv.classList.remove("on"); box = where; el = touchArea; id = name; job = DO[name]; hero = isHero; on = val = quiet = iris = 0; shut = -1; turn = 0; spin = 0; over = held = toggled = false; seen = true; fresh = false; box.append(cv);
    if (films()) load(); if (hero) wake();
  }
  function wake() { if (!running && box && g) { running = true; last = performance.now(); requestAnimationFrame(frame); } }
  // Steps through the film one picture at a time. A new step waits until the last one has been shown
  function scrub(f) { const s = clamp(Math.round(f), 0, job.frames - 1); if (own.readyState < 1 || own.seeking || want === s) return; want = s; own.currentTime = (s + .5) / 24; }
  const source = () => {
    if (films()) { if (own.readyState > 1 && ownName === S.clip(job.film)) return own; }
    const v = $("video", box.classList.contains("hero") ? box : box); if (v && v !== own && v.readyState > 1 && !v.paused) return v;
    const i = $("img", box); return i?.complete && i.naturalWidth ? i : v && v.readyState > 1 ? v : null;
  };
  function frame(ms) {
    const dt = clamp((ms - last) / 1000, .001, .05); last = ms;
    if (!box?.isConnected || (!hero && !over && on < .01 && val < .01) || (hero && (!seen || document.hidden))) { running = false; if (!hero) cv.classList.remove("on"); return; }
    requestAnimationFrame(frame);
    const idle = hero && !over && !held; if (idle) { const a = ms / 2400; tx = .5 + Math.cos(a) * .2; ty = .42 + Math.sin(a * 1.3) * .16; }
    const e = k => 1 - Math.exp(-dt * k); mx += (tx - mx) * e(idle ? 2 : 11); my += (ty - my) * e(idle ? 2 : 11); on += ((hero || over ? 1 : 0) - on) * e(over || hero ? 5 : 8);
    if (job.mode === 2) { const goal = hero ? +(held || toggled) : +over; val += (goal - val) * e(goal ? 3.4 : 5); if (Math.abs(goal - val) < .004) val = goal; scrub(val * (job.frames - 1) * (hero ? .84 : .7)); }
    if (job.mode === 3) { if (hero) { if (!held) { turn += spin * dt; spin += ((ms - lastInput > 1600 ? .1 : 0) - spin) * e(1.7); } } else turn += ((tx - .5) * .9 - turn) * e(6); scrub((((turn % 1) + 1) % 1) * job.frames % job.frames); }
    quiet += ((held || toggled ? 1 : 0) - quiet) * e(held || toggled ? 7 : 3);
    if (shut >= 0) { shut += dt; iris = shut < .11 ? shut / .11 : shut < .17 ? 1 : 1 - clamp((shut - .17) / .3); if (shut > .47) { shut = -1; iris = 0; } }
    const im = source(); if (!im) return;
    const hv = hero && $("video", box), w = hv ? hv.offsetWidth : cv.clientWidth, h = hv ? hv.offsetHeight : cv.clientHeight; if (!w) return; cv.style.width = hv ? w + "px" : ""; cv.style.height = hv ? h + "px" : "";
    const k = Math.min(devicePixelRatio || 1, 1600 / w), a = Math.round(w * k / 8) * 8, b = Math.round(h * k / 8) * 8; if (Math.abs(cv.width - a) > 24 || Math.abs(cv.height - b) > 24) { cv.width = a; cv.height = b; }
    if (im !== sent || im.videoWidth && im.currentTime !== sentAt && !im.seeking) { g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, im); sent = im; sentAt = im.currentTime; } // only when the picture has changed
    const ia = (im.videoWidth || im.naturalWidth) / (im.videoHeight || im.naturalHeight), ca = w / h, cw = Math.min(1, ca / ia), ch = Math.min(1, ia / ca);
    const paint = i => { g.viewport(0, 0, cv.width, cv.height); g.uniform4f(U("crop"), (1 - cw) / 2, (1 - ch) / 2, cw, ch); g.uniform3f(U("m"), mx, my, 0); g.uniform1f(U("asp"), ca); g.uniform1f(U("on"), on * .94); g.uniform1f(U("t"), ms / 1000); g.uniform1f(U("iris"), i); g.uniform1f(U("quiet"), job.mode === 4 ? 1 - (1 - quiet) * on : 0); g.uniform1i(U("mode"), job.mode); g.drawArrays(g.TRIANGLES, 0, 3); };
    if (want === "print") { want = null; paint(0); print(); }
    paint(iris); cv.classList.add("on");
  }
  function shoot() { if (shut >= 0) return; shut = 0; want = "print"; wake(); box.classList.add("flash"); setTimeout(() => box && box.classList.remove("flash"), 90); }
  function print() {
    const c = document.createElement("canvas"), s = Math.min(cv.width, cv.height * 1.5); c.width = 360; c.height = 240; c.getContext("2d").drawImage(cv, (cv.width - s) / 2, (cv.height - s / 1.5) / 2, s, s / 1.5, 0, 0, 360, 240);
    const p = $(".prints", box) || box.appendChild(Object.assign(document.createElement("div"), { className: "prints" })); p.setAttribute("aria-hidden", "true"); c.style.setProperty("--a", (Math.random() * 10 - 5).toFixed(1) + "deg"); p.append(c); if (p.children.length > 4) p.firstChild.remove();
  }
  const rel = e => { const r = cv.getBoundingClientRect(); return [clamp((e.clientX - r.left) / r.width), clamp((e.clientY - r.top) / r.height)]; };
  let gx = 0, gt = 0, moved = 0;
  addEventListener("pointermove", e => {
    if (!box || !g) return; const inside = e.target.closest && el.contains(e.target) && !e.target.closest("button");
    if (e.pointerType === "mouse" || held) { over = inside && (hero || S.desk) || held; if (inside || held) { [tx, ty] = rel(e); wake(); } else if (over === false) wake(); }
    if (held && job.mode === 3) { const dx = (e.clientX - gx) / cv.clientWidth, n = performance.now(); turn += dx * 1.15; spin = spin * .6 + dx * 1.15 / Math.max(.008, (n - gt) / 1000) * .4; gx = e.clientX; gt = n; lastInput = n; }
  }, { passive: true });
  addEventListener("pointerdown", e => {
    if (!box || !hero || !g || e.button || !el.contains(e.target) || e.target.closest("button")) return; held = true; gx = e.clientX; gt = performance.now(); spin = 0; lastInput = gt; [tx, ty] = rel(e); if (job.mode === 1) shoot(); wake();
  });
  const up = e => { if (!held) return; held = false; lastInput = performance.now(); if (e.pointerType !== "mouse") over = false; };
  addEventListener("pointerup", up); addEventListener("pointercancel", up); document.addEventListener("pointerleave", () => { over = false; wake(); });
  const heroIO = new IntersectionObserver(es => es.forEach(e => { if (e.target === box) { seen = e.isIntersecting; if (seen) wake(); } }), { rootMargin: "60px" });

  // main.js asks before it starts a loop: the drill and the shoes are driven by hand on a computer
  const lift = f => $(".lift", f), stageOn = i => { const f = S.frames[i]; if (f && S.desk) mount(lift(f), f, S.P[i].id, false); };
  window.FX = { start(f) { const n = S.P[+f.dataset.i]?.id; if (!S.desk || !build()) return false; if (+f.dataset.i === S.cur) stageOn(S.cur); return !!DO[n].film; } };
  addEventListener("site:show", e => { if (S.onHome) stageOn(e.detail); });
  addEventListener("site:view", e => {
    const p = e.detail.project, h = p && $(".hero", S.view); if (!h) { if (S.onHome && S.cur >= 0) stageOn(S.cur); depth(); return; }
    depth(); if (!build()) return; h.dataset.ring = DO[p.id].ring; h.classList.add(p.id);
    const d = DO[p.id], bar = document.createElement("div"); bar.className = "try clear"; bar.innerHTML = `<p>${d.hint}</p><button type="button">${d.btn}</button>`; h.after(bar);
    $("button", bar).addEventListener("click", b => { lastInput = performance.now(); if (d.mode === 1) shoot(); else if (d.mode === 3) { spin = 1.1; wake(); } else { toggled = !toggled; b.currentTarget.textContent = toggled ? d.btn2 : d.btn; wake(); } });
    if (d.film) { const v = $("video", h); v.addEventListener("playing", () => { if (cv.classList.contains("on") && box === h) v.pause(); }); }
    mount(h, h, p.id, true); heroIO.disconnect(); heroIO.observe(h);
  });

  /* ---------- Magnetic things, and a pointer that closes around them ---------- */
  const MAG = ".bar nav a, .brand, .down, .list button, .cap-row a, .try button, .btn, .foot-mail, .foot-row a, .next, .tags li, .contact a, .contact button, .li";
  const halo = Object.assign(document.createElement("i"), { className: "halo" }); halo.setAttribute("aria-hidden", "true"); document.body.append(halo);
  let px = innerWidth / 2, py = innerHeight / 2, hit = null, hx = px, hy = py, hw = 32, hh = 32, hr = 16, vx = 0, vy = 0; const pulled = new Map();
  addEventListener("pointermove", e => { if (e.pointerType !== "mouse") return; px = e.clientX; py = e.clientY; hit = e.target.closest?.(MAG) || null; halo.classList.toggle("seen", !e.target.closest?.("video[controls]")); if (hit && !pulled.has(hit) && !S.calm) pulled.set(hit, { x: 0, y: 0, vx: 0, vy: 0 }); }, { passive: true });
  document.addEventListener("pointerleave", () => { halo.classList.remove("seen"); hit = null; });
  addEventListener("scroll", () => { if (hit) hit = document.elementFromPoint(px, py)?.closest(MAG) || null; }, { passive: true });

  /* ---------- Parallax ---------- */
  let items = [], sx = 0, sy = 0;
  function depth() {
    items = S.calm ? [] : $$(".wall .pic, .shots figure", S.onHome ? S.home : S.view).map((n, i) => ({ n, im: $("img", n), k: [.055, .1, .075, .12][i % 4], rx: 0, ry: 0 }));
  }
  const lead = $(".lead h1"); if (lead && !S.calm) lead.innerHTML = lead.innerHTML.split("<br>").map(t => `<span>${t}</span>`).join("<br>");
  const lines = $$(".lead h1 span, .lead p");
  addEventListener("pointerdown", e => { if (!e.target.closest?.("a, button, .hero, video")) window.ICE?.shock?.(e.clientX, e.clientY); });

  let t0 = 0, dark = null;
  function tick(t) {
    requestAnimationFrame(tick); const dt = clamp((t - t0) / 1000, .001, .04); t0 = t; if (document.hidden) return;
    const H = innerHeight, r = S.onHome && S.stage.getBoundingClientRect(), d = !!r && r.top < H * .3 && r.bottom > H * .62; if (d !== dark) { dark = d; root.classList.toggle("lights-off", d); window.ICE?.tone(+d); }
    for (const [n, m] of pulled) {
      let gx = 0, gy = 0; if (n === hit) { const b = n.getBoundingClientRect(); gx = clamp((px - (b.left - m.x + b.width / 2)) * .28, -16, 16); gy = clamp((py - (b.top - m.y + b.height / 2)) * .34, -10, 10); }
      m.vx += ((gx - m.x) * 260 - m.vx * 20) * dt; m.vy += ((gy - m.y) * 260 - m.vy * 20) * dt; m.x += m.vx * dt; m.y += m.vy * dt; n.style.translate = `${m.x.toFixed(2)}px ${m.y.toFixed(2)}px`;
      if (n !== hit && Math.abs(m.x) + Math.abs(m.y) + Math.abs(m.vx) + Math.abs(m.vy) < .15 || !n.isConnected) { n.style.translate = ""; pulled.delete(n); }
    }
    if (fine.matches) {
      const ring = $(".ring"), lab = ring.classList.contains("label"); let x = px, y = py, w = 32, h = 32, q = 16; if (hit?.isConnected && !lab) { const b = hit.getBoundingClientRect(); x = b.left + b.width / 2; y = b.top + b.height / 2; w = b.width + 22; h = Math.min(b.height + 6, Math.max(b.height, 40)); q = Math.min(h / 2, 22); } else hit = lab ? null : hit;
      const e = S.calm ? 1 : 1 - Math.exp(-dt * 17); hx += (x - hx) * (S.calm ? 1 : 1 - Math.exp(-dt * (hit ? 17 : 24))); hy += (y - hy) * (S.calm ? 1 : 1 - Math.exp(-dt * (hit ? 17 : 24))); hw += (w - hw) * e; hh += (h - hh) * e; hr += (q - hr) * e;
      halo.style.transform = `translate3d(${hx - hw / 2}px,${hy - hh / 2}px,0)`; halo.style.width = hw + "px"; halo.style.height = hh + "px"; halo.style.borderRadius = hr + "px"; halo.classList.toggle("off", lab); halo.classList.toggle("hold", !!hit);
      if (!S.calm) { sx += ((px / innerWidth - .5) - sx) * (1 - Math.exp(-dt * 5)); sy += ((py / H - .5) - sy) * (1 - Math.exp(-dt * 5)); if (S.onHome && scrollY < H * 2.2 && scrollY > H * .2) lines.forEach((n, i) => { const k = [26, -18, 9][i]; n.style.translate = `${(-sx * k).toFixed(1)}px ${(-sy * k * .5).toFixed(1)}px`; }); }
    }
    for (const o of items) {
      const b = o.n.getBoundingClientRect(); if (b.bottom < -60 || b.top > H + 60 || !b.height) continue;
      const c = (b.top + b.height / 2 - H / 2) / H; let gx = 0, gy = 0; if (S.desk && px > b.left && px < b.right && py > b.top && py < b.bottom) { gy = ((px - b.left) / b.width - .5) * 7; gx = -((py - b.top) / b.height - .5) * 6; }
      const e = 1 - Math.exp(-dt * 7); o.rx += (gx - o.rx) * e; o.ry += (gy - o.ry) * e;
      o.im.style.transform = `translate3d(${(-o.ry * 1.6).toFixed(1)}px,${(-c * b.height * o.k * .5).toFixed(1)}px,0) scale(1.09)`; o.n.style.transform = Math.abs(o.rx) + Math.abs(o.ry) > .02 ? `perspective(1100px) rotateX(${o.rx.toFixed(2)}deg) rotateY(${o.ry.toFixed(2)}deg)` : "";
    }
  }
  depth(); requestAnimationFrame(tick);
  const mark = setInterval(() => { if (S.cur >= 0) { clearInterval(mark); if (S.onHome) stageOn(S.cur); } }, 60);
})();
