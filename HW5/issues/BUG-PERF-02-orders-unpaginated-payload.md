# [BUG-PERF-02] API GET /api/orders/my-orders thiếu phân trang làm phình payload data_received lên 94.74 MB trong Endurance Test

| Mục | Nội dung |
|---|---|
| Thành phần / Endpoint | `GET /api/orders/my-orders` (`eshop-sut/backend/server.js`) |
| Kịch bản liên quan | `23120319_Endurance_20261125.js` (Endurance / Soak Test `30 VUs` liên tục, `11 phút 04 giây`) |
| Mức độ (Severity) | Medium (Suy giảm hiệu quả băng thông & tăng tải serialize theo thời gian) |
| Độ ưu tiên (Priority) | Medium (P2) |
| Khả năng tái hiện | Luôn luôn (100%) khi tài khoản lặp lại nhiều chu kỳ `POST /api/checkout` rồi gọi `GET /api/orders/my-orders` |
| Môi trường | Windows 11 Home 64-bit, `LEGION` (AMD Ryzen 5 6600H 12 CPUs, 16 GB RAM), Grafana k6, Backend Express & SQLite `http://localhost:3000` |
| Ngày phát hiện | 2026-11-29 |
| GitHub Issue | [#128](https://github.com/tthphat/eshop-sut/issues/128) |

## Điều kiện tiên quyết
- Backend EShop (`eshop-sut/backend/server.js`) đang chạy trên cổng `3000`.
- Đã nạp đủ `1,001` tài khoản từ `HW5/k6/users.csv` bằng `node HW5/k6/seed_users.mjs`.

## Các bước tái hiện
1. Khởi động backend `node server.js` trong thư mục `eshop-sut/backend` và chạy `node HW5/k6/seed_users.mjs`.
2. Chạy kịch bản Endurance Test trong 11 phút:
   ```powershell
   k6 run --out json=HW5/k6/results/endurance_raw.json HW5/k6/23120319_Endurance_20261125.js
   ```
3. Phân tích file `HW5/k6/results/endurance_summary.json` bằng `node .agents/skills/k6-performance-testing/scripts/parse_k6_summary.mjs --file HW5/k6/results/endurance_summary.json` và đối chiếu `data_received` với các kịch bản còn lại.

## Kết quả đo đạc thực tế (So sánh liên kịch bản)

| Kịch bản | Thời lượng | Tổng Requests | `data_received` | Mật độ trung bình (KB / Request) |
| :--- | :---: | :---: | :---: | :---: |
| Load Test (`50 VUs`) | 5m02s | 14,793 | 24.28 MB | 1.64 KB/req |
| Spike Test (`10 -> 600 -> 10 VUs`) | 2m03s | 28,045 | 43.25 MB | 1.54 KB/req |
| **Endurance Test (`30 VUs`)** | **11m04s** | **20,629** | **94.74 MB** | **4.59 KB/req** |

## Kết quả mong đợi
API `GET /api/orders/my-orders` phải giới hạn kích thước trang trả về thông qua phân trang (`?page=1&limit=20` hoặc cursor pagination), đảm bảo dung lượng payload trên mỗi phản hồi giữ ổn định theo thời gian thay vì phình to không kiểm soát khi lịch sử đơn hàng tăng lên.

## Kết quả thực tế
Dù Endurance Test chỉ thực hiện `20,629` requests (ít hơn Spike Test `28,045` requests), tổng lượng dữ liệu nhận về (`data_received`) lại tăng vọt lên **`94.74 MB`** (mật độ trung bình **`4.59 KB/req`**, gấp ~2.8x–3.0x so với Load và Spike). Điều này chứng minh kích thước JSON của `GET /api/orders/my-orders` đang tăng tuyến tính theo số lượng đơn hàng tích lũy.

## Bằng chứng
- **GitHub Issue:** [https://github.com/tthphat/eshop-sut/issues/128](https://github.com/tthphat/eshop-sut/issues/128)
- **Tệp dữ liệu liên quan:** `HW5/k6/results/endurance_summary.json`, `HW5/task2-ai-analysis.md`

## Phân tích nguyên nhân (đã xác nhận từ mã nguồn SUT)
Trong `eshop-sut/backend/server.js`, endpoint `GET /api/orders/my-orders` thực thi câu truy vấn SQLite không có mệnh đề `LIMIT` hay `OFFSET`:
- Mỗi vòng lặp trong kịch bản E2E, mỗi VU thực hiện 1 lần `POST /api/checkout` tạo thêm đơn hàng mới vào bảng `orders`.
- Khi gọi `GET /api/orders/my-orders`, backend trả về **toàn bộ lịch sử đơn hàng** của user từ lúc khởi động server đến hiện tại. Trong môi trường vận hành thực tế dài ngày, bảng `orders` càng lớn thì thời gian đọc DB, chi phí `JSON.stringify` trên Node.js và băng thông mạng càng phình to.

## Đề xuất khắc phục
1. Bổ sung phân trang phía server cho `GET /api/orders/my-orders` (`?page=1&limit=20`) bằng `LIMIT ? OFFSET ?` trong SQLite và trả về metadata tổng số trang.
2. Tạo composite index `CREATE INDEX IF NOT EXISTS idx_orders_user_created ON orders(user_id, created_at DESC)` để tối ưu truy vấn phân trang.

