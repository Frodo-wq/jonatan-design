/* Jonatan A Designs, V04 Graphite Studio. No dependencies. Content lives in data.js. */
{
const D = window.DATA, P = D.projects, root = document.documentElement;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const mq = q => matchMedia(q), calm = mq("(prefers-reduced-motion: reduce)").matches;
const deskQ = mq("(hover: hover) and (pointer: fine) and (min-width: 900px)"), fineQ = mq("(hover: hover) and (pointer: fine)");
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), pad = n => String(n).padStart(2, "0");
const byId = id => P.find(p => p.id === id), small = () => innerWidth < 760;
const img = (n, alt, sizes, eager) => `<img src="img/${n}-1200.webp" srcset="img/${n}-1200.webp 1200w, img/${n}-2400.webp 2400w" sizes="${sizes}" alt="${alt}" width="2400" height="1350" ${eager ? "" : 'loading="lazy"'} decoding="async" draggable="false">`;
const clip = n => `media/${n}${small() ? "-m" : ""}.mp4`;
const play = v => { const p = v.play(); if (p) p.catch(() => {}); };

const home = $("#home"), view = $("#view"), film = $("#film"), stage = $(".stage"), reel = $("#reel"), bar = $(".bar");
let desk, cur = -1, pos = 0, onHome = true, homeY = 0, heading = false;

/* ---------- Build ---------- */
reel.innerHTML = P.map((p, i) => `<a class="frame" href="#${p.id}" data-i="${i}" draggable="false" aria-label="${p.name}, view project">${img(p.cover, "", "(max-width: 900px) 160vw, 76vw", true)}</a>`).join("");
$(".ticks").innerHTML = P.map((p, i) => `<button type="button" data-go="${i}" aria-label="Show ${p.name}">${pad(i + 1)} ${p.name}</button>`).join("");
$("#index").innerHTML = P.map((p, i) => `<li><a href="#${p.id}" data-i="${i}" data-ring="View&#10;project"><span>${pad(i + 1)}</span><b>${p.name}</b><span class="cat">${p.category}</span><span>${p.year}</span></a></li>`).join("");
stage.style.setProperty("--n", P.length);
const frames = $$(".frame", reel), ticks = $$(".ticks button");

function light(i) {
  root.style.setProperty("--light", P[i].light);
  root.style.setProperty("--kx", (i / (P.length - 1) - .5) * 36 + "vw");
}

/* ---------- Loop videos: created on demand, stopped and released when not needed ---------- */
function start(box, name) {
  if (calm) return;
  let v = $("video", box);
  if (!v) {
    v = Object.assign(document.createElement("video"), { muted: true, loop: true, playsInline: true, preload: "auto" });
    v.setAttribute("muted", ""); v.setAttribute("playsinline", ""); v.setAttribute("aria-hidden", "true");
    v.src = clip(name); box.append(v);
    v.addEventListener("playing", () => { if (box.dataset.want) box.classList.add("live"); });
  } else if (!v.paused) box.classList.add("live");
  box.dataset.want = 1; play(v);
}
function stop(box) {
  delete box.dataset.want; box.classList.remove("live");
  const v = $("video", box); if (v) setTimeout(() => { if (!box.dataset.want) v.pause(); }, 450);
}

