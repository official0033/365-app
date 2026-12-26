// all constants important for implementing later
const todayEl = document.getElementById("today");
const date = new Date();
const THRESHOLD = 0.77;
const MAX_REST = 3;
const progressEl = document.getElementById("progress");
const streakEL = document.getElementById("streak");
const restInfo = document.getElementById("rest-info");
const restTodayBtn = document.getElementById("rest-today-btn");
const restTomorrowBtn = document.getElementById("rest-tomorrow-btn");
const restConfirm = document.getElementById("rest-confirm");
const restMsg = document.getElementById("rest-msg");
const restYes = document.getElementById("rest-yes");
const restNo = document.getElementById("rest-no");
const restUndoBtn = document.getElementById("rest-undo-btn");
const dashSummary = document.getElementById("dash-summary");
const heatmapEl = document.getElementById("heatmap");
const heatmapWrap = document.getElementById("heatmap-wrap");
const manageBtn = document.getElementById("manage-btn");
let manageMode = false;

//codes for Rest day buttons only.
let pendingKey = null;
restTodayBtn.addEventListener("click", () => {
  pendingKey = getTodayKey();
  restMsg.textContent = "Use a rest day for today? This cannot be undone.";
  restConfirm.hidden = false;
});
restTomorrowBtn.addEventListener("click", () => {
  pendingKey = shiftKey(getTodayKey(), 1);
  restMsg.textContent = "Use a rest day for tomorrow?";
  restConfirm.hidden = false;
});
restNo.addEventListener("click", () => {
  restConfirm.hidden = true;
  pendingKey = null;
});
restYes.addEventListener("click", () => {
  addRestDay(pendingKey);
  restConfirm.hidden = true;
  pendingKey = null;
  updateToday();
});
restUndoBtn.addEventListener("click", () => {
  removeRestDay(shiftKey(getTodayKey(), 1));
  updateToday();
});
//..............................................................

todayEl.textContent = date.toLocaleDateString("en-GB", {
  weekday: "short",
  day: "numeric",
  month: "short",
  year: "numeric",
});

function dateToKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}
function getTodayKey() {
  return dateToKey(new Date());
}
function shiftKey(key, days) {
  const [y, m, d] = key.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  date.setDate(date.getDate() + days);
  return dateToKey(date);
}
function newId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

const newTask = document.getElementById("new-task");
const addBtn = document.getElementById("add-btn");
const taskList = document.getElementById("task-list");

addBtn.addEventListener("click", fn);

function fn() {
  const taskText = newTask.value.trim();
  if (!taskText) {
    return;
  }
  tasks.push({
    id: newId(),
    text: taskText,
    done: false,
    startDate: getTodayKey(),
  });
  saveTasks();
  render();

  newTask.value = "";
}

let tasks = [
  { text: "Study 1 hour", done: false },
  { text: "Workout", done: false },
  { text: "Read a book", done: false },
];
const saved = localStorage.getItem("tasks");
if (saved) {
  tasks = JSON.parse(saved);
}
tasks.forEach((task) => {
  if (task.archived && !task.archivedFrom) {
    task.archivedFrom = task.archivedDate || getTodayKey();
  }
});
tasks.forEach((task) => {
  if (!task.startDate) task.startDate = getTodayKey();
  if (!task.id) task.id = newId();
});
localStorage.setItem("tasks", JSON.stringify(tasks));

let history = {};
const histSave = localStorage.getItem("history");
if (histSave) {
  history = JSON.parse(histSave);
}
let restDays = [];
const restSave = localStorage.getItem("restDays");
if (restSave) {
  restDays = JSON.parse(restSave);
}
function checkNewDay() {
  if (localStorage.getItem("lastDate") !== getTodayKey()) {
    tasks.forEach((task) => (task.done = false));
    localStorage.setItem("lastDate", getTodayKey());
    saveTasks();
    todayEl.textContent = new Date().toLocaleDateString("en-GB", {
      weekday: "short",
      day: "numeric",
      month: "short",
      year: "numeric",
    });
    render();
  }
}
checkNewDay();
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) checkNewDay();
});

function getStreak() {
  let streak = 0;
  const todayRec = history[getTodayKey()];
  if (todayRec && todayRec.counts && !restDays.includes(getTodayKey())) {
    streak++;
  }
  let key = shiftKey(getTodayKey(), -1); // key = the last day's date.
  while (restDays.includes(key) || (history[key] && history[key].counts)) {
    if (!restDays.includes(key)) {
      streak++;
    }
    key = shiftKey(key, -1);
    //if tab freezes close it then re-correct the while loop and reopen tab.
  }
  return streak;
}

function render() {
  taskList.innerHTML = "";
  activeTasks().forEach((task) => {
    const li = document.createElement("li");
    const label = document.createElement("label");
    const input = document.createElement("input");

    input.type = "checkbox";
    input.checked = task.done;
    input.addEventListener("change", () => {
      task.done = input.checked;
      saveTasks();
    });
    label.append(`${task.text}`, input);
    li.appendChild(label);
    if (manageMode) {
      const tools = document.createElement("div");
      tools.className = "goal-tools";

      const renameBtn = document.createElement("button");
      renameBtn.textContent = "Rename";
      renameBtn.addEventListener("click", () => renameTask(task));

      if (task.archivedFrom) {
        const note = document.createElement("span");
        note.className = "goal-note";
        note.textContent = "Archives tomorrow";

        const keepBtn = document.createElement("button");
        keepBtn.textContent = "Keep";
        keepBtn.addEventListener("click", () => keepTask(task));

        tools.append(note, renameBtn, keepBtn);
      } else {
        const archiveBtn = document.createElement("button");
        archiveBtn.textContent = "Archive";
        archiveBtn.className = "archive";
        archiveBtn.addEventListener("click", () => archiveTask(task));

        tools.append(renameBtn, archiveBtn);
      }
      li.appendChild(tools);
    }
    taskList.appendChild(li);
  });
}

