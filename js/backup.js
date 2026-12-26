// Backup: export all app data to a file, and import it back.
const exportBtn = document.getElementById("export-btn");
const importBtn = document.getElementById("import-btn");
const importFile = document.getElementById("import-file");
const backupInfo = document.getElementById("backup-info");

const BACKUP_DEFAULTS = { tasks: [], history: {}, restDays: [] };

function showBackupInfo() {
  const last = localStorage.getItem("lastBackup");
  if (!last) {
    backupInfo.textContent = "No backup yet. Export one and keep the file safe.";
    return;
  }
  const old = last < shiftKey(getTodayKey(), -7);
  backupInfo.textContent = `Last backup: ${last}${old ? " (over a week ago)" : ""}`;
}

function exportBackup() {
  const data = {};
  Object.keys(BACKUP_DEFAULTS).forEach((key) => {
    const raw = localStorage.getItem(key);
    data[key] = raw ? JSON.parse(raw) : BACKUP_DEFAULTS[key];
  });
  data.lastDate = localStorage.getItem("lastDate");

  const file = { app: "365", version: 1, exportedAt: new Date().toISOString(), data };
  const blob = new Blob([JSON.stringify(file, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `365-backup-${getTodayKey()}.json`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);

  localStorage.setItem("lastBackup", getTodayKey());
  showBackupInfo();
}

function isValidBackup(file) {
  return (
    file &&
    file.app === "365" &&
    file.data &&
    Array.isArray(file.data.tasks) &&
    Array.isArray(file.data.restDays) &&
    file.data.history !== null &&
    typeof file.data.history === "object"
  );
}

function importBackup(file) {
  const reader = new FileReader();
  reader.onload = () => {
    let parsed;
    try {
      parsed = JSON.parse(reader.result);
    } catch (err) {
      alert("That file is not a valid backup.");
      return;
    }
    if (!isValidBackup(parsed)) {
      alert("That file is not a 365 backup.");
      return;
    }
    if (!confirm("Replace everything on this phone with this backup? This cannot be undone.")) {
      return;
    }
    Object.keys(BACKUP_DEFAULTS).forEach((key) => {
      localStorage.setItem(key, JSON.stringify(parsed.data[key]));
    });
    if (parsed.data.lastDate) {
      localStorage.setItem("lastDate", parsed.data.lastDate);
    }
    location.reload();
  };
  reader.readAsText(file);
}

exportBtn.addEventListener("click", exportBackup);
importBtn.addEventListener("click", () => importFile.click());
importFile.addEventListener("change", () => {
  const file = importFile.files[0];
  if (file) importBackup(file);
  importFile.value = "";
});

// Ask the browser not to clear this app's data when the phone is low on space.
if (navigator.storage && navigator.storage.persist) {
  navigator.storage.persist();
}

showBackupInfo();