# marriage-web

目前是單頁靜態鏡像版本：

- 入口：`index.html`
- 本地素材：`assets/mirror/files/`

## 本機啟動

```bash
python3 -m http.server 8080
```

打開：`http://localhost:8080`

## 頁面電話查詢

表單的提交按鈕旁有「查詢填寫紀錄」，點擊後可在視窗內輸入填表人的手機號碼，結果直接顯示在頁面，不會傳送 LINE 訊息。只確認是否有紀錄，不顯示姓名、餐點或其他個人資料，也不影響正在填寫的表單。

部署時，先在 Supabase SQL Editor 執行 `supabase/migrations/20261222000200_add_rsvp_phone_lookup.sql`，再發佈 `index.html`、`assets/lookup.css` 與 `assets/lookup.js`。原有的 `assets/config.js` 設定可直接沿用，不需要新增金鑰或設定 LIFF。

查詢透過 `rsvp_phone_exists(phone_input text)` RPC 回傳布林值；匿名使用者仍無法直接讀取 `rsvp_submissions`。新的專案也可以使用已同步更新的 `supabase/schema.sql` 建立功能。