/* ---------- Selected work ---------- */
function show(i) {
  if (i === cur) return;
  const p = P[i], back = i < cur, name = $(".cap-name"), first = cur < 0;
  if (cur >= 0) stop(frames[cur]);
  cur = i; light(i);
  const next = document.createElement("span"); next.textContent = p.name;
  $$("span", name).forEach(s => { s.className = back ? "in" : "out"; setTimeout(() => s.remove(), 800); });
  if (!first) next.className = back ? "out" : "in";
  name.append(next); next.offsetWidth; next.className = "";
  $(".cap-meta").innerHTML = `${p.category} <i>&nbsp; ${p.year}</i>`;
  frames.forEach((f, k) => { f.dataset.ring = k === i ? "View\nproject" : k < i ? "←" : "→"; f.tabIndex = k === i ? 0 : -1; });
  ticks.forEach((t, k) => k === i ? t.setAttribute("aria-current", "true") : t.removeAttribute("aria-current"));
  if (!desk && inStage) start(frames[i], p.loop);
  if (desk && frames[i].matches(":hover")) start(frames[i], p.loop);
}
const span = () => (stage.offsetHeight - innerHeight) / P.length;
function go(i) {
  i = clamp(i, 0, P.length - 1);
  if (desk) scrollTo({ top: stage.offsetTop + span() * (i + .5), behavior: calm ? "auto" : "smooth" });
  else reel.scrollTo({ left: frames[i].offsetLeft - (reel.clientWidth - frames[i].offsetWidth) / 2, behavior: calm ? "auto" : "smooth" });
}
let inStage = false;
new IntersectionObserver(([e]) => { inStage = e.isIntersecting; if (cur < 0) return; if (!inStage) stop(frames[cur]); else if (!desk) start(frames[cur], P[cur].loop); }, { threshold: .35 }).observe(reel);
frames.forEach((f, i) => {
  f.addEventListener("pointerenter", e => { if (e.pointerType === "mouse" && desk && i === cur) start(f, P[i].loop); });
  f.addEventListener("pointerleave", () => { if (desk) stop(f); });
  f.addEventListener("focus", () => { if (desk && i === cur) start(f, P[i].loop); });
  f.addEventListener("click", e => { if (dragged || i !== cur) { e.preventDefault(); e.stopPropagation(); if (!dragged) go(i); } });
});
$(".ticks").addEventListener("click", e => { const b = e.target.closest("[data-go]"); if (b) go(+b.dataset.go); });
reel.addEventListener("scroll", () => { if (!desk) { const c = reel.scrollLeft + reel.clientWidth / 2; let b = 0, d = 1e9; frames.forEach((f, i) => { const x = Math.abs(f.offsetLeft + f.offsetWidth / 2 - c); if (x < d) { d = x; b = i; } }); show(b); fillTicks(b); } }, { passive: true });
const fillTicks = p => ticks.forEach((t, k) => t.style.setProperty("--f", clamp(p - k + 1)));

// Drag with the mouse: moves one project per drag
let down = null, dragged = false;
reel.addEventListener("pointerdown", e => { dragged = false; if (desk && e.button === 0) down = e.clientX; });
addEventListener("pointermove", e => { if (down !== null && Math.abs(e.clientX - down) > 60) { go(cur + (e.clientX < down ? 1 : -1)); down = null; dragged = true; } });
addEventListener("pointerup", () => { down = null; });
reel.addEventListener("dragstart", e => e.preventDefault());
addEventListener("keydown", e => {
  if (!onHome || e.altKey || e.ctrlKey || e.metaKey || !/^Arrow(Left|Right)$/.test(e.key)) return;
  const r = stage.getBoundingClientRect(); if (r.top > innerHeight * .5 || r.bottom < innerHeight * .5) return;
  e.preventDefault(); go(cur + (e.key === "ArrowRight" ? 1 : -1));
});

