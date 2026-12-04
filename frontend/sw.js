const CACHE_NAME = "orphanconnect-v1";

const APP_SHELL = [
    "./",
    "./index.html",
    "./about.html",
    "./login.html",
    "./register.html",

    "./css/style.css",
    "./css/auth.css",
    "./css/dashboard.css",
    "./css/donor.css",
    "./css/volunteer.css",

    "./js/main.js",
    "./js/auth.js",
    "./js/location.js",
    "./js/donor.js",
    "./js/donation.js",
    "./js/map.js",
    "./js/charts.js",
    "./js/orphanage.js",
    "./js/volunteer.js"
];


// ================================
// INSTALL
// ================================

self.addEventListener("install", event => {

    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => {
                return cache.addAll(APP_SHELL);
            })
            .then(() => {
                return self.skipWaiting();
            })
    );

});


// ================================
// ACTIVATE
// ================================

self.addEventListener("activate", event => {

    event.waitUntil(

        caches.keys()
            .then(cacheNames => {

                return Promise.all(

                    cacheNames
                        .filter(name => name !== CACHE_NAME)
                        .map(name => caches.delete(name))

                );

            })
            .then(() => {

                return self.clients.claim();

            })

    );

});


// ================================
// FETCH
// ================================

self.addEventListener("fetch", event => {

    if (event.request.method !== "GET") {
        return;
    }

    event.respondWith(

        caches.match(event.request)
            .then(cachedResponse => {

                if (cachedResponse) {
                    return cachedResponse;
                }

                return fetch(event.request)
                    .then(networkResponse => {

                        if (
                            !networkResponse ||
                            networkResponse.status !== 200 ||
                            networkResponse.type === "opaque"
                        ) {
                            return networkResponse;
                        }

                        const responseClone =
                            networkResponse.clone();

                        caches.open(CACHE_NAME)
                            .then(cache => {
                                cache.put(
                                    event.request,
                                    responseClone
                                );
                            });

                        return networkResponse;

                    })
                    .catch(() => {

                        return caches.match("./index.html");

                    });

            })

    );

});