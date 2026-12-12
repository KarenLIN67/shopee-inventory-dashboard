# shopee-inventory-dashboard

## GitHub Pages 部署與驗收（實驗 22）

- **GitHub Repo**：https://github.com/KarenLIN67/shopee-inventory-dashboard
- **GitHub Pages**：https://karenlin67.github.io/shopee-inventory-dashboard/
- **Actions Run**：https://karenlin67.github.io/shopee-inventory-dashboard/
- **OpenAPI 規格**：`public/openapi.yaml`

### 公開站台驗收結果
- **查詢**：貼上沙箱 token 後，`GET /rest/v1/products` 回傳 `200`，商品列表正常顯示。
- **新增**：新增測試商品（售價 `199`、庫存 `12`），`POST` 回傳 `201`。
- **直接開啟與重整回退**：於新分頁開啟詳情頁並加上 `?check=reload#detail`，經 `404.html` 回退後保留完整路徑、Query 與 fragment，重貼 token 可正常讀取商品。
- **更新與重整**：將庫存修改為 `18`（`PATCH` 回傳 `200`，Query 含 `id=eq.<商品ID>`），重整並重貼 token 後仍顯示 `18`。
- **刪除**：確認刪除測試商品（`DELETE` 回傳 `200`），重查同 ID 回傳空陣列並顯示「找不到商品。」。
