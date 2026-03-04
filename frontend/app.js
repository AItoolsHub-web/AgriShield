// AgriShield Vanilla JS (shared across pages)

const API_BASE = ""; // same origin (served by TS backend)

function $(sel){ return document.querySelector(sel); }
function $$ (sel){ return Array.from(document.querySelectorAll(sel)); }

function getErrorMessage(err, fallback = "Unexpected error") {
  if (err instanceof Error && err.message) return err.message;
  if (typeof err === "string" && err.trim()) return err;
  return fallback;
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function isFiniteNumber(v) {
  return typeof v === "number" && Number.isFinite(v);
}

function setActiveNav() {
  const page = document.body.getAttribute("data-page");
  $$(".navlinks a").forEach(a => {
    if (a.dataset.page === page) a.classList.add("active");
  });
}

function toast(msg, type="info") {
  const el = $("#toast");
  if (!el) return alert(msg);
  el.textContent = msg;
  el.style.borderColor = type === "error" ? "rgba(255,106,168,.5)" : "rgba(83,255,165,.35)";
  el.classList.add("show");
  clearTimeout(window.__toastTimer);
  window.__toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
}

function getToken() {
  return localStorage.getItem("agrishield_token") || "";
}
function setToken(t) {
  localStorage.setItem("agrishield_token", t);
}

async function api(path, { method="GET", body=null, auth=true } = {}) {
  const headers = {};
  if (body !== null) headers["Content-Type"] = "application/json";
  if (auth) {
    const t = getToken();
    if (t) headers["Authorization"] = "Bearer " + t;
  }

  const res = await fetch(API_BASE + path, {
    method,
    headers,
    body: body !== null ? JSON.stringify(body) : null
  });
  const contentType = res.headers.get("content-type") || "";
  const isJson = contentType.includes("application/json");
  let data = null;
  if (isJson) {
    try {
      data = await res.json();
    } catch {
      data = {};
    }
  } else {
    data = await res.text();
  }

  if (!res.ok) {
    const msg =
      (data && typeof data === "object" && data.message)
        ? String(data.message)
        : (typeof data === "string" && data.trim())
          ? data.trim()
          : ("Request failed: " + res.status);

    if (auth && res.status === 401) {
      localStorage.removeItem("agrishield_token");
      if (!window.location.pathname.endsWith("/login.html")) {
        setTimeout(() => (window.location.href = "/login.html"), 300);
      }
    }

    throw new Error(msg);
  }
  return data;
}

function renderFieldOptions(selectEl, fields, emptyLabel = "No fields available") {
  if (!selectEl) return;

  selectEl.innerHTML = "";

  if (!fields.length) {
    const option = document.createElement("option");
    option.value = "";
    option.textContent = emptyLabel;
    selectEl.appendChild(option);
    selectEl.disabled = true;
    return;
  }

  for (const field of fields) {
    const option = document.createElement("option");
    option.value = String(field.id);
    option.textContent = String(field.name || `Field ${field.id}`);
    selectEl.appendChild(option);
  }

  selectEl.disabled = false;
}

// ---- SVG icons ----
function iconThermo() {
  return `<svg class="metricIcon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M10 14.5V5a2 2 0 1 1 4 0v9.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
    <path d="M12 22a5 5 0 0 0 2-9.6V5a2 2 0 1 0-4 0v7.4A5 5 0 0 0 12 22Z" stroke="currentColor" stroke-width="2"/>
    <path d="M12 18a1.8 1.8 0 0 0 0-3.6A1.8 1.8 0 0 0 12 18Z" fill="currentColor"/>
  </svg>`;
}
function iconSun() {
  return `<svg class="metricIcon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <circle cx="12" cy="12" r="4" stroke="currentColor" stroke-width="2"/>
    <path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M19.8 4.2l-2.1 2.1M6.3 17.7l-2.1 2.1" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
  </svg>`;
}
function iconDrop() {
  return `<svg class="metricIcon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M12 2s6 7 6 12a6 6 0 0 1-12 0C6 9 12 2 12 2Z" stroke="currentColor" stroke-width="2"/>
    <path d="M9.5 14.5c.3 1.8 1.9 3 3.8 3" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
  </svg>`;
}

// ---- Plant SVG (mood changes face) ----
function plantSvg(mood="happy") {
  const faceHappy = mood === "happy";
  const faceNeutral = mood === "neutral";
  const faceSad = mood === "sad";

  return `
  <svg width="260" height="300" viewBox="0 0 260 300" role="img" aria-label="Plant character">
    <defs>
      <linearGradient id="pot" x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stop-color="rgba(255,255,255,.22)"/>
        <stop offset="1" stop-color="rgba(255,255,255,.06)"/>
      </linearGradient>
      <linearGradient id="leaf" x1="0" x2="1">
        <stop offset="0" stop-color="#53ffa5"/>
        <stop offset="1" stop-color="#2bdc84"/>
      </linearGradient>
    </defs>

    <!-- glow -->
    <circle cx="135" cy="145" r="95" fill="rgba(83,255,165,.10)"></circle>

    <!-- stems -->
    <path d="M135 210 C130 180, 125 150, 120 118" stroke="rgba(83,255,165,.75)" stroke-width="10" stroke-linecap="round"/>
    <path d="M135 210 C142 178, 155 150, 170 120" stroke="rgba(83,255,165,.65)" stroke-width="10" stroke-linecap="round"/>

    <!-- leaves -->
    <path d="M120 128 C88 115, 70 92, 85 72 C110 75, 130 97, 132 118 Z" fill="url(#leaf)" opacity=".95"/>
    <path d="M170 130 C205 118, 222 90, 202 70 C178 76, 158 102, 156 121 Z" fill="url(#leaf)" opacity=".92"/>

    <!-- head -->
    <circle cx="135" cy="160" r="55" fill="rgba(255,255,255,.10)" stroke="rgba(255,255,255,.18)"/>
    <circle cx="116" cy="154" r="6" fill="rgba(234,240,255,.95)"/>
    <circle cx="154" cy="154" r="6" fill="rgba(234,240,255,.95)"/>

    <!-- mouth -->
    ${faceHappy ? `<path d="M120 175 C130 188, 140 188, 150 175" stroke="rgba(234,240,255,.95)" stroke-width="4" stroke-linecap="round" fill="none"/>` : ""}
    ${faceNeutral ? `<path d="M121 178 L149 178" stroke="rgba(234,240,255,.95)" stroke-width="4" stroke-linecap="round"/>` : ""}
    ${faceSad ? `<path d="M120 188 C130 175, 140 175, 150 188" stroke="rgba(234,240,255,.95)" stroke-width="4" stroke-linecap="round" fill="none"/>` : ""}

    <!-- pot -->
    <path d="M85 220 H185 L173 285 H97 Z" fill="url(#pot)" stroke="rgba(255,255,255,.18)"/>
    <path d="M80 220 C95 206, 175 206, 190 220" fill="rgba(255,255,255,.10)" stroke="rgba(255,255,255,.18)"/>

    <!-- cute cheek dots -->
    <circle cx="105" cy="172" r="4" fill="rgba(255,106,168,.45)"/>
    <circle cx="165" cy="172" r="4" fill="rgba(255,106,168,.45)"/>
  </svg>
  `;
}

// ---- Page logic ----
document.addEventListener("DOMContentLoaded", async () => {
  setActiveNav();
  const page = document.body.getAttribute("data-page");

  // auth-aware nav
  const logoutBtn = $("#logoutBtn");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
      localStorage.removeItem("agrishield_token");
      toast("Logged out");
      setTimeout(() => (window.location.href = "/login.html"), 500);
    });
  }

  try {
    if (page === "landing") initLanding();
    if (page === "login") initLogin();
    if (page === "dashboard") await initDashboard();
    if (page === "entry") await initEntry();
    if (page === "history") await initHistory();
  } catch (err) {
    console.error(err);
    toast(getErrorMessage(err, "Page failed to initialize"), "error");
  }
});

