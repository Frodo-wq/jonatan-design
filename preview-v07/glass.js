/* V07 Liquid Glass: glass. Panels that bend what is behind them near their edges, like a thick lens.
   Chrome and Edge get true refraction. Other browsers get clear frosted glass with the same light. */
(() => {
  const root = document.documentElement, NS = "http://www.w3.org/2000/svg", chrome = !!navigator.userAgentData?.brands?.some(b => b.brand === "Chromium");
  const svg = document.createElementNS(NS, "svg"); svg.setAttribute("width", 0); svg.setAttribute("height", 0); svg.setAttribute("aria-hidden", "true"); svg.style.position = "absolute"; document.body.append(svg);
  let n = 0;
  /* Draws how far each point is moved: nothing in the middle, strongly inward along the rim */
  function map(w, h, r, rim) {
    const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d"), d = x.createImageData(w, h);
    const sd = (px, py) => { const qx = Math.abs(px - w / 2) - w / 2 + r, qy = Math.abs(py - h / 2) - h / 2 + r; return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r; };
    for (let j = 0, i = 0; j < h; j++) for (let k = 0; k < w; k++, i += 4) {
      const s = sd(k + .5, j + .5), e = Math.min(1, Math.max(0, 1 + s / rim)), m = e * e * e, gx = sd(k + 1.5, j + .5) - sd(k - .5, j + .5), gy = sd(k + .5, j + 1.5) - sd(k + .5, j - .5);
      d.data[i] = 128 - gx * .5 * m * 127; d.data[i + 1] = 128 - gy * .5 * m * 127; d.data[i + 2] = 128; d.data[i + 3] = 255;
    }
    x.putImageData(d, 0, 0); return c.toDataURL();
  }
  function glass(el, { rim = 20, power = 46, blur = 1.2, target = el, prism = true } = {}) {
    if (!el) return; el.classList.add("glass"); if (!chrome) return;
    const id = "glass" + n++, f = document.createElementNS(NS, "filter"); f.id = id; svg.append(f); let was = "";
    const set = () => {
      const w = Math.round(el.offsetWidth), h = Math.round(el.offsetHeight), key = w + "x" + h; if (!w || !h || key === was) return; was = key;
      const r = Math.min(parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0, w / 2, h / 2);
      f.setAttribute("x", 0); f.setAttribute("y", 0); f.setAttribute("width", w); f.setAttribute("height", h); f.setAttribute("filterUnits", "userSpaceOnUse"); f.setAttribute("color-interpolation-filters", "sRGB");
      const u = map(w, h, r, Math.min(rim, h / 2));
      const u1 = `<feGaussianBlur in="SourceGraphic" stdDeviation="${blur}" result="b"/><feImage href="${u}" x="0" y="0" width="${w}" height="${h}" result="m" preserveAspectRatio="none"/>`;
      f.innerHTML = !prism ? u1 + `<feDisplacementMap in="b" in2="m" scale="${power}" xChannelSelector="R" yChannelSelector="G"/>` : `<feGaussianBlur in="SourceGraphic" stdDeviation="${blur}" result="b"/><feImage href="${u}" x="0" y="0" width="${w}" height="${h}" result="m" preserveAspectRatio="none"/>
        <feDisplacementMap in="b" in2="m" scale="${power * 1.1}" xChannelSelector="R" yChannelSelector="G" result="r0"/><feColorMatrix in="r0" values="1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0" result="r"/>
        <feDisplacementMap in="b" in2="m" scale="${power}" xChannelSelector="R" yChannelSelector="G" result="g0"/><feColorMatrix in="g0" values="0 0 0 0 0 0 1 0 0 0 0 0 0 0 0 0 0 0 1 0" result="g"/>
        <feDisplacementMap in="b" in2="m" scale="${power * .9}" xChannelSelector="R" yChannelSelector="G" result="b0"/><feColorMatrix in="b0" values="0 0 0 0 0 0 0 0 0 0 0 0 1 0 0 0 0 0 1 0" result="bl"/>
        <feBlend in="r" in2="g" mode="screen" result="rg"/><feBlend in="rg" in2="bl" mode="screen"/>`;
      target.style.backdropFilter = `url(#${id}) saturate(1.25)`;
    };
    set(); new ResizeObserver(set).observe(el);
  }
  const $ = s => document.querySelector(s);
  glass($(".bar nav"), { rim: 18, power: 40, prism: false }); glass($(".brand"), { rim: 18, power: 40, prism: false }); glass($(".cap-row"), { rim: 24, power: 60 });
  // The pointer is a drop of glass
  const lens = document.createElement("i"); lens.className = "lens"; $(".ring").append(lens); glass(lens, { rim: 40, power: 74, blur: .2, prism: false });

  /* The marked project: a drop that flows from name to name, stretching as it goes */
  const list = $(".list"), blob = document.createElement("i"); blob.className = "blob"; blob.setAttribute("aria-hidden", "true"); list.prepend(blob);
  let y = 0, v = 0, goal = 0, h = 50, going = false, t0 = 0;
  const flow = t => { const dt = Math.min(.032, (t - t0) / 1000 || .016); t0 = t; v += ((goal - y) * 190 - v * 21) * dt; y += v * dt; const k = Math.min(.38, Math.abs(v) / 2600); blob.style.transform = `translate3d(0,${y}px,0) scale(${1 - k * .35},${1 + k})`; if (Math.abs(goal - y) + Math.abs(v) > .2) requestAnimationFrame(flow); else going = false; };
  const aim = now => { const b = list.querySelector('[aria-current="true"]'); if (!b) return; goal = b.parentNode.offsetTop; h = b.offsetHeight; blob.style.height = h + "px"; if (now || window.SITE.calm) { y = goal; v = 0; blob.style.transform = `translate3d(0,${y}px,0)`; } else if (!going) { going = true; t0 = performance.now(); requestAnimationFrame(flow); } };
  addEventListener("site:show", () => aim()); new ResizeObserver(() => aim(true)).observe(list); aim(true);
})();