/* ---------- Frame loop: only runs work that changed ---------- */
let mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my, lx = mx, ly = my, lastY = 0, clipName = "";
const ring = $(".ring"), follow = $(".follow"), pinned = $(".intro-pin"), intro = $(".intro"), now = $(".now"), peek = $(".peek");
function tick() {
  const y = scrollY;
  if (onHome) {
    const q = clamp(y / (intro.offsetHeight - innerHeight)), s = q * q * (3 - 2 * q);
    if (q < 1 || pinned.dataset.q !== "1") {
      const st = pinned.style;
      st.setProperty("--cy", s * 50 + "%"); st.setProperty("--cx", s * 12 + "%");
      st.setProperty("--to", clamp(1 - q * 3)); st.setProperty("--so", clamp((q - .55) * 3)); pinned.dataset.q = q;
      $(".intro-text").style.pointerEvents = q > .3 ? "none" : "";
    }
    st2(y, q);
    if (desk) {
      const raw = clamp((y - stage.offsetTop) / span() - .5, 0, P.length - 1), i = Math.floor(raw), f = clamp((raw - i - .25) / .5);
      const want = i + f * f * (3 - 2 * f);
      pos = calm ? Math.round(raw) : Math.abs(want - pos) < .0005 ? want : pos + (want - pos) * .14;
      const step = frames[0].offsetWidth + parseFloat(getComputedStyle(reel).columnGap);
      reel.style.transform = `translate3d(${-pos * step}px,0,0)`;
      frames.forEach((el, k) => { const d = clamp(Math.abs(k - pos)); el.style.setProperty("--o", 1 - d * .72); el.style.setProperty("--s", 1 - d * .07); });
      show(Math.round(pos)); fillTicks(pos);
    }
  }
  if (Math.abs(y - lastY) > 6) { bar.classList.toggle("away", y > lastY && y > (onHome ? innerHeight * .6 : 70) && !(onHome && desk && y < stage.offsetTop + stage.offsetHeight - innerHeight)); lastY = y; }
  if (root.classList.contains("mouse")) {
    const k = calm ? 1 : .26;
    rx += (mx - rx) * k; ry += (my - ry) * k; lx += (mx - lx) * .06; ly += (my - ly) * .06;
    ring.style.transform = `translate3d(${rx}px,${ry}px,0)`; follow.style.transform = `translate3d(${lx}px,${ly}px,0)`;
    if (peek.classList.contains("on")) peek.style.transform = `translate3d(${clamp(rx + 70, 0, innerWidth - peek.offsetWidth - 20)}px,${clamp(ry - peek.offsetHeight / 2, 80, innerHeight - peek.offsetHeight - 20)}px,0)`;
  }
  requestAnimationFrame(tick);
}
// Film state: pause it once it has closed, and name the product on screen
function st2(y, q) {
  if (q >= 1) { if (!film.paused) film.pause(); return; }
  if (film.paused && !calm && !document.hidden && film.readyState > 1) play(film);
  const t = film.currentTime, c = D.intro.filter(x => x[0] <= t + .02).pop(), n = byId(c[1]).name;
  if (n !== clipName) { clipName = n; now.textContent = n; if (q < .5) { root.style.setProperty("--light", byId(c[1]).light); cur >= 0 && (heading = true); } }
  else if (q >= .5 && heading) { heading = false; light(Math.max(cur, 0)); }
}
["touchstart", "click"].forEach(t => addEventListener(t, () => { if (onHome && !calm && film.paused && scrollY < innerHeight / 2) play(film); }, { passive: true }));

/* ---------- Pointer ---------- */
const HOT = "a, button, [data-ring]";
function ringTo(el) {
  const t = el && el.closest(HOT), l = t && t.dataset.ring;
  ring.classList.toggle("label", !!l); ring.classList.toggle("arrow", !!l && l.length === 1);
  if (l) ring.firstChild.textContent = l;
  ring.style.setProperty("--r", t && !l ? 1.9 : 1);
}
addEventListener("pointermove", e => {
  if (e.pointerType !== "mouse") return;
  if (!root.classList.contains("mouse")) { rx = lx = e.clientX; ry = ly = e.clientY; root.classList.add("mouse"); }
  mx = e.clientX; my = e.clientY; ring.classList.add("seen"); ring.classList.toggle("seen", !e.target.closest?.("video[controls]"));
  ringTo(e.target.closest ? e.target : null);
}, { passive: true });
document.addEventListener("pointerleave", () => ring.classList.remove("seen"));
addEventListener("scroll", () => { if (root.classList.contains("mouse")) ringTo(document.elementFromPoint(mx, my)); }, { passive: true });
addEventListener("pointerdown", () => ring.classList.add("press")); addEventListener("pointerup", () => ring.classList.remove("press"));

// Index: the picture follows the pointer and the studio light takes the project's colour
$("#index").addEventListener("pointerover", e => {
  const a = e.target.closest("a"); if (!a || e.pointerType !== "mouse") return;
  if (!peek.children.length) peek.innerHTML = P.map(p => img(p.cover, "", "27vw", 1)).join("");
  $$("img", peek).forEach((im, k) => im.classList.toggle("on", k === +a.dataset.i)); peek.classList.add("on"); light(+a.dataset.i);
});
$("#index").addEventListener("pointerleave", () => peek.classList.remove("on"));

/* ---------- Views ---------- */
const player = (src, poster, label, ring = "Play") => `<div class="player"><video src="${src}" poster="${poster}" preload="none" playsinline aria-label="${label}"></video><button type="button" data-ring="${ring}" aria-label="Play ${label}"><span>Play</span></button></div>`;
const loopTag = (n, poster, label) => `<video data-loop="${n}" poster="${poster}" muted loop playsinline preload="none" aria-label="${label}"></video>`;

