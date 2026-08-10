/* ============================================================
   ADMIN DASHBOARD LOGIC
   Talks to the protected /api/admin/* endpoints using a bearer
   token stored in localStorage after you log in.
   ============================================================ */
(() => {
  "use strict";
  const $  = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const TOKEN_KEY = "portfolio_admin_token";

  const escapeHTML = (str = "") =>
    String(str).replace(/[&<>"']/g, (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const getToken = () => localStorage.getItem(TOKEN_KEY);
  const setToken = (t) => localStorage.setItem(TOKEN_KEY, t);
  const clearToken = () => localStorage.removeItem(TOKEN_KEY);

  /* ---- API wrapper ---- */
  async function api(path, { method = "GET", body } = {}) {
    const res = await fetch(path, {
      method,
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer " + (getToken() || ""),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
    if (res.status === 401) { clearToken(); showLogin(); throw new Error("Session expired. Please log in again."); }
    if (!res.ok) throw new Error((await res.json().catch(() => ({}))).detail || `Error ${res.status}`);
    return res.status === 204 ? null : res.json().catch(() => null);
  }

  /* ---- Toast ---- */
  let toastTimer;
  function toast(msg, kind = "ok") {
    const el = $("#toast");
    el.textContent = msg; el.className = `toast is-show is-${kind}`; el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.className = "toast"; }, 2600);
  }

  /* ========================================================
     LOGIN
     ======================================================== */
  function showLogin() { $("#loginView").style.display = "grid"; $("#dashView").hidden = true; }
  function showDash() { $("#loginView").style.display = "none"; $("#dashView").hidden = false; loadAll(); }

  $("#loginForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = $("#loginBtn"), err = $("#loginError");
    err.textContent = ""; btn.disabled = true; btn.textContent = "Checking…";
    try {
      const data = await (await fetch("/api/admin/login", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: $("#pw").value }),
      }).then(async (r) => { if (!r.ok) throw new Error("Wrong password."); return r; })).json();
      setToken(data.token);
      $("#pw").value = "";
      showDash();
    } catch (ex) {
      err.textContent = ex.message || "Login failed.";
    } finally {
      btn.disabled = false; btn.textContent = "Unlock dashboard";
    }
  });

  $("#logoutBtn").addEventListener("click", () => { clearToken(); showLogin(); });

  /* ========================================================
     TABS
     ======================================================== */
  $("#tabs").addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-tab]"); if (!btn) return;
    $$("#tabs button").forEach((b) => b.classList.toggle("is-active", b === btn));
    $$(".panel").forEach((p) => p.classList.toggle("is-active", p.id === "panel-" + btn.dataset.tab));
  });

  /* ========================================================
     LOADERS
     ======================================================== */
  function loadAll() { loadMessages(); loadProjects(); loadSkills(); loadJourney(); loadProfile(); }

  // ---- Messages ----
  async function loadMessages() {
    const box = $("#messagesList");
    try {
      const msgs = await api("/api/admin/messages");
      const unread = msgs.filter((m) => !m.read).length;
      const badge = $("#msgBadge");
      badge.textContent = unread; badge.dataset.empty = unread === 0;
      if (!msgs.length) { box.innerHTML = '<p class="empty">No messages yet.</p>'; return; }
      box.innerHTML = msgs.map((m) => `
        <div class="rec ${m.read ? "" : "is-unread"}">
          <div class="rec__top">
            <div>
              <div class="rec__title">${escapeHTML(m.name)}</div>
              <div class="rec__meta">${escapeHTML(m.email)} · ${new Date(m.created_at).toLocaleString()}</div>
            </div>
            <div class="rec__actions">
              <button class="icon-btn" title="${m.read ? "Mark unread" : "Mark read"}" data-act="read" data-id="${m.id}" data-read="${!m.read}">${m.read ? "○" : "●"}</button>
              <a class="icon-btn" title="Reply" href="mailto:${escapeHTML(m.email)}">↩</a>
              <button class="icon-btn icon-btn--danger" title="Delete" data-act="del" data-id="${m.id}">🗑</button>
            </div>
          </div>
          <div class="rec__body">${escapeHTML(m.message)}</div>
        </div>`).join("");
      box.querySelectorAll("[data-act]").forEach((b) => b.addEventListener("click", onMessageAction));
    } catch (ex) { box.innerHTML = `<p class="empty">${escapeHTML(ex.message)}</p>`; }
  }
  async function onMessageAction(e) {
    const { act, id, read } = e.currentTarget.dataset;
    try {
      if (act === "read") await api(`/api/admin/messages/${id}?read=${read}`, { method: "PATCH" });
      if (act === "del") { if (!confirm("Delete this message?")) return; await api(`/api/admin/messages/${id}`, { method: "DELETE" }); }
      loadMessages();
    } catch (ex) { toast(ex.message, "err"); }
  }

  // ---- Projects ----
  let projectsCache = [];
  async function loadProjects() {
    const box = $("#projectsList");
    try {
      projectsCache = await api("/api/projects");
      if (!projectsCache.length) { box.innerHTML = '<p class="empty">No projects yet. Add your first one.</p>'; return; }
      box.innerHTML = projectsCache.map((p) => `
        <div class="rec">
          <div class="rec__top">
            <div>
              <div class="rec__title">${escapeHTML(p.title)}</div>
              <div class="rec__meta">${escapeHTML(p.kind)} · ${escapeHTML(p.date)} · order ${p.sort}</div>
            </div>
            <div class="rec__actions">
              <button class="icon-btn" title="Edit" data-edit="${p.id}">✎</button>
              <button class="icon-btn icon-btn--danger" title="Delete" data-del="${p.id}">🗑</button>
            </div>
          </div>
          <div class="rec__body">${escapeHTML(p.subtitle)}</div>
          ${p.tags?.length ? `<div class="rec__tags">${p.tags.map((t) => `<span>${escapeHTML(t)}</span>`).join("")}</div>` : ""}
        </div>`).join("");
      box.querySelectorAll("[data-edit]").forEach((b) => b.addEventListener("click", () => openProjectModal(projectsCache.find((p) => p.id == b.dataset.edit))));
      box.querySelectorAll("[data-del]").forEach((b) => b.addEventListener("click", () => delProject(b.dataset.del)));
    } catch (ex) { box.innerHTML = `<p class="empty">${escapeHTML(ex.message)}</p>`; }
  }
  async function delProject(id) {
    if (!confirm("Delete this project?")) return;
    try { await api(`/api/admin/projects/${id}`, { method: "DELETE" }); toast("Project deleted"); loadProjects(); }
    catch (ex) { toast(ex.message, "err"); }
  }
  $("#newProject").addEventListener("click", () => openProjectModal(null));

  function openProjectModal(p) {
    const isNew = !p;
    openModal(isNew ? "New project" : "Edit project", [
      { name: "title", label: "Title", value: p?.title, full: true, required: true },
      { name: "subtitle", label: "Subtitle", value: p?.subtitle, full: true },
      { name: "date", label: "Date", value: p?.date },
      { name: "kind", label: "Kind", value: p?.kind || "software", type: "select", options: ["software", "data", "ml", "embedded"] },
      { name: "summary", label: "Summary", value: p?.summary, type: "textarea", full: true },
      { name: "bullets", label: "Bullet points (one per line)", value: (p?.bullets || []).join("\n"), type: "textarea", full: true, hint: "Each line becomes a bullet." },
      { name: "tags", label: "Tags (comma separated)", value: (p?.tags || []).join(", "), full: true, hint: "e.g. Python, scikit-learn, Pandas" },
      { name: "repo", label: "Code link (optional)", value: p?.repo },
      { name: "link", label: "Live link (optional)", value: p?.link },
      { name: "sort", label: "Order (lower = first)", value: p?.sort ?? 0, type: "number" },
    ], async (data) => {
      const payload = {
        ...data,
        sort: Number(data.sort) || 0,
        bullets: data.bullets.split("\n").map((s) => s.trim()).filter(Boolean),
        tags: data.tags.split(",").map((s) => s.trim()).filter(Boolean),
        featured: false,
      };
      if (isNew) await api("/api/admin/projects", { method: "POST", body: payload });
      else await api(`/api/admin/projects/${p.id}`, { method: "PUT", body: payload });
      toast(isNew ? "Project added" : "Project saved");
      loadProjects();
    });
  }

  // ---- Skills ----
  async function loadSkills() {
    const box = $("#skillsList");
    try {
      const skills = await api("/api/skills");
      if (!skills.length) { box.innerHTML = '<p class="empty">No skills yet.</p>'; return; }
      const groups = {};
      skills.forEach((s) => { (groups[s.category] ||= []).push(s); });
      box.innerHTML = Object.entries(groups).map(([cat, items]) => `
        <div class="rec">
          <div class="rec__title">${escapeHTML(cat)}</div>
          <div class="rec__tags">
            ${items.map((s) => `<span>${escapeHTML(s.name)} <button class="skill-x" data-del="${s.id}" title="Remove" aria-label="Remove ${escapeHTML(s.name)}">×</button></span>`).join("")}
          </div>
        </div>`).join("");
      box.querySelectorAll("[data-del]").forEach((b) => b.addEventListener("click", async () => {
        try { await api(`/api/admin/skills/${b.dataset.del}`, { method: "DELETE" }); loadSkills(); }
        catch (ex) { toast(ex.message, "err"); }
      }));
    } catch (ex) { box.innerHTML = `<p class="empty">${escapeHTML(ex.message)}</p>`; }
  }
  $("#skillForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const f = e.currentTarget;
    try {
      await api("/api/admin/skills", { method: "POST", body: {
        category: f.category.value.trim(), name: f.name.value.trim(), sort: Number(f.sort.value) || 0,
      }});
      f.name.value = ""; toast("Skill added"); loadSkills();
    } catch (ex) { toast(ex.message, "err"); }
  });

  // ---- Journey ----
  let journeyCache = [];
  async function loadJourney() {
    const box = $("#journeyList");
    try {
      journeyCache = await api("/api/experience");
      if (!journeyCache.length) { box.innerHTML = '<p class="empty">No entries yet.</p>'; return; }
      box.innerHTML = journeyCache.map((x) => `
        <div class="rec">
          <div class="rec__top">
            <div>
              <div class="rec__title">${escapeHTML(x.title)}</div>
              <div class="rec__meta">${escapeHTML(x.kind)} · ${escapeHTML(x.period)}${x.org ? " · " + escapeHTML(x.org) : ""}</div>
            </div>
            <div class="rec__actions">
              <button class="icon-btn" title="Edit" data-edit="${x.id}">✎</button>
              <button class="icon-btn icon-btn--danger" title="Delete" data-del="${x.id}">🗑</button>
            </div>
          </div>
        </div>`).join("");
      box.querySelectorAll("[data-edit]").forEach((b) => b.addEventListener("click", () => openExpModal(journeyCache.find((x) => x.id == b.dataset.edit))));
      box.querySelectorAll("[data-del]").forEach((b) => b.addEventListener("click", async () => {
        if (!confirm("Delete this entry?")) return;
        try { await api(`/api/admin/experience/${b.dataset.del}`, { method: "DELETE" }); toast("Deleted"); loadJourney(); }
        catch (ex) { toast(ex.message, "err"); }
      }));
    } catch (ex) { box.innerHTML = `<p class="empty">${escapeHTML(ex.message)}</p>`; }
  }
  $("#newExp").addEventListener("click", () => openExpModal(null));
  function openExpModal(x) {
    const isNew = !x;
    openModal(isNew ? "New journey entry" : "Edit entry", [
      { name: "title", label: "Title", value: x?.title, full: true, required: true },
      { name: "org", label: "Organisation", value: x?.org, full: true },
      { name: "role", label: "Role / detail", value: x?.role },
      { name: "period", label: "Period", value: x?.period },
      { name: "kind", label: "Kind", value: x?.kind || "experience", type: "select", options: ["education", "experience", "position"] },
      { name: "bullets", label: "Bullet points (one per line)", value: (x?.bullets || []).join("\n"), type: "textarea", full: true },
      { name: "sort", label: "Order (lower = first)", value: x?.sort ?? 0, type: "number" },
    ], async (data) => {
      const payload = { ...data, sort: Number(data.sort) || 0, bullets: data.bullets.split("\n").map((s) => s.trim()).filter(Boolean) };
      if (isNew) await api("/api/admin/experience", { method: "POST", body: payload });
      else await api(`/api/admin/experience/${x.id}`, { method: "PUT", body: payload });
      toast(isNew ? "Entry added" : "Entry saved");
      loadJourney();
    });
  }

  // ---- Profile ----
  async function loadProfile() {
    const form = $("#profileForm");
    try {
      const p = await api("/api/profile");
      const fields = [
        { name: "name", label: "Name" },
        { name: "role", label: "Role (shown as eyebrow)" },
        { name: "headline", label: "Headline (hero title)", full: true, hint: "Last word gets the gradient." },
        { name: "subheadline", label: "Sub-headline / about lead", type: "textarea", full: true },
        { name: "bio", label: "Bio paragraph", type: "textarea", full: true },
        { name: "location", label: "Location" },
        { name: "status", label: "Status (e.g. Open to internships)" },
        { name: "email", label: "Email" },
        { name: "phone", label: "Phone" },
        { name: "linkedin", label: "LinkedIn URL", full: true },
        { name: "github", label: "GitHub URL", full: true },
        { name: "stats", label: "Hero stats (one per line as value | label)", type: "textarea", full: true,
          value: (p.stats || []).map((s) => `${s.value} | ${s.label}`).join("\n"), hint: "e.g. 100+ | DSA problems solved" },
      ];
      form.innerHTML = fields.map((f) => fieldHTML(f, f.value ?? p[f.name] ?? "")).join("") +
        `<div class="profile-save"><button class="btn btn--solid btn--sm" type="submit">Save profile</button></div>`;
      form.onsubmit = async (e) => {
        e.preventDefault();
        const data = Object.fromEntries(new FormData(form).entries());
        data.stats = data.stats.split("\n").map((line) => {
          const [value, label] = line.split("|").map((s) => s.trim());
          return value && label ? { value, label } : null;
        }).filter(Boolean);
        try { await api("/api/admin/profile", { method: "PUT", body: data }); toast("Profile saved"); }
        catch (ex) { toast(ex.message, "err"); }
      };
    } catch (ex) { form.innerHTML = `<p class="empty">${escapeHTML(ex.message)}</p>`; }
  }

  /* ========================================================
     GENERIC MODAL + FIELD BUILDER
     ======================================================== */
  function fieldHTML(f, value = "") {
    const cls = f.full ? "full" : "";
    let input;
    if (f.type === "textarea") input = `<textarea name="${f.name}">${escapeHTML(value)}</textarea>`;
    else if (f.type === "select") input = `<select name="${f.name}">${f.options.map((o) => `<option value="${o}" ${o === value ? "selected" : ""}>${o}</option>`).join("")}</select>`;
    else input = `<input name="${f.name}" type="${f.type || "text"}" value="${escapeHTML(value)}" ${f.required ? "required" : ""} />`;
    return `<div class="${cls}"><label>${escapeHTML(f.label)}</label>${input}${f.hint ? `<p class="form-hint">${escapeHTML(f.hint)}</p>` : ""}</div>`;
  }

  const modal = $("#modal");
  let modalSaveHandler = null;
  function openModal(title, fields, onSave) {
    $("#modalTitle").textContent = title;
    $("#modalForm").innerHTML = fields.map((f) => fieldHTML(f, f.value ?? "")).join("");
    modalSaveHandler = onSave;
    modal.hidden = false;
    $("#modalForm").querySelector("input,textarea,select")?.focus();
  }
  function closeModal() { modal.hidden = true; modalSaveHandler = null; }
  $("#modalClose").addEventListener("click", closeModal);
  $("#modalCancel").addEventListener("click", closeModal);
  modal.addEventListener("click", (e) => { if (e.target === modal) closeModal(); });
  $("#modalSave").addEventListener("click", async () => {
    const form = $("#modalForm");
    if (!form.reportValidity()) return;
    const data = Object.fromEntries(new FormData(form).entries());
    const btn = $("#modalSave"); btn.disabled = true; btn.textContent = "Saving…";
    try { await modalSaveHandler(data); closeModal(); }
    catch (ex) { toast(ex.message, "err"); }
    finally { btn.disabled = false; btn.textContent = "Save"; }
  });

  /* ========================================================
     BOOT
     ======================================================== */
  getToken() ? showDash() : showLogin();
})();
