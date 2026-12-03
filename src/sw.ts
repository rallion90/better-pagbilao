/// <reference lib="webworker" />
// Service worker: lets the site install as an app on phones and keep working on a weak or missing signal.
//
// - The app itself (scripts, styles, icons) is stored on install, so every page opens offline.
// - Pages are always fetched fresh first, because the Cloudflare Worker writes each page's title, share
//   image, redirects and 404s into the HTML. Only when the network fails is a stored copy used.
// - API answers (announcements, businesses, barangays...) are fetched fresh too, and the last good answer
//   is shown when offline.
// - Photos and map tiles are kept once seen, with a cap so storage stays small.
//
// Built by vite-plugin-pwa (injectManifest) into dist/sw.js. Registered in src/main.tsx.

import { clientsClaim } from "workbox-core"
import { cleanupOutdatedCaches, matchPrecache, precacheAndRoute } from "workbox-precaching"
import { registerRoute } from "workbox-routing"
import { CacheFirst, NetworkFirst } from "workbox-strategies"
import { ExpirationPlugin } from "workbox-expiration"
import { CacheableResponsePlugin } from "workbox-cacheable-response"

declare let self: ServiceWorkerGlobalScope

const DAY = 24 * 60 * 60

// A new version takes over open tabs right away. Pages are not reloaded, so a half-filled form is kept;
// the new version is used from the next page the visitor opens.
self.skipWaiting()
clientsClaim()

// Pages: network first, then the stored copy, then the app shell (the app shows the page from there).
// Registered before the precache route so "/" is never answered from the precache without asking the network.
const pages = new NetworkFirst({
    cacheName: "pages",
    networkTimeoutSeconds: 4,
    plugins: [
        new CacheableResponsePlugin({ statuses: [200] }),
        new ExpirationPlugin({ maxEntries: 50, maxAgeSeconds: 30 * DAY }),
        {
            handlerDidError: async () => (await matchPrecache("/index.html")) ?? Response.error(),
        },
    ],
})
registerRoute(({ request }) => request.mode === "navigate", pages)

cleanupOutdatedCaches()
precacheAndRoute(self.__WB_MANIFEST)

// Better Pagbilao API (GET only; reports and submissions always go to the network).
registerRoute(
    ({ url }) => url.origin === "https://api-v2.betterpagbilao.org",
    new NetworkFirst({
        cacheName: "api",
        networkTimeoutSeconds: 5,
        plugins: [
            new CacheableResponsePlugin({ statuses: [200] }),
            new ExpirationPlugin({ maxEntries: 150, maxAgeSeconds: 14 * DAY }),
        ],
    }),
)

// The site's own data files under /api (barangays, demographics, tourism).
registerRoute(
    ({ url, sameOrigin }) => sameOrigin && url.pathname.startsWith("/api/"),
    new NetworkFirst({
        cacheName: "site-data",
        networkTimeoutSeconds: 4,
        plugins: [new CacheableResponsePlugin({ statuses: [200] }), new ExpirationPlugin({ maxEntries: 60, maxAgeSeconds: 30 * DAY })],
    }),
)

// Photos. Their file names do not change when the picture does, so they expire after a month.
registerRoute(
    ({ request, sameOrigin }) => sameOrigin && request.destination === "image",
    new CacheFirst({
        cacheName: "images",
        plugins: [
            new CacheableResponsePlugin({ statuses: [200] }),
            new ExpirationPlugin({ maxEntries: 120, maxAgeSeconds: 30 * DAY, purgeOnQuotaError: true }),
        ],
    }),
)

// OpenStreetMap tiles for the barangay map. Leaflet loads them without CORS, so they are opaque (status 0)
// and each one counts as several MB against the storage quota; the cap keeps that in check.
registerRoute(
    ({ url }) => /(^|\.)tile\.openstreetmap\.org$/.test(url.hostname),
    new CacheFirst({
        cacheName: "map-tiles",
        plugins: [
            new CacheableResponsePlugin({ statuses: [0, 200] }),
            new ExpirationPlugin({ maxEntries: 200, maxAgeSeconds: 14 * DAY, purgeOnQuotaError: true }),
        ],
    }),
)