function projectView(p) {
  const n = P[(P.indexOf(p) + 1) % P.length];
  return `<article class="page"><div class="head"><h1 tabindex="-1">${p.name}</h1><p>${p.category} <span class="dim">&nbsp; ${p.year}</span></p></div>
  <div class="full hero">${loopTag(p.loop, `img/${p.cover}-1200.webp`, p.name + " animation")}</div>
  ${p.text.length ? `<section class="story"><h2 class="sub">About the project</h2><div>${p.text.map(t => `<p>${t}</p>`).join("")}${p.tools.length ? `<p class="dim">${p.tools.join(", ")}</p>` : ""}</div></section>` : ""}
  <div class="shots">${p.images.map(([f, a, s]) => `<figure class="${s} rise">${img(f, a, s === "wide" ? "100vw" : "(max-width: 760px) 100vw, 50vw")}</figure>`).join("")}</div>
  ${p.wireframe ? `<section class="part"><h2 class="sub">Wireframe and breakdown</h2>${player(`media/${p.wireframe}.mp4`, `img/${p.cover}-1200.webp`, p.name + " wireframe film")}</section>` : ""}
  ${p.film ? `<section class="part"><h2 class="sub">Product film, with sound</h2>${player(`media/${p.film}.mp4`, `img/${p.cover}-2400.webp`, p.name + " product film")}</section>` : ""}
  <a class="next" href="#${n.id}" data-ring="→"><span class="dim">Next project</span><b>${n.name}</b></a></article>`;
}
function reelView() {
  const list = [["headphones", "headphones"], ["camera", "camera-film"], ["shoes", "shoes"], ["eyewear", "eyewear"]];
  return `<article class="page"><div class="head"><h1 tabindex="-1">Showreel</h1><p>48 seconds, with sound <span class="dim">&nbsp; 2026</span></p></div>
  <div class="full">${player("media/showreel.mp4", "media/showreel.webp", "showreel")}</div>
  <section class="part"><h2 class="sub">Individual films</h2><div class="films">${list.map(([id, f]) => { const p = byId(id); return `<figure class="rise">${player(`media/${f}.mp4`, `img/${p.cover}-1200.webp`, p.name + " film")}<figcaption><a href="#${id}">${p.name}</a><span class="dim">${f === "camera-film" ? "With sound" : "Silent"}</span></figcaption></figure>`; }).join("")}</div></section></article>`;
}
function infoView() {
  const c = D.contact, row = (a, b) => `<div><dt>${a}</dt><dd>${b}</dd></div>`, ext = (u, t) => u ? row(t, `<a href="${u}" target="_blank" rel="noopener">${t}</a>`) : "";
  return `<article class="page"><h1 tabindex="-1">Info &amp; Contact</h1><div class="info"><div class="about">${D.portrait ? `<img src="${D.portrait}" alt="${c.name}" style="margin-bottom:40px">` : ""}${D.about.map(t => `<p>${t}</p>`).join("")}</div>
  <div><h2 class="sub">Contact</h2><dl class="contact">${row("Name", c.name)}${row("Email", `<a href="mailto:${c.email}">${c.email}</a><br><button type="button" data-copy="${c.email}">Copy address</button>`)}${row("Phone", `<a href="tel:${c.phone.replace(/ /g, "")}">${c.phone}</a>`)}${ext(c.instagram, "Instagram")}${ext(c.linkedin, "LinkedIn")}</dl>
  ${D.cv ? `<a class="btn" href="${D.cv}" download>Download CV</a>` : ""}<div class="kit"><h2 class="sub">Software</h2><p>${D.tools.join(", ")}</p></div></div></div></article>`;
}

const loopIO = new IntersectionObserver(es => es.forEach(e => { const v = e.target; if (e.isIntersecting) { if (!v.getAttribute("src")) v.src = clip(v.dataset.loop); v.muted = true; if (!calm) play(v); else v.controls = true; } else v.pause(); }), { rootMargin: "100px" });
const riseIO = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); riseIO.unobserve(e.target); } }), { rootMargin: "0px 0px -6% 0px" });
view.addEventListener("click", e => {
  const b = e.target.closest(".player button"), c = e.target.closest("[data-copy]");
  if (b) { ring.classList.remove("seen"); const v = b.previousElementSibling; $$("video", view).forEach(o => o !== v && o.pause()); v.controls = true; v.muted = false; b.parentNode.classList.add("on"); play(v); v.focus(); v.onended = () => { b.parentNode.classList.remove("on"); v.controls = false; v.load(); }; }
  if (c) navigator.clipboard?.writeText(c.dataset.copy).then(() => { c.textContent = "Copied"; }, () => { c.textContent = "Select the address above to copy"; });
});

