# Day 5: Rename and Archive Goals

**Goal:** goals can be renamed and archived without touching any past day.

**Starting point:** the Day 4 app, with the checklist, streak, rest days and dashboard.

**Final result:** a "Manage goals" button under the Add button. When it is on, every goal card shows Rename and Archive. Archiving takes effect from tomorrow, and can be cancelled until then.

---

## Design decisions

- **Archive is a date, not a delete.** The goal stays in `tasks` with `archivedFrom` set to tomorrow's key, so nothing is lost.
- **Archiving starts tomorrow, not today.** Otherwise someone could archive their unfinished goals at night to push the day over 77%.
- **Until tomorrow, a goal can be kept again** with a Keep button, like undoing tomorrow's rest day.
- **Rename and archive tools only show in Manage mode**, so a normal day of ticking never touches them.
- **Past days never change.** `history` stores each day's totals as they were saved that day, not the live goal list, so there is nothing to rewrite.
- **No "no goals yet" message.** If someone has no goals, they have no reason to use the app.

## Step 5a: Manage mode

**What it does:** a button toggles `manageMode` between `true` and `false` and redraws the list. In `render`, the Rename and Archive buttons are only built when `manageMode` is on.

**New concepts**

- `manageMode = !manageMode` flips a true/false value.
- **Closures:** `() => renameTask(task)` remembers which `task` the button belongs to, because it is created inside the `forEach`. So we never need ids or array positions.
- An element made with `createElement` stays invisible until it is attached with `appendChild`.

**Checkpoint:** tapping Manage goals shows Rename and Archive on every card, and tapping it again hides them.

## Step 5b: Rename

```js
function renameTask(task) {
  const name = prompt("Rename goal", task.text);
  if (name === null) return;
  const clean = name.trim();
  if (!clean) return;
  task.text = clean;
  saveTasks();
  render();
}
```

`prompt` returns `null` when the dialog is cancelled, so the first check stops there. The second check stops an empty name.

**Checkpoint:** a renamed goal keeps its new name after a refresh.

## Step 5c: Archive from tomorrow, and Keep

```js
function activeTasks() {
  return tasks.filter((task) => !task.archivedFrom || task.archivedFrom > getTodayKey());
}

function archiveTask(task) {
  const ok = confirm(`Archive "${task.text}"? It stays on your list today and leaves from tomorrow. Past days stay unchanged.`);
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
```

`activeTasks()` is the one place that decides what is on today's list. Both `render` and `getStats` use it, so the checklist and the percentage always agree. `task.archivedFrom > getTodayKey()` compares dates as text, the same trick as the dashboard.

A small migration loop upgrades goals that were archived with the old `archived: true` flag, so they stay hidden.

**Checkpoint:** an archived goal stays on today's list with "Archives tomorrow" and a Keep button. After changing its `archivedFrom` to an old date in Local Storage and refreshing, it is gone, and the percentage recalculates without it.

---

## Day 5 final checklist

- [ ] Manage goals shows and hides Rename and Archive.
- [ ] Rename works and survives a refresh.
- [ ] Archive keeps the goal on today's list and shows "Archives tomorrow".
- [ ] Keep cancels the archive.
- [ ] Past days in the heatmap and the percentage did not change.
- [ ] No red errors in the Console.

## In my own words

- **Why do old days in the heatmap not change when I archive or rename a goal?**
  ~~ The changes I make today only count from now on, and the past stays as it is.
  The reason is that `history` saves the totals of each day (done, total, counts) on that day. It does not look at the current goal list, so renaming or archiving a goal has nothing to rewrite in the past.

- **Why do we archive a goal instead of deleting it?**
  ~~ Deleting throws the goal away for good. Archiving only hides it from my list from a date, so the goal and its start date are still saved, and I can still cancel it until tomorrow.
  It also fits my rule that history never changes.

- **Why does archiving start tomorrow and not today?**
  ~~ If it started today, I could archive the goals I did not finish and push the day over 77%. Starting tomorrow means today's list can't be changed after the fact.

- **The hardest part today was:**
  ~~ Most of the code was written with AI help again, so the hard part was understanding how `render`, Manage mode and the archive date work together.
  I also lost one line, `li.appendChild(tools)`, so the buttons were built but never showed up. I spent a while thinking the whole thing was broken, and the fix was one line. After a week away, the code also looked like a foreign language at first.

## Common Mistakes

| Mistake                                                          | Fix                                                                                   |
| ---------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| Creating the Rename and Archive buttons but never attaching them | Add `li.appendChild(tools)`. An element made with `createElement` is invisible until it is attached. |
| Replacing the `startDate` migration loop instead of adding next to it | Keep both loops. The old one protects goals that were saved without a start date.     |
| Using `tasks` in one place and `activeTasks()` in another        | Use `activeTasks()` in both `render` and `getStats`, or the list and the percentage disagree. |

## Next (Day 6)

Making the app installable and able to work offline (PWA), plus an Export and Import backup button.
