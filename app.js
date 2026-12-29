/* =========================================================
   استمارة السيرة الذاتية — المنطق
   ========================================================= */
(function () {
  "use strict";

  const STORE_KEY = "cv-intake-v1";
  const THEME_KEY = "cv-intake-theme";
  const S = window.SCHEMA;

  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));

  const formRoot = $("#formRoot");
  const navEl = $("#sectionNav");
  const toastEl = $("#toast");
  const banner = $("#restoreBanner");
  const printArea = $("#printArea");

  let state = {};
  let saveTimer = null;
  let lastSaved = null;
  const collapsed = new Set();

  /* ---------------- theme ---------------- */
  function applyTheme(t) {
    document.documentElement.dataset.theme = t;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", t === "dark" ? "#0E100C" : "#F6F5EF");
    try { localStorage.setItem(THEME_KEY, t); } catch (e) {}
  }
  function initTheme() {
    let t = null;
    try { t = localStorage.getItem(THEME_KEY); } catch (e) {}
    if (!t) {
      t = window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
    }
    applyTheme(t);
  }
  $("#themeBtn").addEventListener("click", () => {
    applyTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark");
  });

  /* ---------------- state ---------------- */
  function blankState() {
    const st = {};
    S.sections.forEach((sec) => {
      const o = {};
      sec.fields.forEach((f) => {
        if (f.type === "repeater") {
          o[f.id] = [];
          const n = f.defaultItems || 0;
          for (let i = 0; i < n; i++) o[f.id].push(blankItem(f));
        } else if (f.type === "chips" || f.type === "tags") {
          o[f.id] = [];
        } else if (f.type === "toggle") {
          o[f.id] = f.id === "cert_show";
        } else {
          o[f.id] = "";
        }
      });
      st[sec.id] = o;
    });
    return st;
  }
  function blankItem(rep) {
    const o = {};
    rep.fields.forEach((f) => {
      if (f.type === "chips" || f.type === "tags") o[f.id] = [];
      else if (f.type === "toggle") o[f.id] = f.id === "cert_show";
      else o[f.id] = "";
    });
    return o;
  }
  function ensureShape(st) {
    const base = blankState();
    S.sections.forEach((sec) => {
      if (!st[sec.id] || typeof st[sec.id] !== "object") st[sec.id] = base[sec.id];
      sec.fields.forEach((f) => {
        const v = st[sec.id][f.id];
        if (f.type === "repeater") {
          if (!Array.isArray(v)) st[sec.id][f.id] = base[sec.id][f.id];
          else v.forEach((it) => {
            f.fields.forEach((sf) => {
              if (it[sf.id] === undefined || ((sf.type === "chips" || sf.type === "tags") && !Array.isArray(it[sf.id]))) {
                it[sf.id] = (sf.type === "chips" || sf.type === "tags") ? [] : sf.type === "toggle" ? false : "";
              }
            });
          });
        } else if (f.type === "chips" || f.type === "tags") {
          if (!Array.isArray(v)) st[sec.id][f.id] = [];
        } else if (v === undefined || v === null) {
          st[sec.id][f.id] = base[sec.id][f.id];
        }
      });
    });
    return st;
  }
  function loadDraft() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || !parsed.data) return null;
      lastSaved = parsed.savedAt || null;
      return parsed.data;
    } catch (e) { return null; }
  }
  function save(immediate) {
    clearTimeout(saveTimer);
    const doIt = () => {
      lastSaved = new Date();
      try {
        localStorage.setItem(STORE_KEY, JSON.stringify({ savedAt: lastSaved.toISOString(), data: state }));
        $("#saveState").textContent = "اتحفظ " + timeShort(lastSaved);
      } catch (e) {
        $("#saveState").textContent = "مساحة الجهاز مليانة";
      }
    };
    if (immediate) doIt();
    else saveTimer = setTimeout(doIt, 500);
  }
  function timeShort(d) {
    return d.toLocaleTimeString("ar-EG", { hour: "numeric", minute: "2-digit" });
  }

  /* ---------------- helpers ---------------- */
  function isVisible(field, section) {
    if (section.when && !section.when(state)) return false;
    if (field.when && !field.when(state, null)) return false;
    return true;
  }
  function val(secId, fid) { return state[secId] ? state[secId][fid] : undefined; }
  function filled(v) {
    if (Array.isArray(v)) return v.length > 0;
    if (typeof v === "boolean") return v;
    return v !== undefined && v !== null && String(v).trim() !== "";
  }
  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  /* ---------------- progress ---------------- */
  function sectionChecks(sec) {
    const checks = [];
    if (sec.when && !sec.when(state)) return checks;
    sec.fields.forEach((f) => {
      if (f.when && !f.when(state, null)) return;
      if (f.type === "repeater") {
        const items = state[sec.id][f.id] || [];
        const reqFields = f.fields.filter((sf) => sf.req);
        if (!reqFields.length) return;
        if (!items.length) {
          if (f.req) checks.push({ ok: false, label: f.item || "عنصر", field: f });
          return;
        }
        items.forEach((it, i) => {
          reqFields.forEach((sf) => {
            checks.push({
              ok: filled(it[sf.id]),
              label: (f.item || "") + " " + (i + 1) + ": " + sf.label.replace(/\s*\(.*\)$/, ""),
              field: sf
            });
          });
        });
      } else if (f.req) {
        checks.push({ ok: filled(state[sec.id][f.id]), label: f.label, field: f });
      }
    });
    return checks;
  }
  function progress() {
    let total = 0, done = 0;
    const per = {};
    S.sections.forEach((sec) => {
      const ch = sectionChecks(sec);
      const t = ch.length, d = ch.filter((c) => c.ok).length;
      per[sec.id] = { total: t, done: d };
      total += t; done += d;
    });
    return { total, done, pct: total ? Math.round((done / total) * 100) : 0, per };
  }

  /* ---------------- rendering ---------------- */
  function renderNav() {
    navEl.innerHTML = S.sections
      .filter((sec) => !sec.when || sec.when(state))
      .map((sec, i) => `<button class="nav-chip" type="button" data-target="${sec.id}"><span class="nd"></span>${esc(sec.title)}</button>`)
      .join("");
  }

  function fieldHtml(secId, f, item, idx, repId) {
    const attrs = `data-sec="${secId}" data-fid="${f.id}"${repId ? ` data-rep="${repId}" data-idx="${idx}"` : ""}`;
    const ctl = `data-sec="${secId}" data-fid="${f.id}"${repId ? ` data-rep="${repId}" data-idx="${idx}"` : ""}`;
    const value = repId ? (item ? item[f.id] : "") : state[secId][f.id];
    const reqMark = f.req ? '<span class="req-mark" aria-hidden="true">*</span>' : "";
    const hint = f.hint ? `<p class="hint">${esc(f.hint)}</p>` : "";

    switch (f.type) {
      case "text":
      case "year":
      case "date":
      case "month": {
        const type = f.type === "text" ? "text" : f.type === "year" ? "text" : f.type;
        const extra = f.type === "year" ? ' inputmode="numeric" maxlength="4" placeholder="2024"' : "";
        return `<div class="field" ${attrs}>
          <label for="${secId}-${f.id}-${idx == null ? "" : idx}">${reqMark} ${esc(f.label)}</label>
          <input class="input" id="${secId}-${f.id}-${idx == null ? "" : idx}" type="${type}" value="${esc(value)}" ${ctl}
            ${f.ph && f.type !== "year" ? `placeholder="${esc(f.ph)}"` : ""} ${f.dir ? `dir="${f.dir}" style="text-align:${f.dir === "ltr" ? "left" : "right"}"` : 'dir="auto"'}${extra}>
          ${hint}
        </div>`;
      }
      case "textarea":
        return `<div class="field" ${attrs}>
          <label for="${secId}-${f.id}-${idx == null ? "" : idx}">${reqMark} ${esc(f.label)}</label>
          <textarea class="input" id="${secId}-${f.id}-${idx == null ? "" : idx}" rows="${f.rows || 3}" placeholder="${esc(f.ph || "")}" ${ctl} ${f.dir ? `dir="${f.dir}"` : 'dir="auto"'}>${esc(value)}</textarea>
          ${hint}
        </div>`;
      case "select": {
        const opts = f.opts || [];
        return `<div class="field" ${attrs}>
          <label for="${secId}-${f.id}-${idx == null ? "" : idx}">${reqMark} ${esc(f.label)}</label>
          <select class="input" id="${secId}-${f.id}-${idx == null ? "" : idx}" ${ctl}>
            <option value="">اختار…</option>
            ${opts.map((o) => `<option value="${o.v}" ${String(value) === String(o.v) ? "selected" : ""}>${esc(o.l)}</option>`).join("")}
          </select>
          ${hint}
        </div>`;
      }
      case "radio": {
        const opts = f.opts || [];
        const two = opts.length % 2 === 0 ? " two" : "";
        return `<div class="field" ${attrs}>
          <span class="field-label">${reqMark} ${esc(f.label)}</span>
          <div class="radios${two}">
            ${opts.map((o) => `<label class="radio-card">
              <input type="radio" name="${secId}-${f.id}${idx == null ? "" : "-" + idx}" value="${o.v}" ${String(value) === String(o.v) ? "checked" : ""} data-sec="${secId}" data-fid="${f.id}" data-radio="1"${repId ? ` data-rep="${repId}" data-idx="${idx}"` : ""}>
              <span class="radio-dot"></span>
              <span class="radio-body">${esc(o.l)}${o.sub ? `<small>${esc(o.sub)}</small>` : ""}</span>
            </label>`).join("")}
          </div>
          ${hint}
        </div>`;
      }
      case "chips": {
        const arr = Array.isArray(value) ? value : [];
        return `<div class="field" ${attrs}>
          <span class="field-label">${reqMark} ${esc(f.label)}</span>
          <div class="chipset">
            ${(f.opts || []).map((o) => `<button class="pill" type="button" aria-pressed="${arr.includes(o.v)}" data-sec="${secId}" data-fid="${f.id}" data-chip="${o.v}"${repId ? ` data-rep="${repId}" data-idx="${idx}"` : ""}>${esc(o.l)}</button>`).join("")}
          </div>
          ${hint}
        </div>`;
      }
      case "tags": {
        const arr = Array.isArray(value) ? value : [];
        return `<div class="field" ${attrs}>
          <span class="field-label">${reqMark} ${esc(f.label)}</span>
          <div class="tags-box">
            ${arr.map((t) => `<span class="tag">${esc(t)}<button type="button" aria-label="احذف ${esc(t)}" data-sec="${secId}" data-fid="${f.id}" data-tagdel="${esc(t)}"${repId ? ` data-rep="${repId}" data-idx="${idx}"` : ""}>×</button></span>`).join("")}
            <input type="text" placeholder="${esc(f.ph || "اكتب وبعدين Enter")}" data-sec="${secId}" data-fid="${f.id}" data-taginput="1"${repId ? ` data-rep="${repId}" data-idx="${idx}"` : ""}>
          </div>
          ${hint}
        </div>`;
      }
      case "toggle":
        return `<div class="field" ${attrs}>
          <label class="toggle-row">
            <span>${esc(f.label)}</span>
            <span class="switch"><input type="checkbox" ${value ? "checked" : ""} data-sec="${secId}" data-fid="${f.id}" data-toggle="1"${repId ? ` data-rep="${repId}" data-idx="${idx}"` : ""}><span></span></span>
          </label>
          ${hint}
        </div>`;
      case "photo":
        return `<div class="field" ${attrs}>
          <span class="field-label">${esc(f.label)}</span>
          <div class="photo-row">
            <div class="photo-prev" id="photoPrev">${value ? `<img src="${value}" alt="صورة">` : `<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="9" r="3.4"/><path d="M5 19.5c1.6-3.4 4-5 7-5s5.4 1.6 7 5"/></svg>`}</div>
            <div style="display:flex;flex-direction:column;gap:8px">
              <label class="file-btn">ارفع صورة<input type="file" accept="image/*" hidden data-sec="${secId}" data-fid="${f.id}" data-photo="1"></label>
              ${value ? `<button class="btn btn-ghost btn-sm" type="button" data-sec="${secId}" data-fid="${f.id}" data-photodel="1">شيل الصورة</button>` : ""}
            </div>
          </div>
          ${hint}
        </div>`;
      case "action":
        return `<div class="field" ${attrs}><button class="btn btn-sm" type="button" data-action="${f.action}" data-sec="${secId}" data-fid="${f.id}">${esc(f.label)}</button></div>`;
      default:
        return "";
    }
  }

  function repeaterHtml(secId, f) {
    const items = state[secId][f.id] || [];
    const cards = items.map((it, i) => {
      const key = secId + "." + f.id + "." + i;
      let rawTitle = it[f.titleField] ? String(it[f.titleField]).trim() : "";
      if (rawTitle) {
        const tf = f.fields.find((x) => x.id === f.titleField);
        if (tf && tf.type === "select" && tf.opts) {
          const o = tf.opts.find((x) => x.v === rawTitle);
          if (o) rawTitle = o.l;
        }
      }
      const title = rawTitle || f.titleFallback || f.item;
      const body = f.fields
        .filter((sf) => !sf.when || sf.when(state, it))
        .map((sf) => fieldHtml(secId, sf, it, i, f.id))
        .join("");
      return `<div class="rep-card" data-card="${i}">
        <div class="rep-head">
          <span class="rep-rank">${i + 1}</span>
          <span class="rep-name ${it[f.titleField] ? "" : "empty"}">${esc(title)}</span>
          <button class="icon-btn" type="button" title="طلّع فوق" data-rep-act="up" data-sec="${secId}" data-fid="${f.id}" data-idx="${i}" ${i === 0 ? "disabled" : ""}>
            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 19V5M6 11l6-6 6 6"/></svg>
          </button>
          <button class="icon-btn" type="button" title="نزّل تحت" data-rep-act="down" data-sec="${secId}" data-fid="${f.id}" data-idx="${i}" ${i === items.length - 1 ? "disabled" : ""}>
            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5v14M6 13l6 6 6-6"/></svg>
          </button>
          <button class="icon-btn" type="button" title="اطوي" data-rep-act="fold" data-sec="${secId}" data-fid="${f.id}" data-idx="${i}">
            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 9l6 6 6-6"/></svg>
          </button>
          <button class="icon-btn danger" type="button" title="احذف" data-rep-act="del" data-sec="${secId}" data-fid="${f.id}" data-idx="${i}">
            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>
          </button>
        </div>
        <div class="rep-body" ${collapsed.has(key) ? "hidden" : ""}>${body}</div>
      </div>`;
    }).join("");

    return `<div class="field" data-sec="${secId}" data-fid="${f.id}">
      ${f.reorderNote ? `<p class="hint">${esc(f.reorderNote)}</p>` : ""}
      <div class="repeater">
        ${items.length ? cards : `<div class="rep-empty">لسه مفيش ${esc(f.item || "عنصر")} مضافة.</div>`}
        <button class="add-btn" type="button" data-rep-act="add" data-sec="${secId}" data-fid="${f.id}">
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>
          ${esc(f.addLabel || "أضف")}
        </button>
      </div>
    </div>`;
  }

  function renderForm() {
    const pr = progress();
    formRoot.innerHTML = S.sections
      .filter((sec) => !sec.when || sec.when(state))
      .map((sec, i) => {
        const stat = pr.per[sec.id] || { total: 0, done: 0 };
        const pct = stat.total ? Math.round((stat.done / stat.total) * 100) : 0;
        const body = sec.fields
          .filter((f) => !f.when || f.when(state, null))
          .map((f) => (f.type === "repeater" ? repeaterHtml(sec.id, f) : fieldHtml(sec.id, f, null, null, null)))
          .join("");
        return `<section class="card" id="sec-${sec.id}">
          <div class="sec-head">
            <span class="sec-num">${i + 1}</span>
            <div class="sec-title-wrap">
              <h2 class="sec-title">${esc(sec.title)}</h2>
              ${sec.sub ? `<p class="sec-sub">${esc(sec.sub)}</p>` : ""}
            </div>
            ${stat.total ? `<span class="sec-pct ${pct === 100 ? "full" : ""}">${pct}%</span>` : ""}
          </div>
          <div class="fields">${body}</div>
        </section>`;
      })
      .join("");
    updateProgressUI();
  }

  function updateProgressUI() {
    const pr = progress();
    $("#progressLine").style.width = pr.pct + "%";
    $("#bbPct").textContent = pr.pct + "%";
    const missing = pr.total - pr.done;
    $("#bbSub").textContent = missing > 0 ? "ناقص " + missing : "كل الأساسي كمّل";
    $("#bbFill").style.width = pr.pct + "%";
    $$(".nav-chip").forEach((c) => {
      const st = pr.per[c.dataset.target];
      const ok = st && st.total > 0 && st.done === st.total;
      c.classList.toggle("done", !!ok);
    });
    // section percentages
    $$(".card").forEach((card) => {
      const id = card.id.replace("sec-", "");
      const stat = pr.per[id];
      const badge = $(".sec-pct", card);
      if (!stat || !badge) return;
      const pct = stat.total ? Math.round((stat.done / stat.total) * 100) : 0;
      badge.textContent = pct + "%";
      badge.classList.toggle("full", pct === 100);
    });
    renderChecklist(pr);
  }

  function renderChecklist(pr) {
    const el = $("#checklist");
    if (!el) return;
    const items = [];
    S.sections.forEach((sec) => {
      if (sec.when && !sec.when(state)) return;
      const ch = sectionChecks(sec);
      if (!ch.length) return;
      const missing = ch.filter((c) => !c.ok);
      items.push(`<div class="check-item ${missing.length ? "" : "ok"}">
        <span class="ci-dot">${missing.length ? "" : "✓"}</span>
        <span>${esc(sec.title)}</span>
        <span class="ci-note">${missing.length ? "ناقص: " + esc(missing.slice(0, 2).map((m) => m.label).join("، ")) + (missing.length > 2 ? " +" + (missing.length - 2) : "") : "كمّل"}</span>
      </div>`);
    });
    el.innerHTML = items.join("");
  }

  /* ---------------- value set/get ---------------- */
  function setValue(sec, fid, idx, rep, v) {
    if (rep) {
      const items = state[sec][rep];
      if (!items || !items[idx]) return;
      items[idx][fid] = v;
    } else {
      state[sec][fid] = v;
    }
  }
  function getTarget(el) {
    return {
      sec: el.dataset.sec,
      fid: el.dataset.fid,
      rep: el.dataset.rep || null,
      idx: el.dataset.idx != null ? Number(el.dataset.idx) : null
    };
  }

  /* ---------------- events ---------------- */
  formRoot.addEventListener("input", (e) => {
    const el = e.target;
    if (!el.dataset || !el.dataset.sec) return;
    if (el.dataset.taginput) return;
    const t = getTarget(el);
    if (el.dataset.photo) return;

    if (el.type === "checkbox" && el.dataset.toggle) {
      setValue(t.sec, t.fid, t.idx, t.rep, el.checked);
      save();
      if (t.fid === "exp_current") rerenderSection(t.sec);
      return;
    }
    setValue(t.sec, t.fid, t.idx, t.rep, el.value);
    save();
    updateProgressUI();
    if (t.rep) {
      const repField = findRepField(t.sec, t.rep);
      if (repField && repField.titleField === t.fid) {
        const card = el.closest(".rep-card");
        const nameEl = card && $(".rep-name", card);
        if (nameEl) {
          const v = String(el.value || "").trim();
          nameEl.textContent = v || repField.titleFallback || repField.item;
          nameEl.classList.toggle("empty", !v);
        }
      }
    }
  });

  formRoot.addEventListener("change", (e) => {
    const el = e.target;
    if (!el.dataset || !el.dataset.sec) return;
    const t = getTarget(el);

    if (el.dataset.radio) {
      setValue(t.sec, t.fid, t.idx, t.rep, el.value);
      save();
      refresh(t.sec);
      return;
    }
    if (el.type === "checkbox" && el.dataset.toggle) {
      setValue(t.sec, t.fid, t.idx, t.rep, el.checked);
      save();
      if (t.fid === "exp_current") rerenderSection(t.sec);
      return;
    }
    if (el.tagName === "SELECT") {
      setValue(t.sec, t.fid, t.idx, t.rep, el.value);
      save();
      refresh(t.sec);
      return;
    }
    if (el.dataset.photo) {
      handlePhoto(el, t);
      return;
    }
    if (el.type === "date" || el.type === "month") {
      setValue(t.sec, t.fid, t.idx, t.rep, el.value);
      save();
      updateProgressUI();
    }
  });

  formRoot.addEventListener("click", (e) => {
    const el = e.target.closest("[data-chip],[data-tagdel],[data-rep-act],[data-action],[data-photodel]");
    if (!el) return;
    const t = getTarget(el);

    if (el.dataset.chip) {
      const cur = t.rep ? state[t.sec][t.rep][t.idx][t.fid] : state[t.sec][t.fid];
      const arr = Array.isArray(cur) ? cur.slice() : [];
      const v = el.dataset.chip;
      const i = arr.indexOf(v);
      if (i >= 0) arr.splice(i, 1); else arr.push(v);
      setValue(t.sec, t.fid, t.idx, t.rep, arr);
      el.setAttribute("aria-pressed", String(arr.includes(v)));
      save();
      refresh(t.sec);
      return;
    }
    if (el.dataset.tagdel) {
      const cur = t.rep ? state[t.sec][t.rep][t.idx][t.fid] : state[t.sec][t.fid];
      const arr = Array.isArray(cur) ? cur.slice() : [];
      const i = arr.indexOf(el.dataset.tagdel);
      if (i >= 0) arr.splice(i, 1);
      setValue(t.sec, t.fid, t.idx, t.rep, arr);
      save();
      rerenderSection(t.sec);
      return;
    }
    if (el.dataset.photodel) {
      state[t.sec][t.fid] = "";
      save();
      rerenderSection(t.sec);
      return;
    }
    if (el.dataset.action === "summary") {
      generateSummary();
      return;
    }
    if (el.dataset.repAct) {
      handleRepAction(el, t);
    }
  });

  formRoot.addEventListener("keydown", (e) => {
    const el = e.target;
    if (!el.dataset || !el.dataset.taginput) return;
    if (e.key === "Enter" || e.key === "," || e.key === "،") {
      e.preventDefault();
      commitTag(el);
    } else if (e.key === "Backspace" && el.value === "") {
      const t = getTarget(el);
      const cur = t.rep ? state[t.sec][t.rep][t.idx][t.fid] : state[t.sec][t.fid];
      const arr = Array.isArray(cur) ? cur.slice() : [];
      if (arr.length) {
        arr.pop();
        setValue(t.sec, t.fid, t.idx, t.rep, arr);
        save();
        rerenderSection(t.sec, t.fid);
      }
    }
  });
  formRoot.addEventListener("blur", (e) => {
    const el = e.target;
    if (el.dataset && el.dataset.taginput) commitTag(el);
  }, true);

  function commitTag(input) {
    const v = input.value.trim().replace(/[,،]+$/, "");
    if (!v) return;
    const t = getTarget(input);
    const cur = t.rep ? state[t.sec][t.rep][t.idx][t.fid] : state[t.sec][t.fid];
    const arr = Array.isArray(cur) ? cur.slice() : [];
    if (!arr.includes(v)) arr.push(v);
    setValue(t.sec, t.fid, t.idx, t.rep, arr);
    input.value = "";
    save();
    rerenderSection(t.sec, t.fid);
  }

  function findRepField(secId, repId) {
    const sec = S.sections.find((s) => s.id === secId);
    if (!sec) return null;
    return sec.fields.find((f) => f.id === repId && f.type === "repeater");
  }

  function handleRepAction(el, t) {
    const f = findRepField(t.sec, t.fid);
    if (!f) return;
    const arr = state[t.sec][t.fid];
    const i = t.idx;
    const act = el.dataset.repAct;

    if (act === "add") {
      arr.push(blankItem(f));
      save(true);
      rerenderSection(t.sec);
      const cards = $$(`#sec-${t.sec} .rep-card`);
      const last = cards[cards.length - 1];
      if (last) last.scrollIntoView({ behavior: "smooth", block: "center" });
      toast("ضفت كارت جديد — كمّل بياناته");
      return;
    }
    if (act === "del") {
      if (!window.confirm("تحذف الكارت ده؟")) return;
      arr.splice(i, 1);
      save(true);
      rerenderSection(t.sec);
      toast("اتحذف");
      return;
    }
    if (act === "up" && i > 0) {
      [arr[i - 1], arr[i]] = [arr[i], arr[i - 1]];
      save(true);
      rerenderSection(t.sec);
      return;
    }
    if (act === "down" && i < arr.length - 1) {
      [arr[i + 1], arr[i]] = [arr[i], arr[i + 1]];
      save(true);
      rerenderSection(t.sec);
      return;
    }
    if (act === "fold") {
      const key = t.sec + "." + t.fid + "." + i;
      if (collapsed.has(key)) collapsed.delete(key); else collapsed.add(key);
      const card = el.closest(".rep-card");
      const body = card && $(".rep-body", card);
      if (body) body.hidden = !body.hidden;
    }
  }

  function rerenderSection(secId, focusFid) {
    const sec = S.sections.find((s) => s.id === secId);
    const node = document.getElementById("sec-" + secId);
    if (!sec || !node) { renderForm(); return; }
    const pr = progress();
    const stat = pr.per[secId] || { total: 0, done: 0 };
    const pct = stat.total ? Math.round((stat.done / stat.total) * 100) : 0;
    const idx = S.sections.filter((s) => !s.when || s.when(state)).findIndex((s) => s.id === secId);
    const body = sec.fields
      .filter((f) => !f.when || f.when(state, null))
      .map((f) => (f.type === "repeater" ? repeaterHtml(sec.id, f) : fieldHtml(sec.id, f, null, null, null)))
      .join("");
    const fresh = document.createElement("section");
    fresh.className = "card";
    fresh.id = "sec-" + secId;
    fresh.innerHTML = `<div class="sec-head">
        <span class="sec-num">${idx + 1}</span>
        <div class="sec-title-wrap">
          <h2 class="sec-title">${esc(sec.title)}</h2>
          ${sec.sub ? `<p class="sec-sub">${esc(sec.sub)}</p>` : ""}
        </div>
        ${stat.total ? `<span class="sec-pct ${pct === 100 ? "full" : ""}">${pct}%</span>` : ""}
      </div>
      <div class="fields">${body}</div>`;
    node.replaceWith(fresh);
    if (focusFid) {
      const box = $(`#sec-${secId} [data-taginput][data-fid="${focusFid}"]`);
      if (box) box.focus();
    }
    updateProgressUI();
  }

  function refresh(secId) {
    const before = S.sections.map((s) => (s.when ? !!s.when(state) : true)).join("|");
    // re-render whole form but keep scroll
    const y = window.scrollY;
    const active = document.activeElement;
    renderForm();
    window.scrollTo(0, y);
    renderNav();
    markActiveNav();
  }

  /* ---------------- photo ---------------- */
  function handlePhoto(input, t) {
    const file = input.files && input.files[0];
    if (!file) return;
    if (!/^image\//.test(file.type)) { toast("الملف مش صورة"); return; }
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const max = 480;
        const scale = Math.min(1, max / Math.max(img.width, img.height));
        const c = document.createElement("canvas");
        c.width = Math.round(img.width * scale);
        c.height = Math.round(img.height * scale);
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        const data = c.toDataURL("image/jpeg", 0.82);
        state[t.sec][t.fid] = data;
        save(true);
        rerenderSection(t.sec);
        toast("الصورة اتحفظت");
      };
      img.onerror = () => toast("مش قادر أقرأ الصورة دي");
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  }

  /* ---------------- summary generator ---------------- */
  function generateSummary() {
    const p = state.personal, st = state.status, g = state.goal;
    const name = p.full_name_en || "…";
    const spec = st.specialty || "…";
    const stage = {
      student: "طالب طب", intern: "طبيب امتياز", resident: "طبيب مقيم",
      registrar: "نائب", specialist: "أخصائي", consultant: "استشاري",
      gp: "طبيب عام", nonpracticing: "طبيب متخرج"
    }[st.career_stage] || "طبيب";
    const years = st.years_experience ? st.years_experience + " سنة خبرة" : "";
    const skills = (state.skills.clinical || []).slice(0, 4).join("، ");
    const procs = (state.skills.procedures_skill || []).slice(0, 3).join("، ");
    const certs = (state.certificates.certificates || []).filter((c) => c.cert_show !== false && c.cert_name).length;
    const markets = (g.markets || []).map((m) => (MARKETS.find((x) => x.v === m) || {}).l).filter(Boolean);

    const parts = [];
    parts.push(`${stage} ${spec !== "…" ? "في " + spec : ""}${years ? "، " + years : ""}.`.replace(/\s+/g, " ").trim());
    if (skills) parts.push(`خبرة عملية في ${skills}.`);
    if (procs) parts.push(`إجراءات منها ${procs}.`);
    if (certs) parts.push(`حاصل على ${certs} شهادة وتدريب معتمد.`);
    if (markets.length) parts.push(`مهتم بالعمل في ${markets.slice(0, 3).join(" و ")}.`);

    const draft = parts.join(" ");
    state.summary.summary_text = draft;
    save(true);
    rerenderSection("summary");
    toast("دي مسودة مني — عدّلها بكلامك");
  }

  /* ---------------- nav / scroll ---------------- */
  navEl.addEventListener("click", (e) => {
    const chip = e.target.closest(".nav-chip");
    if (!chip) return;
    const node = document.getElementById("sec-" + chip.dataset.target);
    if (node) node.scrollIntoView({ behavior: "smooth", block: "start" });
  });

  function markActiveNav() {
    const cards = $$(".card");
    let current = null;
    cards.forEach((c) => { if (c.getBoundingClientRect().top <= 160) current = c; });
    $$(".nav-chip").forEach((chip) => {
      chip.classList.toggle("active", current && chip.dataset.target === current.id.replace("sec-", ""));
    });
  }

  window.addEventListener("scroll", () => {
    markActiveNav();
    const bar = $("#bottomBar");
    if (window.scrollY > 320) bar.classList.add("show"); else bar.classList.remove("show");
  }, { passive: true });

  $("#bbFinish").addEventListener("click", () => {
    $("#finish").scrollIntoView({ behavior: "smooth", block: "start" });
  });

  /* ---------------- toast ---------------- */
  let toastTimer = null;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2600);
  }

  /* ---------------- export ---------------- */
  function buildExport() {
    const payload = {
      schema: "doctor-cv-intake",
      version: 1,
      exported_at: new Date().toISOString(),
      summary: {
        name: state.personal.full_name_en || state.personal.full_name_ar || "",
        specialty: state.status.specialty || "",
        phone: state.personal.phone || "",
        email: state.personal.email || ""
      },
      data: state
    };
    return payload;
  }
  function fileName() {
    const n = (state.personal.full_name_en || "doctor").trim().replace(/\s+/g, "-").replace(/[^\w\-]/g, "");
    const d = new Date().toISOString().slice(0, 10);
    return `cv-data-${n || "doctor"}-${d}.json`;
  }
  function download() {
    const blob = new Blob([JSON.stringify(buildExport(), null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = fileName();
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    toast("ملف بياناتك اتحمّل — ابعتهولي");
  }

  $("#exportJson").addEventListener("click", download);

  $("#shareBtn").addEventListener("click", async () => {
    const file = new File([JSON.stringify(buildExport(), null, 2)], fileName(), { type: "application/json" });
    try {
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: "بيانات السيرة الذاتية",
          text: "ملف بيانات السيرة الذاتية"
        });
        toast("اتفتح قائمة المشاركة");
        return;
      }
    } catch (e) { /* المستخدم قفل المشاركة */ }
    download();
  });

  $("#printBtn").addEventListener("click", () => {
    buildPrint();
    setTimeout(() => window.print(), 120);
  });

  $("#copyBtn").addEventListener("click", async () => {
    const text = buildText();
    try {
      await navigator.clipboard.writeText(text);
      toast("اتنسخ — الصقه في أي مكان");
    } catch (e) {
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy"); toast("اتنسخ"); } catch (err) { toast("مش قادر أنسخ على المتصفح ده"); }
      ta.remove();
    }
  });

  $("#importFile").addEventListener("change", (e) => {
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    const r = new FileReader();
    r.onload = () => {
      try {
        const obj = JSON.parse(r.result);
        const data = obj.data || obj;
        if (!data || !data.personal) throw new Error("bad");
        state = ensureShape(data);
        save(true);
        renderForm();
        renderNav();
        toast("اتحمّلت البيانات");
      } catch (err) {
        toast("الملف ده مش ملف بيانات سليم");
      }
    };
    r.readAsText(f);
  });

  $("#resetBtn").addEventListener("click", () => {
    if (!window.confirm("ده هيمسح كل اللي كتبته من الجهاز. متأكد؟")) return;
    try { localStorage.removeItem(STORE_KEY); } catch (e) {}
    state = blankState();
    renderForm();
    renderNav();
    window.scrollTo({ top: 0, behavior: "smooth" });
    toast("اتمسح — بدأنا من جديد");
  });

  /* ---------------- print sheet ---------------- */
  const LEVEL_EN = { native: "Native", fluent: "Fluent", advanced: "Advanced", upper: "Upper-Intermediate", intermediate: "Intermediate", basic: "Basic" };
  const MONTHS_EN = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  function fmtMonth(v) {
    if (!v) return "";
    const m = /^(\d{4})-(\d{2})$/.exec(String(v));
    if (!m) return String(v);
    const mi = parseInt(m[2], 10) - 1;
    return (MONTHS_EN[mi] || m[2]) + " " + m[1];
  }
  function labelOf(field, value) {
    return { label: field.label, value: value };
  }
  function buildPrint() {
    const p = state.personal, st = state.status;
    const contact = [p.phone, p.email, p.linkedin, p.city ? p.city + (p.country ? ", " + p.country : "") : p.country]
      .filter(Boolean).join("  •  ");
    const name = p.full_name_en || p.full_name_ar || "—";
    const role = [st.specialty, st.subspecialty].filter(Boolean).join(" — ");

    const blocks = [];

    const sec = (title, html) => html ? `<div class="pr-sec"><h2>${esc(title)}</h2>${html}</div>` : "";

    const kv = (k, v) => (v ? `<p class="pr-row"><b>${esc(k)}:</b> ${esc(v)}</p>` : "");

    // summary
    if (state.summary.summary_text) blocks.push(sec("Professional Summary", `<p class="pr-row">${esc(state.summary.summary_text)}</p>`));

    // experience
    const exps = (state.experience.experience || []).filter((x) => x.role_en || x.org_en);
    if (exps.length) {
      blocks.push(sec("Experience", exps.map((x) => {
        const dates = [fmtMonth(x.exp_from), x.exp_current ? "Present" : fmtMonth(x.exp_to)].filter(Boolean).join(" – ");
        const duties = (x.duties || "").split("\n").map((d) => d.trim()).filter(Boolean);
        return `<div class="pr-item">
          <div class="pr-item-head">${esc(x.role_en || "")}${x.org_en ? " — " + esc(x.org_en) : ""}</div>
          <div class="pr-item-meta">${esc([x.department, x.exp_location, dates].filter(Boolean).join(" · "))}</div>
          ${duties.length ? `<ul>${duties.map((d) => `<li>${esc(d)}</li>`).join("")}</ul>` : ""}
          ${x.patients ? `<div class="pr-item-meta">Volume: ${esc(x.patients)}</div>` : ""}
          ${(x.procedures || []).length ? `<div class="pr-item-meta">Procedures: ${esc(x.procedures.join(", "))}</div>` : ""}
        </div>`;
      }).join("")));
    }

    // education
    const edus = (state.education.education || []).filter((x) => x.university || x.degree);
    if (edus.length) {
      blocks.push(sec("Education", edus.map((x) => `<div class="pr-item">
        <div class="pr-item-head">${esc((x.degree || "").toUpperCase())}${x.university ? " — " + esc(x.university) : ""}</div>
        <div class="pr-item-meta">${esc([x.faculty, x.edu_country, [x.year_from, x.year_to].filter(Boolean).join("–"), x.grade].filter(Boolean).join(" · "))}</div>
        ${x.edu_notes ? `<div class="pr-item-meta">${esc(x.edu_notes)}</div>` : ""}
      </div>`).join("")));
    }

    // internship
    const intern = state.internship;
    if (intern.intern_hospital || (intern.rotations || []).length) {
      blocks.push(sec("Internship", `<div class="pr-item">
        <div class="pr-item-head">${esc(intern.intern_hospital || "")}</div>
        <div class="pr-item-meta">${esc([[fmtMonth(intern.intern_from), fmtMonth(intern.intern_to)].filter(Boolean).join(" – "), intern.intern_university].filter(Boolean).join(" · "))}</div>
        ${(intern.rotations || []).length ? `<div class="pr-item-meta">Rotations: ${esc(intern.rotations.map((r) => r.dept ? r.dept + (r.weeks ? " (" + r.weeks + ")" : "") : "").filter(Boolean).join(", "))}</div>` : ""}
      </div>`));
    }

    // certificates
    const certs = (state.certificates.certificates || []).filter((c) => c.cert_name && c.cert_show !== false);
    if (certs.length) {
      blocks.push(sec("Certifications & Training", `<ul>${certs.map((c) => `<li>${esc(c.cert_name)}${c.cert_issuer ? " — " + esc(c.cert_issuer) : ""}${c.cert_date ? ", " + esc(fmtMonth(c.cert_date)) : ""}${c.cert_hours ? " (" + esc(c.cert_hours) + ")" : ""}</li>`).join("")}</ul>`));
    }

    // licensing
    const lic = state.licensing;
    const licRows = [];
    if (lic.syndicate === "member") licRows.push(`Egyptian Medical Syndicate${lic.syndicate_no ? " — No. " + lic.syndicate_no : ""}${lic.syndicate_year ? " (" + lic.syndicate_year + ")" : ""}`);
    if (lic.moh_license === "active") licRows.push(`MOH licence${lic.moh_no ? " — No. " + lic.moh_no : ""}${lic.moh_expiry ? ", valid to " + fmtMonth(lic.moh_expiry) : ""}`);
    (lic.other_licenses || []).forEach((l) => { if (l.lic_body) licRows.push(`${l.lic_body}${l.lic_no ? " — " + l.lic_no : ""}${l.lic_status ? " (" + l.lic_status + ")" : ""}`); });
    (lic.exams || []).forEach((x) => { if (x.exam) licRows.push(`${(EXAMS.find((e) => e.v === x.exam) || {}).l || x.exam}${x.exam_status ? " — " + x.exam_status : ""}${x.exam_score ? " (" + x.exam_score + ")" : ""}`); });
    (lic.memberships || []).forEach((m) => { if (m.society) licRows.push(`${m.society}${m.member_since ? " — since " + m.member_since : ""}`); });
    if (licRows.length) blocks.push(sec("Licensing & Memberships", `<ul>${licRows.map((r) => `<li>${esc(r)}</li>`).join("")}</ul>`));

    // skills
    const sk = state.skills;
    const skRows = [
      ["Clinical", sk.clinical], ["Procedures", sk.procedures_skill],
      ["Diagnostics", sk.diagnostics], ["Technical", sk.technical], ["Other", sk.soft]
    ].filter((r) => r[1] && r[1].length);
    if (skRows.length) blocks.push(sec("Skills", skRows.map((r) => kv(r[0], r[1].join(", "))).join("")));

    // languages
    const langs = (state.languages.languages || []).filter((l) => l.lang);
    if (langs.length) blocks.push(sec("Languages", `<ul>${langs.map((l) => `<li>${esc(l.lang)} — ${esc(LEVEL_EN[l.level] || "")}${l.cert ? " (" + esc(l.cert) + (l.score ? " " + esc(l.score) : "") + ")" : ""}</li>`).join("")}</ul>`));

    // research
    const res = (state.research.research || []).filter((r) => r.res_title);
    if (res.length) blocks.push(sec("Research & Publications", res.map((r) => `<div class="pr-item">
      <div class="pr-item-head">${esc(r.res_title)}</div>
      <div class="pr-item-meta">${esc([r.res_authors, r.res_venue, r.res_year, (r.res_type || "").toUpperCase(), r.res_doi].filter(Boolean).join(" · "))}</div>
    </div>`).join("")));

    // activities
    const acts = (state.activities.activities || []).filter((a) => a.act_title);
    if (acts.length) blocks.push(sec("Activities & Achievements", `<ul>${acts.map((a) => `<li>${esc(a.act_title)}${a.act_org ? " — " + esc(a.act_org) : ""}${a.act_to ? " (" + esc(a.act_to) + ")" : ""}${a.act_details ? ": " + esc(a.act_details) : ""}</li>`).join("")}</ul>`));

    // referees
    const refs = (state.referees.referees || []).filter((r) => r.ref_name);
    if (refs.length) blocks.push(sec("References", refs.map((r) => `<div class="pr-item">
      <div class="pr-item-head">${esc(r.ref_name)}${r.ref_title ? " — " + esc(r.ref_title) : ""}</div>
      <div class="pr-item-meta">${esc([r.ref_org, r.ref_email, r.ref_phone].filter(Boolean).join(" · "))}</div>
    </div>`).join("")));

    const photoHtml = p.photo ? `<img class="pr-photo" src="${p.photo}" alt="">` : "";
    const cvLang = state.goal.cv_lang || "en";
    printArea.setAttribute("dir", cvLang === "ar" ? "rtl" : "ltr");
    printArea.innerHTML = `<div class="pr-head">
      ${photoHtml}
      <h1>${esc(name)}</h1>
      ${role ? `<p class="pr-role">${esc(role)}</p>` : ""}
      <div class="pr-contact">${esc(contact)}</div>
    </div>
    ${blocks.join("")}
    <p class="pr-note">نسخة بيانات مُجمّعة من استمارة السيرة الذاتية — ${new Date().toLocaleDateString("ar-EG")}</p>`;
  }

  function buildText() {
    const p = state.personal, st = state.status;
    const L = [];
    const line = (s) => L.push(s);
    line("بيانات السيرة الذاتية");
    line("=====================");
    line("الاسم: " + (p.full_name_en || p.full_name_ar || "-"));
    line("التخصص: " + [st.specialty, st.subspecialty].filter(Boolean).join(" / "));
    line("موبايل: " + (p.phone || "-") + " | إيميل: " + (p.email || "-"));
    if (p.city || p.country) line("المكان: " + [p.city, p.country].filter(Boolean).join(", "));
    line("");
    S.sections.forEach((sec) => {
      if (sec.when && !sec.when(state)) return;
      const rows = [];
      sec.fields.forEach((f) => {
        if (f.when && !f.when(state, null)) return;
        const v = state[sec.id][f.id];
        if (f.type === "repeater") {
          (v || []).forEach((it, i) => {
            const parts = [];
            f.fields.forEach((sf) => {
              if (sf.when && !sf.when(state, it)) return;
              const sv = it[sf.id];
              if (!filled(sv)) return;
              const label = sf.type === "toggle" ? sf.label : sf.label + ": " + (Array.isArray(sv) ? sv.join(", ") : sv);
              parts.push(label);
            });
            if (parts.length) rows.push(`  ${i + 1}) ` + parts.join(" | "));
          });
        } else if (f.type === "chips" || f.type === "tags") {
          if ((v || []).length) rows.push(`${f.label}: ${v.join(", ")}`);
        } else if (f.type === "radio" || f.type === "select") {
          if (v) {
            const o = (f.opts || []).find((x) => x.v === v);
            rows.push(`${f.label}: ${o ? o.l : v}`);
          }
        } else if (f.type === "toggle") {
          if (v) rows.push(f.label);
        } else if (f.type !== "photo" && f.type !== "action" && filled(v)) {
          rows.push(`${f.label}: ${v}`);
        }
      });
      if (rows.length) {
        line("## " + sec.title);
        rows.forEach(line);
        line("");
      }
    });
    return L.join("\n");
  }

  /* ---------------- boot ---------------- */
  function boot() {
    initTheme();
    const draft = loadDraft();
    state = draft ? ensureShape(draft) : blankState();
    renderNav();
    renderForm();
    markActiveNav();

    if (draft && lastSaved) {
      banner.hidden = false;
      $("#restoreWhen").textContent = "آخر حفظ: " + new Date(lastSaved).toLocaleString("ar-EG");
      $("#restoreYes").hidden = true;
      $("#restoreNo").textContent = "ابدأ من جديد";
    }
    $("#restoreNo").addEventListener("click", () => {
      if (!window.confirm("ده هيمسح المسودة المحفوظة. متأكد؟")) return;
      try { localStorage.removeItem(STORE_KEY); } catch (e) {}
      state = blankState();
      banner.hidden = true;
      renderForm();
      renderNav();
      window.scrollTo({ top: 0, behavior: "smooth" });
      toast("بدأنا من جديد");
    });
    if (lastSaved) $("#saveState").textContent = "اتحفظ " + timeShort(new Date(lastSaved));
  }

  formRoot.addEventListener("submit", (e) => e.preventDefault());
  let booted = false;
  function bootOnce() { if (booted) return; booted = true; boot(); }
  document.addEventListener("DOMContentLoaded", bootOnce);
  if (document.readyState !== "loading") bootOnce();
})();
