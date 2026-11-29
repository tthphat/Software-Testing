# Nhiệm Vụ 2 (Task 2): Phân Tích Kết Quả Bằng AI & Săn Lỗi Diễn Giải (Misinterpretation Hunt)

**Sinh viên:** TRƯƠNG THÀNH PHÁT — **MSSV:** `23120319` (`23120319@student.hcmus.edu.vn`)
**Công cụ kiểm chứng Ground Truth:** [`parse_k6_summary.mjs`](file:///d:/HCMUS/semester7/software-testing/Software-Testing/.agents/skills/k6-performance-testing/scripts/parse_k6_summary.mjs)

---

## Phần A: Số Liệu Chuẩn Gốc (Ground Truth từ `*_summary.json`)

Bảng tổng hợp số liệu toán học chính xác 100% trích xuất trực tiếp từ 4 file `*_summary.json` và `*_hardware_metrics.csv` làm thước đo đối chứng:

| Chỉ số (Metric Indicator)                 |   Load (`50 VUs`)   |  Stress (`900 VUs`)  |  Spike (`600 VUs`)  | Endurance (`30 VUs, 11m`) |
| :------------------------------------------ | :--------------------: | :--------------------: | :--------------------: | :-------------------------: |
| **Total HTTP Requests**               |       `14,793`       |      `174,709`      |       `28,045`       |         `20,629`         |
| **Throughput (RPS)**                  |    `48.91 req/s`    |    `442.20 req/s`    |    `227.74 req/s`    |       `31.08 req/s`       |
| **Error Rate (`http_req_failed`)**  | `0.00%` (`0` lỗi) | `0.00%` (`0` lỗi) | `0.00%` (`0` lỗi) |   `0.00%` (`0` lỗi)   |
| **Checks Pass Rate**                  |      `100.00%`      |      `100.00%`      |      `100.00%`      |         `100.00%`         |
| **Avg Latency**                       |      `1.52 ms`      |      `75.33 ms`      |      `9.22 ms`      |         `2.48 ms`         |
| **Median (`p50`)**                  |      `1.09 ms`      |      `2.88 ms`      |      `5.40 ms`      |         `1.11 ms`         |
| **90th Percentile (`p90`)**         |      `3.51 ms`      |     `206.06 ms`     |      `22.86 ms`      |         `5.91 ms`         |
| **95th Percentile (`p95`)**         |      `3.90 ms`      |     `490.32 ms`     |      `31.29 ms`      |         `7.07 ms`         |
| **99th Percentile (`p99`)**         |      `5.61 ms`      |    `1,098.60 ms`    |      `53.12 ms`      |        `11.77 ms`        |
| **Max Latency**                       |      `21.50 ms`      |    `2,105.36 ms`    |     `122.87 ms`     |        `30.32 ms`        |
| **Peak CPU (`node.exe`, 12 cores)** |       `1.42%`       |       `8.00%`       |       `7.44%`       |          `1.03%`          |
| **Peak RAM (`node.exe`)**           |     `125.22 MB`     |     `150.69 MB`     |      `87.58 MB`      |        `75.32 MB`        |

---

## Phần B: Prompt Đưa Cho AI Ngoài Phân Tích (Copy Dán Vào ChatGPT / Claude / Gemini)

> [!TIP]
> Bạn copy **Prompt 1** kèm nội dung file [`stress_summary.json`](file:///d:/HCMUS/semester7/software-testing/Software-Testing/HW5/k6/results/stress_summary.json) (hoặc [`spike_summary.json`](file:///d:/HCMUS/semester7/software-testing/Software-Testing/HW5/k6/results/spike_summary.json)) dán vào một phiên chat mới của **ChatGPT / Claude / Gemini**, sau đó chạy tiếp **Prompt 2** để lấy đề xuất tối ưu hóa. Có kết quả thật từ AI đó, bạn dán vào đây để chúng ta cùng bắt lỗi và điền vào Phần C & Phần D!`

### Prompt 1 — Yêu cầu AI phân tích toàn bộ 4 file log (`Load`, `Stress`, `Spike`, `Endurance`) & đề xuất SLA

```text
Tôi vừa thực thi trọn bộ 4 kịch bản kiểm thử hiệu năng bằng Grafana k6 lên backend REST API của ứng dụng thương mại điện tử EShop:
1. `load_summary.json`: Load Test (50 VUs, 5 phút)
2. `stress_summary.json`: Stress Test bậc thang (100 -> 300 -> 600 -> 900 VUs, 6 phút 30 giây)
3. `spike_summary.json`: Spike Test (10 -> 600 -> 10 VUs, 2 phút)
4. `endurance_summary.json`: Endurance / Soak Test (30 VUs liên tục, 11 phút)

Dưới đây là 4 tệp JSON kết quả đính kèm (`load_summary.json`, `stress_summary.json`, `spike_summary.json`, `endurance_summary.json`). Hãy phân tích chi tiết giúp tôi:
1. Tổng hợp bảng so sánh cho cả 4 kịch bản: Total HTTP Requests, Throughput (RPS), tỷ lệ lỗi (`http_req_failed`), số request thành công/thất bại, và các phân vị độ trễ (Min, Avg, Median p50, p90, p95, p99, Max) của `http_req_duration`.
2. Giải thích nguyên nhân chênh lệch lớn giữa Median và p95/Max trong bài Stress Test 900 VUs, cũng như đánh giá độ bền qua bài Endurance 11 phút.
3. So sánh độ trễ theo từng nhóm endpoint (`login`, `search`, `product_detail`, `checkout`).
4. Đề xuất bộ ngưỡng hiệu năng (SLA / Performance Thresholds) hợp lý cho hệ thống EShop này.
```

### Prompt 2 — Yêu cầu AI đề xuất giải pháp tối ưu hóa hệ thống

```text
Dựa trên kết quả Stress Test 900 VUs vừa rồi (CPU backend Node.js chạm ngưỡng bão hòa 1 core ~8% trên máy 12 cores, p95 đạt 490.32 ms, p99 đạt 1.1s, Max 2.1s) cho ứng dụng EShop chạy trên Node.js Express + SQLite3:
Hãy đề xuất 5-6 giải pháp tối ưu hóa hiệu năng cụ thể nhất về mặt kiến trúc, cơ sở dữ liệu và mã nguồn để cải thiện độ trễ p95/p99 và khả năng chịu tải đồng thời.
```

---

## Phần C: Săn Lỗi Diễn Giải Sai / Ảo Giác Của AI (Misinterpretation Hunt — Từ Prompt 1 trên `spike_summary.json`)

Khi đưa [`spike_summary.json`](file:///d:/HCMUS/semester7/software-testing/Software-Testing/HW5/k6/results/spike_summary.json) cho AI ngoài phân tích:

* **Điểm AI làm đúng:** AI đọc chính xác toàn bộ các số liệu định lượng trong JSON (`28,045` reqs, `227.74 req/s`, `http_req_failed.rate = 0%`, `Avg = 9.22 ms`, `p50 = 5.40 ms`, `p95 = 31.29 ms`, `p99 = 53.12 ms`, `Max = 122.87 ms`) và hiểu đúng quy ước ngược của k6 về `http_req_failed` (`passes: 0`, `fails: 28045`).
* **Các lỗi diễn giải sai & ảo giác kỹ thuật của AI bị phát hiện khi đối chiếu thực tế:**

|     STT     | Nhận định sai / Ảo giác của AI                                                                                                                                  | Bằng chứng thực tế từ Log & Mã nguồn SUT / k6                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   | Phân loại lỗi                                                       |
| :---------: | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :--------------------------------------------------------------------- |
| **1** | AI khẳng định 3 file `stress`, `spike`, `endurance` *"chưa gắn `tags`"* nên không tách được độ trễ từng API. | Trong [`23120319_Stress_20261125.js`](file:///d:/HCMUS/semester7/software-testing/Software-Testing/HW5/k6/23120319_Stress_20261125.js#L131), [`Spike`](file:///d:/HCMUS/semester7/software-testing/Software-Testing/HW5/k6/23120319_Spike_20261125.js#L131), [`Endurance`](file:///d:/HCMUS/semester7/software-testing/Software-Testing/HW5/k6/23120319_Endurance_20261125.js#L129), **100% request đều đã gắn `tags: { endpoint: '...' }`**. Lý do chỉ `load_summary.json` có sub-metric là do **chỉ kịch bản Load khai báo `options.thresholds` theo từng tag** (k6 chỉ xuất sub-metric ra summary khi có threshold gắn với tag đó). | **Diễn giải sai cơ chế k6** |
| **2** | AI giải thích `checkout` chậm do *"giao dịch ghi nhiều bước: tạo đơn, chi tiết đơn, xử lý mã giảm giá và làm rỗng giỏ"*. | Trong [`server.js`](file:///d:/HCMUS/semester7/software-testing/Software-Testing/eshop-sut/backend/server.js#L297-L309), `POST /api/checkout` **chỉ chạy duy nhất 1 câu `INSERT INTO orders`**. Hệ thống **không có bảng chi tiết đơn (`order_items`)**, không ghi `coupon_usage` khi checkout, và **quên xóa `userCarts[userId]`** trên RAM. | **Ảo giác nghiệp vụ SUT** |
| **3** | AI đề xuất SLA `Auth p(95) < 100 ms` (Load) / `< 250 ms` (p99) và bảo *"chừa biên độ nếu triển khai `bcrypt`/Argon2"*. | Trong [`server.js`](file:///d:/HCMUS/semester7/software-testing/Software-Testing/eshop-sut/backend/server.js#L46), SUT so sánh plain-text trực tiếp (`user.password === password`). Nếu bật thật `bcrypt` (tốn ~60–150 ms/request CPU) trên Node.js đơn luồng khi 600–900 VUs login đồng thời, `p95` sẽ vọt lên hàng giây chứ không thể giữ `< 250 ms`. | **Ảo giác (Hallucination)** & mâu thuẫn tính toán |
| **4** | *(Từ lần chạy Prompt 1 đầu tiên)* AI suy đoán độ trễ `checkout` do *"kiểm tra tồn kho đồng thời"*. | Trong [`database.js`](file:///d:/HCMUS/semester7/software-testing/Software-Testing/eshop-sut/backend/database.js#L64-L71), bảng `products` **không hề có cột tồn kho (`stock`/`quantity`)**. | **Ảo giác schema CSDL** |

---

## Phần D: Thẩm Định Đề Xuất Tối Ưu Hóa (Feasible vs. Hallucinated Recommendations)

Đối chiếu 6 giải pháp tối ưu hóa do AI ngoài đề xuất (từ Prompt 2) với kiến trúc thực tế của `eshop-sut` (Express.js + `sqlite3` file đơn + `userCarts` in-memory, **lưu ý chỉ đánh giá lý thuyết, tuyệt đối không sửa mã nguồn SUT theo quy tắc SUT Immutability**):

| STT | Đề xuất của AI | Phân loại | Lập luận thẩm định dựa trên mã nguồn thực tế của `eshop-sut` |
| :---: | :--- | :---: | :--- |
| **1** | **Bật `PRAGMA journal_mode = WAL`, `synchronous = NORMAL`, `busy_timeout = 5000` cho SQLite3** | **Feasible (Khả thi)** | **Đánh trúng kiến trúc SUT.** EShop dùng `sqlite3` file đơn ở chế độ journal mặc định nên ghi `/api/checkout` khóa đọc `/api/products`. Bật WAL chỉ cần vài dòng `db.run("PRAGMA ...")` trong [`database.js`](file:///d:/HCMUS/semester7/software-testing/Software-Testing/eshop-sut/backend/database.js#L5) là tách được đọc/ghi song song. |
| **2** | **Tạo Index (`orders`, `order_items`, `cart_items`, `coupons`) & gom `BEGIN IMMEDIATE ... COMMIT` trừ tồn kho** | **Partially Hallucinated (Ảo giác 60%)** | **Ảo giác schema:** AI tự bịa ra 2 bảng **`order_items`** và **`cart_items`** cùng nghiệp vụ **"trừ tồn kho, xóa `cart_items`"**. Thực tế [`database.js`](file:///d:/HCMUS/semester7/software-testing/Software-Testing/eshop-sut/backend/database.js#L13-L81) **không có 2 bảng này** (giỏ hàng nằm trên biến RAM `userCarts`). Chạy `CREATE INDEX` của AI sẽ báo lỗi **`SQLITE_ERROR: no such table`**! Chỉ riêng index `orders(user_id, created_at DESC)` là khả thi (`coupons(code)` đã `UNIQUE` sẵn). |
| **3** | **Chạy `PM2 Cluster (-i 4 / -i 8)` + Chuyển PostgreSQL & Connection Pool (`PgBouncer`)** | **Hallucinated / Infeasible** | **Phá hỏng state hiện tại của SUT:** Trong [`server.js`](file:///d:/HCMUS/semester7/software-testing/Software-Testing/eshop-sut/backend/server.js#L14), giỏ hàng lưu bằng biến RAM cục bộ `const userCarts = {}` và [`database.js`](file:///d:/HCMUS/semester7/software-testing/Software-Testing/eshop-sut/backend/database.js#L117) tự `DROP TABLE` mỗi lần khởi động. Bật 4–8 workers PM2 sẽ làm **các worker tự xóa DB lẫn nhau khi boot** và **mất giỏ hàng giữa các request** rơi vào worker khác! Chuyển PostgreSQL + PgBouncer là over-engineering so với phạm vi SUT. |
| **4** | **Thêm lớp Cache (`lru-cache` hoặc `Redis`) cho `/products`, `/products/:id`** | **Feasible (`lru-cache`) / Over-engineered (`Redis`)** | Dùng `lru-cache` trong 1 tiến trình Node.js là **khả thi** vì danh mục sản phẩm ít thay đổi, giúp giảm tải đọc SQLite. Còn dựng riêng server `Redis` cho tập dữ liệu nhỏ của EShop là không cần thiết ở quy mô hiện tại. |
| **5** | **Phân trang `GET /api/orders/my-orders` (`?page=1&limit=20`) & tránh `SELECT *`** | **Feasible (Khả thi cao)** | **Đánh trúng lỗi thực tế.** [`server.js`](file:///d:/HCMUS/semester7/software-testing/Software-Testing/eshop-sut/backend/server.js#L311-L318) đang dùng `SELECT * FROM orders WHERE user_id = ? ORDER BY id DESC` không có `LIMIT`, làm `data_received` phình lên `94.74 MB` ở Endurance. Bổ sung `LIMIT/OFFSET` giữ payload ở mức $O(1)$. |
| **6** | **Bỏ `bcrypt.compareSync`, tắt `morgan` log, tăng `UV_THREADPOOL_SIZE=8`, dùng Prepared Statements** | **Partially Hallucinated (Ảo giác về `bcrypt` & `morgan`)** | **Ảo giác dependency:** Kiểm tra [`package.json`](file:///d:/HCMUS/semester7/software-testing/Software-Testing/eshop-sut/backend/package.json) và [`server.js`](file:///d:/HCMUS/semester7/software-testing/Software-Testing/eshop-sut/backend/server.js#L1-L50), SUT **không hề cài hay dùng `bcrypt` và `morgan`**, đăng nhập dùng so sánh chuỗi thuần. Chỉ phần tái sử dụng `db.prepare()` và tắt header thừa của Express là hợp lý. |
