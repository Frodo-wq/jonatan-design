/* Jonatan A Designs, v06-premium. Independent copy of V05. Content lives in data.js.
   What is new in this version sits in its own module, which talks to this file through window.SITE,
   window.FX (start, stop) and the events site:show and site:view. */
{
const D = window.DATA, P = D.projects, root = document.documentElement;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const mq = q => matchMedia(q), calm = mq("(prefers-reduced-motion: reduce)").matches;
const deskQ = mq("(hover: hover) and (pointer: fine) and (min-width: 900px)"), fineQ = mq("(hover: hover) and (pointer: fine)");
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), pad = n => String(n).padStart(2, "0");
const byId = id => P.find(p => p.id === id), small = () => innerWidth < 760;
const A = document.documentElement.dataset.base ?? "../ice-shared/", BIG = { "drill-1": 1920 }; // the drill render is 1920 px wide, the others 2400
const pic = (n, big) => `${A}img/${n}-${big ? BIG[n] || 2400 : 1200}.webp`;
const img = (n, alt, sizes, eager) => `<img src="${pic(n)}" srcset="${pic(n)} 1200w, ${pic(n, 1)} ${BIG[n] || 2400}w" sizes="${sizes}" alt="${alt}" width="2400" height="1350" ${eager ? "" : 'loading="lazy"'} decoding="async" draggable="false">`;
// First frame of the animation, wide or upright, so nothing jumps when the video takes over
const still = (id, m = small()) => `${A}img/${id}-stage${m ? "-m" : ""}.webp`;
const clip = n => `${A}media/${n}${small() ? "-m" : ""}.mp4`;
const play = v => { const p = v.play(); if (p) p.catch(() => {}); };

const home = $("#home"), view = $("#view"), film = $("#film"), stage = $(".stage"), reel = $("#reel"), bar = $(".bar");
let desk, cur = -1, pos = 0, onHome = true, homeY = 0;
window.SITE = { P, home, view, stage, reel, calm, clip, still, get desk() { return desk; }, get cur() { return cur; }, get pos() { return pos; }, get onHome() { return onHome; }, get inStage() { return inStage; }, get frames() { return frames; }, go: i => go(i) };

/* ---------- Build ---------- */
reel.innerHTML = P.map((p, i) => `<a class="frame" href="#${p.id}" data-i="${i}" data-ring="View&#10;project" draggable="false" aria-label="${p.name}, view project"><div class="lift"><picture><source media="(max-width: 759px)" srcset="${still(p.id, true)}"><img src="${still(p.id, false)}" alt="" decoding="async" draggable="false"></picture></div><span class="tab"><i>${pad(i + 1)}</i>${p.name}</span></a>`).join("");
reel.insertAdjacentHTML("afterend", `<div class="under"><div class="line" aria-hidden="true">${P.map(() => "<i></i>").join("")}</div><div class="cap-row" aria-live="polite"></div></div>`);
$(".list").innerHTML = P.map((p, i) => `<li><button type="button" data-go="${i}"><span>${pad(i + 1)}</span><b>${p.name}</b><span>${p.year}</span></button></li>`).join("");
$(".wall").innerHTML = D.stills.map(([id, f, s]) => `<a class="${s} rise" href="#${id}" data-ring="View&#10;project"><div class="pic">${img(f, "", "(max-width: 760px) 100vw, 50vw")}</div><div class="cap"><b>${byId(id).name}</b><span class="dim">${byId(id).category}</span></div></a>`).join("");
stage.style.setProperty("--n", P.length);
const frames = $$(".frame", reel), ticks = $$(".list button");

