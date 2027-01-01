# 國中複習遊戲網站

Niun的族語教學多媒體應用

國中英文（翰林 1,263 字／常春藤 Level 4 共 1,106 字）、歷史（120 個重點）、
國文（翰林六冊 55 課＋9 個語文常識）複習網站：先選科目／年級／學期／段考／
章節課次，再進跳一跳、情報空戰、RPG 自學站、段考圖卡；每一課都有 Podcast，
學習記錄存在瀏覽器本機，重新整理不消失。

公開網址：https://chiasan3-niun.github.io/junior-high-review-games/

音檔與圖片以 base64 文字檔（`assets/*.b64`）存放，頁面 JS（index.html
開頭 boot script）直接 fetch .b64 解碼成 blob URL 顯示原圖、播放 Podcast，
不需要 GitHub Actions，也不用 service worker。
