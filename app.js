/* ============================================================
   PyBA Learn — Main Application
   State · Pyodide · CodeMirror · Progress · Navigation
   ============================================================ */

"use strict";

/* ─── GLOBAL STATE ─────────────────────────────────────────── */
const App = {
  currentView: "dashboard",
  currentDay: null,
  currentExerciseIdx: 0,
  pyodide: null,
  pyReady: false,
  pyLoading: false,
  editors: {},          // { lessonEditor, exerciseEditor }
  hintCounts: {},       // { exerciseId: hintsShown }
  darkMode: localStorage.getItem("pyba_dark") === "true",
  progress: loadProgress(),
};

/* ─── PROGRESS (localStorage) ──────────────────────────────── */
function loadProgress() {
  try {
    return JSON.parse(localStorage.getItem("pyba_progress") || "{}");
  } catch { return {}; }
}
function saveProgress() {
  localStorage.setItem("pyba_progress", JSON.stringify(App.progress));
}
function markLessonSeen(day) {
  if (!App.progress[`lesson_${day}`]) {
    App.progress[`lesson_${day}`] = { seen: true, exercisesDone: [] };
    saveProgress(); updateSidebarProgress();
  }
}
function markExerciseDone(exerciseId, dayId) {
  const key = `lesson_${dayId}`;
  if (!App.progress[key]) App.progress[key] = { seen: true, exercisesDone: [] };
  if (!App.progress[key].exercisesDone.includes(exerciseId)) {
    App.progress[key].exercisesDone.push(exerciseId);
    saveProgress();
    updateSidebarProgress();
    updateExerciseNav(dayId);
  }
}
function totalCompleted() {
  let n = 0;
  Object.values(App.progress).forEach(p => { if (p.exercisesDone) n += p.exercisesDone.length; });
  return n;
}
function lessonsUnlocked() {
  const seen = Object.keys(App.progress).filter(k => k.startsWith("lesson_"));
  return seen.length;
}

/* ─── PYODIDE INIT ─────────────────────────────────────────── */
async function initPyodide() {
  if (App.pyReady || App.pyLoading) return;
  App.pyLoading = true;
  updatePyStatus("loading");

  try {
    App.pyodide = await loadPyodide({ indexURL: "https://cdn.jsdelivr.net/pyodide/v0.25.0/full/" });
    await App.pyodide.loadPackage(["pandas", "numpy"]);

    // Inject dataset
    App.pyodide.globals.set("_sales_csv", window.SALES_DATA_CSV);
    await App.pyodide.runPythonAsync(`
import pandas as pd
import numpy as np
import json
import sys
from io import StringIO

# Load dataset from injected CSV string
df = pd.read_csv(StringIO(_sales_csv))
df['order_date'] = pd.to_datetime(df['order_date'], errors='coerce')
df['revenue'] = pd.to_numeric(df['revenue'], errors='coerce')
df['units_sold'] = pd.to_numeric(df['units_sold'], errors='coerce')
df['unit_price'] = pd.to_numeric(df['unit_price'], errors='coerce')
df['discount_pct'] = pd.to_numeric(df['discount_pct'], errors='coerce')
print(f"✓ Dataset loaded: df ({len(df)} rows × {len(df.columns)} columns)")
    `);

    App.pyReady = true;
    App.pyLoading = false;
    updatePyStatus("ready");
  } catch (err) {
    App.pyLoading = false;
    updatePyStatus("error", err.message);
    console.error("Pyodide init failed:", err);
  }
}