/* ---------- Loop videos: created on demand, stopped and released when not needed ---------- */
function start(box, name) {
  if (calm || window.FX?.start?.(box)) return;
  let v = $("video", box);
  if (!v) {
    v = Object.assign(document.createElement("video"), { muted: true, loop: true, playsInline: true, preload: "auto" });
    v.setAttribute("muted", ""); v.setAttribute("playsinline", ""); v.setAttribute("aria-hidden", "true");
    v.src = clip(name); $(".lift", box).append(v);
    v.addEventListener("playing", () => { if (box.dataset.want) box.classList.add("live"); });
  } else if (!v.paused) box.classList.add("live");
  box.dataset.want = 1; play(v);
}
function stop(box) {
  window.FX?.stop?.(box);
  delete box.dataset.want; box.classList.remove("live");
  const v = $("video", box); if (v) setTimeout(() => { if (!box.dataset.want) v.pause(); }, 450);
}

/* ---------- Selected work ---------- */
function show(i) {
  if (i === cur) return;
  const p = P[i];
  if (cur >= 0) stop(frames[cur]);
  cur = i;
  $(".cap-row").innerHTML = `<p><b>${p.name}</b><span>${p.category}, ${p.year}</span></p><p><span>${pad(i + 1)} / ${pad(P.length)}</span><a href="#${p.id}">View project<i aria-hidden="true">→</i></a></p>`;
  frames.forEach((f, k) => { f.classList.toggle("cur", k === i); f.tabIndex = k === i ? 0 : -1; f.dataset.ring = k === i ? "View\nproject" : k > i ? "Next" : "Back"; });
  ticks.forEach((t, k) => k === i ? t.setAttribute("aria-current", "true") : t.removeAttribute("aria-current"));
  dispatchEvent(new CustomEvent("site:show", { detail: i }));
  if (inStage && (!desk || frames[i].matches(":hover"))) start(frames[i], p.loop);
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
  f.addEventListener("pointerenter", e => { if (e.pointerType === "mouse" && desk) start(f, P[i].loop); });
  f.addEventListener("pointerleave", () => { if (desk) stop(f); });
  f.addEventListener("focus", () => { if (desk && i === cur) start(f, P[i].loop); });
  f.addEventListener("click", e => { if (dragged || i !== cur) { e.preventDefault(); e.stopPropagation(); if (!dragged) go(i); } });
});
$(".list").addEventListener("click", e => { const b = e.target.closest("[data-go]"); if (b) go(+b.dataset.go); });
reel.addEventListener("scroll", () => { if (!desk) { const c = reel.scrollLeft + reel.clientWidth / 2; let b = 0, d = 1e9; frames.forEach((f, i) => { const x = Math.abs(f.offsetLeft + f.offsetWidth / 2 - c); if (x < d) { d = x; b = i; } }); show(b); fillTicks(reel.scrollLeft / Math.max(1, reel.scrollWidth - reel.clientWidth) * (P.length - 1)); } }, { passive: true });
const fillTicks = p => { ticks.forEach((t, k) => t.style.setProperty("--f", clamp(p - k + 1))); $(".line").style.setProperty("--f", (p + 1) / P.length); };

// Sideways layout on a computer: the current picture stays at the left, the next one waits at the
// right and slides in over it. Each product stays centred in the part of its picture that shows.
const SHARE = +root.dataset.share || .68, GAP = 10, ROUND = +root.dataset.round || 20;
let W = 1, H = 1;
new ResizeObserver(() => { W = reel.clientWidth; H = reel.clientHeight; laid = ""; }).observe(reel);
let laid = "";
const sharp = v => Math.round(v * devicePixelRatio) / devicePixelRatio; // whole pixels keep the edges crisp
const edge = d => sharp(d <= 0 ? 0 : d <= 1 ? d * (W * SHARE + GAP) : W * SHARE + GAP + Math.min(d - 1, 1) * W * (1 - SHARE));
function layout() {
  const key = pos + "/" + W + "/" + H; if (key === laid) return; laid = key;
  frames.forEach((el, k) => {
    const x = edge(k - pos), vis = (k === P.length - 1 ? W : Math.min(W, edge(k + 1 - pos) - GAP)) - x, off = vis < 1 || x >= W, lw = Math.max(H * 16 / 9, vis);
    el.style.visibility = off ? "hidden" : ""; if (off) return;
    el.style.transform = `translate3d(${x}px,0,0)`; el.style.clipPath = `inset(0 ${W - vis}px 0 0 round ${Math.min(ROUND, vis / 2)}px)`;
    el.style.setProperty("--near", clamp(1 - Math.abs(k - pos)).toFixed(3));
    const l = el.firstElementChild; l.style.width = lw + "px"; l.style.transform = `translate3d(${(vis - lw) / 2}px,0,0)`;
  });
}

