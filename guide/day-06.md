# Day 6: PWA (Installable and Offline) and Backup

**Goal:** the app installs on an Android phone like a normal app, opens with no internet, and its data can be exported to a file and restored.

**Starting point:** the Day 5 app, working in the browser on my computer.

**Final result:** a home-screen icon, an app that opens in its own window with no browser bars, a service worker that keeps a copy of the files, and an Export / Import backup section at the bottom of the page.

---

## Design decisions

- **Hosting is GitHub Pages**, which is free and uses HTTPS. A PWA needs HTTPS (localhost also works for testing).
- **All paths are relative** (`sw.js`, `icons/icon-192.png`, `start_url: "./"`), because GitHub Pages serves the app from a sub-folder, `username.github.io/365-app/`.
- **The service worker answers from the cache first**, then refreshes the cached copy from the network in the background. It opens instantly, works with no internet, and new code appears on the next open without a manual version bump.
- **Backup is a plain JSON file.** `localStorage` can be wiped if browser data is cleared, so the file is the real safety net.
- **Import replaces everything and asks first**, and checks that the file really is a 365 backup before touching any data.

## Step 6a: The manifest

**What it does:** `manifest.json` tells Android the app's name, icons, colours, and how to open it (`display: "standalone"` removes the browser bars). `start_url` and `scope` are `"./"`. The `<head>` of `index.html` links it with `<link rel="manifest" href="manifest.json" />`, and adds `theme-color`.

**New concepts**

- A **web manifest** is a JSON file describing the app to the phone.
- **Maskable icons** are icons the phone can crop to a circle or rounded square, so the important part stays in the centre.

**Checkpoint:** in Chrome DevTools, Application > Manifest shows the name and both icons with no errors.

## Step 6b: The service worker

**What it does:** `sw.js` runs in the background, separate from the page. It has three events:

- **install:** saves every app file into a cache (`cache.addAll`).
- **activate:** deletes caches from older versions.
- **fetch:** for each request, answers from the cache if it can, and updates the cached copy from the network.

The page registers it with `navigator.serviceWorker.register("sw.js")`, inside a `load` listener so it never slows the first paint.

**New concepts**

- A **service worker** sits between the app and the network, and can answer requests itself.
- **Cache API:** `caches.open`, `cache.addAll`, `caches.match`.
- `event.waitUntil(...)` keeps the worker alive until the promise finishes.
- `response.clone()` is needed because a response can only be read once, and we use it twice (cache and page).

**Checkpoint:** DevTools > Application > Service Workers shows it as activated. Ticking Offline in the Network tab and refreshing still loads the app.

## Step 6c: Export and import backup

**What it does:** `js/backup.js` adds three things.

- **Export:** reads `tasks`, `history`, `restDays` and `lastDate` from `localStorage`, wraps them in an object with an app name and version, and downloads it as `365-backup-YYYY-MM-DD.json` using a `Blob` and a temporary link.
- **Import:** reads a chosen file with `FileReader`, checks it with `isValidBackup`, asks for confirmation, writes the data back, and reloads the page.
- **Last backup note:** saves `lastBackup` and shows "over a week ago" after seven days.

It also calls `navigator.storage.persist()`, which asks the browser not to clear the app's data when the phone runs low on space.

**New concepts**

- `Blob` and `URL.createObjectURL` turn text into a downloadable file.
- `FileReader.readAsText` reads a file the user picked.
- Validation before writing: never trust a file just because it ends in `.json`.

**Checkpoint:** export a file, change something in the app, import the file, and the app goes back to the saved state.

---

## Day 6 final checklist

- [ ] The manifest shows no errors in DevTools.
- [ ] The service worker is activated, and the app loads with Offline ticked.
- [ ] The site is live on GitHub Pages over HTTPS.
- [ ] On Android Chrome, the app installs and opens without browser bars.
- [ ] The installed app works in airplane mode.
- [ ] Export downloads a file, and import restores it.
- [ ] Tested on a family member's older Android phone.

## In my own words

- **What does a service worker do, and why does the app need one to work offline?**
  ~~ A service worker is a script that runs in the background between the app and the internet. At install it saves a copy of all the app files, and after that it can answer requests from that saved copy. Without it, the phone would ask the internet for the files every time and fail when there is no connection.

- **Why use cache first and refresh in the background?**
  ~~ Cache first means the app opens instantly and works with no internet. The background refresh keeps the saved copy up to date, so new code shows up the next time I open the app, without me changing a version number.

- **Why do I need an Export button if the data is already saved on the phone?**
  ~~ `localStorage` can be wiped if the browser data is cleared, the app is uninstalled, or the phone is reset. A backup file is a copy that lives outside the app, so a year of data can't disappear with one tap.

- **Why does import check the file before writing anything?**
  ~~ Because import replaces everything. If I picked the wrong file, writing it blindly would destroy my real data. So it checks that the file is a 365 backup, and asks me to confirm first.

- **The hardest part today was:**
  ~~ (I will fill this in after I test it on my phone.)

## Common Mistakes

I have not run into these yet, but they are the easy ones to get wrong.

| Mistake                                                    | Fix                                                                                          |
| ---------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| Using paths like `/css/style.css` that start with a slash  | On GitHub Pages the app lives in a sub-folder, so use relative paths like `css/style.css`.    |
| Forgetting to add a new file to the `FILES` list in `sw.js` | The file will not work offline. Add it, and change the `CACHE` name.                          |
| Seeing old code after an update                            | The cache answers first. Refresh twice, or tick "Update on reload" in DevTools while testing. |
| Calling `.json()` or reading a response twice               | Use `response.clone()` before putting it in the cache.                                        |

## Next (Day 7)

Camera photo proof: an in-app camera, photos stored on the phone, and photos included in the backup.