async function runPython(code, outputEl) {
  if (!App.pyReady) {
    showOutput(outputEl, "", "Python is still loading — please wait a moment and try again.", "warning");
    if (!App.pyLoading) initPyodide();
    return null;
  }

  showOutput(outputEl, "", "Running...", "running");

  let stdout = "";
  let stderr = "";
  App.pyodide.setStdout({ batched: (msg) => { stdout += msg + "\n"; } });
  App.pyodide.setStderr({ batched: (msg) => { stderr += msg + "\n"; } });

  // Always reset df to original before running user code
  const setupCode = `
import pandas as pd, numpy as np
from io import StringIO
df = pd.read_csv(StringIO(_sales_csv))
df['order_date'] = pd.to_datetime(df['order_date'], errors='coerce')
df['revenue'] = pd.to_numeric(df['revenue'], errors='coerce')
df['units_sold'] = pd.to_numeric(df['units_sold'], errors='coerce')
df['unit_price'] = pd.to_numeric(df['unit_price'], errors='coerce')
df['discount_pct'] = pd.to_numeric(df['discount_pct'], errors='coerce')
`;

  try {
    await App.pyodide.runPythonAsync(setupCode + "\n" + code);
    const out = stdout.trim();
    showOutput(outputEl, out, null, "success");
    return out;
  } catch (err) {
    showOutput(outputEl, stdout.trim(), err.message, "error");
    return null;
  }
}

/* ─── OUTPUT RENDERING ─────────────────────────────────────── */
function showOutput(el, stdout, message, type) {
  if (!el) return;
  el.innerHTML = "";

  if (type === "running") {
    el.innerHTML = `<div class="out-running"><span class="spinner"></span>Running Python…</div>`;
    return;
  }

  let html = "";
  if (stdout) {
    const escaped = stdout.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    html += `<div class="out-stdout">${escaped}</div>`;
  }
  if (message && type === "error") {
    const clean = message.replace("PythonError: ", "").replace(/File "<exec>",\s*/g, "");
    const escaped = clean.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    html += `<div class="out-error"><span class="err-icon">✕</span>${escaped}</div>`;
  }
  if (message && type === "warning") {
    html += `<div class="out-warning"><span>⏳</span> ${message}</div>`;
  }
  if (message && type === "success" && !stdout) {
    html += `<div class="out-empty">No output. Add a print() statement to see results.</div>`;
  }
  el.innerHTML = html || `<div class="out-empty">No output yet.</div>`;
}

function showValidation(el, passed) {
  if (!el) return;
  if (passed === null) { el.innerHTML = ""; return; }
  el.innerHTML = passed
    ? `<div class="val-pass"><span>✓</span> Correct! Well done.</div>`
    : `<div class="val-fail"><span>✕</span> Not quite — check your output and try again.</div>`;
}

function validateOutput(output, exercise) {
  if (!output || !exercise.validation) return null;
  const v = exercise.validation;
  if (v.type === "contains") {
    return v.values.every(val => output.toLowerCase().includes(String(val).toLowerCase()));
  }
  if (v.type === "exact") {
    return output.trim() === String(v.value).trim();
  }
  return null;
}

/* ─── CODEMIRROR SETUP ─────────────────────────────────────── */
function createEditor(textareaId, code = "") {
  const el = document.getElementById(textareaId);
  if (!el) return null;
  if (App.editors[textareaId]) {
    App.editors[textareaId].toTextArea();
    delete App.editors[textareaId];
  }
  const editor = CodeMirror.fromTextArea(el, {
    mode: "python",
    theme: "dracula",
    lineNumbers: true,
    indentUnit: 4,
    tabSize: 4,
    indentWithTabs: false,
    lineWrapping: false,
    autofocus: false,
    extraKeys: {
      Tab: function(cm) {
        if (cm.somethingSelected()) cm.indentSelection("add");
        else cm.replaceSelection("    ", "end");
      }
    }
  });
  editor.setValue(code);
  App.editors[textareaId] = editor;
  return editor;
}

/* ─── PYTHON STATUS INDICATOR ──────────────────────────────── */
function updatePyStatus(state, msg) {
  const dots = document.querySelectorAll(".py-status-dot");
  const labels = document.querySelectorAll(".py-status-label");
  dots.forEach(d => { d.className = `py-status-dot ${state}`; });
  labels.forEach(l => {
    l.textContent = state === "ready" ? "Python ready"
                  : state === "loading" ? "Loading Python…"
                  : state === "error" ? "Python error"
                  : "Python not loaded";
  });
}

