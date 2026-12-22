# 365: Study Guide for the Whole App

Use this after the daily guides. The daily guides say how each part was built. This sheet shows how the parts fit together, so you can explain the whole app from memory.

---

## 1. The app in one picture

Everything runs on one loop:

```
change the data  ->  saveTasks()  ->  updateToday()  ->  the page is redrawn
```

- **Data** lives in `localStorage` (the browser's small saved storage).
- **Functions** change the data and recalculate things.
- **The page** is only a picture of the data. If the data is right, the picture is right.

If you can explain this loop, you understand the app.

## 2. What is saved (the data model)

| Key in `localStorage` | What it holds | Example |
|---|---|---|
| `tasks` | the goals | `[{ "text": "Workout", "done": true, "startDate": "2026-11-19", "archivedFrom": "2026-12-20" }]` |
| `history` | one record per day, written for today only | `{ "2026-12-14": { "done": 3, "total": 4, "counts": false } }` |
| `restDays` | dates marked as rest | `["2026-12-15"]` |
| `lastDate` | the last day the app was opened | `"2026-12-14"` |
| `lastBackup` | the last day a backup was exported | `"2026-12-10"` |

Rules to remember: a day counts at 77% or more, history is only ever written for today, rest days live in their own list, and keys are `YYYY-MM-DD` text.

## 3. File map

| File | Job |
|---|---|
| `index.html` | the structure: heading, checklist, dashboard, rest section, backup section |
| `css/style.css` | the look |
| `js/app.js` | the logic (below) |
| `js/backup.js` | export and import of a backup file |
| `sw.js` | the service worker: saves the app files so it works offline |
| `manifest.json` | tells Android how to install and open the app |

## 4. Function map for `app.js`

| Function | Job | Called by |
|---|---|---|
| `dateToKey`, `getTodayKey`, `shiftKey` | turn dates into keys, and move a key by some days | almost everything |
| `fn` | adds a new goal | the Add button |
| `activeTasks` | goals that are on today's list (not archived yet) | `render`, `getStats` |
| `render` | redraws the checklist from `tasks` | after any change to the list |
| `saveTasks` | saves `tasks`, then runs `updateToday` | ticks, add, rename, archive |
| `getStats` | counts done goals, gives the percent and `counts` | `updateToday`, `updateRestUI` |
| `updateToday` | writes today's record, then refreshes text, streak, rest UI, dashboard | `saveTasks`, rest buttons, startup |
| `getStreak` | counts consecutive counting days backwards, skipping rest days | `updateToday` |
| `getCompletion` | counted days divided by eligible days | `updateDashboard` |
| `cellClass`, `renderHeatmap`, `updateDashboard` | the heatmap and its summary line | `updateToday` |
| `addRestDay`, `removeRestDay`, `restUsedInMonth` | rest day rules | the confirm and undo buttons |
| `updateRestUI` | counter text, greys out buttons | `updateToday` |
| `renameTask`, `archiveTask`, `keepTask` | manage goals | Manage mode buttons |

## 5. Two traces to learn by heart

**Trace 1: you tick a checkbox**
1. The checkbox `change` event fires.
2. `task.done = input.checked` updates the data.
3. `saveTasks()` saves `tasks` to `localStorage`.
4. `updateToday()` runs `getStats()` on `activeTasks()`.
5. `history[today]` is replaced with the new record, and saved.
6. The percentage text and streak text are rewritten.
7. `updateRestUI()` re-checks whether Rest today should be greyed out.
8. `updateDashboard()` recalculates the percentage and redraws the heatmap.

**Trace 2: you open the app on a new day**
1. `tasks`, `history` and `restDays` are loaded from `localStorage`.
2. The new-day check sees `lastDate` is not today.
3. Every goal gets `done = false`, and `lastDate` is saved as today.
4. `saveTasks()` runs, which runs `updateToday()`.
5. `render()` draws the list, and yesterday's record in `history` stays untouched.
6. Days you skipped have no record, so the streak stops and they show as missed.

Practice: write both traces from memory, then compare.

## 6. Concepts, with the Python comparison

| JavaScript | Python | Where it is used |
|---|---|---|
| `const`, `let` | plain variables (JS makes you choose) | everywhere |
| `function name() {}` and `() => {}` | `def`, `lambda` | everywhere |
| array `[]` and object `{}` | list and dict | `tasks`, `history` |
| `forEach`, `filter`, `map` | loops and list comprehensions | `render`, `getStats` |
| template literal `` `${x}` `` | f-string | all the text on the page |
| `&&`, `\|\|`, `!` | `and`, `or`, `not` | `getStreak`, `updateRestUI` |
| `===`, `!==` | `==`, `!=` | comparisons |
| `x ? a : b` | `a if x else b` | `getStats` |
| `addEventListener` | no direct match (events) | buttons, checkboxes |
| DOM (`getElementById`, `createElement`, `appendChild`) | no match | `render` |
| `JSON.stringify` / `JSON.parse` | `json.dumps` / `json.loads` | saving and loading |
| closure | a function remembering a variable | the buttons inside `render` |
| `async` ideas (promises) | `await` style | `sw.js` and `FileReader` |

If a row feels unclear, search it with "javascript" plus the word, and watch one short video on it.

## 7. Self-test (answers at the bottom)

1. Why is the history key `YYYY-MM-DD`?
2. Why does `counts` use the ratio and not the rounded percent?
3. Why do we change the array first, then call `render()`?
4. What does the app write for a day you never opened it?
5. Why are rest days in their own list and not in `history`?
6. Why must the `restDays` loading come before the new-day check?
7. Why do `render` and `getStats` both use `activeTasks()`?
8. Why does a button made inside `render` know which goal it belongs to?
9. Why can the installed app show old code once after you push an update?
10. Why export a backup if the data is already on the phone?

## 8. Practice tasks (you write these, hints under each)

**Task A: show your best streak**
Write `getBestStreak()` that returns the longest streak ever and show it under the current streak.

- **Hint:** start at `getFirstDay()` and walk forward to today with `shiftKey(key, 1)`, using a `while (key <= today)` loop.
- **Hint:** keep two numbers, `current` and `best`. A counting day adds 1 to `current`, a rest day changes nothing, and any other day sets `current` back to 0.
- **Hint:** after each step, `best = Math.max(best, current)`.

**Task B: show how many days counted in the last 7 days**
Show a line like "This week: 5 of 7 days".

- **Hint:** loop 7 times, with a `key` that starts at today and moves back with `shiftKey(key, -1)`.
- **Hint:** count the days where `history[key] && history[key].counts` is true.
- **Hint:** put the text in a new `<p>` with an id in `index.html`, grab it at the top of `app.js`, and write it inside `updateToday`.

**Task C: show how many days are left in the year**
Show "N days left in 2026".

- **Hint:** the last day is `${year}-12-31`, where `year` comes from `new Date().getFullYear()`.
- **Hint:** count with a loop that moves a key forward with `shiftKey(key, 1)` until it equals the last day.
- **Hint:** only run it inside a function you call from `updateToday`, so it refreshes each day.

## 9. A light review plan (20 to 30 minutes a day)

| Day | Do this |
|---|---|
| 1 | Read sections 1 to 4. Close the file and draw the loop and the data model from memory. |
| 2 | Write Trace 1 from memory, then check it. |
| 3 | Write Trace 2 from memory, then check it. |
| 4 | Answer the self-test out loud, then check the answers. |
| 5 | Do Practice Task B (the easiest). |
| 6 | Do Practice Task A. |
| 7 | Watch one short JavaScript basics video and map each idea to section 6. |

Most of this app was built with AI help, so the goal of this plan is simple: after a week you can explain every part without looking, and change it without asking.

---

## Answers to the self-test

1. It sorts in date order as plain text, so `key <= today` works. It is also the standard format, so backups and future tools expect it. It needs the leading zeros.
2. Rounding can push a day just under 77% up to 77 and wrongly count it. The decision uses the exact ratio, and only the display is rounded.
3. `render` draws whatever the array says at that moment. If you render before the change, it draws the old list.
4. Nothing. There is no record, so the streak check fails there and the dashboard counts it as missed.
5. `history` is only written for today. A rest day can be marked for tomorrow, so it needs a separate list that does not touch history.
6. A `let` variable cannot be used before the line that creates it has run. The new-day check leads to `updateRestUI`, which reads `restDays`.
7. So the checklist and the percentage always agree about which goals exist today.
8. The button is created inside the `forEach`, and its click function remembers that `task` (a closure).
9. The service worker answers from the cache first, then updates the cache in the background, so the new code arrives on the next open.
10. `localStorage` can be cleared by the browser, an uninstall or a reset. A backup file is a copy outside the app.