// Drag with the mouse: the pictures follow the hand and settle on a project
let down = null, dragged = false, dragPos = null;
reel.addEventListener("pointerdown", e => { dragged = false; if (desk && e.button === 0) down = { x: e.clientX, from: cur }; });
addEventListener("pointermove", e => {
  if (!down) return; if (!e.buttons) return drop(e); // released outside the window
  const dx = e.clientX - down.x; if (!dragged && Math.abs(dx) < 8) return;
  dragged = true; dragPos = clamp(down.from - dx / (W * SHARE), 0, P.length - 1);
});
const drop = e => {
  if (down && dragged) { const dx = e.clientX - down.x, n = Math.max(1, Math.round(Math.abs(dx) / (W * SHARE))), to = clamp(down.from + (Math.abs(dx) < 50 ? 0 : dx < 0 ? n : -n), 0, P.length - 1); scrollTo({ top: stage.offsetTop + span() * (to + .5), behavior: "instant" }); }
  down = dragPos = null;
};
addEventListener("pointerup", drop); addEventListener("pointercancel", drop);
// Sideways scrolling on a trackpad or a tilting wheel
stage.addEventListener("wheel", e => {
  if (!desk || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return; e.preventDefault();
  const a = stage.offsetTop, b = a + stage.offsetHeight - innerHeight; if (scrollY < a - 2 || scrollY > b + 2) return;
  scrollTo({ top: clamp(scrollY + e.deltaX, a, b), behavior: "instant" });
}, { passive: false });
reel.addEventListener("dragstart", e => e.preventDefault());
addEventListener("keydown", e => {
  if (!onHome || e.altKey || e.ctrlKey || e.metaKey || !/^Arrow(Left|Right)$/.test(e.key)) return;
  const r = stage.getBoundingClientRect(); if (r.top > innerHeight * .5 || r.bottom < innerHeight * .5) return;
  e.preventDefault(); go(cur + (e.key === "ArrowRight" ? 1 : -1));
});

/* ---------- Frame loop: only runs work that changed ---------- */
let mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my, lastY = 0, clipName = "";
const ring = $(".ring"), pinned = $(".intro-pin"), intro = $(".intro"), now = $(".now");
let last = 0;
function tick(t = 0) {
  const dt = Math.min(.1, (t - last) / 1000); last = t;
  const y = scrollY;
  if (onHome) {
    // Film lifts during the first screen of scrolling, then the landscape is held for a moment
    const q = calm ? +(y > innerHeight * .4) : clamp(y / innerHeight), up = q * q * (3 - 2 * q);
    if (pinned.dataset.q !== String(q)) {
      pinned.style.setProperty("--up", up * 100 + "%"); pinned.style.setProperty("--to", clamp(1 - q * 4)); pinned.dataset.q = q;
      $(".film-cap").style.pointerEvents = q > .2 ? "none" : "";
      root.classList.toggle("onfilm", (1 - up) * innerHeight > bar.offsetHeight * .6);
    }
    window.ICE?.cover(q <= .001);
    filmState(q);
    if (desk) {
      const raw = clamp((y - stage.offsetTop) / span() - .5, 0, P.length - 1), i = Math.floor(raw), f = clamp((raw - i - .2) / .6), want = dragPos ?? i + f * f * (3 - 2 * f);
      pos = calm ? Math.round(raw) : Math.abs(want - pos) < .0005 ? want : pos + (want - pos) * (1 - Math.exp(-dt * (dragPos === null ? 11 : 30)));
      layout();
      show(Math.round(pos)); fillTicks(pos);
    }
  }
  if (Math.abs(y - lastY) > 6) { const inPin = onHome && y < stage.offsetTop + stage.offsetHeight - innerHeight; bar.classList.toggle("away", y > lastY && y > 70 && !(inPin && (desk || y < intro.offsetHeight))); lastY = y; }
  if (root.classList.contains("mouse")) { const k = calm ? 1 : .26; rx += (mx - rx) * k; ry += (my - ry) * k; ring.style.transform = `translate3d(${rx}px,${ry}px,0)`; }
  requestAnimationFrame(tick);
}
// Pause the film once it has lifted, and name the product on screen
function filmState(q) {
  if (q >= 1) { if (!film.paused) film.pause(); return; }
  if (film.paused && !calm && !document.hidden && film.readyState > 1) play(film);
  const c = D.intro.filter(x => x[0] <= film.currentTime + .02).pop(), n = byId(c[1]).name;
  if (n !== clipName) { clipName = n; now.textContent = n; }
}
["touchstart", "click"].forEach(t => addEventListener(t, () => { if (onHome && !calm && film.paused && scrollY < innerHeight / 2) play(film); }, { passive: true }));

/* ---------- Pointer ---------- */
const HOT = "a, button, [data-ring]";
function ringTo(el) {
  const t = el && el.closest(HOT), l = t && t.dataset.ring;
  ring.classList.toggle("label", !!l); ring.classList.toggle("hot", !!t);
  if (l) ring.firstChild.textContent = l;
  ring.style.setProperty("--r", t && !l ? 1.9 : 1);
}
addEventListener("pointermove", e => {
  if (e.pointerType !== "mouse") return;
  if (!root.classList.contains("mouse")) { rx = e.clientX; ry = e.clientY; root.classList.add("mouse"); }
  mx = e.clientX; my = e.clientY; ring.classList.add("seen"); ring.classList.toggle("seen", !e.target.closest?.("video[controls]"));
  ringTo(e.target.closest ? e.target : null);
}, { passive: true });
document.addEventListener("pointerleave", () => ring.classList.remove("seen"));
addEventListener("scroll", () => { if (root.classList.contains("mouse")) ringTo(document.elementFromPoint(mx, my)); }, { passive: true });
addEventListener("pointerdown", e => { ring.classList.add("press"); root.style.setProperty("--cx", e.clientX + "px"); root.style.setProperty("--cy", e.clientY + "px"); }); addEventListener("pointerup", () => ring.classList.remove("press"));

/* ---------- Views ---------- */
const player = (src, poster, label, ring = "Play") => `<div class="player"><video src="${src}" poster="${poster}" preload="none" playsinline aria-label="${label}"></video><button type="button" data-ring="${ring}" aria-label="Play ${label}"><span>Play</span></button></div>`;
const loopTag = (n, poster, label) => `<video data-loop="${n}" poster="${poster}" muted loop playsinline preload="none" aria-label="${label}"></video>`;

// Small typographic marks in the site's own style, not the makers' logos
const MARK = { "Blender": "Bl", "Substance 3D Designer": "Ds", "Substance 3D Painter": "Pt", "Autodesk Fusion 360": "Fu" };
const row = (title, body) => `<section class="row rise"><h2 class="sub">${title}</h2><div>${body}</div></section>`;
function projectView(p) {
  const n = P[(P.indexOf(p) + 1) % P.length];
  return `<article class="page"><div class="head clear"><h1 tabindex="-1">${p.name}</h1><div class="intro-row"><p class="overview">${p.overview}</p><p>${p.category} <span>&nbsp; ${p.year}</span></p></div></div>
  <div class="full hero">${loopTag(p.loop, still(p.id), p.name + " animation")}</div>
  <div class="method clear">
    ${row("Design process", p.process.map(t => `<p>${t}</p>`).join(""))}
    ${row("Software used", `<ul class="soft">${p.software.map(s => `<li><i aria-hidden="true">${MARK[s] || s.slice(0, 2)}</i>${s}</li>`).join("")}</ul>`)}
    ${row("Techniques", `<ul class="tags">${p.techniques.map(s => `<li>${s}</li>`).join("")}</ul>`)}
  </div>
  <div class="fit"><h2 class="sub clear">Project gallery</h2>
  <div class="shots">${p.images.map(([f, a, s]) => `<figure class="${s} rise">${img(f, a, s === "wide" ? "100vw" : "(max-width: 760px) 100vw, 50vw")}</figure>`).join("")}</div></div>
  ${p.wireframe ? `<section class="part fit"><h2 class="sub clear">Wireframe and breakdown</h2>${player(`${A}media/${p.wireframe}.mp4`, pic(p.cover), p.name + " wireframe film")}</section>` : ""}
  ${p.film ? `<section class="part fit"><h2 class="sub clear">Product film, with sound</h2>${player(`${A}media/${p.film}.mp4`, pic(p.cover, 1), p.name + " product film")}</section>` : ""}
  <a class="next clear" href="#${n.id}"><span>Next project</span><b>${n.name}</b></a></article>`;
}
// Game art from school: one page, one section per project. Parts without content are left out
function gameView() {
  return `<article class="page"><div class="head clear"><h1 tabindex="-1">Game Art</h1><p>Projects from my studies at Futuregames</p></div>
  ${D.games.map(g => { const line = [g.category, g.year].filter(Boolean).join(", "); return `<section class="game">
    <div class="game-head clear"><h2>${g.name}</h2><div>${g.overview ? `<p class="overview">${g.overview}</p>` : ""}${line ? `<p class="dim">${line}</p>` : ""}</div></div>
    ${g.film ? `<div class="fit">${player(A + "media/" + g.film, g.poster ? A + "img/" + g.poster : "", g.name + " film")}</div>` : ""}
    ${g.images?.length ? `<div class="shots">${g.images.map(([f, a, w]) => `<figure class="${w} rise"><img src="${A}img/${f}" alt="${a}" loading="lazy" decoding="async" draggable="false"></figure>`).join("")}</div>` : ""}
    ${g.process?.length || g.software?.length || g.techniques?.length ? `<div class="method clear">${g.process?.length ? row("Process", g.process.map(t => `<p>${t}</p>`).join("")) : ""}${g.software?.length ? row("Software used", `<ul class="soft">${g.software.map(x => `<li><i aria-hidden="true">${MARK[x] || x.slice(0, 2)}</i>${x}</li>`).join("")}</ul>`) : ""}${g.techniques?.length ? row("Techniques", `<ul class="tags">${g.techniques.map(x => `<li>${x}</li>`).join("")}</ul>`) : ""}</div>` : ""}
  </section>`; }).join("")}</article>`;
}
if (D.games?.length) $('.bar a[href="#showreel"]').insertAdjacentHTML("beforebegin", '<a href="#games">Game Art</a>');
function reelView() {
  const list = [["headphones", "headphones"], ["camera", "camera-film"], ["shoes", "shoes"], ["drill", "drill"]];
  return `<article class="page"><div class="head clear"><h1 tabindex="-1">Showreel</h1><p>48 seconds, with sound <span>&nbsp; 2026</span></p></div>
  <div class="fit">${player(A + "media/showreel.mp4", A + "media/showreel.webp", "showreel")}</div>
  <section class="part fit"><h2 class="sub clear">Individual films</h2><div class="films">${list.map(([id, f]) => { const p = byId(id); return `<figure class="rise">${player(`${A}media/${f}.mp4`, still(id, false), p.name + " film")}<figcaption><a href="#${id}">${p.name}</a><span class="dim">${f === "camera-film" ? "With sound" : "Silent"}</span></figcaption></figure>`; }).join("")}</div></section></article>`;
}
function infoView() {
  const c = D.contact, row = (a, b) => `<div><dt>${a}</dt><dd>${b}</dd></div>`, ext = (u, t) => u ? row(t, `<a href="${u}" target="_blank" rel="noopener">${t}</a>`) : "";
  return `<article class="page"><h1 class="clear" tabindex="-1">Info &amp; Contact</h1><div class="info clear"><div class="about">${D.portrait ? `<img src="${D.portrait}" alt="${c.name}" style="margin-bottom:40px">` : ""}${D.about.map(t => `<p>${t}</p>`).join("")}</div>
  <div><h2 class="sub">Contact</h2><dl class="contact">${row("Name", c.name)}${row("Email", `<a href="mailto:${c.email}">${c.email}</a><br><button type="button" data-copy="${c.email}">Copy address</button>`)}${ext(c.instagram, "Instagram")}${c.linkedin ? row("LinkedIn", linkedIn(true)) : ""}</dl>
  ${D.cv ? `<a class="btn" href="${D.cv}" download>Download CV</a>` : ""}<div class="kit"><h2 class="sub">Software</h2><p>${D.tools.join(", ")}</p></div></div></div></article>`;
}

const loopIO = new IntersectionObserver(es => es.forEach(e => { const v = e.target; if (e.isIntersecting) { if (!v.getAttribute("src")) v.src = clip(v.dataset.loop); v.muted = true; if (!calm) play(v); else v.controls = true; } else v.pause(); }), { rootMargin: "100px" });
const riseIO = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); riseIO.unobserve(e.target); } }), { rootMargin: "0px 0px -6% 0px" });
view.addEventListener("click", e => {
  const b = e.target.closest(".player button"), c = e.target.closest("[data-copy]");
  if (b) { ring.classList.remove("seen"); const v = b.previousElementSibling; $$("video", view).forEach(o => o !== v && o.pause()); v.controls = true; v.muted = false; b.parentNode.classList.add("on"); play(v); v.focus(); v.onended = () => { b.parentNode.classList.remove("on"); v.controls = false; v.load(); }; }
  if (c) navigator.clipboard?.writeText(c.dataset.copy).then(() => { c.textContent = "Copied"; }, () => { c.textContent = "Select the address above to copy"; });
});

