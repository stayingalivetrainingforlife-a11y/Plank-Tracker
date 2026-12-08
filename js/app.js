/* Plank Tracker app logic */
const STORE_KEY = "plankTracker.v1";

function loadState() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) { /* corrupted storage: start fresh */ }
  return { startDate: new Date().toISOString().slice(0, 10), sessions: [], tests: [] };
}
let state = loadState();
function saveState() { localStorage.setItem(STORE_KEY, JSON.stringify(state)); }

function todayStr() { return new Date().toISOString().slice(0, 10); }
function currentWeek() {
  const start = new Date(state.startDate + "T00:00:00");
  const diff = Math.floor((Date.now() - start.getTime()) / 86400000);
  return Math.floor(diff / 7) + 1;
}
function phaseForCurrentWeek() { return phaseForWeek(Math.min(currentWeek(), 8)); }

/* ---------- Tabs ---------- */
const views = ["today", "programme", "progress", "learn"];
document.querySelectorAll(".tab").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".tab").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    views.forEach((v) => document.getElementById("view-" + v).classList.toggle("active", v === btn.dataset.tab));
    render();
    window.scrollTo(0, 0);
  });
});

/* ---------- Toast ---------- */
let toastTimer = null;
function toast(msg) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.hidden = true; }, 2600);
}

/* ---------- Today view ---------- */
function sessionsOn(dateStr) {
  return state.sessions.filter((s) => s.date === dateStr).map((s) => s.key);
}

function renderToday() {
  const el = document.getElementById("view-today");
  const week = currentWeek();
  const phase = phaseForWeek(Math.min(week, 8));
  document.getElementById("phase-banner").textContent =
    week <= 8 ? `Week ${week} of 8 — ${phase.name} phase` : `Programme complete — repeat Peak week or re-test`;

  const dow = new Date().getDay();
  const dayMap = sessionDays();
  const key = dayMap[dow];
  const doneToday = sessionsOn(todayStr());
  const doneSet = new Set(doneToday);

  let html = "";
  if (key && week <= 8) {
    const s = PROGRAMME.sessions[key];
    const isDone = doneSet.has(key);
    html += `<div class="card">
      <div class="session-item">
        <div class="info">
          <div class="name">${s.name}</div>
          <div class="sub">Week ${week} · front ${phase.front}s · side ${phase.side}s</div>
        </div>
        ${isDone ? '<span class="session-done-badge">✓ Done</span>' : ""}
      </div>
      <p class="muted" style="margin:10px 0 12px">${phase.focus}</p>
      <button class="btn btn-primary" id="start-session" data-key="${key}" ${isDone ? "disabled" : ""}>${isDone ? "Completed today" : "Start session"}</button>
    </div>`;
  } else if (week > 8) {
    html += `<div class="card"><h2>Programme complete 🎉</h2>
      <p>You've finished the 8 weeks. Re-test your planks in the Programme tab, then repeat the Peak phase or start a new cycle with heavier variations.</p></div>`;
  } else {
    html += `<div class="card"><h2>Recovery day</h2>
      <p class="muted">No plank session scheduled. Muscles grow on rest days — take a brisk 30-minute walk if you can.</p></div>`;
  }

  const doneCount = state.sessions.filter((s) => weekOfYear(s.date) === weekOfYear(todayStr()) && new Date(s.date).getFullYear() === new Date().getFullYear()).length;
  html += `<div class="card"><h2>This week</h2>
    <div class="stat-grid">
      <div class="stat"><div class="num">${doneCount}/3</div><div class="lbl">Sessions</div></div>
      <div class="stat"><div class="num">${bestTest("front") || "–"}</div><div class="lbl">Best plank (s)</div></div>
      <div class="stat"><div class="num">${state.sessions.length}</div><div class="lbl">Total sessions</div></div>
    </div></div>`;
  el.innerHTML = html;

  const startBtn = document.getElementById("start-session");
  if (startBtn && !startBtn.disabled) startBtn.addEventListener("click", () => openPlayer(startBtn.dataset.key));
}

function weekOfYear(dateStr) {
  const d = new Date(dateStr + "T00:00:00");
  const first = new Date(d.getFullYear(), 0, 1);
  return Math.ceil(((d - first) / 86400000 + first.getDay() + 1) / 7);
}

function bestTest(type) {
  const vals = state.tests.filter((t) => t.type === type).map((t) => t.seconds);
  return vals.length ? Math.max(...vals) : null;
}