/* ─── SIDEBAR PROGRESS ─────────────────────────────────────── */
function updateSidebarProgress() {
  const total = 12 * 5; // 12 days × 5 exercises
  const done = totalCompleted();
  const pct = Math.round((done / total) * 100);

  const bar = document.getElementById("sidebar-progress-bar");
  const label = document.getElementById("sidebar-progress-label");
  if (bar) bar.style.width = `${pct}%`;
  if (label) label.textContent = `${done} exercises complete`;

  // Update day items
  document.querySelectorAll(".day-nav-item").forEach(item => {
    const day = parseInt(item.dataset.day);
    const prog = App.progress[`lesson_${day}`];
    const dot = item.querySelector(".day-dot");
    if (!dot) return;
    if (prog && prog.exercisesDone && prog.exercisesDone.length === 5) {
      dot.className = "day-dot complete"; dot.textContent = "✓";
    } else if (prog && prog.seen) {
      const count = prog.exercisesDone ? prog.exercisesDone.length : 0;
      dot.className = "day-dot in-progress"; dot.textContent = count;
    } else {
      dot.className = "day-dot"; dot.textContent = "";
    }
  });
}

/* ─── VIEW: DASHBOARD ──────────────────────────────────────── */
function showDashboard() {
  App.currentView = "dashboard";
  const PHASES = [
    { label: "Phase 1 · Foundation", color: "#5B8DF6", days: [1,2,3] },
    { label: "Phase 2 · Analysis", color: "#10B981", days: [4,5,6,7] },
    { label: "Phase 3 · Visualization", color: "#F59E0B", days: [8,9,10] },
    { label: "Phase 4 · Projects", color: "#8B5CF6", days: [11,12] },
  ];
  const TITLES = {
    1:"Pandas Basics", 2:"Data Cleaning", 3:"Filter & Sort",
    4:"GroupBy & Pivot", 5:"KPI Analysis", 6:"Merge & Join",
    7:"Time Series", 8:"Matplotlib", 9:"Seaborn", 10:"Reporting",
    11:"Sales Project", 12:"Churn Project"
  };

  const done = totalCompleted();
  const total = 12 * 5;
  const pct = Math.round((done / total) * 100);

  let html = `
  <div class="dash-hero">
    <div class="dash-greeting">Python for Business Analysts</div>
    <div class="dash-sub">Work through real business data problems. No installation needed.</div>
    <div class="dash-stats">
      <div class="dash-stat"><span class="ds-num">${done}</span><span class="ds-lbl">Exercises Done</span></div>
      <div class="dash-stat"><span class="ds-num">${pct}%</span><span class="ds-lbl">Progress</span></div>
      <div class="dash-stat"><span class="ds-num">12</span><span class="ds-lbl">Days</span></div>
      <div class="dash-stat"><span class="ds-num">60</span><span class="ds-lbl">Exercises</span></div>
    </div>
    <div class="dash-progress-bar-wrap">
      <div class="dash-progress-bar" style="width: ${pct}%"></div>
    </div>
  </div>`;

  PHASES.forEach(phase => {
    html += `<div class="dash-phase-label" style="--phase-color:${phase.color}">${phase.label}</div>`;
    html += `<div class="dash-day-grid">`;
    phase.days.forEach(day => {
      const prog = App.progress[`lesson_${day}`];
      const exDone = prog && prog.exercisesDone ? prog.exercisesDone.length : 0;
      const isSeen = prog && prog.seen;
      const isAvailable = window.LESSONS && window.LESSONS[day];
      const statusClass = exDone === 5 ? "complete" : isSeen ? "in-progress" : isAvailable ? "available" : "locked";
      const statusLabel = exDone === 5 ? "Complete" : isSeen ? `${exDone}/5 done` : isAvailable ? "Start" : "Coming soon";
      const icon = window.LESSONS && window.LESSONS[day] ? window.LESSONS[day].icon : "📖";

      html += `
      <div class="day-card ${statusClass}" ${isAvailable ? `onclick="showLesson(${day})"` : ""}>
        <div class="day-card-top">
          <span class="day-icon">${icon}</span>
          <span class="day-num">Day ${day}</span>
        </div>
        <div class="day-card-title">${TITLES[day]}</div>
        <div class="day-card-footer">
          <span class="day-status-pill ${statusClass}">${statusLabel}</span>
          ${isAvailable ? `<span class="day-arrow">→</span>` : ""}
        </div>
      </div>`;
    });
    html += `</div>`;
  });

  setMainContent(html);
}