let first = true;
// LinkedIn icon, shown only when data.js has the profile address
function linkedIn(label) {
  return `<a class="li" href="${D.contact.linkedin}" target="_blank" rel="noopener" aria-label="Jonatan Alexandersson on LinkedIn (opens in a new tab)"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452z"/></svg>${label ? "<span>View profile</span>" : ""}</a>`;
}
if (D.contact.linkedin) $(".foot-row a").insertAdjacentHTML("beforebegin", linkedIn(false));

function route() {
  const h = location.hash.slice(1), p = byId(h), html = p ? projectView(p) : h === "games" && D.games?.length ? gameView() : h === "showreel" ? reelView() : h === "info" ? infoView() : "";
  const wasHome = onHome, from = wasHome && p && p === P[cur] ? frames[cur] : null;
  const swap = () => {
    $$("video", view).forEach(v => { v.pause(); v.removeAttribute("src"); v.load(); loopIO.unobserve(v); });
    if (html) {
      if (wasHome) homeY = scrollY;
      frames.forEach(stop); film.pause(); root.classList.remove("onfilm"); window.ICE?.cover(false);
      home.hidden = true; view.hidden = false; view.innerHTML = html; onHome = false; scrollTo(0, 0);
      $$("[data-loop]", view).forEach(v => loopIO.observe(v)); $$(".rise", view).forEach(n => riseIO.observe(n));
      if (!first) $("h1", view).focus({ preventScroll: true });
    } else {
      home.hidden = false; view.hidden = true; view.innerHTML = ""; onHome = true; clipName = ""; delete pinned.dataset.q;
      if (h === "work") toWork(!first && wasHome); else if (!wasHome && h !== "top") scrollTo(0, homeY); else scrollTo({ top: 0, behavior: wasHome && !first && !calm ? "smooth" : "auto" });
    }
    lastY = scrollY; bar.classList.remove("away"); document.body.classList.toggle("on-info", h === "info");
    document.title = (p ? p.name + ", " : h === "games" && html ? "Game Art, " : h === "showreel" ? "Showreel, " : h === "info" ? "Info & Contact, " : "") + "Jonatan A Designs";
    $$(".bar nav a").forEach(a => { const on = a.hash === "#" + (p ? "work" : h); on ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"); });
    ringTo(null); dispatchEvent(new CustomEvent("site:view", { detail: { id: h, project: p } }));
  };
  const moves = !first && !calm && document.startViewTransition && !(wasHome && !html);
  first = false;
  if (!moves) return swap();
  if (from) from.style.viewTransitionName = "shot";
  // The name of the next project travels up and becomes the headline
  const nx = !wasHome && p && $(".next b", view), name = nx && nx.textContent === p.name && nx.getBoundingClientRect().top < innerHeight ? nx : null;
  if (name) name.style.viewTransitionName = "title";
  const t = document.startViewTransition(() => { if (from) from.style.viewTransitionName = ""; swap(); const hero = from && $(".hero", view); if (hero) hero.style.viewTransitionName = "shot"; if (name) $("h1", view).style.viewTransitionName = "title"; });
  t.ready.catch(() => {}); // skipped when another view is opened before this one is done
  t.finished.finally(() => { const hero = $(".hero", view); if (hero) hero.style.viewTransitionName = ""; const h1 = $("h1", view); if (h1) h1.style.viewTransitionName = ""; });
}
function toWork(smooth) { scrollTo({ top: stage.offsetTop + (desk ? span() * .5 : 0), behavior: smooth && !calm ? "smooth" : "auto" }); }
addEventListener("hashchange", route);
// A click on the link of the view you are already on still scrolls
document.addEventListener("click", e => { const a = e.target.closest('a[href^="#"]'); if (!a || e.defaultPrevented || a.hash !== location.hash) return; e.preventDefault(); if (onHome && a.hash === "#work") toWork(true); else scrollTo({ top: 0, behavior: calm ? "auto" : "smooth" }); });

function mode() {
  desk = deskQ.matches; root.classList.toggle("desk", desk); root.classList.toggle("touch", !desk); root.classList.toggle("fine", fineQ.matches);
  if (!desk) { frames.forEach(f => { f.style.cssText = ""; f.firstElementChild.style.cssText = ""; laid = ""; }); fillTicks(Math.max(cur, 0)); }
}
deskQ.addEventListener("change", mode); fineQ.addEventListener("change", mode);
if ("scrollRestoration" in history) history.scrollRestoration = "manual";
$$(".wall .rise").forEach(n => riseIO.observe(n));
// Preview only: keep the same place on the page when switching background
$(".pick")?.addEventListener("click", e => { const a = e.target.closest("a"); if (!a) return; sessionStorage.iceY = scrollY; a.href = a.getAttribute("href").split("#")[0] + location.hash; });
mode(); show(0); fillTicks(0); route(); tick();
addEventListener("load", () => { const h = location.hash.slice(1); dispatchEvent(new CustomEvent("site:view", { detail: { id: h, project: byId(h) } })); }, { once: true });
if (sessionStorage.iceY) { const y = +sessionStorage.iceY; delete sessionStorage.iceY; const back = () => setTimeout(() => scrollTo(0, y), 60); document.readyState === "complete" ? back() : addEventListener("load", back); }
}
