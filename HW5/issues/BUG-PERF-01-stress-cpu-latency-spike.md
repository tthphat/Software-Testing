# [BUG-PERF-01] Độ trễ p95/Max tăng đột biến (490.32 ms / 2,105.36 ms) do nghẽn 1 CPU core Node.js và SQLite khi Stress 900 VUs

| Mục | Nội dung |
|---|---|
| Thành phần / Endpoint | Node.js Backend (`node server.js`), SQLite3 & nhóm API giao dịch (`POST /api/checkout`, `POST /api/login`) |
| Kịch bản liên quan | `23120319_Stress_20261125.js` (Stress Test bậc thang `100 -> 300 -> 600 -> 900 VUs`, 6 phút 35 giây) |
| Mức độ (Severity) | High (Suy giảm độ trễ nghiêm trọng ở tail latency) |
| Độ ưu tiên (Priority) | High (P1) |
| Khả năng tái hiện | Luôn luôn (100%) khi tải đồng thời vượt ngưỡng 600–900 VUs trên cấu hình 1 tiến trình Node.js |
| Môi trường | Windows 11 Home 64-bit, `LEGION` (AMD Ryzen 5 6600H 12 CPUs, 16 GB RAM), Grafana k6, Backend Express & SQLite `http://localhost:3000` |
| Ngày phát hiện | 2026-11-28 |
| GitHub Issue | [#127](https://github.com/tthphat/eshop-sut/issues/127) |

## Điều kiện tiên quyết
- Backend EShop (`eshop-sut/backend/server.js`) đang chạy trên cổng `3000` ở cấu hình mặc định (chưa bật `WAL`, chạy đơn tiến trình).
- Đã nạp đủ `1,001` tài khoản từ `HW5/k6/users.csv` bằng `node HW5/k6/seed_users.mjs`.
- Script `HW5/k6/monitor_server.ps1 -Scenario stress` đang chạy song song để ghi nhận CPU/RAM của PID lắng nghe cổng `3000`.

## Các bước tái hiện
1. Khởi động backend `node server.js` trong thư mục `eshop-sut/backend`.
2. Chạy `node HW5/k6/seed_users.mjs` để khởi tạo `1,001` tài khoản hợp lệ.
3. Chạy `powershell -ExecutionPolicy Bypass -File HW5/k6/monitor_server.ps1 -Scenario stress` tại Terminal giám sát.
4. Chạy kịch bản Stress Test bằng lệnh:
   ```powershell
   k6 run --out json=HW5/k6/results/stress_raw.json HW5/k6/23120319_Stress_20261125.js
   ```
5. Đối chiếu kết quả độ trễ trên terminal k6 / `stress_summary.txt` và `Peak CPU` trong `stress_hardware_metrics.csv`.

## Kết quả đo đạc thực tế (k6 + Resource Monitor)

| Chỉ số | Load Test (50 VUs) | Stress Test (900 VUs) | Mức biến động |
| :--- | :---: | :---: | :---: |
| Tổng Requests | 14,793 | 174,709 | 11.81x |
| Throughput (`http_reqs`) | 48.91 req/s | 442.20 req/s | 9.04x |
| Tỷ lệ lỗi (`http_req_failed`) | 0.00% | 0.00% | Không lỗi HTTP |
| Median (`p50`) | 1.09 ms | 2.88 ms | 2.64x |
| **`p90`** | — | **206.06 ms** | — |
| **`p95`** | **3.90 ms** | **490.32 ms** | **~125.7x** |
| **`p99`** | **5.61 ms** | **1,098.60 ms** | **~195.8x** |
| **`Max`** | **21.50 ms** | **2,105.36 ms** | **~97.9x** |
| Peak CPU (`node.exe`) | 1.42% | **8.00%** (~96% của 1 nhân / 12 CPUs) | 5.63x |
| Peak RAM (`node.exe`) | 125.22 MB | 150.69 MB | 1.20x |

## Kết quả mong đợi
Dưới mức tải cao, hệ thống cần duy trì độ trễ `p95` ổn định dưới ngưỡng SLA mục tiêu (`< 500 ms`) và không để `p99`/`Max` tăng vọt vượt `1,000 ms`–`2,000 ms` gây trải nghiệm giật lag cho nhóm người dùng ở đuôi phân phối.

## Kết quả thực tế
Mặc dù tiến trình `node.exe` không bị crash (`0.00%` HTTP error) và tổng CPU toàn máy chỉ hiển thị `8.00%`, con số này thực chất tương đương **~96% công suất của 1 nhân logic** trên CPU 12 luồng (`100% / 12 = 8.33%`). Do sự kiện vòng lặp (event loop) bị bão hòa kết hợp cơ chế khóa ghi SQLite, `p95` tăng từ `3.90 ms` lên **`490.32 ms`** (sát ngưỡng SLA `500 ms`), `p99` vượt **`1,098.60 ms`** và `Max` chạm **`2,105.36 ms`**.

## Bằng chứng
- **GitHub Issue:** [https://github.com/tthphat/eshop-sut/issues/127](https://github.com/tthphat/eshop-sut/issues/127)
- **Video Demo (Same-Frame Task Manager):** [https://youtu.be/S7D65MwZx4U](https://youtu.be/S7D65MwZx4U)
- **Tệp dữ liệu liên quan:** `HW5/k6/results/stress_summary.txt`, `HW5/k6/results/stress_hardware_metrics.csv`

![Minh chứng Stress Test Same-Frame](../evidences/screenshots/stress_same_frame.png)

## Phân tích nguyên nhân (đã xác nhận từ mã nguồn SUT & thực nghiệm)
1. **Single-thread Node.js Saturation:** Toàn bộ ứng dụng chạy trên 1 tiến trình `node server.js` nên chỉ tận dụng tối đa 1 trên 12 nhân CPU khả dụng; khi đạt ~`442 req/s` ở 900 VUs, hàng đợi event loop bắt đầu ùn ứ.
2. **SQLite Rollback Journal mặc định:** Trong `eshop-sut/backend/database.js`, SQLite không cấu hình `PRAGMA journal_mode = WAL`, dẫn đến các câu lệnh `INSERT INTO orders` ở `POST /api/checkout` bị tuần tự hóa và khóa ghi lẫn nhau dưới tải cao.

## Đề xuất khắc phục
1. Bật chế độ Write-Ahead Logging cho SQLite khi khởi tạo DB:
   ```sql
   PRAGMA journal_mode = WAL;
   PRAGMA synchronous = NORMAL;
   PRAGMA busy_timeout = 5000;
   ```
2. Áp dụng cache bộ nhớ (`lru-cache`) với TTL ngắn (ví dụ 30 giây) cho các API đọc nhiều như `GET /api/products` và `GET /api/products/:id` để giảm tải truy vấn SQLite lặp lại trên event loop.