/* ---------- Dither: one level of noise, only there to keep the dark gradients free from banding ---------- */
{ const c = document.createElement("canvas"); c.width = c.height = 160; const x = c.getContext("2d"), d = x.createImageData(160, 160);
  for (let i = 0; i < d.data.length; i += 4) { d.data[i] = d.data[i + 1] = d.data[i + 2] = Math.random() < .5 ? 0 : 255; d.data[i + 3] = 5; }
  x.putImageData(d, 0, 0); $(".studio").style.setProperty("--dither", `url(${c.toDataURL()})`); }

let first = true;
function route() {
  const h = location.hash.slice(1), p = byId(h), html = p ? projectView(p) : h === "showreel" ? reelView() : h === "info" ? infoView() : "";
  const wasHome = onHome, from = wasHome && p && p === P[cur] ? frames[cur] : null;
  const swap = () => {
    $$("video", view).forEach(v => { v.pause(); v.removeAttribute("src"); v.load(); loopIO.unobserve(v); });
    if (html) {
      if (wasHome) homeY = scrollY;
      frames.forEach(stop); film.pause(); peek.classList.remove("on");
      home.hidden = true; view.hidden = false; view.innerHTML = html; onHome = false; scrollTo(0, 0);
      $$("[data-loop]", view).forEach(v => loopIO.observe(v)); $$(".rise", view).forEach(n => riseIO.observe(n));
      if (p) light(P.indexOf(p));
      if (!first) $("h1", view).focus({ preventScroll: true });
    } else {
      home.hidden = false; view.hidden = true; view.innerHTML = ""; onHome = true; clipName = "";
      if (h === "work") toWork(!first && wasHome); else if (!wasHome && h !== "top") scrollTo(0, homeY); else scrollTo({ top: 0, behavior: wasHome && !first && !calm ? "smooth" : "auto" });
    }
    lastY = scrollY; bar.classList.remove("away"); document.body.classList.toggle("on-info", h === "info");
    document.title = (p ? p.name + ", " : h === "showreel" ? "Showreel, " : h === "info" ? "Info & Contact, " : "") + "Jonatan A Designs";
    $$(".bar nav a").forEach(a => { const on = a.hash === "#" + (p ? "work" : h); on ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"); });
    ringTo(null);
  };
  const moves = !first && !calm && document.startViewTransition && !(wasHome && !html);
  first = false;
  if (!moves) return swap();
  if (from) from.style.viewTransitionName = "shot";
  const t = document.startViewTransition(() => { if (from) from.style.viewTransitionName = ""; swap(); const hero = from && $(".hero", view); if (hero) hero.style.viewTransitionName = "shot"; });
  t.finished.finally(() => { const hero = $(".hero", view); if (hero) hero.style.viewTransitionName = ""; });
}
function toWork(smooth) { scrollTo({ top: stage.offsetTop + (desk ? span() * .5 : 0), behavior: smooth && !calm ? "smooth" : "auto" }); }
addEventListener("hashchange", route);
// A click on the link of the view you are already on still scrolls
document.addEventListener("click", e => { const a = e.target.closest('a[href^="#"]'); if (!a || e.defaultPrevented || a.hash !== location.hash) return; e.preventDefault(); if (onHome && a.hash === "#work") toWork(true); else scrollTo({ top: 0, behavior: calm ? "auto" : "smooth" }); });

function mode() {
  desk = deskQ.matches; root.classList.toggle("desk", desk); root.classList.toggle("touch", !desk); root.classList.toggle("fine", fineQ.matches);
  reel.style.transform = ""; if (!desk) { frames.forEach(f => { f.style.removeProperty("--o"); f.style.removeProperty("--s"); }); fillTicks(Math.max(cur, 0)); }
}
deskQ.addEventListener("change", mode); fineQ.addEventListener("change", mode);
if ("scrollRestoration" in history) history.scrollRestoration = "manual";
mode(); show(0); fillTicks(0); route(); tick();
}
