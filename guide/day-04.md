# Day 4: The Dashboard

**Goal:** a dashboard that shows an overall completion percentage and a year heatmap, built from `history`.

**Starting point:** the Day 3 app, which stores each day's result in `history`, rest days in `restDays`, and shows the streak.

**Final result:** under the Add button, a Dashboard section shows a line like "3 of 23 days" with a percentage, and a heatmap grid of coloured squares, one per day, with a legend.

---

## Design decisions

- **Completion %** is counted days divided by eligible days, from the first day the app was used up to today.
- **A day with no record counts as missed.** The app was never opened that day.
- **Rest days are left out** of the calculation. They count neither for nor against.
- **Today is left out until it counts.** An unfinished day shouldn't pull the percentage down, so it is skipped until it reaches 77%. If tasks are unticked and it drops below 77% again, it goes back to being skipped.
- **Heatmap colours:** green is counted, blue is rest, pink is missed, a white square with a blue outline is today, grey is empty.

## Step 4a: Heatmap markup and CSS

**What it does:** adds a `<section id="dashboard">` to `index.html` with a summary line, a `<div id="heatmap">`, and a legend, plus the CSS that draws it.

**New concepts**

- **CSS Grid:** `display: grid` with `grid-template-rows: repeat(7, 14px)` makes 7 rows. `grid-auto-flow: column` then fills the grid one column at a time, so each column is a week and each row is a weekday.
- **A scroll box:** the grid is wider than a phone screen, so it sits inside a wrapper with `overflow-x: auto` and scrolls sideways.
- **One class per state:** each square gets a class (`done`, `rest`, `missed`, `today`, `empty`), and CSS decides the colour.

**Checkpoint:** the page shows a Dashboard heading and an empty grid.

## Step 4b: Counting days

**New concepts**

- `Object.keys(history).sort()` lists every recorded date in order, so the first item is the first day the app was used.
- **Comparing dates as text:** `key <= today` works on keys like `"2026-11-23"`. See the question below.
- **Returning an object:** `getCompletion()` returns one object (`counted`, `eligible`, `percent`), so the page code doesn't repeat the maths.

```js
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
```

**Checkpoint:** `getCompletion()` in the Console returns a sensible object.

## Step 4c: Drawing the heatmap

**New concepts**

- `cellClass(key)` picks one class for each day. The order of the `if` lines matters, because the first match wins.
- The grid has 53 columns, which covers a full year. It ends on today's column.
- `cell.title = key` gives each square a hover tooltip with its date, which helps for checking.
- `heatmapWrap.scrollLeft = heatmapWrap.scrollWidth` scrolls the box to the right edge, so today is visible first.

```js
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
```

**Checkpoint:** the heatmap shows coloured squares, with green for days that counted.

## Step 4d: Connecting it

```js
function updateDashboard() {
  const c = getCompletion();
  dashSummary.textContent = `${c.percent}% completion (${c.counted} of ${c.eligible} days)`;
  renderHeatmap();
}
```

`updateDashboard()` is called as the last line of `updateToday`, so the dashboard refreshes after every tick and every add.

**Checkpoint:** my dashboard showed 3 of 23 days, because I didn't open the app for many days. Ticking all tasks turns today's square green and updates the percentage.

**Before the real year starts:** the data so far is test data. Delete the `history` and `restDays` keys in Local Storage and refresh, so the dashboard starts clean from the first real day. The tasks stay.

---

## Day 4 final checklist

- [ ] The Dashboard section shows a summary line and a heatmap.
- [ ] The percentage matches my own count of days.
- [ ] Days I never opened the app show as missed.
- [ ] Today's square turns green when I reach 77%, and goes back to an outline when I untick tasks.
- [ ] The grid scrolls sideways and starts at the right end.
- [ ] No red errors in the Console.

## In my own words (fill this in)

- **Why does the percentage skip today until it counts?**
  ~~ The day isn't finished yet, so tasks I haven't done might still get done later. If today were counted as a miss all day, the percentage would look worse than it really is.
  Once today reaches 77% it is counted, because it is already a day that counts. If I untick tasks and it drops below 77%, it is skipped again.

- **Why does `key <= today` work for comparing dates?**
  ~~ Text is compared from the left, one character at a time, and the first character that differs decides. In `YYYY-MM-DD` the biggest unit comes first (year), then month, then day, so the first difference is always the most important one.
  So an earlier date is always the smaller text. For example `"2026-11-23"` is smaller than `"2026-12-01"`.
  It only works because the format is fixed-length (a zero before single digits, so `09` and not `9`) and starts with the year. With `DD-MM-YYYY` the day would be compared first, and the order would be wrong. This is the reason I kept `YYYY-MM-DD` from Day 2.

- **The hardest part today was:**
  ~~ Most of today's code was written with AI help, so for me the hard part wasn't typing. It was understanding what we were building and why, and then following the logic well enough to explain it myself.

## Common Mistakes

I did not run into these today, but they are the easy ones to get wrong.

| Mistake                                                  | Fix                                                                                        |
| -------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| Comparing dates when the keys are not zero-padded        | Keep keys as `YYYY-MM-DD` with padding, or the text order breaks (`"9"` is bigger than `"10"`). |
| Counting today as missed while it is still in progress   | Skip today until it counts, as `getCompletion` does.                                       |
| Forgetting to call `updateDashboard()` in `updateToday`  | Without it the dashboard only updates on a page refresh.                                   |
| Using `DD-MM-YYYY` for keys                              | Use it only for display, never for keys.                                                   |

## Tomorrow (Day 5)

Goal management: add, rename, and archive goals, so old goals can be retired without changing history.