/* ─── VIEW: LESSON ─────────────────────────────────────────── */
function showLesson(day) {
  const lesson = window.LESSONS && window.LESSONS[day];
  if (!lesson) { alert("This lesson is coming soon!"); return; }

  App.currentView = "lesson";
  App.currentDay = day;
  markLessonSeen(day);
  highlightSidebarDay(day);

  // Render concept sections
  let conceptHtml = "";
  lesson.conceptSections.forEach(sec => {
    conceptHtml += `<div class="concept-section">
      <h3 class="concept-title">${sec.title}</h3>
      <p class="concept-body">${sec.content}</p>`;
    if (sec.analogy) {
      conceptHtml += `<div class="concept-analogy">${sec.analogy}</div>`;
    }
    if (sec.table) {
      conceptHtml += `<table class="concept-table"><thead><tr>`;
      sec.table[0].forEach(h => { conceptHtml += `<th>${h}</th>`; });
      conceptHtml += `</tr></thead><tbody>`;
      sec.table.slice(1).forEach(row => {
        conceptHtml += `<tr>`;
        row.forEach(cell => { conceptHtml += `<td>${cell}</td>`; });
        conceptHtml += `</tr>`;
      });
      conceptHtml += `</tbody></table>`;
    }
    conceptHtml += `</div>`;
  });

  const html = `
  <div class="lesson-layout">
    <!-- LEFT: Concept -->
    <div class="lesson-left">
      <div class="lesson-breadcrumb">
        <button class="back-btn" onclick="showDashboard()">← Dashboard</button>
        <span class="breadcrumb-sep">/</span>
        <span>Day ${lesson.id}: ${lesson.title}</span>
      </div>

      <div class="lesson-header">
        <span class="lesson-icon">${lesson.icon}</span>
        <div>
          <div class="lesson-phase-badge" style="background: ${lesson.phaseColor}20; color: ${lesson.phaseColor}">
            ${lesson.phaseLabel}
          </div>
          <h2 class="lesson-title">${lesson.title}</h2>
          <div class="lesson-subtitle">${lesson.subtitle}</div>
        </div>
      </div>

      <div class="biz-framework">
        <div class="biz-row">
          <span class="biz-label">🎯 Business Problem</span>
          <p>${lesson.businessFramework.problem}</p>
        </div>
        <div class="biz-row">
          <span class="biz-label">📈 KPI Impacted</span>
          <p>${lesson.businessFramework.kpi}</p>
        </div>
        <div class="biz-row">
          <span class="biz-label">✅ Decision Supported</span>
          <p>${lesson.businessFramework.decision}</p>
        </div>
      </div>

      ${conceptHtml}

      <div class="lesson-example-title">Example: ${lesson.codeExample.title}</div>
      <p class="lesson-example-desc">Try the code in the editor → click <strong>▶ Run Code</strong></p>

      <button class="cta-btn" onclick="showExercises(${day})">
        Practice Exercises →
      </button>
    </div>

    <!-- RIGHT: Editor -->
    <div class="lesson-right">
      <div class="editor-header">
        <span class="editor-label">▶ Interactive Editor</span>
        <div class="editor-actions">
          <button class="btn-run" onclick="runLessonCode()">▶ Run Code</button>
          <button class="btn-clear" onclick="clearLessonOutput()">Clear</button>
        </div>
      </div>
      <div class="editor-wrap">
        <textarea id="lesson-editor-ta">${lesson.codeExample.code}</textarea>
      </div>
      <div class="output-header">
        <span>Output</span>
        <span class="py-status-dot loading"></span>
        <span class="py-status-label">Loading Python…</span>
      </div>
      <div id="lesson-output" class="output-area">
        <div class="out-empty">Click "▶ Run Code" to see output</div>
      </div>
    </div>
  </div>`;

  setMainContent(html);

  // Init editor after DOM update
  setTimeout(() => {
    createEditor("lesson-editor-ta", lesson.codeExample.code);
    updatePyStatus(App.pyReady ? "ready" : App.pyLoading ? "loading" : "idle");
  }, 50);
}

