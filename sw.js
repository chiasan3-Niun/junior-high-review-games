// 國中複習遊戲網站（GitHub Pages 公開版）
// 小怪獸原圖、道具圖、飛行圖與 Podcast 音檔以 base64 文字檔（*.b64）
// 存在 repo 裡（上傳工具只收 UTF-8 文字檔）。這個 service worker 把
// 圖片／音檔請求攔下來，抓對應的 .b64 解碼後回傳原檔，所以 Pages 用
// Deploy from a branch 直接部署也能正常顯示原圖、播放 Podcast，
// 不需要 GitHub Actions 還原步驟。
const CACHE = "gz-assets-v1";
const TYPES = {
  webp: "image/webp",
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  gif: "image/gif",
  mp3: "audio/mpeg",
  m4a: "audio/mp4",
  wav: "audio/wav",
  ogg: "audio/ogg",
};

self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

function decodeB64(text) {
  const bin = atob(text.replace(/\s/g, ""));
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

async function assetResponse(request) {
  const url = new URL(request.url);
  const ext = url.pathname.split(".").pop().toLowerCase();
  const type = TYPES[ext] || "application/octet-stream";
  const cache = await caches.open(CACHE);
  let bytes;
  const cached = await cache.match(url.pathname);
  if (cached) {
    bytes = new Uint8Array(await cached.arrayBuffer());
  } else {
    const res = await fetch(url.pathname + ".b64");
    if (!res.ok) return res;
    bytes = decodeB64(await res.text());
    cache.put(
      url.pathname,
      new Response(bytes.slice(), { headers: { "Content-Type": type } }),
    );
  }
  const range = request.headers.get("range");
  if (range) {
    const m = /bytes=(\d*)-(\d*)/.exec(range);
    if (m && (m[1] !== "" || m[2] !== "")) {
      let start;
      let end;
      if (m[1] === "") {
        // suffix range: last N bytes
        start = Math.max(0, bytes.length - parseInt(m[2], 10));
        end = bytes.length - 1;
      } else {
        start = parseInt(m[1], 10);
        end = m[2] === "" ? bytes.length - 1 : parseInt(m[2], 10);
      }
      end = Math.min(end, bytes.length - 1);
      if (start > end) {
        return new Response(null, {
          status: 416,
          headers: { "Content-Range": `bytes */${bytes.length}` },
        });
      }
      return new Response(bytes.slice(start, end + 1), {
        status: 206,
        headers: {
          "Content-Type": type,
          "Content-Range": `bytes ${start}-${end}/${bytes.length}`,
          "Accept-Ranges": "bytes",
          "Content-Length": String(end - start + 1),
        },
      });
    }
  }
  return new Response(bytes, {
    headers: {
      "Content-Type": type,
      "Accept-Ranges": "bytes",
      "Content-Length": String(bytes.length),
    },
  });
}

self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);
  if (event.request.method !== "GET" || url.origin !== self.location.origin) return;
  if (!/\/assets\/[^/]+\.(webp|png|jpe?g|gif|mp3|m4a|wav|ogg)$/i.test(url.pathname)) return;
  event.respondWith(assetResponse(event.request).catch(() => fetch(event.request)));
});
