// AgriShield Vanilla JS (shared across pages)

const API_BASE = ""; // same origin (served by TS backend)

function $(sel){ return document.querySelector(sel); }
function $$ (sel){ return Array.from(document.querySelectorAll(sel)); }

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
  const headers = { "Content-Type": "application/json" };
  if (auth) {
    const t = getToken();
    if (t) headers["Authorization"] = "Bearer " + t;
  }
  const res = await fetch(API_BASE + path, {
    method,
    headers,
    body: body ? JSON.stringify(body) : null
  });
  const isJson = (res.headers.get("content-type") || "").includes("application/json");
  const data = isJson ? await res.json() : await res.text();

  if (!res.ok) {
    const msg = (data && data.message) ? data.message : ("Request failed: " + res.status);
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
    option.textContent = field.name || `Field ${field.id}`;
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

  if (page === "landing") initLanding();
  if (page === "login") initLogin();
  if (page === "dashboard") initDashboard();
  if (page === "entry") initEntry();
  if (page === "history") initHistory();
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
    try {
      const email = $("#loginEmail").value.trim();
      const password = $("#loginPassword").value;
      const btn = $("#loginBtn");
      btn.dataset.loading = "1";
      btn.innerHTML = `<span class="spinner" aria-hidden="true"></span> Logging in...`;

      const data = await api("/api/auth/login", { method: "POST", body: { email, password }, auth: false });
      setToken(data.token);
      toast("Welcome back!");
      window.location.href = "/dashboard.html";
    } catch (err) {
      toast(err.message || "Login failed", "error");
      $("#loginBtn").textContent = "Login";
    }
  });

  regForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    try {
      const name = $("#regName").value.trim();
      const email = $("#regEmail").value.trim();
      const password = $("#regPassword").value;
      const btn = $("#registerBtn");
      btn.innerHTML = `<span class="spinner" aria-hidden="true"></span> Creating...`;

      const data = await api("/api/auth/register", { method: "POST", body: { name, email, password }, auth: false });
      setToken(data.token);
      toast("Account created!");
      window.location.href = "/dashboard.html";
    } catch (err) {
      toast(err.message || "Register failed", "error");
      $("#registerBtn").textContent = "Create account";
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
  newFieldBtn?.addEventListener("click", async () => {
  const name = prompt("Field name (e.g., Greenhouse 1):");
  if (!name) return;
  try {
    await api("/api/fields", { method: "POST", body: { name } });
    toast("Field created");
    await loadFields();
    currentFieldId = Number(fieldSelect.value);
    await refreshAll();
  } catch (err) {
    toast(err.message || "Failed to create field", "error");
  }
});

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

  let fields = [];
  let currentFieldId = null;

  async function loadFields() {
    const data = await api("/api/fields");
    fields = data.fields || [];
    renderFieldOptions(fieldSelect, fields);
    if (fields.length) {
      currentFieldId = fields[0].id;
      fieldSelect.value = String(currentFieldId);
    } else {
      currentFieldId = null;
    }
  }

  function setLoading(isLoading) {
    if (isLoading) {
      refreshBtn.disabled = true;
      refreshBtn.innerHTML = `<span class="spinner" aria-hidden="true"></span> Refreshing...`;
      healthPill.classList.remove("glow");
    } else {
      refreshBtn.disabled = false;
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
    reasonsList.innerHTML = reasons.slice(0,3).map(x => `<li>${x}</li>`).join("");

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
    if (!currentFieldId) return;
    setLoading(true);
    try {
      const latest = await api(`/api/readings/latest?field_id=${currentFieldId}`);
      if (!latest.reading) {
        setLoading(false);
        renderEmpty();
        return;
      }
      const compute = await api(`/api/compute/${currentFieldId}`, { method: "POST" });

      // compute.result is DB row; compute.reading is latest reading
      renderDashboard({
        reading: compute.reading,
        computed: compute.result,
        computed_meta: compute.computed_meta
      });

      setLoading(false);
    } catch (err) {
      setLoading(false);
      toast(err.message || "Refresh failed", "error");
    }
  }

  function openModalForField(field) {
    $("#mName").value = field.name || "";
    $("#mCrop").value = field.crop_type || "";
    $("#mSoil").value = field.soil_type || "";
    $("#mTMin").value = field.target_temp_min ?? 18;
    $("#mTMax").value = field.target_temp_max ?? 28;
    $("#mLMin").value = field.target_light_min ?? 60;
    $("#mMMin").value = field.target_moisture_min ?? 35;
    $("#mMMax").value = field.target_moisture_max ?? 70;
    modalOverlay.classList.add("show");
  }

  // init icons
  $("#tempIcon").innerHTML = iconThermo();
  $("#lightIcon").innerHTML = iconSun();
  $("#moistIcon").innerHTML = iconDrop();

  // events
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
      waterBtn.textContent = "Water now";
      waterBtn.disabled = false;
    } catch (err) {
      waterBtn.textContent = "Water now";
      waterBtn.disabled = false;
      toast(err.message || "Action failed", "error");
    }
  });

  changeBtn.addEventListener("click", () => {
    const field = fields.find(f => f.id === currentFieldId);
    if (!field) return;
    openModalForField(field);
  });

  modalClose.addEventListener("click", () => modalOverlay.classList.remove("show"));
  modalOverlay.addEventListener("click", (e) => { if (e.target === modalOverlay) modalOverlay.classList.remove("show"); });

  modalSave.addEventListener("click", async () => { // log CHANGE_INFO action (optional but nice for audit trail)
    const id = currentFieldId;
    if (!id) return;
    try {
      try {
        await api("/api/actions/change-info", {
          method: "POST",
          body: { field_id: id, note: "Updated field thresholds/profile via dashboard modal" }
        });
      } catch (_) {
        // don't block UX if action logging fails
      }

      modalSave.disabled = true;
      modalSave.innerHTML = `<span class="spinner"></span> Saving...`;
      const body = {
        name: $("#mName").value.trim(),
        crop_type: $("#mCrop").value.trim(),
        soil_type: $("#mSoil").value.trim(),
        target_temp_min: Number($("#mTMin").value),
        target_temp_max: Number($("#mTMax").value),
        target_light_min: Number($("#mLMin").value),
        target_moisture_min: Number($("#mMMin").value),
        target_moisture_max: Number($("#mMMax").value)
      };
      const data = await api(`/api/fields/${id}`, { method: "PUT", body });
      toast("Field info updated");
      // refresh local fields
      await loadFields();
      fieldSelect.value = String(id);
      currentFieldId = id;
      modalOverlay.classList.remove("show");
      modalSave.disabled = false;
      modalSave.textContent = "Save changes";
      await refreshAll();
    } catch (err) {
      modalSave.disabled = false;
      modalSave.textContent = "Save changes";
      toast(err.message || "Save failed", "error");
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
    toast(err.message || "Failed to load fields", "error");
  }
}

async function initEntry() {
  if (!requireLoginOrRedirect()) return;

  const fieldSelect = $("#entryFieldSelect");
  const form = $("#entryForm");

  async function loadFields() {
    const data = await api("/api/fields");
    const fields = data.fields || [];
    renderFieldOptions(fieldSelect, fields);
    $("#entryBtn").disabled = !fields.length;
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const btn = $("#entryBtn");
    const oldText = btn.textContent;

    try {
      const fieldId = Number(fieldSelect.value);
      if (!fieldId) {
        toast("No field selected. Create/select a field first.", "error");
        return;
      }

      const body = {
        field_id: fieldId,
        temperature_c: Number($("#inTemp").value),
        light_pct: Number($("#inLight").value),
        soil_moisture_pct: Number($("#inMoist").value)
      };

      // basic validation to avoid NaN / empty values
      for (const [k, v] of Object.entries(body)) {
        if (v === null || (typeof v === "number" && Number.isNaN(v))) {
          toast(`Invalid value for ${k}`, "error");
          return;
        }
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
      btn.disabled = false;
      btn.textContent = oldText;
      toast(err.message || "Failed to add reading", "error");
    }
  });

  await loadFields();
}

async function initHistory() {
  if (!requireLoginOrRedirect()) return;

  const fieldSelect = $("#histFieldSelect");
  const tableBody = $("#histBody");
  const exportBtn = $("#exportBtn");

  let currentFieldId = null;

  async function loadFields() {
    const data = await api("/api/fields");
    const fields = data.fields || [];
    renderFieldOptions(fieldSelect, fields);
    if (fields.length) {
      currentFieldId = fields[0].id;
      fieldSelect.value = String(currentFieldId);
    } else {
      currentFieldId = null;
    }
  }

  async function loadResults() {
    if (!currentFieldId) return;
    const data = await api(`/api/results?field_id=${currentFieldId}&limit=50`);
    const results = data.results || [];
    if (!results.length) {
      tableBody.innerHTML = `<tr><td colspan="4">No computed results yet. Go to Dashboard and hit Refresh.</td></tr>`;
      return;
    }

    tableBody.innerHTML = results.map(r => {
      let reasons = "";
      try {
        const arr = JSON.parse(r.reasons_json || "[]");
        reasons = Array.isArray(arr) ? arr.slice(0,3).join(" • ") : String(r.reasons_json || "");
      } catch { reasons = String(r.reasons_json || ""); }

      return `<tr>
        <td>${new Date(r.created_at).toLocaleString()}</td>
        <td><strong style="color: var(--text)">${r.health_score}%</strong></td>
        <td style="color: var(--text)">${r.recommendation}</td>
        <td>${reasons}</td>
      </tr>`;
    }).join("");
  }

  fieldSelect.addEventListener("change", async () => {
    currentFieldId = Number(fieldSelect.value);
    await loadResults();
  });

  exportBtn.addEventListener("click", () => {
    if (!currentFieldId) return;
    // download with token
    const token = getToken();
    fetch(`/api/export/csv?field_id=${currentFieldId}`, {
      headers: { "Authorization": "Bearer " + token }
    }).then(async (res) => {
      if (!res.ok) throw new Error("Export failed");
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
    }).catch(err => toast(err.message || "Export failed", "error"));
  });

  await loadFields();
  await loadResults();
}