async function runLessonCode() {
  const editor = App.editors["lesson-editor-ta"];
  if (!editor) return;
  const code = editor.getValue();
  const outputEl = document.getElementById("lesson-output");
  await runPython(code, outputEl);
}

function clearLessonOutput() {
  const el = document.getElementById("lesson-output");
  if (el) el.innerHTML = `<div class="out-empty">Output cleared.</div>`;
}

/* ─── VIEW: EXERCISES ──────────────────────────────────────── */
function showExercises(day, exerciseIdx = 0) {
  const lesson = window.LESSONS && window.LESSONS[day];
  if (!lesson) return;

  App.currentView = "exercise";
  App.currentDay = day;
  App.currentExerciseIdx = exerciseIdx;
  highlightSidebarDay(day);

  renderExerciseView(lesson, exerciseIdx);
}

function renderExerciseView(lesson, idx) {
  const ex = lesson.exercises[idx];
  const prog = App.progress[`lesson_${lesson.id}`] || {};
  const done = prog.exercisesDone || [];

  // Build nav dots
  let navDots = "";
  lesson.exercises.forEach((e, i) => {
    const isDone = done.includes(e.id);
    const isActive = i === idx;
    navDots += `<button class="ex-dot ${isDone ? "done" : ""} ${isActive ? "active" : ""}"
      onclick="showExercises(${lesson.id}, ${i})" title="${e.title}">
      ${isDone ? "✓" : i + 1}
    </button>`;
  });

  const hintsShown = App.hintCounts[ex.id] || 0;

  const html = `
  <div class="exercise-layout">
    <!-- LEFT: Problem -->
    <div class="exercise-left">
      <div class="ex-breadcrumb">
        <button class="back-btn" onclick="showLesson(${lesson.id})">← Lesson</button>
        <span class="breadcrumb-sep">/</span>
        <span>Exercises</span>
      </div>

      <div class="ex-nav-header">
        <span class="ex-nav-title">Day ${lesson.id} · ${lesson.title}</span>
        <div class="ex-dots">${navDots}</div>
      </div>

      <div class="ex-card">
        <div class="ex-top">
          <span class="difficulty-badge" style="background:${ex.difficultyColor}20;color:${ex.difficultyColor}">
            ${ex.difficulty}
          </span>
          <span class="ex-counter">${idx + 1} / ${lesson.exercises.length}</span>
        </div>
        <h3 class="ex-title">${ex.title}</h3>
        <div class="ex-biz-ctx">${ex.businessContext}</div>
        <div class="ex-divider"></div>
        <div class="ex-problem">${ex.problem}</div>
      </div>

      <div class="ex-hints" id="hints-panel">
        <div class="hints-header">
          <span>💡 Hints</span>
          <span class="hints-count">${hintsShown}/${ex.hints.length} shown</span>
        </div>
        ${ex.hints.slice(0, hintsShown).map((h, i) =>
          `<div class="hint-item"><span class="hint-num">${i+1}</span>${h}</div>`
        ).join("")}
        ${hintsShown < ex.hints.length
          ? `<button class="btn-hint" onclick="showNextHint('${ex.id}', ${lesson.id}, ${idx})">Show hint ${hintsShown + 1}</button>`
          : `<div class="hints-all-shown">All hints shown — try the solution if still stuck</div>`
        }
      </div>

      <div class="ex-footer-nav">
        ${idx > 0
          ? `<button class="btn-nav" onclick="showExercises(${lesson.id}, ${idx - 1})">← Previous</button>`
          : `<button class="btn-nav" onclick="showLesson(${lesson.id})">← Back to Lesson</button>`}
        ${idx < lesson.exercises.length - 1
          ? `<button class="btn-nav primary" onclick="showExercises(${lesson.id}, ${idx + 1})">Next →</button>`
          : `<button class="btn-nav primary" onclick="showDashboard()">Finish Day ${lesson.id} →</button>`}
      </div>
    </div>

    <!-- RIGHT: Editor -->
    <div class="exercise-right">
      <div class="editor-header">
        <span class="editor-label">💻 Your Code</span>
        <div class="editor-actions">
          <button class="btn-run" onclick="runExerciseCode()">▶ Run Code</button>
          <button class="btn-secondary" onclick="toggleSolution(${lesson.id}, ${idx})">Show Solution</button>
          <button class="btn-ghost" onclick="resetExercise(${lesson.id}, ${idx})">Reset</button>
        </div>
      </div>
      <div class="editor-wrap">
        <textarea id="exercise-editor-ta">${ex.starterCode}</textarea>
      </div>
      <div class="output-header">
        <span>Output</span>
        <span class="py-status-dot ${App.pyReady ? 'ready' : 'loading'}"></span>
        <span class="py-status-label">${App.pyReady ? 'Python ready' : 'Loading Python…'}</span>
      </div>
      <div id="exercise-output" class="output-area">
        <div class="out-empty">Click "▶ Run Code" to execute</div>
      </div>
      <div id="validation-result"></div>

      <div id="solution-panel" class="solution-panel hidden">
        <div class="solution-header">
          <span>✅ Reference Solution</span>
          <button class="btn-ghost small" onclick="copySolution(${lesson.id}, ${idx})">Copy</button>
        </div>
        <pre class="solution-code">${escHtml(ex.solution)}</pre>
      </div>
    </div>
  </div>`;

  setMainContent(html);

  setTimeout(() => {
    createEditor("exercise-editor-ta", ex.starterCode);
    updatePyStatus(App.pyReady ? "ready" : App.pyLoading ? "loading" : "idle");
  }, 50);
}