function saveTasks() {
  localStorage.setItem("tasks", JSON.stringify(tasks));
  updateToday();
}

function saveHistory() {
  localStorage.setItem("history", JSON.stringify(history));
}

// functions for dashboard and heatmap
function getFirstDay() {
  const keys = Object.keys(history).sort();
  return keys.length ? keys[0] : getTodayKey();
}

function getCompletion() {
  const today = getTodayKey();
  let key = getFirstDay();
  let eligible = 0;
  let counted = 0;
  while (key <= today) {
    const rec = history[key];
    const isRest = restDays.includes(key);
    const inProgress = key === today && !(rec && rec.counts);
    if (!isRest && !inProgress) {
      eligible++;
      if (rec && rec.counts) {
        counted++;
      }
    }
    key = shiftKey(key, 1);
  }
  const percent = eligible === 0 ? 0 : Math.round((counted / eligible) * 100);
  return { counted, eligible, percent };
}

function cellClass(key) {
  const rec = history[key];
  if (key > getTodayKey()) return "empty";
  if (restDays.includes(key)) return "rest";
  if (rec && rec.counts) return "done";
  if (key < getFirstDay()) return "empty";
  if (key === getTodayKey()) return "today";
  return "missed";
}

function renderHeatmap() {
  heatmapEl.innerHTML = "";
  const today = getTodayKey();
  const span = 52 * 7 + new Date().getDay();
  let key = shiftKey(today, -span);
  for (let i = 0; i <= span; i++) {
    const cell = document.createElement("div");
    cell.className = "cell " + cellClass(key);
    cell.title = key;
    heatmapEl.appendChild(cell);
    key = shiftKey(key, 1);
  }
  heatmapWrap.scrollLeft = heatmapWrap.scrollWidth;
}

function updateDashboard() {
  const c = getCompletion();
  dashSummary.textContent = `${c.percent}% completion (${c.counted} of ${c.eligible} days)`;
  renderHeatmap();
}

// functions for rest days.
function saveRestDays() {
  localStorage.setItem("restDays", JSON.stringify(restDays));
}
function restUsedInMonth(key) {
  return restDays.filter((d) => d.slice(0, 7) === key.slice(0, 7)).length;
}
function addRestDay(key) {
  if (key !== getTodayKey() && key !== shiftKey(getTodayKey(), 1)) {
    return false;
  }
  if (restDays.includes(key)) {
    return false;
  }
  if (restUsedInMonth(key) >= MAX_REST) {
    return false;
  }
  restDays.push(key);
  saveRestDays();
  return true;
}
function removeRestDay(key) {
  if (key !== shiftKey(getTodayKey(), 1)) {
    return false;
  }
  if (!restDays.includes(key)) {
    return false;
  }
  restDays = restDays.filter((d) => d !== key);
  saveRestDays();
  return true;
}
function updateRestUI() {
  const left = MAX_REST - restUsedInMonth(getTodayKey());
  restInfo.textContent = `Rest days left this month: ${left} of ${MAX_REST}`;
  const todayKey = getTodayKey();
  const tomorrowKey = shiftKey(getTodayKey(), 1);
  restTodayBtn.disabled =
    getStats().counts ||
    restDays.includes(todayKey) ||
    restUsedInMonth(todayKey) >= MAX_REST;
  restTomorrowBtn.disabled =
    restDays.includes(tomorrowKey) || restUsedInMonth(tomorrowKey) >= MAX_REST;
  restUndoBtn.hidden = !restDays.includes(tomorrowKey);
}
//........................................................
manageBtn.addEventListener("click", () => {
  manageMode = !manageMode;
  manageBtn.textContent = manageMode ? "Done managing" : "Manage goals";
  render();
});

function activeTasks() {
  return tasks.filter(
    (task) => !task.archivedFrom || task.archivedFrom > getTodayKey(),
  );
}
function renameTask(task) {
  const name = prompt("Rename goal", task.text);
  if (name === null) return;
  const clean = name.trim();
  if (!clean) return;
  task.text = clean;
  saveTasks();
  render();
}

function archiveTask(task) {
  const ok = confirm(
    `Archive "${task.text}"? It stays on your list today and leaves from tomorrow. Past days stay unchanged.`,
  );
  if (!ok) return;
  task.archivedFrom = shiftKey(getTodayKey(), 1);
  saveTasks();
  render();
}

function keepTask(task) {
  delete task.archivedFrom;
  saveTasks();
  render();
}

function getStats() {
  const list = activeTasks();
  const total = list.length;
  const doneCount = list.filter((task) => task.done).length;
  const ratio = total === 0 ? 0 : doneCount / total; // its same like python: 0 if total == 0 else doneCount / total
  return {
    doneCount,
    total,
    percent: Math.round(ratio * 100),
    counts: ratio >= THRESHOLD,
  };
}

function updateToday() {
  const s = getStats();

  const goals = {};
  activeTasks().forEach((task) => { goals[task.id] = task.done; });
  history[getTodayKey()] = { done: s.doneCount, total: s.total, counts: s.counts, goals };

  saveHistory();
  progressEl.textContent = `${s.percent}% done, ${s.counts ? "today counts ✅" : "keep going"}`;
  streakEL.textContent = `Current streak: ${getStreak()} days`;
  updateRestUI();
  updateDashboard();
}

render();
updateToday();
updateRestUI();