/* ---------- Programme view ---------- */
function renderProgramme() {
  const el = document.getElementById("view-programme");
  const rows = PROGRAMME.phases.map((p) =>
    `<tr><td>Wk ${p.weeks[0]}–${p.weeks[1]}</td><td>${p.name}</td><td>3 × ${p.front}s</td><td>3 × ${p.side}s</td></tr>`).join("");
  const history = state.tests.slice().reverse().map((t) => {
    const d = new Date(t.date + "T00:00:00");
    return `<tr><td>${d.toLocaleDateString(undefined, { day: "numeric", month: "short" })}</td><td>${t.type === "front" ? "Front" : "Side"}</td><td>${t.seconds}s</td></tr>`;
  }).join("");

  el.innerHTML = `
  <div class="card"><h2>The 8-week progression</h2>
    <table class="plan"><tr><th>Week</th><th>Phase</th><th>Front plank</th><th>Side plank</th></tr>${rows}</table>
    <p class="muted" style="margin-top:10px">Mon = Session A · Wed = Session B · Fri = Session C. Never plank on consecutive days. If form breaks, the set is over — even mid-hold.</p>
    <h3>Rules</h3>
    <ul><li>Progress time only when the current target feels clean</li>
    <li>Stopped for sharp pain, dizziness or numbness means stop for the day</li>
    <li>Never hold your breath — breathe throughout every hold</li></ul>
  </div>
  <div class="card"><h2>Baseline & re-tests</h2>
    <p class="muted">Hold with perfect form; stop the moment hips sag or shoulders rise. Test before week 1, re-test at the end of week 8.</p>
    <div class="test-row"><label>Front plank (seconds)</label><input type="number" id="test-front" min="1" max="600" inputmode="numeric"><button class="btn btn-ghost2 btn-small" id="save-front">Save</button></div>
    <div class="test-row"><label>Side plank, weaker side (seconds)</label><input type="number" id="test-side" min="1" max="600" inputmode="numeric"><button class="btn btn-ghost2 btn-small" id="save-side">Save</button></div>
    ${history ? `<h3>History</h3><table class="plan"><tr><th>Date</th><th>Test</th><th>Result</th></tr>${history}</table>` : ""}
  </div>`;

  const wire = (inputId, btnId, type) => {
    const btn = document.getElementById(btnId);
    btn.addEventListener("click", () => {
      const v = parseInt(document.getElementById(inputId).value, 10);
      if (!v || v < 1) { toast("Enter a hold time in seconds"); return; }
      state.tests.push({ date: todayStr(), type, seconds: v });
      saveState();
      toast(type === "front" ? "Front plank result saved" : "Side plank result saved");
      render();
    });
  };
  wire("test-front", "save-front", "front");
  wire("test-side", "save-side", "side");
}

/* ---------- Progress view ---------- */
function renderProgress() {
  const el = document.getElementById("view-progress");
  const week = Math.min(currentWeek(), 8);
  const weeks = [];
  for (let w = 1; w <= 8; w++) {
    const start = new Date(state.startDate + "T00:00:00");
    start.setDate(start.getDate() + (w - 1) * 7);
    const end = new Date(start);
    end.setDate(end.getDate() + 7);
    const n = state.sessions.filter((s) => {
      const d = new Date(s.date + "T00:00:00");
      return d >= start && d < end;
    }).length;
    weeks.push(n);
  }
  const total = state.sessions.length;
  const thisWeek = weeks[week - 1] || 0;
  const frontTests = state.tests.filter((t) => t.type === "front");

  el.innerHTML = `
  <div class="card"><h2>Your progress</h2>
    <div class="stat-grid">
      <div class="stat"><div class="num">${thisWeek}/3</div><div class="lbl">This week</div></div>
      <div class="stat"><div class="num">${total}</div><div class="lbl">Total sessions</div></div>
      <div class="stat"><div class="num">${bestTest("front") || "–"}</div><div class="lbl">Best plank (s)</div></div>
    </div>
    <div class="chart-wrap" style="margin-top:16px"><canvas id="chart" width="700" height="420"></canvas>
      <div class="legend">
        <span><span class="dot" style="background:#22d3ee"></span>Sessions per week</span>
        <span><span class="dot" style="background:#34d399"></span>Front plank tests (s)</span>
      </div>
    </div>
    ${total === 0 && frontTests.length === 0 ? '<p class="muted" style="margin-top:10px">Complete your first session and log a baseline test to start the chart.</p>' : ""}
  </div>`;

  drawChart(weeks, frontTests);
}

