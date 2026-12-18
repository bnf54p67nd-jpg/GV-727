const SHARED_CACHE = "momo-shared-excel-v1";
const SHARED_FILE_KEY = "./__shared_excel_latest__";

self.addEventListener("install", (event) => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);
  if (event.request.method === "POST" && url.searchParams.get("share-target") === "1") {
    event.respondWith((async () => {
      try {
        const formData = await event.request.formData();
        const file = formData.get("excel");
        if (file && typeof file.arrayBuffer === "function") {
          const buf = await file.arrayBuffer();
          const cache = await caches.open(SHARED_CACHE);
          const headers = new Headers({
            "Content-Type": file.type || "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            "X-Shared-Filename": encodeURIComponent(file.name || "whatsapp_dispatch.xlsx"),
          });
          await cache.put(SHARED_FILE_KEY, new Response(buf, { headers }));
          return Response.redirect("./index.html?shared=1", 303);
        }
      } catch (_err) {}
      return Response.redirect("./index.html?shared=err", 303);
    })());
  }
});
