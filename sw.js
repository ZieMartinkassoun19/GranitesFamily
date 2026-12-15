/* Granites Family — service worker V4
   Mise en cache hors connexion, notifications et rappels. */
/* Données partagées : page + service worker */
(function (g) {
  g.GF = {
    contact: {
      email: "lesgranitesdestetherese@gmail.com",
      whatsapp: "2250555044506",
      facebook: "https://www.facebook.com/profile.php?id=61597137557071"
    },
    events: [
      ["2026-12-15", "Djamborée · ouverture des inscriptions", "Première période : 8 590 F CFA (8 500 F CFA + frais Wave 90 F CFA) jusqu'au 28 février 2027."],
      ["2026-12-20", "Camp de Noël · Loisirs à Dompleu", "Du 20 au 23 décembre 2026 · 3 500 F CFA par jeune. Adhésion annuelle : 2 100 F CFA si non réglée."],
      ["2027-02-28", "Fin de la première période", "Après cette date, le tarif passe à 10 610 F CFA (10 500 F CFA + frais Wave 110 F CFA)."],
      ["2027-03-01", "Djamborée · deuxième période", "10 610 F CFA (10 500 F CFA + frais Wave 110 F CFA) du 1er mars au 31 mai 2027."],
      ["2027-05-31", "Fin de la deuxième période", "Après cette date, le tarif passe à 12 630 F CFA (12 500 F CFA + frais Wave 130 F CFA)."],
      ["2027-06-01", "Djamborée · dernière période", "12 630 F CFA (12 500 F CFA + frais Wave 130 F CFA) du 1er au 30 juin 2027."],
      ["2027-06-30", "Clôture des inscriptions nationales", "Dernier jour pour s'inscrire au 13e Djamborée."],
      ["2027-08-01", "13e Djamborée · Man", "Rendez-vous en août 2027 à Man. Les dates exactes seront communiquées ultérieurement."]
    ],

    people: [
      ["CG", "HAKIRI MICHAEL SARI", "Chef de groupe"],
      ["ACG", "BONIFACE HOUNSSEY", "Adjoint au chef de groupe"],
      ["CM", "SORO ROSALIE", "Chef de meute"],
      ["CT", "YATTE JUNIOR", "Chef de troupe"],
      ["SAFOUIN", "DESIRE KASSOUN", "Responsable des Cheminots"],
      ["CC", "TOPKA BEDEL", "Chef de communauté"]
    ],
    upcoming: function (max) {
      var d = new Date(), t0 = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime(), out = [];
      g.GF.events.slice().sort(function (a, b) { return a[0].localeCompare(b[0]); }).forEach(function (e) {
        var p = e[0].split("-"), t = new Date(+p[0], +p[1] - 1, +p[2]).getTime();
        if (t >= t0 && out.length < (max || 99)) out.push({ date: e[0], title: e[1], text: e[2], days: Math.round((t - t0) / 864e5) });
      });
      return out;
    },
    /* Prochain événement à venir (>= aujourd'hui), avec nombre de jours restants */
    next: function (from) {
      var d = from ? new Date(from) : new Date();
      var t0 = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
      var list = g.GF.events.slice().sort(function (a, b) { return a[0].localeCompare(b[0]); });
      for (var i = 0; i < list.length; i++) {
        var p = list[i][0].split("-");
        var t = new Date(+p[0], +p[1] - 1, +p[2]).getTime();
        if (t >= t0) return { date: list[i][0], title: list[i][1], text: list[i][2], days: Math.round((t - t0) / 864e5) };
      }
      return null;
    }
  };
})(typeof self !== "undefined" ? self : this);

const CACHE = "granites-family-v4";
const CORE = [
  "./", "./index.html", "./manifest.webmanifest",
  "./icon-192.png", "./icon-512.png", "./maskable-192.png", "./maskable-512.png",
  "./apple-touch-icon.png", "./badge-96.png",
];

self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE).then(cache =>
    Promise.all(CORE.map(url => cache.add(url).catch(() => null)))
  ));
  self.skipWaiting();
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(key => key !== CACHE).map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("message", event => {
  if (event.data === "SKIP_WAITING") self.skipWaiting();
});

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET" || new URL(request.url).origin !== location.origin) return;
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request).then(response => {
        if (response.ok) {
          const copy = response.clone();
          caches.open(CACHE).then(cache => cache.put("./index.html", copy));
        }
        return response;
      }).catch(() => caches.match("./index.html").then(r => r || caches.match("./")))
    );
    return;
  }
  event.respondWith(
    caches.match(request).then(cached => {
      const network = fetch(request).then(response => {
        if (response.ok) {
          const copy = response.clone();
          caches.open(CACHE).then(cache => cache.put(request, copy));
        }
        return response;
      }).catch(() => cached);
      return cached || network;
    })
  );
});

const ICON = "./icon-192.png";
const BADGE = "./badge-96.png";

self.addEventListener("push", event => {
  let data = {
    title: "Granites Family",
    body: "Une nouvelle information est disponible.",
    url: "./index.html"
  };
  try {
    if (event.data) data = Object.assign(data, event.data.json());
  } catch (_) {
    try { data.body = event.data.text(); } catch (__) {}
  }
  event.waitUntil(self.registration.showNotification(data.title, {
    body: data.body,
    icon: ICON,
    badge: BADGE,
    tag: data.tag || "granites-family",
    data: { url: data.url },
    vibrate: [120, 60, 120],
    lang: "fr"
  }));
});

self.addEventListener("periodicsync", event => {
  if (event.tag !== "granites-daily") return;
  event.waitUntil((async () => {
    const next = self.GF && self.GF.next();
    if (!next || next.days > 7) return;
    const when = next.days === 0 ? "Aujourd'hui" : next.days === 1 ? "Demain" : "Dans " + next.days + " jours";
    await self.registration.showNotification(next.title, {
      body: when + " · " + next.text,
      icon: ICON,
      badge: BADGE,
      tag: "reminder",
      data: { url: "./index.html#announcements" },
      vibrate: [120, 60, 120],
      lang: "fr"
    });
  })());
});

self.addEventListener("notificationclick", event => {
  event.notification.close();
  const url = (event.notification.data && event.notification.data.url) || "./index.html";
  event.waitUntil(clients.matchAll({ type: "window", includeUncontrolled: true }).then(list => {
    for (const client of list) {
      if ("focus" in client) {
        if (client.navigate) client.navigate(url).catch(() => {});
        return client.focus();
      }
    }
    return clients.openWindow(url);
  }));
});