function initLanding() {
  const openBtn = $("#openDashboard");
  openBtn?.addEventListener("click", () => {
    const t = getToken();
    window.location.href = t ? "/dashboard.html" : "/login.html";
  });
}

function initLogin() {
  const loginForm = $("#loginForm");
  const regForm = $("#registerForm");

  loginForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = $("#loginBtn");
    if (!btn) return;

    btn.disabled = true;
    btn.dataset.loading = "1";
    btn.innerHTML = `<span class="spinner" aria-hidden="true"></span> Logging in...`;

    try {
      const email = $("#loginEmail").value.trim();
      const password = $("#loginPassword").value;

      const data = await api("/api/auth/login", { method: "POST", body: { email, password }, auth: false });
      setToken(data.token);
      toast("Welcome back!");
      window.location.href = "/dashboard.html";
    } catch (err) {
      toast(getErrorMessage(err, "Login failed"), "error");
    } finally {
      btn.disabled = false;
      delete btn.dataset.loading;
      btn.textContent = "Login";
    }
  });

  regForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = $("#registerBtn");
    if (!btn) return;

    btn.disabled = true;
    btn.innerHTML = `<span class="spinner" aria-hidden="true"></span> Creating...`;

    try {
      const name = $("#regName").value.trim();
      const email = $("#regEmail").value.trim();
      const password = $("#regPassword").value;

      const data = await api("/api/auth/register", { method: "POST", body: { name, email, password }, auth: false });
      setToken(data.token);
      toast("Account created!");
      window.location.href = "/dashboard.html";
    } catch (err) {
      toast(getErrorMessage(err, "Register failed"), "error");
    } finally {
      btn.disabled = false;
      btn.textContent = "Create account";
    }
  });
}

