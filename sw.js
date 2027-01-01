// 國中複習遊戲網站（GitHub Pages 公開版）
// 舊版用 service worker 攔截 assets/*.b64 解碼，實測在真實瀏覽器沒生效，
// 已改成 index.html 的頁面 JS 直接 fetch .b64 解碼成 blob URL。
// 這個檔案只負責讓先前註冊過的 service worker 自我註銷、清掉舊快取；
// 新訪客不會註冊它。不要刪：刪了舊瀏覽器裡的註冊不會自動消失。
self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      try {
        await caches.delete("gz-assets-v1");
      } catch (e) {
        // 快取清不掉也照樣註銷
      }
      await self.registration.unregister();
    })(),
  );
});
