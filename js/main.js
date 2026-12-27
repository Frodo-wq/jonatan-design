(function () {
  "use strict";

  var SITE = window.SITE || {};
  var PROJECTS = window.PROJECTS || [];
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var page = document.body.getAttribute("data-page");

  /* ---------- Helpers ---------- */

  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (key) {
      if (key === "text") node.textContent = attrs[key];
      else if (key === "className") node.className = attrs[key];
      else if (key === "html") node.innerHTML = attrs[key];
      else node.setAttribute(key, attrs[key]);
    });
    (children || []).forEach(function (child) { if (child) node.appendChild(child); });
    return node;
  }

  function src(path) { return encodeURI(path); }

  // Image path: uses the optimised WebP copy (images/web/<name>.webp) when enabled.
  function imgSrc(path) {
    if (SITE.useWebp && /\/images\/[^/]+\.png$/i.test(path)) {
      path = path.replace(/\/images\/([^/]+)\.png$/i, "/images/web/$1.webp");
    }
    return src(path);
  }

  function projectUrl(slug) { return "project.html?p=" + encodeURIComponent(slug); }

  /* ---------- Icons ---------- */

  var ICONS = {
    instagram: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4.2"/><circle cx="17.4" cy="6.6" r="0.9" fill="currentColor" stroke="none"/></svg>',
    linkedin: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2.5"/><path d="M7.5 10.5v6M7.5 7.5v.01M11 16.5v-6M11 13.2c0-1.6 1-2.7 2.5-2.7s2.5 1 2.5 2.8v3.2" stroke-linecap="round"/></svg>',
    mail: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="1.5"/><path d="M3.5 6l8.5 7 8.5-7"/></svg>'
  };

  // Instagram / LinkedIn / Email. Missing links render as inactive icons.
  function socialLinks() {
    var c = SITE.contact || {};
    var wrap = el("div", { className: "social-links" });
    [
      { key: "instagram", label: "Instagram", href: c.instagram, external: true },
      { key: "linkedin", label: "LinkedIn", href: c.linkedin, external: true },
      { key: "mail", label: "Email", href: c.email ? "mailto:" + c.email : "", external: false }
    ].forEach(function (item) {
      var node;
      if (item.href) {
        node = el("a", { href: item.href, "aria-label": item.label, title: item.label, html: ICONS[item.key] });
        if (item.external) { node.target = "_blank"; node.rel = "noopener"; }
      } else {
        node = el("span", { className: "is-inactive", "aria-label": item.label + " (coming soon)", title: item.label + " — coming soon", html: ICONS[item.key] });
      }
      wrap.appendChild(node);
    });
    return wrap;
  }

  /* ---------- Header & footer ---------- */

  Array.prototype.forEach.call(document.querySelectorAll("[data-social]"), function (slot) {
    slot.appendChild(socialLinks());
  });

  Array.prototype.forEach.call(document.querySelectorAll("[data-nav]"), function (a) {
    if (a.getAttribute("data-nav") === page && page !== "home") a.classList.add("is-active");
  });

  var footer = document.getElementById("site-footer");
  if (footer) {
    footer.appendChild(socialLinks());
    footer.appendChild(el("p", { className: "footer-name", text: SITE.name || "Jonatan A Designs" }));
  }

  // Header gets a hairline once the page has scrolled
  var header = document.querySelector(".site-header");
  function headerState() { header.classList.toggle("is-scrolled", window.scrollY > 8); }
  if (header) { window.addEventListener("scroll", headerState, { passive: true }); headerState(); }

  /* ---------- Mobile menu ---------- */

  var toggle = document.querySelector(".menu-toggle");
  var nav = document.getElementById("site-nav");
  function setMenu(open) {
    nav.classList.toggle("is-open", open);
    document.body.classList.toggle("menu-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.textContent = open ? "Close" : "Menu";
  }
  if (toggle && nav) {
    toggle.addEventListener("click", function () { setMenu(!nav.classList.contains("is-open")); });
    nav.addEventListener("click", function (e) { if (e.target.tagName === "A") setMenu(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") setMenu(false); });
  }

  /* ---------- Reveal on scroll ---------- */

  var revealObserver = "IntersectionObserver" in window
    ? new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          }
        });
      }, { rootMargin: "0px 0px -8% 0px" })
    : null;

  function reveal(node, delay) {
    node.classList.add("reveal");
    if (delay) node.style.transitionDelay = delay + "ms";
    if (revealObserver) revealObserver.observe(node);
    else node.classList.add("is-visible");
  }

  Array.prototype.forEach.call(document.querySelectorAll(".page-intro, .about-portrait, .about-text, .section-head"), function (n) { reveal(n); });

  /* ---------- Inline videos: load & play only while on screen ---------- */

  var videoObserver = "IntersectionObserver" in window
    ? new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          var v = entry.target;
          if (entry.isIntersecting) {
            if (!v.getAttribute("src") && v.dataset.src) v.src = v.dataset.src;
            var p = v.play();
            if (p && p.catch) p.catch(function () {});
          } else {
            v.pause();
          }
        });
      }, { rootMargin: "200px 0px" })
    : null;

  function inlineVideo(path) {
    var v = el("video", { muted: "", loop: "", playsinline: "", preload: "none" });
    v.muted = true;
    if (videoObserver) { v.dataset.src = src(path); videoObserver.observe(v); }
    else { v.src = src(path); v.autoplay = true; }
    return v;
  }

  /* ---------- Subtle parallax ---------- */

  function initParallax() {
    if (reduceMotion) return;
    var nodes = Array.prototype.slice.call(document.querySelectorAll("[data-parallax]"));
    if (!nodes.length) return;
    var ticking = false;
    function update() {
      var vh = window.innerHeight;
      nodes.forEach(function (n) {
        var r = n.parentNode.getBoundingClientRect();
        if (r.bottom < -100 || r.top > vh + 100) return;
        var progress = (r.top + r.height / 2 - vh / 2) / (vh / 2 + r.height / 2); // -1..1
        n.style.transform = "translate3d(0," + (progress * -4).toFixed(2) + "%,0) scale(1.1)";
      });
      ticking = false;
    }
    window.addEventListener("scroll", function () {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    window.addEventListener("resize", update);
    update();
  }

  /* =========================================================
     Home
     ========================================================= */

  if (page === "home") initHome();

  function initHome() {
    var heroVideo = document.querySelector(".hero-video");
    if (SITE.heroPoster) heroVideo.poster = imgSrc(SITE.heroPoster);
    heroVideo.src = src(SITE.heroVideo);
    heroVideo.muted = true;
    var playPromise = heroVideo.play();
    if (playPromise && playPromise.catch) playPromise.catch(function () {});

    // Sticky hero: the film settles back (slow push-in + dim) while the next section
    // slides up over it. Scaling up, never down, so no white edges appear.
    var frame = document.querySelector(".hero-frame");
    var cue = document.querySelector(".scroll-cue");
    var ticking = false;
    function onScroll() {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        var p = Math.min(window.scrollY / window.innerHeight, 1);
        heroVideo.style.transform = "scale(" + (1 + p * 0.06) + ")";
        frame.style.opacity = String(1 - p * 0.35);
        if (cue) cue.style.opacity = String(Math.max(0, 1 - p * 5));
        ticking = false;
      });
    }
    if (!reduceMotion) {
      window.addEventListener("scroll", onScroll, { passive: true });
      onScroll();
    }

    // Pause the hero video once it is fully covered
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        if (entries[0].boundingClientRect.top <= 0) heroVideo.pause();
        else heroVideo.play().catch(function () {});
      }, { threshold: [0, 0.01] }).observe(document.getElementById("work"));
    }

    renderGrid();
    renderShowcase();
    initParallax();
  }

  function renderGrid() {
    var grid = document.getElementById("project-grid");
    var count = document.getElementById("work-count");
    if (count) count.textContent = String(PROJECTS.length).padStart(2, "0") + " projects";

    PROJECTS.forEach(function (project, i) {
      var media = el("div", { className: "project-media" });
      if (project.cover) {
        media.appendChild(el("img", { src: imgSrc(project.cover), alt: project.title, loading: "lazy", decoding: "async" }));
      } else {
        media.appendChild(el("div", { className: "placeholder", text: "Coming soon" }));
      }

      var card = el("a", { className: "project-card", href: projectUrl(project.slug) }, [
        media,
        el("div", { className: "project-meta" }, [
          el("h3", { text: project.title }),
          el("span", { text: project.category || "" })
        ])
      ]);

      // Hover: play the project's animation over the cover
      if (project.preview && !reduceMotion && window.matchMedia("(hover: hover)").matches) {
        var video = null;
        card.addEventListener("mouseenter", function () {
          if (!video) {
            video = el("video", { muted: "", loop: "", playsinline: "", preload: "auto" });
            video.muted = true;
            video.src = src(project.preview);
            media.appendChild(video);
          }
          video.play().then(function () { card.classList.add("is-playing"); }).catch(function () {});
        });
        card.addEventListener("mouseleave", function () {
          card.classList.remove("is-playing");
          if (video) video.pause();
        });
      }

      grid.appendChild(card);
      reveal(card, i * 90);
    });
  }

  function showcaseMedia(item, projectSlug) {
    var figure = el("figure", { className: "showcase-item" });
    var link = el("a", { className: "showcase-media", href: projectUrl(projectSlug), "aria-label": item.caption || projectSlug });
    var media = item.type === "video"
      ? inlineVideo(item.src)
      : el("img", { src: imgSrc(item.src), alt: item.caption || "", loading: "lazy", decoding: "async" });
    media.setAttribute("data-parallax", "");
    link.appendChild(media);
    figure.appendChild(link);
    if (item.caption) figure.appendChild(el("figcaption", { text: item.caption }));
    return figure;
  }

  function renderShowcase() {
    var root = document.getElementById("showcase");
    if (!root) return;
    (SITE.showcase || []).forEach(function (row) {
      var rowEl = el("div", { className: "showcase-row showcase-" + row.layout });
      var items = row.layout === "pair" ? row.items : [row];
      items.forEach(function (item, i) {
        var fig = showcaseMedia(item, row.project);
        rowEl.appendChild(fig);
        reveal(fig, i * 120);
      });
      root.appendChild(rowEl);
    });
  }

  /* =========================================================
     Showreel
     ========================================================= */

  if (page === "showreel") initShowreel();

  function initShowreel() {
    var list = document.getElementById("reel-list");
    (SITE.showreel || []).forEach(function (item, i) {
      var video = inlineVideo(item.src);
      var frame = el("div", { className: "reel-frame" }, [video]);

      // Click toggles native controls (fullscreen, scrubbing, sound)
      frame.addEventListener("click", function () {
        if (!video.controls) { video.controls = true; frame.classList.add("has-controls"); }
      });

      var meta = el("div", { className: "reel-meta" }, [
        el("span", { className: "reel-index", text: String(i + 1).padStart(2, "0") }),
        el("h2", { text: item.title }),
        el("span", { className: "reel-sub", text: item.subtitle || "" }),
        item.project ? el("a", { className: "reel-link", href: projectUrl(item.project), text: "View project →" }) : null
      ]);

      var entry = el("article", { className: "reel-item" }, [frame, meta]);
      list.appendChild(entry);
      reveal(entry);
    });
  }

  /* =========================================================
     Info & Contact
     ========================================================= */

  if (page === "info") initInfo();

  function initInfo() {
    // Portrait: show it if the file exists, otherwise keep the placeholder
    var fig = document.getElementById("about-portrait");
    if (SITE.portrait && fig) {
      var img = new Image();
      img.alt = (SITE.contact && SITE.contact.name) || "Portrait";
      img.decoding = "async";
      img.onload = function () { fig.innerHTML = ""; fig.appendChild(img); fig.classList.add("has-image"); };
      img.src = src(SITE.portrait);
    }

    // Software & tools
    var grid = document.getElementById("tool-grid");
    (SITE.tools || []).forEach(function (tool, i) {
      var mark = tool.logo
        ? el("img", { className: "tool-logo", src: src(tool.logo), alt: "", loading: "lazy" })
        : el("span", { className: "tool-mark", text: tool.mark || tool.name.slice(0, 2), "aria-hidden": "true" });
      var li = el("li", { className: "tool" }, [mark, el("span", { className: "tool-name", text: tool.name })]);
      grid.appendChild(li);
      reveal(li, (i % 6) * 50);
    });

    // Contact
    var c = SITE.contact || {};
    var dl = document.getElementById("contact-list");
    function row(label, valueNode) {
      dl.appendChild(el("div", { className: "contact-row" }, [el("dt", { text: label }), el("dd", {}, [valueNode])]));
    }
    if (c.name) row("Name", document.createTextNode(c.name));
    if (c.email) row("Email", el("a", { href: "mailto:" + c.email, text: c.email }));
    if (c.instagram) row("Instagram", el("a", { href: c.instagram, target: "_blank", rel: "noopener", text: "Instagram ↗" }));
    if (c.linkedin) row("LinkedIn", el("a", { href: c.linkedin, target: "_blank", rel: "noopener", text: "LinkedIn ↗" }));
    reveal(dl);
  }

  /* =========================================================
     Project page
     ========================================================= */

  if (document.getElementById("project")) initProject();

  function initProject() {
    var root = document.getElementById("project");
    var slug = new URLSearchParams(window.location.search).get("p");
    var index = PROJECTS.findIndex(function (p) { return p.slug === slug; });
    var project = PROJECTS[index];

    if (!project) {
      root.appendChild(el("section", { className: "page-intro" }, [
        el("h1", { text: "Not found" }),
        el("p", {}, [el("a", { href: "index.html#work", text: "← Back to work" })])
      ]));
      return;
    }

    document.title = (project.name || project.title) + " — " + (SITE.name || "Jonatan A Designs");

    if (project.sections) renderSections(root, project);
    else renderGenericProject(root, project);

    var prev = PROJECTS[(index - 1 + PROJECTS.length) % PROJECTS.length];
    var next = PROJECTS[(index + 1) % PROJECTS.length];
    root.appendChild(el("nav", { className: "project-nav", "aria-label": "Projects" }, [
      el("a", { href: projectUrl(prev.slug), text: "← " + (prev.name || prev.title) }),
      el("a", { href: projectUrl(next.slug), text: (next.name || next.title) + " →" })
    ]));
  }

  /* ---------- Custom project layout (project.sections) ---------- */

  function picture(item, extraClass) {
    // No file yet: an empty tile keeps the space in the layout
    if (!item.src) {
      return el("figure", { className: "pm pm-empty" + (extraClass ? " " + extraClass : ""), "aria-hidden": "true" });
    }
    // Short product animation: loops silently, plays only while on screen
    if (isVideo(item.src)) {
      var clip = inlineVideo(item.src);
      if (item.poster) clip.poster = imgSrc(item.poster);
      if (item.alt) clip.setAttribute("aria-label", item.alt);
      return el("figure", { className: "pm pm-clip" + (extraClass ? " " + extraClass : "") }, [clip]);
    }
    var img = el("img", { src: imgSrc(item.src), alt: item.alt || "", loading: "lazy", decoding: "async" });
    return el("figure", { className: "pm" + (extraClass ? " " + extraClass : "") }, [img]);
  }

  function isVideo(path) { return !!path && /\.(mp4|webm|mov)$/i.test(path); }

  var PLAY_ICON = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg>';

  function filmPlayer(section) {
    var video = el("video", { playsinline: "", preload: "none" });
    if (section.poster) video.poster = imgSrc(section.poster);
    video.src = src(section.src);

    var button = el("button", { className: "film-play", type: "button", "aria-label": "Play film with sound" });
    button.innerHTML = '<span class="film-play-icon">' + PLAY_ICON + '</span><span class="film-play-label">Play film</span>';

    var player = el("div", { className: "film" }, [video, button]);
    button.addEventListener("click", function () {
      video.muted = false;
      video.controls = true;
      player.classList.add("is-playing");
      var p = video.play();
      if (p && p.catch) p.catch(function () {});
    });
    video.addEventListener("ended", function () {
      player.classList.remove("is-playing");
      video.controls = false;
      video.currentTime = 0;
    });
    return player;
  }

  function renderSections(root, project) {
    root.classList.add("project-custom");

    project.sections.forEach(function (s) {
      var node;

      if (s.type === "full") {
        var fullClass = "pm-full" + (s.bleed ? " pm-bleed" : "") + (s.natural ? " pm-natural" : "");
        if (isVideo(s.src)) {
          // Ambient animation: autoplays muted and loops, no overlay
          var v = inlineVideo(s.src);
          if (s.poster) v.poster = imgSrc(s.poster);
          if (s.bleed) {
            // Top of the page: start loading and playing straight away
            v.preload = "auto";
            v.autoplay = true;
            v.src = v.dataset.src;
          }
          if (s.alt) v.setAttribute("aria-label", s.alt);
          node = el("figure", { className: "pm " + fullClass }, [v]);
        } else {
          node = picture(s, fullClass);
          if (s.bleed) { node.querySelector("img").loading = "eager"; node.querySelector("img").setAttribute("fetchpriority", "high"); }
        }
      }

      else if (s.type === "note") {
        node = el("p", { className: "pb-empty", text: s.text || "" });
      }

      else if (s.type === "title") {
        var meta = el("dl", { className: "pt-meta" }, [
          project.category ? el("div", {}, [el("dt", { text: "Discipline" }), el("dd", { text: project.category })]) : null,
          project.year ? el("div", {}, [el("dt", { text: "Year" }), el("dd", { text: project.year })]) : null,
          project.tools && project.tools.length
            ? el("div", {}, [el("dt", { text: "Software" }), el("dd", { text: project.tools.join(", ") })])
            : null
        ]);
        node = el("section", { className: "pt" }, [
          el("div", {}, [
            el("a", { className: "back-link", href: "index.html#work", text: "← Work" }),
            el("h1", { text: project.name || project.title })
          ]),
          meta
        ]);
      }

      else if (s.type === "pair") {
        node = el("div", { className: "pm-pair" }, s.items.map(function (item) { return picture(item); }));
      }

      // Row of short looping animations (1–3 per row). Items: { src, poster, alt }.
      else if (s.type === "clips" && s.items && s.items.length) {
        var cols = Math.min(s.items.length, 3);
        node = el("div", { className: "pm-clips pm-clips-" + cols }, s.items.map(function (item) { return picture(item); }));
      }

      else if (s.type === "info") {
        var text = el("div", { className: "pi-text" }, [s.heading ? el("h2", { text: s.heading }) : null]);
        // Empty text: the column is left as space for the description to come
        (s.text || []).forEach(function (p) { text.appendChild(el("p", { text: p })); });
        if (project.tools && project.tools.length) {
          var tools = el("ul", { className: "pi-tools", "aria-label": "Software & tools" });
          project.tools.forEach(function (t) { tools.appendChild(el("li", { text: t })); });
          text.appendChild(el("h3", { className: "pi-tools-head", text: "Software & Tools" }));
          text.appendChild(tools);
        }
        node = el("section", { className: "pi" }, [picture(s, "pi-media"), text]);
      }

      else if (s.type === "video") {
        node = el("section", { className: "pv" }, [
          s.heading ? el("div", { className: "section-head section-head-small" }, [el("h2", { text: s.heading })]) : null,
          s.src ? filmPlayer(s) : el("div", { className: "film pm-empty", "aria-hidden": "true" })
        ]);
      }

      // Only shown when there is material. Items: "path" or { src, film, poster, alt }.
      // film: true gives a full-width player with play button and sound.
      else if (s.type === "breakdowns" && s.items && s.items.length) {
        var body = el("div", { className: "pb-grid" }, s.items.map(function (item) {
          if (typeof item === "string") item = { src: item };
          if (item.film) return el("div", { className: "pb-wide" }, [filmPlayer(item)]);
          return isVideo(item.src)
            ? el("figure", { className: "pm" }, [inlineVideo(item.src)])
            : picture({ src: item.src, alt: item.alt || (project.name || project.title) + " – breakdown" });
        }));
        node = el("section", { className: "pb" }, [
          el("div", { className: "section-head section-head-small" }, [el("h2", { text: s.heading || "Wireframe & Breakdowns" })]),
          body
        ]);
      }

      if (node) {
        root.appendChild(node);
        if (!(s.type === "full" && s.bleed)) reveal(node);
      }
    });
  }

  /* ---------- Generic project layout ---------- */

  function renderGenericProject(root, project) {
    var intro = el("section", { className: "page-intro project-intro" }, [
      el("a", { className: "back-link", href: "index.html#work", text: "← Work" }),
      el("h1", { text: project.title }),
      el("div", { className: "project-facts" }, [
        project.category ? el("span", { text: project.category }) : null,
        project.year ? el("span", { text: project.year }) : null
      ]),
      project.description ? el("p", { className: "project-description", text: project.description }) : null
    ]);
    root.appendChild(intro);
    reveal(intro);

    var gallery = el("div", { className: "project-gallery" });
    var items = [];
    project.videos.forEach(function (v) { items.push({ type: "video", path: v }); });
    project.images.forEach(function (img) { items.push({ type: "image", path: img }); });

    items.forEach(function (item, i) {
      var node = item.type === "video"
        ? inlineVideo(item.path)
        : el("img", { src: imgSrc(item.path), alt: project.title, loading: i < 2 ? "eager" : "lazy", decoding: "async" });
      // First item and every third item span the full width
      if (i === 0 || i % 3 === 0) node.classList.add("wide");
      gallery.appendChild(node);
      reveal(node);
    });

    if (items.length) root.appendChild(gallery);
    else root.appendChild(el("p", { className: "project-empty", text: "Images and films coming soon." }));
  }
})();