function requireLoginOrRedirect() {
  if (!getToken()) {
    window.location.href = "/login.html";
    return false;
  }
  return true;
}

function ringStyle(color, pct) {
  const p = Math.max(0, Math.min(100, Number(pct)));
  // subtle animation: update via CSS var
  return `background: conic-gradient(${color} ${p}%, rgba(255,255,255,.10) 0);`;
}

async function initDashboard() {
  if (!requireLoginOrRedirect()) return;

  const fieldSelect = $("#fieldSelect");
  const refreshBtn = $("#refreshBtn");
  const waterBtn = $("#waterBtn");
  const changeBtn = $("#changeBtn");
  const newFieldBtn = $("#newFieldBtn");

  const healthPill = $("#healthPill");
  const healthNum = $("#healthNum");
  const recoTitle = $("#recoTitle");
  const recoText = $("#recoText");
  const reasonsList = $("#reasonsList");
  const emptyState = $("#emptyState");

  const tempRing = $("#tempRing");
  const lightRing = $("#lightRing");
  const moistRing = $("#moistRing");

  const tempVal = $("#tempVal");
  const lightVal = $("#lightVal");
  const moistVal = $("#moistVal");

  const plantBox = $("#plantBox");
  const plantMoodText = $("#plantMoodText");

  // modal
  const modalOverlay = $("#modalOverlay");
  const modalClose = $("#modalClose");
  const modalSave = $("#modalSave");
  const mName = $("#mName");
  const mCrop = $("#mCrop");
  const mSoil = $("#mSoil");
  const mLMin = $("#mLMin");
  const mTMin = $("#mTMin");
  const mTMax = $("#mTMax");
  const mMMin = $("#mMMin");
  const mMMax = $("#mMMax");

  if (
    !fieldSelect || !refreshBtn || !waterBtn || !changeBtn ||
    !healthPill || !healthNum || !recoTitle || !recoText || !reasonsList || !emptyState ||
    !tempRing || !lightRing || !moistRing || !tempVal || !lightVal || !moistVal ||
    !plantBox || !plantMoodText || !modalOverlay || !modalClose || !modalSave ||
    !mName || !mCrop || !mSoil || !mLMin || !mTMin || !mTMax || !mMMin || !mMMax
  ) {
    console.error("Dashboard init failed: missing required DOM elements");
    return;
  }

  let fields = [];
  let currentFieldId = null;

  function setActionButtonsEnabled(enabled) {
    refreshBtn.disabled = !enabled;
    waterBtn.disabled = !enabled;
    changeBtn.disabled = !enabled;
    if (!enabled) {
      refreshBtn.textContent = "Refresh";
      waterBtn.textContent = "Water now";
    }
  }

  function parseBoundedNumber(value, label, min, max) {
    const n = Number(value);
    if (!isFiniteNumber(n)) throw new Error(`${label} is invalid`);
    if (n < min || n > max) throw new Error(`${label} must be between ${min} and ${max}`);
    return n;
  }

  async function loadFields(preferredFieldId = null) {
    const data = await api("/api/fields");
    fields = Array.isArray(data.fields) ? data.fields : [];
    renderFieldOptions(fieldSelect, fields);

    if (fields.length) {
      const preferred = preferredFieldId
        ? fields.find((f) => Number(f.id) === Number(preferredFieldId))
        : null;
      currentFieldId = Number(preferred ? preferred.id : fields[0].id);
      fieldSelect.value = String(currentFieldId);
      setActionButtonsEnabled(true);
    } else {
      currentFieldId = null;
      setActionButtonsEnabled(false);
    }
  }

  function setLoading(isLoading) {
    if (isLoading) {
      refreshBtn.disabled = true;
      refreshBtn.innerHTML = `<span class="spinner" aria-hidden="true"></span> Refreshing...`;
      healthPill.classList.remove("glow");
    } else {
      refreshBtn.disabled = !currentFieldId;
      refreshBtn.textContent = "Refresh";
      healthPill.classList.add("glow");
    }
  }

  function renderEmpty() {
    emptyState.style.display = "block";
    recoTitle.textContent = "No readings yet";
    recoText.textContent = "Add your first reading to compute health and recommendations.";
    reasonsList.innerHTML = "";
    healthNum.textContent = "--";
    tempVal.textContent = "--";
    lightVal.textContent = "--";
    moistVal.textContent = "--";
    tempRing.setAttribute("style", ringStyle("rgba(255,255,255,.2)", 0));
    lightRing.setAttribute("style", ringStyle("rgba(255,255,255,.2)", 0));
    moistRing.setAttribute("style", ringStyle("rgba(255,255,255,.2)", 0));
    plantBox.innerHTML = plantSvg("neutral");
    plantMoodText.textContent = "Mood: neutral";
  }

  function renderDashboard({ reading, computed, computed_meta }) {
    emptyState.style.display = "none";

    // health
    const score = computed?.health_score ?? 0;
    healthNum.textContent = score;
    healthPill.classList.add("glow");

    // metrics
    tempVal.textContent = `${Number(reading.temperature_c).toFixed(0)}°C`;
    lightVal.textContent = `${Number(reading.light_pct).toFixed(0)}%`;
    moistVal.textContent = `${Number(reading.soil_moisture_pct).toFixed(0)}%`;

    // ring "progress": use raw pct for light/moisture, temp mapped to 0..100 using 0..40C range
    const tempPct = Math.max(0, Math.min(100, (Number(reading.temperature_c) / 40) * 100));
    tempRing.setAttribute("style", ringStyle("var(--pink)", tempPct));
    lightRing.setAttribute("style", ringStyle("var(--orange)", Number(reading.light_pct)));
    moistRing.setAttribute("style", ringStyle("var(--blue)", Number(reading.soil_moisture_pct)));

    // reco + reasons
    recoTitle.textContent = computed?.recommendation || "—";
    recoText.textContent = "Recommended action based on latest reading and your field targets.";
    const reasons = (() => {
      try {
        const arr = JSON.parse(computed?.reasons_json || "[]");
        return Array.isArray(arr) ? arr : [];
      } catch { return []; }
    })();
    reasonsList.innerHTML = "";
    for (const reason of reasons.slice(0, 3)) {
      const li = document.createElement("li");
      li.textContent = String(reason);
      reasonsList.appendChild(li);
    }

    // plant mood (from python meta)
    const mood = computed_meta?.plant_mood || (score >= 80 ? "happy" : score >= 50 ? "neutral" : "sad");
    plantBox.innerHTML = plantSvg(mood);
    plantMoodText.textContent = `Mood: ${mood}`;

    // subtle button hint: if water now recommended, pulse style
    if ((computed?.recommendation || "").toLowerCase().includes("water")) {
      waterBtn.classList.add("primary");
    } else {
      waterBtn.classList.remove("primary");
    }
  }

  async function refreshAll() {
    if (!currentFieldId) {
      renderEmpty();
      return;
    }

    setLoading(true);
    try {
      const latest = await api(`/api/readings/latest?field_id=${currentFieldId}`);
      if (!latest.reading) {
        renderEmpty();
        return;
      }

      const compute = await api(`/api/compute/${currentFieldId}`, { method: "POST" });
      if (!compute.reading || !compute.result) {
        renderEmpty();
        return;
      }

      // compute.result is DB row; compute.reading is latest reading
      renderDashboard({
        reading: compute.reading,
        computed: compute.result,
        computed_meta: compute.computed_meta
      });
    } catch (err) {
      toast(getErrorMessage(err, "Refresh failed"), "error");
    } finally {
      setLoading(false);
    }
  }

  function openModalForField(field) {
    mName.value = field.name || "";
    mCrop.value = field.crop_type || "";
    mSoil.value = field.soil_type || "";
    mTMin.value = String(field.target_temp_min ?? 18);
    mTMax.value = String(field.target_temp_max ?? 28);
    mLMin.value = String(field.target_light_min ?? 60);
    mMMin.value = String(field.target_moisture_min ?? 35);
    mMMax.value = String(field.target_moisture_max ?? 70);
    modalOverlay.classList.add("show");
  }

  // init icons
  const tempIcon = $("#tempIcon");
  const lightIcon = $("#lightIcon");
  const moistIcon = $("#moistIcon");
  if (tempIcon) tempIcon.innerHTML = iconThermo();
  if (lightIcon) lightIcon.innerHTML = iconSun();
  if (moistIcon) moistIcon.innerHTML = iconDrop();

  // events
  newFieldBtn?.addEventListener("click", async () => {
    const rawName = prompt("Field name (e.g., Greenhouse 1):");
    const name = String(rawName || "").trim();
    if (!name) return;

    try {
      const created = await api("/api/fields", { method: "POST", body: { name } });
      const createdId = created?.field?.id ? Number(created.field.id) : null;
      toast("Field created");
      await loadFields(createdId);
      await refreshAll();
    } catch (err) {
      toast(getErrorMessage(err, "Failed to create field"), "error");
    }
  });

  fieldSelect.addEventListener("change", async () => {
    currentFieldId = Number(fieldSelect.value);
    await refreshAll();
  });

  refreshBtn.addEventListener("click", refreshAll);

  waterBtn.addEventListener("click", async () => {
    if (!currentFieldId) return;
    try {
      waterBtn.disabled = true;
      waterBtn.innerHTML = `<span class="spinner" aria-hidden="true"></span> Logging...`;
      const data = await api("/api/actions/water", { method: "POST", body: { field_id: currentFieldId } });
      toast(data.message || "Water action logged");
    } catch (err) {
      toast(getErrorMessage(err, "Action failed"), "error");
    } finally {
      waterBtn.textContent = "Water now";
      waterBtn.disabled = false;
    }
  });

  changeBtn.addEventListener("click", () => {
    const field = fields.find(f => f.id === currentFieldId);
    if (!field) return;
    openModalForField(field);
  });

  modalClose.addEventListener("click", () => modalOverlay.classList.remove("show"));
  modalOverlay.addEventListener("click", (e) => { if (e.target === modalOverlay) modalOverlay.classList.remove("show"); });

  modalSave.addEventListener("click", async () => {
    const id = currentFieldId;
    if (!id) return;

    modalSave.disabled = true;
    modalSave.innerHTML = `<span class="spinner"></span> Saving...`;

    try {
      try {
        await api("/api/actions/change-info", {
          method: "POST",
          body: { field_id: id, note: "Updated field thresholds/profile via dashboard modal" }
        });
      } catch (_) {
        // don't block UX if action logging fails
      }

      const body = {
        name: mName.value.trim() || "Untitled Field",
        crop_type: mCrop.value.trim() || "General",
        soil_type: mSoil.value.trim() || "Loam",
        target_temp_min: parseBoundedNumber(mTMin.value, "Target temp min", -40, 85),
        target_temp_max: parseBoundedNumber(mTMax.value, "Target temp max", -40, 85),
        target_light_min: parseBoundedNumber(mLMin.value, "Target light min", 0, 100),
        target_moisture_min: parseBoundedNumber(mMMin.value, "Target moisture min", 0, 100),
        target_moisture_max: parseBoundedNumber(mMMax.value, "Target moisture max", 0, 100)
      };
      if (body.target_temp_min > body.target_temp_max) {
        throw new Error("Target temp min cannot be greater than target temp max");
      }
      if (body.target_moisture_min > body.target_moisture_max) {
        throw new Error("Target moisture min cannot be greater than target moisture max");
      }

      await api(`/api/fields/${id}`, { method: "PUT", body });
      toast("Field info updated");
      await loadFields(id);
      modalOverlay.classList.remove("show");
      await refreshAll();
    } catch (err) {
      toast(getErrorMessage(err, "Save failed"), "error");
    } finally {
      modalSave.disabled = false;
      modalSave.textContent = "Save changes";
    }
  });

  // boot
  try {
    await loadFields();
    if (!fields.length) {
      toast("No fields yet. Create one via API or seed demo.", "error");
      renderEmpty();
      return;
    }
    await refreshAll();
  } catch (err) {
    toast(getErrorMessage(err, "Failed to load dashboard"), "error");
  }
}

