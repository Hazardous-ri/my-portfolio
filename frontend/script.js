/* ============================================================
   RISHABH MISHRA — Portfolio front-end
   Vanilla JS, no framework. Sections in order:
     1. Helpers + API base
     2. Boot sequence
     3. Signature hero animation (signal -> neural network)
     4. Dynamic content (fetch from the API and render)
     5. Nav, mobile menu, scroll-spy, reveals, back-to-top
     6. Contact form -> POST /api/contact
     7. Command palette (Ctrl / Cmd + K)
   ============================================================ */
(() => {
  "use strict";

  const $  = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // The API lives on the same server that serves this page, so "" works.
  const API = "";

  const escapeHTML = (str = "") =>
    String(str).replace(/[&<>"']/g, (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  async function getJSON(path) {
    const res = await fetch(API + path, { headers: { Accept: "application/json" } });
    if (!res.ok) throw new Error(`${path} -> ${res.status}`);
    return res.json();
  }

  /* ========================================================
     2. BOOT SEQUENCE
     ======================================================== */
  function runBoot() {
    const boot = $("#boot"), bar = $("#bootBar");
    if (!boot) return;
    if (prefersReduced) { boot.classList.add("is-done"); return; }
    let p = 0;
    const tick = setInterval(() => {
      p = Math.min(100, p + Math.random() * 26);
      bar.style.width = p + "%";
      if (p >= 100) {
        clearInterval(tick);
        setTimeout(() => boot.classList.add("is-done"), 260);
      }
    }, 130);
  }

  /* ========================================================
     3. HERO ANIMATION — the signature
     A continuous sine wave (an analog SIGNAL) travels from the
     left. At a sampling line it is broken into discrete DOTS
     (analog -> digital). Those samples feed a small NEURAL
     NETWORK on the right whose edges pulse and nodes glow.
     This encodes the exact story: signal -> data -> intelligence.
     ======================================================== */
  function heroAnimation() {
    const canvas = $("#neural");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let W, H, dpr, t = 0, raf;

    // Neural network geometry, defined in normalized (0..1) space.
    const layers = [4, 5, 3, 1];         // nodes per layer
    let nodes = [];                       // {x,y,layer,i}
    let edges = [];                       // {a,b,phase}

    function buildNet() {
      nodes = []; edges = [];
      const startX = 0.56, endX = 0.96;   // net occupies right side
      layers.forEach((count, li) => {
        const x = startX + (endX - startX) * (li / (layers.length - 1));
        for (let i = 0; i < count; i++) {
          const y = count === 1 ? 0.5 : 0.5 + (i - (count - 1) / 2) * (0.62 / Math.max(...layers));
          nodes.push({ x, y, layer: li, i });
        }
      });
      for (let li = 0; li < layers.length - 1; li++) {
        const a = nodes.filter((n) => n.layer === li);
        const b = nodes.filter((n) => n.layer === li + 1);
        a.forEach((na) => b.forEach((nb) => edges.push({ a: na, b: nb, phase: Math.random() })));
      }
    }

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = canvas.clientWidth; H = canvas.clientHeight;
      canvas.width = W * dpr; canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    const CYAN = "#38e0d0", VIOLET = "#a78bfa";
    const sampleX = 0.5;                   // where the wave gets sampled

    function draw() {
      ctx.clearRect(0, 0, W, H);
      const midY = H * 0.42;
      const amp = Math.min(H * 0.12, 70);

      // ---- analog signal (left) ----
      ctx.lineWidth = 2;
      ctx.strokeStyle = CYAN;
      ctx.globalAlpha = 0.9;
      ctx.beginPath();
      for (let px = 0; px <= W * sampleX; px += 4) {
        const nx = px / W;
        const y = midY + Math.sin(nx * 22 - t * 2.2) * amp * Math.exp(-nx * 0.4);
        px === 0 ? ctx.moveTo(px, y) : ctx.lineTo(px, y);
      }
      ctx.stroke();

      // ---- sampling ticks + dots (middle) ----
      ctx.globalAlpha = 1;
      const sx = W * sampleX;
      for (let k = 0; k < 8; k++) {
        const nx = sampleX - k * 0.028;
        const px = nx * W;
        const y = midY + Math.sin(nx * 22 - t * 2.2) * amp * Math.exp(-nx * 0.4);
        ctx.fillStyle = k === 0 ? VIOLET : CYAN;
        ctx.globalAlpha = 1 - k * 0.11;
        ctx.beginPath(); ctx.arc(px, y, k === 0 ? 4 : 2.6, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 0.25; ctx.strokeStyle = VIOLET; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(sx, midY - amp - 16); ctx.lineTo(sx, midY + amp + 16); ctx.stroke();
      ctx.globalAlpha = 1;

      const px = (n) => n.x * W, py = (n) => n.y * H;

      // ---- edges with travelling pulses ----
      edges.forEach((e) => {
        ctx.strokeStyle = "rgba(120,140,180,0.16)";
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(px(e.a), py(e.a)); ctx.lineTo(px(e.b), py(e.b)); ctx.stroke();

        const prog = (t * 0.35 + e.phase) % 1;         // pulse position 0..1
        const gx = px(e.a) + (px(e.b) - px(e.a)) * prog;
        const gy = py(e.a) + (py(e.b) - py(e.a)) * prog;
        const glow = ctx.createRadialGradient(gx, gy, 0, gx, gy, 6);
        glow.addColorStop(0, "rgba(167,139,250,0.9)");
        glow.addColorStop(1, "rgba(167,139,250,0)");
        ctx.fillStyle = glow;
        ctx.beginPath(); ctx.arc(gx, gy, 6, 0, Math.PI * 2); ctx.fill();
      });

      // ---- nodes ----
      nodes.forEach((n) => {
        const pulse = 0.5 + 0.5 * Math.sin(t * 2 + n.layer * 0.9 + n.i);
        const r = 4 + pulse * 2.5;
        const g = ctx.createRadialGradient(px(n), py(n), 0, px(n), py(n), r * 3);
        g.addColorStop(0, "rgba(167,139,250,0.5)");
        g.addColorStop(1, "rgba(167,139,250,0)");
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(px(n), py(n), r * 3, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = n.layer === layers.length - 1 ? CYAN : VIOLET;
        ctx.beginPath(); ctx.arc(px(n), py(n), r, 0, Math.PI * 2); ctx.fill();
      });

      t += 0.016;
      raf = requestAnimationFrame(draw);
    }

    function staticFrame() {  // reduced-motion: draw one calm frame
      t = 1.2; draw(); cancelAnimationFrame(raf);
    }

    resize(); buildNet();
    window.addEventListener("resize", () => { resize(); buildNet(); });
    prefersReduced ? staticFrame() : draw();
  }

  /* ========================================================
     4. DYNAMIC CONTENT
     ======================================================== */
  const KIND_LABEL = { data: "Data / ML", ml: "Machine Learning", software: "Software", embedded: "Embedded" };

  async function loadProfile() {
    try {
      const p = await getJSON("/api/profile");
      if (p.role) $("#heroRole").textContent = p.role.toUpperCase();
      if (p.headline) {
        $("#heroTitle").innerHTML = gradientize(p.headline);
      }
      if (p.subheadline) $("#heroLede").textContent = p.subheadline;
      if (p.role) $("#footerTag").textContent = p.role;

      // hero stats
      const stats = $("#heroStats");
      stats.innerHTML = (p.stats || []).map((s) => `
        <div class="hero__stat reveal">
          <b class="grad">${escapeHTML(s.value)}</b>
          <span>${escapeHTML(s.label)}</span>
        </div>`).join("");

      // about
      $("#aboutLead").textContent = p.subheadline || "";
      $("#aboutBio").textContent = p.bio || "";
      $("#aboutMeta").innerHTML = `
        <div><dt>Base</dt><dd>${escapeHTML(p.location)}</dd></div>
        <div><dt>Role</dt><dd>${escapeHTML(p.role)}</dd></div>
        <div><dt>Focus</dt><dd>Software → Machine Learning</dd></div>
        <div><dt>Status</dt><dd><span class="status-dot"></span>${escapeHTML(p.status)}</dd></div>`;

      // contact links
      renderContactLinks(p);
      observeReveals();
    } catch (err) {
      console.warn("profile load failed", err);
    }
  }

  // Wrap the last word of the headline in a gradient for punch.
  function gradientize(text) {
    const words = escapeHTML(text).split(" ");
    if (words.length < 2) return `<span class="grad">${words[0]}</span>`;
    const last = words.pop();
    return `${words.join(" ")} <span class="grad">${last}</span>`;
  }

  function renderContactLinks(p) {
    const box = $("#contactLinks");
    if (!box) return;
    const row = (icon, label, value, href, opts = {}) => `
      <a class="link-row" href="${href}" ${opts.blank ? 'target="_blank" rel="noopener"' : ""}>
        <span class="link-row__ico" aria-hidden="true">${icon}</span>
        <span class="link-row__text"><span class="mono-label">${label}</span>${escapeHTML(value)}</span>
        ${opts.copy ? `<button class="copy" type="button" data-copy="${escapeHTML(opts.copy)}" aria-label="Copy ${label}">Copy</button>`
                    : '<span class="link-row__ext" aria-hidden="true">↗</span>'}
      </a>`;
    const ic = {
      mail: '<svg viewBox="0 0 20 20"><rect x="2" y="4" width="16" height="12" rx="2" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M3 6l7 5 7-5" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>',
      phone: '<svg viewBox="0 0 20 20"><path d="M5 3h3l1.5 4-2 1.5a10 10 0 0 0 4 4l1.5-2 4 1.5v3a2 2 0 0 1-2 2A14 14 0 0 1 3 5a2 2 0 0 1 2-2Z" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/></svg>',
      linkedin: '<svg viewBox="0 0 20 20"><rect x="2" y="2" width="16" height="16" rx="3" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M6 8v6M6 5.5v.01M10 14v-3a2 2 0 0 1 4 0v3M10 14V8" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>',
      github: '<svg viewBox="0 0 20 20"><path d="M10 1a9 9 0 0 0-3 17.5c.5.1.6-.2.6-.5v-1.7c-2.5.5-3-1.2-3-1.2-.4-1-1-1.3-1-1.3-.8-.6 0-.6 0-.6.9.1 1.4 1 1.4 1 .8 1.4 2.1 1 2.6.8.1-.6.3-1 .6-1.2-2-.2-4.1-1-4.1-4.4 0-1 .3-1.8.9-2.4-.1-.3-.4-1.2.1-2.4 0 0 .7-.2 2.4.9a8 8 0 0 1 4.4 0c1.7-1.1 2.4-.9 2.4-.9.5 1.2.2 2.1.1 2.4.6.6.9 1.4.9 2.4 0 3.4-2.1 4.2-4.1 4.4.3.3.6.9.6 1.8v2.6c0 .3.2.6.7.5A9 9 0 0 0 10 1Z" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/></svg>',
    };
    let html = "";
    if (p.email) html += row(ic.mail, "email", p.email, "mailto:" + p.email, { copy: p.email });
    if (p.phone) html += row(ic.phone, "phone", formatPhone(p.phone), "tel:" + p.phone, { copy: p.phone });
    if (p.linkedin) html += row(ic.linkedin, "linkedin", "in/rishabh-mishra", p.linkedin, { blank: true });
    if (p.github) html += row(ic.github, "github", "@rishabhmi309", p.github, { blank: true });
    box.innerHTML = html;
    wireCopyButtons();
  }

  const formatPhone = (raw) =>
    raw && raw.startsWith("+91") && raw.length >= 12
      ? `+91 ${raw.slice(3, 8)} ${raw.slice(8)}` : raw;

  async function loadProjects() {
    const box = $("#projectList");
    try {
      const projects = await getJSON("/api/projects");
      if (!projects.length) { box.innerHTML = '<p class="loading">No projects yet.</p>'; return; }
      box.innerHTML = projects.map((p, idx) => `
        <article class="project reveal" tabindex="0">
          <div class="project__idx">P-${String(idx + 1).padStart(2, "0")}</div>
          <div class="project__main">
            <div class="project__head">
              <h3 class="project__title">${escapeHTML(p.title)}</h3>
              <span class="project__date">${escapeHTML(p.date)}</span>
            </div>
            <span class="project__kind" data-kind="${escapeHTML(p.kind)}">${KIND_LABEL[p.kind] || p.kind}</span>
            <p class="project__sub">${escapeHTML(p.subtitle)}</p>
            <ul class="ticks">${(p.bullets || []).map((b) => `<li>${escapeHTML(b)}</li>`).join("")}</ul>
            ${(p.tags && p.tags.length) ? `<ul class="tags">${p.tags.map((t) => `<li>${escapeHTML(t)}</li>`).join("")}</ul>` : ""}
            ${(p.repo || p.link) ? `<div class="project__links">
              ${p.repo ? `<a href="${escapeHTML(p.repo)}" target="_blank" rel="noopener">code ↗</a>` : ""}
              ${p.link ? `<a href="${escapeHTML(p.link)}" target="_blank" rel="noopener">live ↗</a>` : ""}
            </div>` : ""}
          </div>
        </article>`).join("");
      observeReveals();
    } catch (err) {
      box.innerHTML = '<p class="loading">Could not reach the API. Is the backend running?</p>';
    }
  }

  async function loadSkills() {
    const box = $("#skillList");
    try {
      const skills = await getJSON("/api/skills");
      const groups = {};
      skills.forEach((s) => { (groups[s.category] ||= []).push(s.name); });
      let i = 0;
      box.innerHTML = Object.entries(groups).map(([cat, names]) => {
        i++;
        const isML = /machine learning|data/i.test(cat);
        return `
          <div class="skill-group reveal ${isML ? "skill-group--ml" : ""}">
            <h3 class="skill-group__title"><i>${String(i).padStart(2, "0")}</i> ${escapeHTML(cat)}</h3>
            <ul class="pills">${names.map((n) => `<li>${escapeHTML(n)}</li>`).join("")}</ul>
          </div>`;
      }).join("");
      observeReveals();
    } catch (err) {
      box.innerHTML = '<p class="loading">Could not load skills.</p>';
    }
  }

  async function loadJourney() {
    const box = $("#timeline");
    try {
      const items = await getJSON("/api/experience");
      if (!items.length) { box.innerHTML = ""; return; }
      box.innerHTML = items.map((e) => `
        <li class="timeline__item reveal" data-kind="${escapeHTML(e.kind)}">
          <div class="timeline__period">${escapeHTML(e.period)}</div>
          <div class="timeline__body">
            <h3>${escapeHTML(e.title)}</h3>
            ${e.org ? `<p class="timeline__org">${escapeHTML(e.org)}</p>` : ""}
            ${e.role ? `<p class="timeline__role">${escapeHTML(e.role)}</p>` : ""}
            ${(e.bullets && e.bullets.length) ? `<ul class="ticks timeline__bullets">${e.bullets.map((b) => `<li>${escapeHTML(b)}</li>`).join("")}</ul>` : ""}
          </div>
        </li>`).join("");
      observeReveals();
    } catch (err) {
      box.innerHTML = '<li class="loading">Could not load journey.</li>';
    }
  }

  /* ========================================================
     5. NAV, MENU, SCROLL-SPY, REVEALS, BACK-TO-TOP
     ======================================================== */
  function nav() {
    const navEl = $("#nav"), toTop = $("#toTop");
    const onScroll = () => {
      navEl.classList.toggle("is-stuck", window.scrollY > 20);
      toTop.classList.toggle("is-visible", window.scrollY > 600);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    toTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

    // mobile menu
    const toggle = $("#navToggle"), menu = $("#mobileMenu");
    const setMenu = (open) => {
      menu.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", String(open));
      menu.setAttribute("aria-hidden", String(!open));
    };
    toggle.addEventListener("click", () => setMenu(!menu.classList.contains("is-open")));
    $$("#mobileMenu a").forEach((a) => a.addEventListener("click", () => setMenu(false)));
  }

  function scrollSpy() {
    const links = $$(".nav__links a");
    const map = new Map(links.map((l) => [l.getAttribute("href").slice(1), l]));
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          links.forEach((l) => l.classList.remove("is-active"));
          map.get(e.target.id)?.classList.add("is-active");
        }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    ["about", "projects", "skills", "journey", "contact"].forEach((id) => {
      const el = document.getElementById(id); if (el) spy.observe(el);
    });
  }

  let revealObserver;
  function observeReveals() {
    if (prefersReduced) { $$(".reveal").forEach((el) => el.classList.add("is-in")); return; }
    revealObserver ||= new IntersectionObserver((entries, obs) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("is-in"); obs.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    $$(".reveal:not(.is-in)").forEach((el) => revealObserver.observe(el));
  }

  function wireCopyButtons() {
    $$(".copy").forEach((btn) => {
      btn.addEventListener("click", async (ev) => {
        ev.preventDefault();
        try {
          await navigator.clipboard.writeText(btn.dataset.copy);
          const old = btn.textContent;
          btn.textContent = "Copied"; btn.classList.add("is-copied");
          setTimeout(() => { btn.textContent = old; btn.classList.remove("is-copied"); }, 1400);
        } catch { /* clipboard blocked — ignore */ }
      });
    });
  }

  /* ========================================================
     6. CONTACT FORM
     ======================================================== */
  function contactForm() {
    const form = $("#contactForm");
    if (!form) return;
    const hint = $("#formHint"), submit = $("#cfSubmit");
    form.addEventListener("submit", async (ev) => {
      ev.preventDefault();
      hint.className = "contact__hint";
      if (!form.checkValidity()) { form.reportValidity(); return; }
      const payload = {
        name: $("#cf-name").value.trim(),
        email: $("#cf-email").value.trim(),
        message: $("#cf-msg").value.trim(),
      };
      submit.disabled = true; hint.textContent = "Sending…";
      try {
        const res = await fetch(API + "/api/contact", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error(await res.text());
        form.reset();
        hint.textContent = "Message sent — thank you! I'll get back to you soon.";
        hint.classList.add("is-ok");
      } catch (err) {
        hint.textContent = "Something went wrong. Email me directly at rishabhmi309@gmail.com.";
        hint.classList.add("is-err");
      } finally {
        submit.disabled = false;
      }
    });
  }

  /* ========================================================
     7. COMMAND PALETTE  (Ctrl / Cmd + K)
     ======================================================== */
  function commandPalette() {
    const palette = $("#cmdPalette"), input = $("#cmdInput"), list = $("#cmdList"), openBtn = $("#cmdOpen");
    if (!palette) return;
    const items = [
      { label: "About", hint: "01", go: "#about" },
      { label: "Work / Projects", hint: "02", go: "#projects" },
      { label: "Stack / Skills", hint: "03", go: "#skills" },
      { label: "Journey", hint: "04", go: "#journey" },
      { label: "Contact", hint: "05", go: "#contact" },
      { label: "Download résumé", hint: "pdf", go: "resume.pdf", blank: true },
      { label: "Open admin dashboard", hint: "→", go: "/admin", blank: true },
    ];
    let active = 0, filtered = items;

    const render = () => {
      list.innerHTML = filtered.map((it, i) => `
        <li class="cmd__item ${i === active ? "is-active" : ""}" data-i="${i}">
          <i>${it.hint}</i> ${escapeHTML(it.label)}
        </li>`).join("") || '<li class="cmd__item">No matches</li>';
    };
    const open = () => { palette.classList.add("is-open"); palette.setAttribute("aria-hidden", "false"); input.value = ""; filtered = items; active = 0; render(); input.focus(); };
    const close = () => { palette.classList.remove("is-open"); palette.setAttribute("aria-hidden", "true"); };
    const choose = (it) => { if (!it) return; close(); it.blank ? window.open(it.go, "_blank") : (location.hash = it.go); };

    openBtn?.addEventListener("click", open);
    document.addEventListener("keydown", (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); palette.classList.contains("is-open") ? close() : open(); }
      if (!palette.classList.contains("is-open")) return;
      if (e.key === "Escape") close();
      if (e.key === "ArrowDown") { e.preventDefault(); active = (active + 1) % filtered.length; render(); }
      if (e.key === "ArrowUp") { e.preventDefault(); active = (active - 1 + filtered.length) % filtered.length; render(); }
      if (e.key === "Enter") { e.preventDefault(); choose(filtered[active]); }
    });
    input?.addEventListener("input", () => {
      const q = input.value.toLowerCase();
      filtered = items.filter((it) => it.label.toLowerCase().includes(q));
      active = 0; render();
    });
    list?.addEventListener("click", (e) => {
      const li = e.target.closest(".cmd__item"); if (!li || li.dataset.i === undefined) return;
      choose(filtered[+li.dataset.i]);
    });
    palette.addEventListener("click", (e) => { if (e.target === palette) close(); });
  }

  /* ========================================================
     INIT
     ======================================================== */
  function init() {
    $("#year") && ($("#year").textContent = new Date().getFullYear());
    runBoot();
    heroAnimation();
    nav();
    scrollSpy();
    contactForm();
    commandPalette();
    // dynamic content
    loadProfile();
    loadProjects();
    loadSkills();
    loadJourney();
    observeReveals();
  }

  document.readyState === "loading"
    ? document.addEventListener("DOMContentLoaded", init)
    : init();
})();