function drawChart(weeks, frontTests) {
  const canvas = document.getElementById("chart");
  if (!canvas) return;
  const dpr = window.devicePixelRatio || 2;
  const W = canvas.width = 700 * dpr;
  const H = canvas.height = 420 * dpr;
  const ctx = canvas.getContext("2d");
  ctx.scale(dpr, dpr);
  const w = 700, h = 420, pad = 46;
  const maxSessions = Math.max(4, ...weeks);

  ctx.clearRect(0, 0, w, h);
  ctx.strokeStyle = "#22304f";
  ctx.fillStyle = "#93a3c4";
  ctx.font = "18px -apple-system, sans-serif";
  for (let i = 0; i <= 4; i++) {
    const y = pad + ((h - pad * 2) * i) / 4;
    ctx.beginPath(); ctx.moveTo(pad, y); ctx.lineTo(w - pad / 2, y); ctx.stroke();
    ctx.fillText(String(Math.round(maxSessions - (maxSessions * i) / 4)), 12, y + 6);
  }
  const bw = (w - pad * 1.5) / 8;
  weeks.forEach((n, i) => {
    const x = pad + i * bw + bw * 0.18;
    const bh = ((h - pad * 2) * n) / maxSessions;
    ctx.fillStyle = "#22d3ee";
    const y = h - pad - bh;
    const r = Math.min(10, bw * 0.3);
    ctx.beginPath();
    ctx.moveTo(x, y + r); ctx.arcTo(x, y, x + r, y, r); ctx.lineTo(x + bw * 0.64 - r, y);
    ctx.arcTo(x + bw * 0.64, y, x + bw * 0.64, y + r, r); ctx.lineTo(x + bw * 0.64, h - pad);
    ctx.lineTo(x, h - pad); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#93a3c4";
    ctx.font = "17px -apple-system, sans-serif";
    ctx.fillText("W" + (i + 1), x + bw * 0.18, h - pad + 26);
  });
  if (frontTests.length) {
    ctx.strokeStyle = "#34d399";
    ctx.lineWidth = 4;
    ctx.beginPath();
    frontTests.forEach((t, i) => {
      const idx = Math.min(7, Math.floor((new Date(t.date) - new Date(state.startDate)) / (7 * 86400000)));
      const x = pad + idx * bw + bw * 0.5;
      const y = h - pad - ((h - pad * 2) * t.seconds) / Math.max(120, ...frontTests.map((f) => f.seconds));
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      ctx.fillStyle = "#34d399";
      ctx.beginPath(); ctx.arc(x, y, 7, 0, Math.PI * 2); ctx.fill();
    });
    ctx.stroke();
  }
}

/* ---------- Learn view ---------- */
function renderLearn() {
  const el = document.getElementById("view-learn");
  const order = ["frontplank", "sideplank", "deadbug", "birddog", "bridge", "taps", "reachout"];
  el.innerHTML = order.map((k) => {
    const ex = EXERCISES[k];
    const mistake = MISTAKE_AVAILABLE[k];
    return `<div class="card ex-card" data-ex="${k}">
      <div class="ex-head"><h2>${ex.name}</h2></div>
      <div class="ex-anim-box"><div class="ex-anim"></div></div>
      <p class="anim-caption">${mistake ? "Tap the button to see the wrong way" : "Looping form animation"}</p>
      ${mistake ? `<div class="btn-row toggle-mistake"><button class="btn btn-ghost2 btn-small btn-mistake">Show the wrong way</button></div>
      <p class="mistake-note">⚠ ${mistake}. If you spot this in yourself, end the set.</p>` : ""}
      <h3>Form cues</h3><ul>${ex.cues.map((c) => `<li>${c}</li>`).join("")}</ul>
      <h3>How to do it</h3><ul>${ex.steps.map((s) => `<li>${s}</li>`).join("")}</ul>
    </div>`;
  }).join("");

  el.querySelectorAll(".ex-card").forEach((card) => {
    const k = card.dataset.ex;
    const box = card.querySelector(".ex-anim");
    renderAnim(k, box, false);
    const btn = card.querySelector(".btn-mistake");
    if (btn) {
      let showing = false;
      btn.addEventListener("click", () => {
        showing = !showing;
        card.classList.toggle("show-mistake", showing);
        renderAnim(k, box, showing);
        btn.textContent = showing ? "Back to good form" : "Show the wrong way";
      });
    }
  });
}

/* ---------- Session player ---------- */
const player = {
  steps: [], index: 0, remaining: 0, elapsed: 0,
  running: false, timerId: null, sessionKey: null, audioCtx: null
};

function beep(kind) {
  try {
    player.audioCtx = player.audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const ctx = player.audioCtx;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain); gain.connect(ctx.destination);
    osc.frequency.value = kind === "end" ? 880 : kind === "tick" ? 660 : 440;
    gain.gain.setValueAtTime(0.12, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + (kind === "end" ? 0.6 : 0.15));
    osc.start(); osc.stop(ctx.currentTime + (kind === "end" ? 0.6 : 0.15));
  } catch (e) { /* audio unavailable — continue silently */ }
}

