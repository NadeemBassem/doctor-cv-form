/* =========================================================
   استمارة السيرة الذاتية — المنطق (نسخة الخطوات)
   ========================================================= */
(function () {
  "use strict";

  const STORE_KEY = "cv-intake-v1";
  const THEME_KEY = "cv-intake-theme";
  const S = window.SCHEMA;

  const STEPS = [
    { id: "goal", title: "هدف السيرة الذاتية", sub: "خطوة واحدة بتحدد شكل الشغل كله.", sections: ["goal"] },
    { id: "personal", title: "بياناتك", sub: "الاسم ووسايل التواصل — زي ما هتظهر في أول السيرة.", sections: ["personal"] },
    { id: "status", title: "وضعك المهني", sub: "عشان أعرف أبدأ سيرتك من فين.", sections: ["status"] },
    { id: "education", title: "التعليم والامتياز", sub: "الدرجة وسنة التخرج، وسنة الامتياز لو عدّيتها.", sections: ["education", "internship"] },
    { id: "experience", title: "الخبرة العملية", sub: "الوظايف والتدريبات، من الأحدث للأقدم.", sections: ["experience"] },
    { id: "certificates", title: "الشهادات والتدريبات", sub: "كل شهادة كارت لوحده — ورتّبهم من الأهم.", sections: ["certificates"] },
    { id: "licensing", title: "الترخيص والامتحانات", sub: "النقابة والترخيص والامتحانات المطلوبة.", sections: ["licensing"] },
    { id: "skills", title: "المهارات واللغات", sub: "اللي بتعمله بثقة، ومستوى كل لغة.", sections: ["skills", "languages"] },
    { id: "research", title: "الأبحاث والأنشطة", sub: "أبحاث، تدريس، تدقيق، تطوع، وجوايز.", sections: ["research", "activities"] },
    { id: "closing", title: "اللمسات الأخيرة", sub: "ملخص قصير عنك، مراجع، وأي ملاحظة ليّا.", sections: ["summary", "referees", "notes"] }
  ];

  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));

  const formRoot = $("#formRoot");
  const wizard = $("#wizard");
  const introScreen = $("#introScreen");
  const finishScreen = $("#finish");
  const toastEl = $("#toast");
  const banner = $("#restoreBanner");
  const printArea = $("#printArea");
  const bottomBar = $("#bottomBar");

  let state = {};
  let stepIndex = -1;          // -1 = intro, 0..n-1 = steps, n = finish
  let promoAfterSend = false;  // قسم الخدمات بيظهر بعد الإرسال بس (أو في آخر خطوة)
  let warnedStep = -1;         // step index whose warning is already showing
  let saveTimer = null;
  let lastSaved = null;
  const collapsed = new Set();

  const AR_NUM = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"];
  function arNum(n) { return String(n).split("").map((d) => AR_NUM[+d] || d).join(""); }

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
    if (!t) t = window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
    applyTheme(t);
  }
  $("#themeBtn").addEventListener("click", () => {
    applyTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark");
  });

  /* ---------------- state ---------------- */
  function blankItem(rep) {
    const o = {};
    rep.fields.forEach((f) => {
      if (f.type === "chips" || f.type === "tags") o[f.id] = [];
      else if (f.type === "toggle") o[f.id] = f.id === "cert_show";
      else o[f.id] = "";
    });
    return o;
  }
  function blankState() {
    const st = {};
    S.sections.forEach((sec) => {
      const o = {};
      sec.fields.forEach((f) => {
        if (f.type === "repeater") {
          o[f.id] = [];
          const n = f.defaultItems || 0;
          for (let i = 0; i < n; i++) o[f.id].push(blankItem(f));
        } else if (f.type === "chips" || f.type === "tags") o[f.id] = [];
        else if (f.type === "toggle") o[f.id] = f.id === "cert_show";
        else o[f.id] = "";
      });
      st[sec.id] = o;
    });
    return st;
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
              const isArr = sf.type === "chips" || sf.type === "tags";
              if (it[sf.id] === undefined || (isArr && !Array.isArray(it[sf.id]))) {
                it[sf.id] = isArr ? [] : sf.type === "toggle" ? false : "";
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
      return parsed;
    } catch (e) { return null; }
  }
  function save(immediate) {
    clearTimeout(saveTimer);
    const doIt = () => {
      lastSaved = new Date();
      try {
        localStorage.setItem(STORE_KEY, JSON.stringify({ savedAt: lastSaved.toISOString(), step: stepIndex, data: state }));
        refreshWarnBar();
        $("#saveState").textContent = "اتحفظ " + timeShort(lastSaved);
      } catch (e) {
        $("#saveState").textContent = "مساحة الجهاز مليانة";
      }
    };
    if (immediate) doIt();
    else saveTimer = setTimeout(doIt, 500);
  }
  function timeShort(d) { return d.toLocaleTimeString("ar-EG", { hour: "numeric", minute: "2-digit" }); }

  /* ---------------- helpers ---------------- */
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
  function sectionById(id) { return S.sections.find((s) => s.id === id); }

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
              field: sf, secId: sec.id, idx: i, repId: f.id
            });
          });
        });
      } else if (f.req) {
        checks.push({ ok: filled(state[sec.id][f.id]), label: f.label, field: f, secId: sec.id });
      }
    });
    return checks;
  }
  function stepChecks(step) {
    let out = [];
    step.sections.forEach((sid) => {
      const sec = sectionById(sid);
      if (sec) out = out.concat(sectionChecks(sec));
    });
    return out;
  }
  function overallProgress() {
    let total = 0, done = 0;
    STEPS.forEach((st) => {
      stepChecks(st).forEach((c) => { total++; if (c.ok) done++; });
    });
    return { total, done, pct: total ? Math.round((done / total) * 100) : 0 };
  }

  /* ---------------- field rendering ---------------- */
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
        const type = f.type === "text" || f.type === "year" ? "text" : f.type;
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
            <div class="photo-prev">${value ? `<img src="${value}" alt="صورة">` : `<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="9" r="3.4"/><path d="M5 19.5c1.6-3.4 4-5 7-5s5.4 1.6 7 5"/></svg>`}</div>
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
          <span class="rep-rank">${arNum(i + 1)}</span>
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

  function sectionHtml(sec) {
    if (sec.when && !sec.when(state)) return "";
    const body = sec.fields
      .filter((f) => !f.when || f.when(state, null))
      .map((f) => (f.type === "repeater" ? repeaterHtml(sec.id, f) : fieldHtml(sec.id, f, null, null, null)))
      .join("");
    return `<section class="card" id="sec-${sec.id}">
      <div class="fields">${body}</div>
    </section>`;
  }

  /* ---------------- wizard ---------------- */
  function renderStep() {
    const step = STEPS[stepIndex];
    if (!step) return;

    $("#stepCount").textContent = "خطوة " + arNum(stepIndex + 1) + " من " + arNum(STEPS.length);
    const left = STEPS.length - stepIndex - 1;
    $("#stepLeft").textContent = left > 0 ? "فاضل " + arNum(left) + " خطوات" : "آخر خطوة";
    $("#stepTitle").textContent = step.title;
    $("#stepSub").textContent = step.sub;
    $("#stepFill").style.width = Math.round(((stepIndex + 1) / STEPS.length) * 100) + "%";
    $("#bbStep").textContent = "خطوة " + arNum(stepIndex + 1) + " من " + arNum(STEPS.length);
    $("#bbFill").style.width = Math.round(((stepIndex + 1) / STEPS.length) * 100) + "%";

    formRoot.innerHTML = step.sections.map((sid) => {
      const sec = sectionById(sid);
      return sec ? sectionHtml(sec) : "";
    }).join("");

    formRoot.classList.remove("step-enter");
    void formRoot.offsetWidth;
    formRoot.classList.add("step-enter");

    $("#prevBtn").innerHTML = stepIndex === 0
      ? '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M10 6l6 6-6 6"/></svg> البداية'
      : '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M10 6l6 6-6 6"/></svg> السابق';
    setNextLabel("التالي");

    hideWarnBar();
    if (warnedStep === stepIndex) markMissing();
    updateTopProgress();
  }

  function setNextLabel(txt) {
    $("#nextBtn").innerHTML = esc(txt) + ' <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M14 6l-6 6 6 6"/></svg>';
  }

  function updateTopProgress() {
    const p = overallProgress();
    $("#progressLine").style.width = p.pct + "%";
  }

  /* قسم خدمات الجرافيك والميديا: آخر خطوة + شاشة التأكيد بس */
  function updatePromo() {
    const promo = $("#promo");
    if (!promo) return;
    promo.hidden = !(promoAfterSend || stepIndex === STEPS.length - 1);
  }

  function showIntro() {
    stepIndex = -1;
    promoAfterSend = false;
    updatePromo();
    introScreen.hidden = false;
    wizard.hidden = true;
    finishScreen.hidden = true;
    bottomBar.classList.remove("show");
    bottomBar.classList.remove("is-finish");
    window.scrollTo({ top: 0, behavior: "instant" in window ? "instant" : "auto" });
  }

  function showStep(i) {
    stepIndex = Math.max(0, Math.min(STEPS.length - 1, i));
    introScreen.hidden = true;
    wizard.hidden = false;
    finishScreen.hidden = true;
    renderStep();
    updatePromo();
    bottomBar.classList.add("show");
    bottomBar.classList.remove("is-finish");
    window.scrollTo({ top: 0, behavior: "smooth" });
    save(true);
  }

  function showFinish() {
    stepIndex = STEPS.length;
    introScreen.hidden = true;
    wizard.hidden = true;
    finishScreen.hidden = false;
    bottomBar.classList.add("show");
    bottomBar.classList.add("is-finish");
    $("#bbStep").textContent = "المراجعة";
    $("#bbFill").style.width = "100%";
    $("#prevBtn").innerHTML = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M10 6l6 6-6 6"/></svg> السابق';
    setNextLabel("ابعت بياناتي");
    promoAfterSend = false;
    updatePromo();
    renderRecap();
    renderChecklist();
    $("#sendBox").hidden = false;
    $("#sentPanel").hidden = true;
    window.scrollTo({ top: 0, behavior: "smooth" });
    save(true);
  }

  /* ---------------- validation ---------------- */
  function markMissing() {
    const step = STEPS[stepIndex];
    const missing = stepChecks(step).filter((c) => !c.ok);
    $$(".field.missing", formRoot).forEach((el) => el.classList.remove("missing"));
    missing.forEach((c) => {
      let sel;
      if (c.repId) sel = `.rep-card[data-card="${c.idx}"] .field[data-fid="${c.field.id}"]`;
      else sel = `.field[data-fid="${c.field.id}"]`;
      const el = $(sel, formRoot);
      if (el) el.classList.add("missing");
    });
    return missing;
  }

  function hideWarnBar() {
    $("#warnBox").hidden = true;
    document.body.classList.remove("has-warn");
  }

  function showWarnBar(missing) {
    const all = stepChecks(STEPS[stepIndex]);
    const done = all.filter((c) => c.ok).length;
    const pct = all.length ? Math.round((done / all.length) * 100) : 100;
    $("#warnPct").textContent = arNum(pct) + "٪";
    $("#warnFill").style.width = pct + "%";
    const labels = missing.map((m) => m.label);
    const shown = labels.slice(0, 4).join("، ");
    const more = labels.length > 4 ? " و" + arNum(labels.length - 4) + " حاجة تانية" : "";
    $("#warnList").textContent = "ناقص: " + shown + more;
    $("#warnBox").hidden = false;
    document.body.classList.add("has-warn");
  }

  // يتنادى مع أي تعديل: يحدّث البار لو ظاهر، ويشيله أول ما الجزء يكتمل
  function refreshWarnBar() {
    if (warnedStep !== stepIndex) return;
    const missing = stepChecks(STEPS[stepIndex]).filter((c) => !c.ok);
    if (!missing.length) {
      warnedStep = -1;
      hideWarnBar();
      setNextLabel("التالي");
      $$(".field.missing", formRoot).forEach((el) => el.classList.remove("missing"));
      return;
    }
    showWarnBar(missing);
  }

  function goNext() {
    if (stepIndex === STEPS.length - 1) { showFinish(); return; }
    if (stepIndex < 0) { showStep(0); return; }
    const missing = stepChecks(STEPS[stepIndex]).filter((c) => !c.ok);
    if (missing.length && warnedStep !== stepIndex) {
      warnedStep = stepIndex;
      markMissing();
      showWarnBar(missing);
      setNextLabel("تمام، كمّل");
      return;
    }
    warnedStep = -1;
    showStep(stepIndex + 1);
  }

  function goPrev() {
    if (stepIndex === STEPS.length) { showStep(STEPS.length - 1); return; }
    if (stepIndex <= 0) { showIntro(); return; }
    showStep(stepIndex - 1);
  }

  /* ---------------- events: fields ---------------- */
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

  formRoot.addEventListener("submit", (e) => e.preventDefault());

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
    updateTopProgress();
    refreshWarnBar();
    const fieldEl = el.closest(".field");
    if (fieldEl && el.value.trim() !== "") fieldEl.classList.remove("missing");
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
      rerenderSection(t.sec);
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
      rerenderSection(t.sec);
      return;
    }
    if (el.dataset.photo) { handlePhoto(el, t); return; }
    if (el.type === "date" || el.type === "month") {
      setValue(t.sec, t.fid, t.idx, t.rep, el.value);
      save();
      updateTopProgress();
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
      rerenderSection(t.sec);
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
    if (el.dataset.action === "summary") { generateSummary(); return; }
    if (el.dataset.repAct) handleRepAction(el, t);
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
    const sec = sectionById(secId);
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
    const sec = sectionById(secId);
    const node = document.getElementById("sec-" + secId);
    if (!sec) return;
    if (!node) { renderStep(); return; }
    const fresh = document.createElement("section");
    fresh.className = "card";
    fresh.id = "sec-" + secId;
    fresh.innerHTML = `<div class="fields">${sec.fields
      .filter((f) => !f.when || f.when(state, null))
      .map((f) => (f.type === "repeater" ? repeaterHtml(sec.id, f) : fieldHtml(sec.id, f, null, null, null)))
      .join("")}</div>`;
    node.replaceWith(fresh);
    if (focusFid) {
      const box = $(`#sec-${secId} [data-taginput][data-fid="${focusFid}"]`);
      if (box) box.focus();
    }
    if (warnedStep === stepIndex) { markMissing(); refreshWarnBar(); }
    updateTopProgress();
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
        state[t.sec][t.fid] = c.toDataURL("image/jpeg", 0.82);
        save(true);
        rerenderSection(t.sec);
        toast("الصورة اتحفظت");
      };
      img.onerror = () => toast("مش قادر أقرأ الصورة دي");
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  }

  /* ---------------- summary ---------------- */
  function generateSummary() {
    const p = state.personal, st = state.status, g = state.goal;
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
    parts.push(`${stage} ${st.specialty ? "في " + st.specialty : ""}${years ? "، " + years : ""}.`.replace(/\s+/g, " ").trim());
    if (skills) parts.push(`خبرة عملية في ${skills}.`);
    if (procs) parts.push(`إجراءات منها ${procs}.`);
    if (certs) parts.push(`حاصل على ${certs} شهادة وتدريب معتمد.`);
    if (markets.length) parts.push(`مهتم بالعمل في ${markets.slice(0, 3).join(" و ")}.`);

    state.summary.summary_text = parts.join(" ");
    save(true);
    rerenderSection("summary");
    toast("دي مسودة مني — عدّلها بكلامك");
  }

  /* ---------------- finish screen ---------------- */
  function renderRecap() {
    const p = state.personal, st = state.status;
    const name = p.full_name_en || p.full_name_ar || "من غير اسم";
    const spec = [st.specialty, st.subspecialty].filter(Boolean).join(" / ") || "التخصص لسه فاضي";
    const certs = (state.certificates.certificates || []).filter((c) => c.cert_name).length;
    const exps = (state.experience.experience || []).filter((x) => x.role_en || x.org_en).length;
    const res = (state.research.research || []).filter((r) => r.res_title).length;
    const langs = (state.languages.languages || []).filter((l) => l.lang).length;
    const prog = overallProgress();
    const bits = [];
    if (certs) bits.push(arNum(certs) + " شهادة");
    if (exps) bits.push(arNum(exps) + " خبرة");
    if (res) bits.push(arNum(res) + " بحث");
    if (langs) bits.push(arNum(langs) + " لغة");

    $("#recap").innerHTML = `
      <div class="recap-main">
        <strong>${esc(name)}</strong>
        <span>${esc(spec)}</span>
      </div>
      <div class="recap-meta">
        ${bits.length ? `<span>${esc(bits.join(" · "))}</span>` : "<span>لسه مفيش تفاصيل كتير</span>"}
        <span class="recap-pct">${arNum(prog.pct)}٪ من البيانات الأساسية</span>
      </div>`;
  }

  function renderChecklist() {
    const el = $("#checklist");
    const items = STEPS.map((step) => {
      const ch = stepChecks(step);
      if (!ch.length) return "";
      const missing = ch.filter((c) => !c.ok);
      return `<div class="check-item ${missing.length ? "" : "ok"}">
        <span class="ci-dot">${missing.length ? "" : "✓"}</span>
        <span>${esc(step.title)}</span>
        <span class="ci-note">${missing.length
          ? "ناقص: " + esc(missing.slice(0, 2).map((m) => m.label).join("، ")) + (missing.length > 2 ? " +" + arNum(missing.length - 2) : "")
          : "كمّل"}</span>
      </div>`;
    }).join("");
    el.innerHTML = items;
  }

  /* ---------------- export / send ---------------- */
  function buildExport() {
    return {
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
  }

  /* ---------------- إرسال البيانات للشيت ---------------- */
  const PENDING_KEY = "cv-intake-pending";

  function optLabel(col, v) {
    if (!col || !col.opts) return v;
    const hit = col.opts.find((o) => o[0] === v);
    return hit ? hit[1] : v;
  }

  function cellValue(col, v) {
    if (v === true) return "أيوه";
    if (v === false || v == null) return "";
    if (Array.isArray(v)) return v.join("، ");
    const s = String(v).trim();
    if (!s) return "";
    return col.rep ? s : optLabel(col, s);
  }

  function flattenValues() {
    const cols = window.SHEET_COLS || [];
    return cols.map((col) => {
      const sec = state[col.sec] || {};
      if (col.rep) {
        const items = Array.isArray(sec[col.id]) ? sec[col.id] : [];
        return items.map((it) => col.subs.map((sf) => {
          const val = cellValue({ opts: null }, it[sf.k]);
          return val ? sf.label + ": " + val : "";
        }).filter(Boolean).join(" · ")).filter(Boolean).join(" | ");
      }
      return cellValue(col, sec[col.id]);
    });
  }

  function pendingGet() {
    try { return JSON.parse(localStorage.getItem(PENDING_KEY) || "null"); } catch (e) { return null; }
  }
  function pendingSet(v) {
    try { if (v) localStorage.setItem(PENDING_KEY, JSON.stringify(v)); else localStorage.removeItem(PENDING_KEY); } catch (e) {}
  }

  function endpoint() {
    return (window.CV_ENDPOINT || "").trim();
  }

  async function postRequest(values, data) {
    const url = endpoint();
    if (!url) throw new Error("no-endpoint");
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ form: "doctor-cv", values: values, data: data })
    });
    const txt = await res.text();
    let json = null;
    try { json = JSON.parse(txt); } catch (e) {}
    if (!json || !json.ok || !json.ref) throw new Error("bad-response");
    return json.ref;
  }

  function setSendState(kind, ref) {
    promoAfterSend = kind === "sent";
    updatePromo();
    $("#sendBox").hidden = kind !== "idle";
    $("#sentPanel").hidden = kind === "idle";
    $("#failPanel").hidden = kind !== "fail";
    if (kind === "sent") {
      $("#sentTitle").textContent = "وصلتني بياناتك — شكراً يا دكتور";
      $("#sentRef").textContent = ref || "";
      $("#sentRefWrap").hidden = !ref;
    }
    if (kind === "fail") {
      $("#failBody").textContent = "البيانات محفوظة عندك على الجهاز ومش هتضيع. جرّب تاني بعد شوية — أو نزّل نسخة PDF وابعتلي هي.";
    }
  }

  async function sendData() {
    const btn = $("#sendBtn");
    const values = flattenValues();
    const data = buildExport();
    btn.disabled = true;
    btn.classList.add("busy");
    $("#sendHint").textContent = "بنسجّل بياناتك…";
    try {
      const ref = await postRequest(values, data);
      pendingSet(null);
      setSendState("sent", ref);
      try { localStorage.setItem("cv-intake-ref", ref); } catch (e) {}
      $("#sentPanel").scrollIntoView({ behavior: "smooth", block: "center" });
    } catch (err) {
      pendingSet({ at: new Date().toISOString(), values: values, data: data });
      setSendState("fail");
      $("#failPanel").scrollIntoView({ behavior: "smooth", block: "center" });
    } finally {
      btn.disabled = false;
      btn.classList.remove("busy");
      $("#sendHint").textContent = "بمجرد ما تدوس، البيانات بتوصلني على طول.";
    }
  }

  function buildDataSheetHtml() {
    const cols = window.SHEET_COLS || [];
    const vals = flattenValues();
    let html = '<div style="font-family:Cairo,Arial,sans-serif;direction:rtl;padding:18px 20px;color:#1b1b16">';
    html += '<h1 style="font-size:19px;margin:0 0 4px">بيانات السيرة الذاتية</h1>';
    const nm = (state.personal && (state.personal.full_name_ar || state.personal.full_name_en)) || "";
    html += '<p style="font-size:12px;margin:0 0 14px;color:#5c5c50">' + (nm ? nm + " — " : "") + new Date().toLocaleDateString("ar-EG") + '</p>';
    let curSec = null;
    cols.forEach((col, i) => {
      const v = vals[i];
      if (!v) return;
      if (col.secTitle !== curSec) {
        curSec = col.secTitle;
        html += '<h2 style="font-size:13px;margin:14px 0 6px;border-bottom:1px solid #d8d8cc;padding-bottom:4px">' + curSec + '</h2>';
      }
      const label = col.rep ? (col.item || col.id) : col.label;
      html += '<div style="font-size:11.5px;line-height:1.65;margin:0 0 5px"><b>' + label + ':</b> ' + String(v).replace(/&/g, "&amp;").replace(/</g, "&lt;") + '</div>';
    });
    html += '<p style="margin-top:16px;font-size:10px;color:#7a7a6e">— م. نديم عبود</p></div>';
    return html;
  }

  function downloadPdf() {
    const html = buildDataSheetHtml();
    if (!window.html2pdf) {
      const w = window.open("", "_blank");
      if (w) { w.document.write(html); w.document.close(); setTimeout(() => w.print(), 400); }
      return;
    }
    const box = document.createElement("div");
    box.innerHTML = html;
    box.style.position = "fixed";
    box.style.left = "-10000px";
    box.style.top = "0";
    box.style.width = "760px";
    box.style.background = "#fff";
    document.body.appendChild(box);
    const nm = (state.personal && (state.personal.full_name_en || state.personal.full_name_ar)) || "بياناتي";
    window.html2pdf().set({
      margin: [8, 8, 8, 8],
      filename: "بيانات السيرة — " + nm + ".pdf",
      image: { type: "jpeg", quality: 0.96 },
      html2canvas: { scale: 2, useCORS: true, backgroundColor: "#ffffff" },
      jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
      pagebreak: { mode: ["css", "legacy"] }
    }).from(box).save().then(() => box.remove()).catch(() => box.remove());
  }

  async function retryPending(silent) {
    const p = pendingGet();
    if (!p) return false;
    try {
      const ref = await postRequest(p.values, p.data);
      pendingSet(null);
      try { localStorage.setItem("cv-intake-ref", ref); } catch (e) {}
      setSendState("sent", ref);
      toast("وصلت البيانات — رقم الطلب " + ref);
      return true;
    } catch (e) {
      if (!silent) toast("لسه مفيش نت — البيانات محفوظة، جرّب تاني");
      return false;
    }
  }

  // لو فيه طلب ماتوصلش قبل كده، جرّب تلقائيًا أول ما الصفحة تفتح
  setTimeout(() => { if (pendingGet()) retryPending(true); }, 2500);

  /* ---------------- print sheet ---------------- */
  const LEVEL_EN = { native: "Native", fluent: "Fluent", advanced: "Advanced", upper: "Upper-Intermediate", intermediate: "Intermediate", basic: "Basic" };
  const MONTHS_EN = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  function fmtMonth(v) {
    if (!v) return "";
    const m = /^(\d{4})-(\d{2})$/.exec(String(v));
    if (!m) return String(v);
    return (MONTHS_EN[parseInt(m[2], 10) - 1] || m[2]) + " " + m[1];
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

    if (state.summary.summary_text) blocks.push(sec("Professional Summary", `<p class="pr-row">${esc(state.summary.summary_text)}</p>`));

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

    const edus = (state.education.education || []).filter((x) => x.university || x.degree);
    if (edus.length) {
      blocks.push(sec("Education", edus.map((x) => `<div class="pr-item">
        <div class="pr-item-head">${esc((x.degree || "").toUpperCase())}${x.university ? " — " + esc(x.university) : ""}</div>
        <div class="pr-item-meta">${esc([x.faculty, x.edu_country, [x.year_from, x.year_to].filter(Boolean).join("–"), x.grade].filter(Boolean).join(" · "))}</div>
        ${x.edu_notes ? `<div class="pr-item-meta">${esc(x.edu_notes)}</div>` : ""}
      </div>`).join("")));
    }

    const intern = state.internship;
    if (intern.intern_hospital || (intern.rotations || []).length) {
      blocks.push(sec("Internship", `<div class="pr-item">
        <div class="pr-item-head">${esc(intern.intern_hospital || "")}</div>
        <div class="pr-item-meta">${esc([[fmtMonth(intern.intern_from), fmtMonth(intern.intern_to)].filter(Boolean).join(" – "), intern.intern_university].filter(Boolean).join(" · "))}</div>
        ${(intern.rotations || []).length ? `<div class="pr-item-meta">Rotations: ${esc(intern.rotations.map((r) => r.dept ? r.dept + (r.weeks ? " (" + r.weeks + ")" : "") : "").filter(Boolean).join(", "))}</div>` : ""}
      </div>`));
    }

    const certs = (state.certificates.certificates || []).filter((c) => c.cert_name && c.cert_show !== false);
    if (certs.length) {
      blocks.push(sec("Certifications & Training", `<ul>${certs.map((c) => `<li>${esc(c.cert_name)}${c.cert_issuer ? " — " + esc(c.cert_issuer) : ""}${c.cert_date ? ", " + esc(fmtMonth(c.cert_date)) : ""}${c.cert_hours ? " (" + esc(c.cert_hours) + ")" : ""}</li>`).join("")}</ul>`));
    }

    const lic = state.licensing;
    const licRows = [];
    if (lic.syndicate === "member") licRows.push(`Egyptian Medical Syndicate${lic.syndicate_no ? " — No. " + lic.syndicate_no : ""}${lic.syndicate_year ? " (" + lic.syndicate_year + ")" : ""}`);
    if (lic.moh_license === "active") licRows.push(`MOH licence${lic.moh_no ? " — No. " + lic.moh_no : ""}${lic.moh_expiry ? ", valid to " + fmtMonth(lic.moh_expiry) : ""}`);
    (lic.other_licenses || []).forEach((l) => { if (l.lic_body) licRows.push(`${l.lic_body}${l.lic_no ? " — " + l.lic_no : ""}${l.lic_status ? " (" + l.lic_status + ")" : ""}`); });
    (lic.exams || []).forEach((x) => { if (x.exam) licRows.push(`${(EXAMS.find((e) => e.v === x.exam) || {}).l || x.exam}${x.exam_status ? " — " + x.exam_status : ""}${x.exam_score ? " (" + x.exam_score + ")" : ""}`); });
    (lic.memberships || []).forEach((m) => { if (m.society) licRows.push(`${m.society}${m.member_since ? " — since " + m.member_since : ""}`); });
    if (licRows.length) blocks.push(sec("Licensing & Memberships", `<ul>${licRows.map((r) => `<li>${esc(r)}</li>`).join("")}</ul>`));

    const sk = state.skills;
    const skRows = [["Clinical", sk.clinical], ["Procedures", sk.procedures_skill], ["Diagnostics", sk.diagnostics], ["Technical", sk.technical], ["Other", sk.soft]].filter((r) => r[1] && r[1].length);
    if (skRows.length) blocks.push(sec("Skills", skRows.map((r) => kv(r[0], r[1].join(", "))).join("")));

    const langs = (state.languages.languages || []).filter((l) => l.lang);
    if (langs.length) blocks.push(sec("Languages", `<ul>${langs.map((l) => `<li>${esc(l.lang)} — ${esc(LEVEL_EN[l.level] || "")}${l.cert ? " (" + esc(l.cert) + (l.score ? " " + esc(l.score) : "") + ")" : ""}</li>`).join("")}</ul>`));

    const res = (state.research.research || []).filter((r) => r.res_title);
    if (res.length) blocks.push(sec("Research & Publications", res.map((r) => `<div class="pr-item">
      <div class="pr-item-head">${esc(r.res_title)}</div>
      <div class="pr-item-meta">${esc([r.res_authors, r.res_venue, r.res_year, (r.res_type || "").toUpperCase(), r.res_doi].filter(Boolean).join(" · "))}</div>
    </div>`).join("")));

    const acts = (state.activities.activities || []).filter((a) => a.act_title);
    if (acts.length) blocks.push(sec("Activities & Achievements", `<ul>${acts.map((a) => `<li>${esc(a.act_title)}${a.act_org ? " — " + esc(a.act_org) : ""}${a.act_to ? " (" + esc(a.act_to) + ")" : ""}${a.act_details ? ": " + esc(a.act_details) : ""}</li>`).join("")}</ul>`));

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
              parts.push(sf.type === "toggle" ? sf.label : sf.label + ": " + (Array.isArray(sv) ? sv.join(", ") : sv));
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
      if (rows.length) { line("## " + sec.title); rows.forEach(line); line(""); }
    });
    return L.join("\n");
  }

  /* ---------------- toast ---------------- */
  let toastTimer = null;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2600);
  }

  /* ---------------- wire up ---------------- */
  $("#startBtn").addEventListener("click", () => showStep(0));
  $("#nextBtn").addEventListener("click", () => {
    if (stepIndex === STEPS.length) { $("#sendBtn").click(); return; }
    goNext();
  });
  $("#prevBtn").addEventListener("click", goPrev);
  $("#sendBtn").addEventListener("click", sendData);
  $("#sentAgain").addEventListener("click", () => setSendState("idle"));
  const retryBtn = $("#retryBtn");
  if (retryBtn) retryBtn.addEventListener("click", () => retryPending(false));
  const pdfBtn = $("#pdfBtn"), pdfBtn2 = $("#pdfBtn2");
  if (pdfBtn) pdfBtn.addEventListener("click", downloadPdf);
  if (pdfBtn2) pdfBtn2.addEventListener("click", downloadPdf);

  $("#exportJson").addEventListener("click", () => { download(); toast("ملف بياناتك اتحمّل — ابعتهولي"); });
  $("#printBtn").addEventListener("click", () => { buildPrint(); setTimeout(() => window.print(), 120); });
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
        if (stepIndex >= 0 && stepIndex < STEPS.length) renderStep(); else if (stepIndex === STEPS.length) { renderRecap(); renderChecklist(); }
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
    warnedStep = -1;
    showStep(0);
    toast("اتمسح — بدأنا من جديد");
  });

  $("#restoreNo").addEventListener("click", () => {
    if (!window.confirm("ده هيمسح المسودة المحفوظة. متأكد؟")) return;
    try { localStorage.removeItem(STORE_KEY); } catch (e) {}
    state = blankState();
    banner.hidden = true;
    warnedStep = -1;
    showStep(0);
    toast("بدأنا من جديد");
  });

  /* ---------------- boot ---------------- */
  function boot() {
    initTheme();
    const draft = loadDraft();
    state = draft && draft.data ? ensureShape(draft.data) : blankState();

    if (draft && lastSaved) {
      banner.hidden = false;
      $("#restoreWhen").textContent = "آخر حفظ: " + new Date(lastSaved).toLocaleString("ar-EG");
      $("#saveState").textContent = "اتحفظ " + timeShort(new Date(lastSaved));
    }
    showIntro();
    updateTopProgress();

    // يكمّل من الخطوة اللي وقف عندها لو المسودة فيها شغل
    if (draft && draft.data && (draft.data.personal.full_name_en || draft.data.personal.phone || draft.data.goal.goal_type)) {
      const target = Math.min(Math.max(draft.step == null ? 0 : draft.step, 0), STEPS.length - 1);
      if (target > 0) showStep(target);
    }
  }

  let booted = false;
  function bootOnce() { if (booted) return; booted = true; boot(); }
  document.addEventListener("DOMContentLoaded", bootOnce);
  if (document.readyState !== "loading") bootOnce();
})();
