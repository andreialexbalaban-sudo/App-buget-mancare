const CACHE_NAME = "buget-mancare-v81";
// Din aceste patru fișiere e făcută aplicația. Se folosesc și se salvează doar împreună,
// ca să nu se amestece o versiune veche cu una nouă
const APP_FILES = ["./index.html", "./app.js", "./date.json", "./en.js"];
const FILES_TO_CACHE = ["./", "./manifest.json", ...APP_FILES];
// Cât așteptăm rețeaua până pornim din copia salvată
const NETWORK_WAIT_MS = 3000;
// Logouri și iconițe: dacă lipsește vreuna, actualizarea tot se instalează
const OPTIONAL_LOGOS = [
  "./icon-192.png",
  "./icon-512.png",
  "./logo-lidl.png.png",
  "./logo-kaufland.png.png",
  "./logo-carrefour.png.png",
  "./logo-penny.png.png",
  "./logo-mega.png.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async (cache) => {
      // "reload": copia se face din fișierele de pe site, nu din cache-ul browserului
      await cache.addAll(FILES_TO_CACHE.map((url) => new Request(url, { cache: "reload" })));
      await Promise.allSettled(
        OPTIONAL_LOGOS.map((url) =>
          fetch(url).then((res) => {
            if (res.ok) return cache.put(url, res);
          })
        )
      );
    })
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
        )
      )
  );
  self.clients.claim();
});

function afterWait() {
  return new Promise((resolve) => setTimeout(resolve, NETWORK_WAIT_MS, null));
}

// Deschiderea aplicației: cele patru fișiere noi dacă vin în 3 secunde, altfel cele salvate.
// Copia salvată se înlocuiește (și mai târziu, în fundal) doar când au venit toate
function openApp(event) {
  const cacheReady = caches.open(CACHE_NAME);
  const network = Promise.all(
    APP_FILES.map(async (url) => {
      // "no-cache": întreabă site-ul dacă fișierul s-a schimbat, ca să nu vină unul vechi lângă unul nou
      const response = await fetch(url, { cache: "no-cache" });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return response;
    })
  );
  event.waitUntil(
    network
      .then(async (responses) => {
        const cache = await cacheReady;
        await Promise.all(responses.map((response, i) => cache.put(APP_FILES[i], response.clone())));
      })
      .catch(() => {})
  );
  return Promise.race([network.catch(() => null), afterWait()]).then(async (responses) => {
    if (responses) return responses;
    const cache = await cacheReady;
    const saved = await Promise.all(APP_FILES.map((url) => cache.match(url)));
    return saved.every(Boolean) ? saved : network; // fără copie salvată așteptăm rețeaua
  });
}

// Restul (logouri, iconițe): rețeaua întâi; dacă întârzie sau nu răspunde, copia salvată
function networkFirst(event) {
  const network = fetch(event.request).then((response) => {
    if (response.ok) {
      const copy = response.clone();
      caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
    }
    return response;
  });
  event.waitUntil(network.catch(() => {}));
  return Promise.race([network.catch(() => null), afterWait()]).then(
    async (response) => response || (await caches.match(event.request)) || network
  );
}

// Care dintre cele patru fișiere ale aplicației se cere (sau -1)
function appFileIndex(url) {
  const root = new URL("./", self.location.href).pathname;
  if (url.pathname === root) return 0;
  return APP_FILES.findIndex((file) => new URL(file, self.location.href).pathname === url.pathname);
}

let launch = null; // fișierele de la ultima deschidere a paginii

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  const index = appFileIndex(url);
  if (index === 0 && event.request.mode === "navigate") {
    launch = openApp(event);
    event.respondWith(launch.then((files) => files[0].clone()));
  } else if (index > 0 && launch) {
    // app.js, date.json și en.js vin din același loc ca pagina care le cere
    event.respondWith(launch.then((files) => files[index].clone(), () => fetch(event.request)));
  } else {
    event.respondWith(networkFirst(event));
  }
});