async function runExerciseCode() {
  const lesson = window.LESSONS[App.currentDay];
  const ex = lesson.exercises[App.currentExerciseIdx];
  const editor = App.editors["exercise-editor-ta"];
  if (!editor) return;

  const code = editor.getValue();
  const outputEl = document.getElementById("exercise-output");
  const valEl = document.getElementById("validation-result");

  const output = await runPython(code, outputEl);
  if (output !== null) {
    const passed = validateOutput(output, ex);
    showValidation(valEl, passed);
    if (passed) {
      markExerciseDone(ex.id, App.currentDay);
      // Brief celebration
      valEl.querySelector(".val-pass").classList.add("celebrate");
    }
  }
}

function resetExercise(day, idx) {
  const ex = window.LESSONS[day].exercises[idx];
  const editor = App.editors["exercise-editor-ta"];
  if (editor) editor.setValue(ex.starterCode);
  const out = document.getElementById("exercise-output");
  const val = document.getElementById("validation-result");
  if (out) out.innerHTML = `<div class="out-empty">Code reset to starter.</div>`;
  if (val) val.innerHTML = "";
}

function toggleSolution(day, idx) {
  const panel = document.getElementById("solution-panel");
  if (!panel) return;
  const isHidden = panel.classList.contains("hidden");
  panel.classList.toggle("hidden");
  const btn = document.querySelector(".btn-secondary");
  if (btn) btn.textContent = isHidden ? "Hide Solution" : "Show Solution";
}

function copySolution(day, idx) {
  const ex = window.LESSONS[day].exercises[idx];
  navigator.clipboard.writeText(ex.solution).then(() => {
    const btn = document.querySelector(".solution-panel .btn-ghost");
    if (btn) { btn.textContent = "Copied!"; setTimeout(() => btn.textContent = "Copy", 1500); }
  });
}