function fmt(sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return m + ":" + String(s).padStart(2, "0");
}

function openPlayer(key) {
  const phase = phaseForCurrentWeek();
  player.sessionKey = key;
  player.steps = buildSteps(key, phase);
  player.index = 0;
  document.getElementById("player").hidden = false;
  document.getElementById("player-title").textContent = PROGRAMME.sessions[key].name;
  loadStep();
}

function closePlayer() {
  stopTick();
  document.getElementById("player").hidden = true;
}

function loadStep() {
  const step = player.steps[player.index];
  if (!step) { finishSession(); return; }
  player.remaining = step.seconds;
  player.elapsed = 0;
  renderAnim(step.ex, document.getElementById("player-anim"), false);
  const label = document.getElementById("timer-label");
  label.textContent = step.type === "rest" ? "Rest" : step.type === "reps" ? "Work at your own pace" : "Hold";
  document.getElementById("player-cue").textContent =
    step.type === "rest" ? (step.ex === "rest" && step.label.includes("Transition") ? "Switch sides" : "Shake out, breathe, reset your form") :
    (EXERCISES[step.ex] ? EXERCISES[step.ex].cues.join(" · ") : "");
  renderStepsList();
  updateRing();
  if (step.type === "reps") {
    stopTick();
    setClock(step.seconds, true);
  } else {
    startTick();
  }
}

function setClock(sec, countUp) {
  document.getElementById("timer-clock").textContent = fmt(countUp ? player.elapsed : sec);
}

function updateRing() {
  const step = player.steps[player.index];
  const ring = document.getElementById("ring-fg");
  const frac = step && step.seconds ? player.remaining / step.seconds : 0;
  ring.classList.toggle("rest", step && step.type === "rest");
  ring.style.strokeDashoffset = String(326.7 * (1 - frac));
  setClock(player.remaining, step && step.type === "reps");
}

function renderStepsList() {
  const el = document.getElementById("player-steps");
  el.innerHTML = player.steps.map((s, i) => {
    const cls = i < player.index ? "done" : i === player.index ? "current" : "";
    return `<div class="pstep ${cls}"><span>${s.label}</span><span>${s.type === "reps" ? "reps" : s.type === "rest" ? fmt(s.seconds) : s.seconds + "s"}</span></div>`;
  }).join("");
  const cur = el.querySelector(".current");
  if (cur) cur.scrollIntoView({ block: "nearest" });
}

function startTick() {
  stopTick();
  player.running = true;
  document.getElementById("player-pause").textContent = "⏸";
  player.timerId = setInterval(() => {
    player.remaining -= 1;
    player.elapsed += 1;
    if (player.remaining <= 3 && player.remaining > 0) beep("tick");
    if (player.remaining <= 0) {
      beep("end");
      stopTick();
      player.index += 1;
      setTimeout(loadStep, 650);
    }
    updateRing();
  }, 1000);
}

function stopTick() {
  player.running = false;
  clearInterval(player.timerId);
  player.timerId = null;
}

function finishSession() {
  stopTick();
  state.sessions.push({ date: todayStr(), key: player.sessionKey });
  saveState();
  document.getElementById("player").hidden = true;
  toast("Session complete — logged 💪");
  render();
}

document.getElementById("player-done").addEventListener("click", () => {
  const step = player.steps[player.index];
  if (step && step.type === "reps") {
    beep("end");
    player.index += 1;
    loadStep();
  } else {
    finishSession();
  }
});
document.getElementById("player-skip").addEventListener("click", () => {
  player.index += 1;
  loadStep();
});
document.getElementById("player-exit").addEventListener("click", () => {
  closePlayer();
  toast("Session not logged");
});
document.getElementById("player-pause").addEventListener("click", () => {
  if (player.running) { stopTick(); document.getElementById("player-pause").textContent = "▶"; }
  else if (player.steps[player.index] && player.steps[player.index].type !== "reps") { startTick(); }
  else { player.elapsed += 0; document.getElementById("player-pause").textContent = "⏸"; }
});

/* ---------- Render + PWA ---------- */
function render() {
  renderToday();
  renderProgramme();
  renderProgress();
  renderLearn();
}

document.addEventListener("visibilitychange", () => {
  if (!document.hidden) {
    state = loadState();
    render();
  }
});

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("sw.js").catch(() => { /* offline caching unavailable */ });
  });
}

render();