async function initEntry() {
  if (!requireLoginOrRedirect()) return;

  const fieldSelect = $("#entryFieldSelect");
  const form = $("#entryForm");
  const btn = $("#entryBtn");
  const inTemp = $("#inTemp");
  const inLight = $("#inLight");
  const inMoist = $("#inMoist");

  if (!fieldSelect || !form || !btn || !inTemp || !inLight || !inMoist) {
    console.error("Entry init failed: missing required DOM elements");
    return;
  }

  async function loadFields() {
    const data = await api("/api/fields");
    const fields = Array.isArray(data.fields) ? data.fields : [];
    renderFieldOptions(fieldSelect, fields);
    btn.disabled = !fields.length;
    if (!fields.length) {
      toast("No fields available. Create a field from Dashboard first.", "error");
    }
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const oldText = btn.textContent;

    try {
      const fieldId = Number(fieldSelect.value);
      if (!fieldId) {
        toast("No field selected. Create/select a field first.", "error");
        return;
      }

      const body = {
        field_id: fieldId,
        temperature_c: Number(inTemp.value),
        light_pct: Number(inLight.value),
        soil_moisture_pct: Number(inMoist.value)
      };

      // basic validation to avoid NaN / empty values
      for (const [k, v] of Object.entries(body)) {
        if (v === null || !isFiniteNumber(v)) {
          toast(`Invalid value for ${k}`, "error");
          return;
        }
      }
      if (body.light_pct < 0 || body.light_pct > 100) {
        toast("Lighting must be between 0 and 100", "error");
        return;
      }
      if (body.soil_moisture_pct < 0 || body.soil_moisture_pct > 100) {
        toast("Soil moisture must be between 0 and 100", "error");
        return;
      }
      if (body.temperature_c < -40 || body.temperature_c > 85) {
        toast("Temperature looks out of range (-40 to 85)", "error");
        return;
      }

      btn.disabled = true;
      btn.innerHTML = `<span class="spinner"></span> Saving...`;

      await api("/api/readings", { method: "POST", body });

      toast("Reading added ✅");
      btn.disabled = false;
      btn.textContent = oldText;

      // optional:
      // form.reset();
    } catch (err) {
      console.error(err);
      toast(getErrorMessage(err, "Failed to add reading"), "error");
    } finally {
      btn.disabled = false;
      btn.textContent = oldText;
    }
  });

  try {
    await loadFields();
  } catch (err) {
    toast(getErrorMessage(err, "Failed to load fields"), "error");
  }
}