function showNextHint(exId, day, idx) {
  App.hintCounts[exId] = (App.hintCounts[exId] || 0) + 1;
  renderExerciseView(window.LESSONS[day], idx);
  // Restore editor content
  const editor = App.editors["exercise-editor-ta"];
  // Editor gets recreated — restore if cached
}

function updateExerciseNav(dayId) {
  // Refresh dots if currently in exercise view for this day
  if (App.currentView === "exercise" && App.currentDay === dayId) {
    const dots = document.querySelectorAll(".ex-dot");
    const prog = App.progress[`lesson_${dayId}`] || {};
    const done = prog.exercisesDone || [];
    const lesson = window.LESSONS[dayId];
    dots.forEach((dot, i) => {
      const isDone = done.includes(lesson.exercises[i].id);
      if (isDone) { dot.classList.add("done"); dot.textContent = "✓"; }
    });
  }
}

/* ─── SIDEBAR ──────────────────────────────────────────────── */
function buildSidebar() {
  const TITLES = {
    1:"Pandas Basics", 2:"Data Cleaning", 3:"Filter & Sort",
    4:"GroupBy & Pivot", 5:"KPI Analysis", 6:"Merge & Join",
    7:"Time Series", 8:"Matplotlib", 9:"Seaborn", 10:"Reporting",
    11:"Sales Project", 12:"Churn Project"
  };
  const PHASES = [
    { label: "Foundation", days: [1,2,3], color: "#5B8DF6" },
    { label: "Analysis", days: [4,5,6,7], color: "#10B981" },
    { label: "Visualization", days: [8,9,10], color: "#F59E0B" },
    { label: "Projects", days: [11,12], color: "#8B5CF6" },
  ];

  let html = "";
  PHASES.forEach(phase => {
    html += `<div class="sidebar-phase">
      <div class="sidebar-phase-label" style="color:${phase.color}">${phase.label}</div>`;
    phase.days.forEach(day => {
      const available = window.LESSONS && window.LESSONS[day];
      html += `<div class="day-nav-item ${available ? "" : "locked"}" data-day="${day}"
        ${available ? `onclick="showLesson(${day})"` : ""}>
        <span class="day-dot"></span>
        <span class="day-nav-text">Day ${day} · ${TITLES[day]}</span>
      </div>`;
    });
    html += `</div>`;
  });

  document.getElementById("sidebar-day-list").innerHTML = html;
  updateSidebarProgress();
}

function highlightSidebarDay(day) {
  document.querySelectorAll(".day-nav-item").forEach(el => el.classList.remove("active"));
  const item = document.querySelector(`.day-nav-item[data-day="${day}"]`);
  if (item) item.classList.add("active");
}

/* ─── UTILITY ──────────────────────────────────────────────── */
function setMainContent(html) {
  const main = document.getElementById("main-content");
  if (main) { main.innerHTML = html; main.scrollTop = 0; }
}

function escHtml(str) {
  return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

/* ─── DARK MODE ────────────────────────────────────────────── */
function toggleDarkMode() {
  App.darkMode = !App.darkMode;
  document.documentElement.classList.toggle("dark", App.darkMode);
  localStorage.setItem("pyba_dark", App.darkMode);
  const btn = document.getElementById("dark-mode-btn");
  if (btn) btn.textContent = App.darkMode ? "☀ Light" : "☾ Dark";
}

/* ─── INIT ─────────────────────────────────────────────────── */
function init() {
  // Apply dark mode
  if (App.darkMode) document.documentElement.classList.add("dark");

  // Build sidebar
  buildSidebar();

  // Show dashboard
  showDashboard();

  // Start Pyodide loading in background
  initPyodide();

  // Dark mode button
  const dmBtn = document.getElementById("dark-mode-btn");
  if (dmBtn) {
    dmBtn.textContent = App.darkMode ? "☀ Light" : "☾ Dark";
    dmBtn.addEventListener("click", toggleDarkMode);
  }

  // Logo → dashboard
  const logo = document.getElementById("logo");
  if (logo) logo.addEventListener("click", showDashboard);
}

window.addEventListener("DOMContentLoaded", init);
