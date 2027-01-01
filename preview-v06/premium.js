/* V06 Premium: light and dark side, and the full-screen viewer for the renders. */
(() => {
  const root = document.documentElement, S = window.SITE, $ = (s, r = document) => r.querySelector(s);

  /* Theme. The choice is remembered on the visitor's own device */
  const btn = Object.assign(document.createElement("button"), { type: "button", className: "theme", innerHTML: "<i></i>" });
  $(".bar nav").append(btn);
  const paint = () => {
    const dark = root.dataset.theme === "dark";
    btn.setAttribute("aria-label", dark ? "Use the light theme" : "Use the dark theme");
    $('meta[name="theme-color"]').content = dark ? "#0b0f12" : "#ffffff"; window.ICE?.tone(+dark, true);
  };
  btn.addEventListener("click", () => {
    const turn = () => { root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark"; try { localStorage.jadTheme = root.dataset.theme; } catch {} paint(); };
    if (S.calm || !document.startViewTransition) return turn();
    const r = btn.getBoundingClientRect(); root.style.setProperty("--cx", r.left + r.width / 2 + "px"); root.style.setProperty("--cy", r.top + r.height / 2 + "px");
    root.classList.add("turning"); const t = document.startViewTransition(turn); t.ready.catch(() => {}); t.finished.finally(() => root.classList.remove("turning"));
  });
  paint();

  /* Viewer. Swipe, arrow keys or buttons. Escape closes and returns to the picture */
  const box = document.createElement("dialog"); box.className = "viewer"; box.setAttribute("aria-label", "Renders");
  box.innerHTML = '<div class="plate"></div><div class="strip"><p></p><p class="n" aria-live="polite"></p><button type="button" data-v="-1" aria-label="Previous picture">←</button><button type="button" data-v="1" aria-label="Next picture">→</button><button type="button" data-v="0">Close</button></div>';
  document.body.append(box);
  const plate = $(".plate", box); let set = [], at = 0;
  const mark = () => { const im = set[at]; $(".strip p", box).textContent = im.alt; $(".n", box).textContent = `${at + 1} / ${set.length}`; $('[data-v="-1"]', box).disabled = !at; $('[data-v="1"]', box).disabled = at === set.length - 1; };
  const to = (i, now) => { i = Math.min(set.length - 1, Math.max(0, i)); plate.scrollTo({ left: i * plate.clientWidth, behavior: now || S.calm ? "instant" : "smooth" }); };
  plate.addEventListener("scroll", () => { const i = Math.round(plate.scrollLeft / plate.clientWidth); if (i !== at && set[i]) { at = i; mark(); } }, { passive: true });
  box.addEventListener("click", e => { const b = e.target.closest("[data-v]"); if (!b) return; if (+b.dataset.v) to(at + +b.dataset.v); else box.close(); });
  box.addEventListener("keydown", e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); to(at + d); } });
  box.addEventListener("close", () => { root.style.overflow = ""; set[at]?.closest("button")?.focus({ preventScroll: true }); plate.innerHTML = ""; });
  addEventListener("resize", () => box.open && to(at, true));
  addEventListener("site:view", () => {
    if (box.open) box.close();
    const pics = [...S.view.querySelectorAll(".shots img")];
    pics.forEach((im, i) => {
      const b = Object.assign(document.createElement("button"), { type: "button" }); b.dataset.ring = "Enlarge"; b.setAttribute("aria-label", "Enlarge: " + im.alt); im.replaceWith(b); b.append(im);
      b.addEventListener("click", () => {
        set = pics; plate.innerHTML = pics.map(p => `<div><img src="${p.srcset.split(",").pop().trim().split(" ")[0]}" alt="${p.alt}" loading="lazy" draggable="false"></div>`).join("");
        box.showModal(); root.style.overflow = "hidden"; $(".ring").classList.remove("seen"); at = i; mark(); to(i, true);
      });
    });
  });
})();