async function initHistory() {
  if (!requireLoginOrRedirect()) return;

  const fieldSelect = $("#histFieldSelect");
  const tableBody = $("#histBody");
  const exportBtn = $("#exportBtn");

  if (!fieldSelect || !tableBody || !exportBtn) {
    console.error("History init failed: missing required DOM elements");
    return;
  }

  let currentFieldId = null;

  function renderTableMessage(message) {
    tableBody.innerHTML = `<tr><td colspan="4">${escapeHtml(message)}</td></tr>`;
  }

  async function loadFields() {
    const data = await api("/api/fields");
    const fields = Array.isArray(data.fields) ? data.fields : [];
    renderFieldOptions(fieldSelect, fields);
    if (fields.length) {
      currentFieldId = fields[0].id;
      fieldSelect.value = String(currentFieldId);
      exportBtn.disabled = false;
    } else {
      currentFieldId = null;
      exportBtn.disabled = true;
      renderTableMessage("No fields available yet. Create one from Dashboard.");
    }
  }

  async function loadResults() {
    if (!currentFieldId) {
      renderTableMessage("No field selected.");
      return;
    }

    const data = await api(`/api/results?field_id=${currentFieldId}&limit=50`);
    const results = Array.isArray(data.results) ? data.results : [];
    if (!results.length) {
      renderTableMessage("No computed results yet. Go to Dashboard and hit Refresh.");
      return;
    }

    tableBody.innerHTML = results.map(r => {
      let reasons = "";
      try {
        const arr = JSON.parse(r.reasons_json || "[]");
        reasons = Array.isArray(arr) ? arr.slice(0,3).join(" • ") : String(r.reasons_json || "");
      } catch { reasons = String(r.reasons_json || ""); }

      return `<tr>
        <td>${escapeHtml(new Date(r.created_at).toLocaleString())}</td>
        <td><strong style="color: var(--text)">${escapeHtml(r.health_score)}%</strong></td>
        <td style="color: var(--text)">${escapeHtml(r.recommendation)}</td>
        <td>${escapeHtml(reasons)}</td>
      </tr>`;
    }).join("");
  }

  fieldSelect.addEventListener("change", async () => {
    currentFieldId = Number(fieldSelect.value);
    try {
      await loadResults();
    } catch (err) {
      toast(getErrorMessage(err, "Failed to load results"), "error");
    }
  });

  exportBtn.addEventListener("click", async () => {
    if (!currentFieldId) return;

    const token = getToken();
    if (!token) {
      toast("You are not logged in", "error");
      window.location.href = "/login.html";
      return;
    }

    try {
      exportBtn.disabled = true;
      exportBtn.innerHTML = `<span class="spinner"></span> Exporting...`;
      const res = await fetch(`/api/export/csv?field_id=${currentFieldId}`, {
        headers: { "Authorization": "Bearer " + token }
      });
      if (!res.ok) throw new Error(`Export failed (${res.status})`);

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "agrishield_results.csv";
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      toast("CSV downloaded");
    } catch (err) {
      toast(getErrorMessage(err, "Export failed"), "error");
    } finally {
      exportBtn.disabled = !currentFieldId;
      exportBtn.textContent = "Export CSV";
    }
  });

  try {
    await loadFields();
    await loadResults();
  } catch (err) {
    toast(getErrorMessage(err, "Failed to load history"), "error");
  }
}
