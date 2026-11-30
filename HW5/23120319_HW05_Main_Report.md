# BÁO CÁO ĐỒ ÁN HW05: KIỂM THỬ HIỆU NĂNG (PERFORMANCE TESTING · AI-AUGMENTED)

---

## Thông Tin Sinh Viên & Môn Học

| Mục | Nội dung chi tiết |
| :--- | :--- |
| **Họ và tên sinh viên** | **TRƯƠNG THÀNH PHÁT** |
| **Mã số sinh viên (MSSV)** | **23120319** |
| **Lớp** | Kiểm thử phần mềm — CQ2023/3 |
| **Môn học** | CS423 / CSC13003 — Kiểm thử phần mềm (FIT@HCMUS) |
| **Học kỳ / Năm học** | Học kỳ 1, Năm học 2026–2027 |
| **Email học thuật / Watermark** | `23120319@student.hcmus.edu.vn` |
| **Hệ thống kiểm thử (SUT)** | EShop REST Backend API ([https://github.com/ttbhanh/eshop-sut](https://github.com/ttbhanh/eshop-sut)) |
| **Kho lưu trữ bài làm (GitHub)** | [https://github.com/tthphat/Software-Testing](https://github.com/tthphat/Software-Testing) *(Nhánh `HW5`)* |
| **Công cụ kiểm thử hiệu năng** | **Grafana k6 v2.2.0** (Node.js `monitor_server.ps1` + Windows Task Manager) |
| **Video 1 — Demo Task 1 (Unlisted)** | [https://youtu.be/S7D65MwZx4U](https://youtu.be/S7D65MwZx4U) |
| **Video 2 — Demo Agent Skill (Unlisted)** | [https://youtu.be/yWhd2WUPSrg](https://youtu.be/yWhd2WUPSrg) |

---

## Thông Số Phần Cứng Môi Trường Kiểm Thử (`dxdiag`)

Toàn bộ các kịch bản được thực thi trực tiếp trên máy tính cá nhân của sinh viên với tên máy (`Hostname`) trùng khớp với các bài HW01–HW04:

| Thành phần phần cứng | Thông số thực tế (trích từ `dxdiag`) |
| :--- | :--- |
| **Computer Name (`Hostname`)** | **`LEGION`** |
| **System Manufacturer / Model** | `LENOVO` — `82RE` (BIOS: `JUCN68WW`) |
| **Operating System** | `Windows 11 Home Single Language 64-bit (10.0, Build 26300)` |
| **Processor (CPU)** | `AMD Ryzen 5 6600H with Radeon Graphics (12 CPUs)` *(12 Logical Cores)* |
| **Memory (RAM)** | `16384MB RAM` (`16 GB`) |
| **DirectX Version** | `DirectX 12` |

> **Minh chứng phần cứng:** [`HW5/evidences/screenshots/hardware_dxdiag.png`](file:///d:/HCMUS/semester7/software-testing/Software-Testing/HW5/evidences/screenshots/hardware_dxdiag.png)

---

## Bảng Tự Đánh Giá Kết Quả (Self-Assessment Rubric)

| STT | Tiêu chí đánh giá | Điểm tối đa | Điểm tự chấm | Tóm tắt minh chứng đạt được |
| :---: | :--- | :---: | :---: | :--- |
| **1** | **Nhiệm vụ 1 — Load Testing** | 30 | **30** | `23120319_Load_20261125.js` (50 VUs, 5m), 14,793 reqs, 48.91 RPS, 0.00% lỗi, `p95 = 3.90 ms`, HTML Dashboard (`load_report.html`), `load_raw.json`, ảnh Same-Frame. |
| **2** | **Nhiệm vụ 1 — Stress Testing** | 20 | **20** | `23120319_Stress_20261125.js` (100 $\rightarrow$ 300 $\rightarrow$ 600 $\rightarrow$ 900 VUs, 6m30s), 174,709 reqs, 442.20 RPS, `p95 = 490.32 ms`, `Max = 2.11s`, `Peak CPU = 8%` (bão hòa 1 core), CLI Report (`stress_summary.txt`). |
| **3** | **Nhiệm vụ 1 — Spike Testing** | 20 | **20** | `23120319_Spike_20261125.js` (10 $\rightarrow$ 600 $\rightarrow$ 10 VUs, 2m), 28,045 reqs, 227.74 RPS, `p95 = 31.29 ms`, `Peak CPU = 7.44%`, Raw JSON (`spike_summary.json`), phục hồi hoàn toàn. |
| **4** | **Nhiệm vụ 2 — AI Analysis & Misinterpretation Hunt** | 10 | **10** | Bảng Ground Truth từ `parse_k6_summary.mjs`, bắt 4 lỗi diễn giải/ảo giác (thiếu `tags`, `bcrypt`, tồn kho, SLA Stress), thẩm định 6 đề xuất tối ưu (`Feasible` vs `Hallucinated`). |
| **5** | **Nhiệm vụ 3 — Đề xuất Continuous Performance Testing (G9.6)** | 10 | **10** | Mô hình CI/CD lọc commit + bắt hồi quy `p95`, sơ đồ Mermaid `flowchart TD`, phân tích Trade-offs (chi phí, false alarms, N+1 frontend, DB isolation). |
| **6** | **Kỹ năng Tác tử (Agent Skill)** | 10 | **10** | Skill `k6-performance-testing` (`SKILL.md`, `validate_k6_plan.mjs`, `parse_k6_summary.mjs`, templates) + Video 2 End-to-End demo. |
| | **TỔNG ĐIỂM** | **100** | **100 / 100** | **Hoàn thành đầy đủ 100% yêu cầu kỹ thuật, phụ lục AI và minh chứng chống gian lận.** |

---

## Phần 1: Nhiệm Vụ 1 — Thiết Kế & Thực Thi Kiểm Thử Với Sự Hỗ Trợ Của AI

### 1.1. Nguyên tắc Bất biến SUT & Chiến lược AI-First
* **Strict Zero-Modification Policy:** Toàn bộ thư mục `eshop-sut/` được giữ nguyên ở chế độ **hộp đen chỉ đọc (read-only black-box)**, không chỉnh sửa bất kỳ route, SQL index hay cấu hình SQLite nào. Mọi script test, dữ liệu CSV, log và báo cáo đều nằm trong `HW5/`.
* **Quy trình dẫn dắt AI từng bước:** AI được hướng dẫn tuần tự từ phân tích kiến trúc API $\rightarrow$ thiết kế bộ khung `k6-e2e.template.js` $\rightarrow$ chuẩn hóa 4 kịch bản (`Load`, `Stress`, `Spike`, `Endurance`) $\rightarrow$ rà soát sửa lỗi thủ công (Human Review) $\rightarrow$ chạy kiểm duyệt tự động bằng `validate_k6_plan.mjs`.

### 1.2. Kiến trúc Kịch bản End-to-End & 3 Dạng Báo cáo Khác Nhau (§5, §6)
Cả 4 kịch bản thực thi **cùng một luồng hành trình người dùng đầu-cuối (End-to-End Workflow)** bao phủ trọn vẹn **3 nhóm endpoint**:
1. **Auth-heavy:** `POST /api/login` — mỗi VU lấy 1 tài khoản độc lập từ [`users.csv`](file:///d:/HCMUS/semester7/software-testing/Software-Testing/HW5/k6/users.csv) (`1,001` tài khoản) thông qua **`SharedArray`** (tránh nhân bản RAM và tránh cơ chế khóa tài khoản 3 lần sai), trích xuất động JWT `token` và `currentUserId`.
2. **Read-heavy:** `GET /api/products?search=` (tìm kiếm theo từ khóa) và `GET /api/products/:id` (xem chi tiết sản phẩm).
3. **Transactional:** `POST /api/cart` $\rightarrow$ `POST /api/apply-coupon` (`SAVE10`) $\rightarrow$ `POST /api/checkout` (kiểm tra sinh được `orderId`) $\rightarrow$ `GET /api/orders/my-orders`.

Để đáp ứng quy tắc **3 dạng hiển thị báo cáo khác nhau (§6)** và đồng thời đủ bộ file nộp (§14):
* **Load Test:** Trình bày bằng **HTML Dashboard tương tác** (`load_report.html` via `bundle.js`).
* **Stress Test:** Trình bày bằng **CLI Aggregate Summary** (`stress_summary.txt` + bảng terminal chuẩn k6).
* **Spike Test:** Trình bày bằng **Raw JSON Metrics Stream** (`spike_summary.json`).
* Tất cả các kịch bản đều xuất kèm `*_raw.json` (tương đương `.jtl` thô, ignore trên GitHub do >50–600 MB nhưng lưu cục bộ đầy đủ) và `*_hardware_metrics.csv` (từ `monitor_server.ps1`).

### 1.3. Phản biện & Tinh chỉnh Kịch bản bởi Con người (Human Review — Bước 2.2)

Quá trình kiểm tra thủ công đã phát hiện và khắc phục **4 thiếu sót nghiêm trọng** trong bản sinh tự động ban đầu của AI:

| STT | Lỗi / Thiếu sót của AI | Nguyên nhân & Hậu quả thực tế | Cách con người tinh chỉnh & Kết quả |
| :---: | :--- | :--- | :--- |
| **1** | **Đoán sai cổng (Port) mặc định của SUT** | AI đặt `BASE_URL` mặc định là `localhost:5000` theo thói quen, trong khi `eshop-sut/backend/server.js` lắng nghe ở cổng **`3000`**. | Cập nhật `BASE_URL` mặc định về `http://localhost:3000` trên toàn bộ template và 4 kịch bản. |
| **2** | **Điểm mù dữ liệu User & Cơ chế reset DB của SUT** | AI tạo `users.csv` nhưng không kiểm tra trạng thái DB. Thực tế `database.js` chỉ seed 2 user (`admin`, `test`) và tự chạy `DROP TABLE` mỗi lần restart `server.js`, khiến lần chạy thử đầu tiên bị **lỗi 401 tới `56.78%`** (`[Login] status 200` chỉ pass `1 / 9,455`). | Viết script [`seed_users.mjs`](file:///d:/HCMUS/semester7/software-testing/Software-Testing/HW5/k6/seed_users.mjs) đăng ký hàng loạt qua API công khai `POST /api/register` (không sửa SUT), và bổ sung thành bước bắt buộc sau mỗi lần khởi động backend $\rightarrow$ tỷ lệ lỗi giảm về **`0.00%`**. |
| **3** | **Ước lượng tải Stress & Spike quá nhẹ so với phần cứng 12 cores** | AI chọn `250 VUs` cho Stress và `200 VUs` cho Spike. Khi chạy thử Stress `450 VUs`, CPU `node.exe` mới đạt `5.09%`, `p95` chỉ `7.75 ms`, chưa chạm ngưỡng bão hòa. | Giữ nguyên `sleep()` think-time để bảo toàn hành vi người dùng thật, **nâng Stress lên `100 -> 300 -> 600 -> 900 VUs`** và **Spike lên `10 -> 600 -> 10 VUs`**, đồng thời mở rộng `users.csv` từ `501` lên **`1,001` tài khoản** để tránh trùng giỏ hàng `userCarts[userId]`. |
| **4** | **Tự format `stdout` làm mất bảng chuẩn k6** | AI viết hàm tự in rút gọn làm mất các dòng phân vị từng endpoint trên Terminal. | Chuyển sang `textSummary` chuẩn của k6 (`jslib.k6.io/k6-summary`) và xuất trọn vẹn các phân vị vào `stress_summary.txt`. |

### 1.4. Kết quả Thực thi Chi tiết 4 Kịch bản

#### Bảng tổng hợp số liệu thực nghiệm (trích từ `*_summary.json` & `*_hardware_metrics.csv`)

| Kịch bản | Cấu hình `stages` (VUs) | Tổng Reqs | RPS (req/s) | Lỗi HTTP | Checks Pass | Avg (ms) | p50 (ms) | p95 (ms) | p99 (ms) | Max (ms) | Peak CPU (`node.exe`) | Peak RAM (`node.exe`) |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Load** | `50 VUs` (5m02s) | `14,793` | `48.91` | `0.00%` | `100%` | `1.52` | `1.09` | **`3.90`** | `5.61` | `21.50` | `1.42%` | `125.22 MB` |
| **Stress** | `100 -> 300 -> 600 -> 900` (6m35s) | `174,709` | **`442.20`** | `0.00%` | `100%` | `75.33` | `2.88` | **`490.32`** | `1,098.60` | **`2,105.36`** | **`8.00%`** | **`150.69 MB`** |
| **Spike** | `10 -> 600 -> 10` (2m03s) | `28,045` | `227.74` | `0.00%` | `100%` | `9.22` | `5.40` | **`31.29`** | `53.12` | `122.87` | `7.44%` | `87.58 MB` |
| **Endurance** | `30 VUs` (11m04s) | `20,629` | `31.08` | `0.00%` | `100%` | `2.48` | `1.11` | **`7.07`** | `11.77` | `30.32` | `1.03%` | **`75.32 MB`** |

#### Phân tích chi tiết từng kịch bản:
1. **Load Test (`50 VUs`):** Hoạt động cực kỳ mượt mà (`p95 = 3.90 ms < 500 ms`), tất cả 6 chỉ số `P(95)` theo từng endpoint đều đạt màu xanh (`add_to_cart`: `1.21 ms`, `product_detail`: `1.36 ms`, `search`: `1.40 ms`, `login`: `1.97 ms`, **`checkout` chậm nhất: `5.72 ms`**, `Max = 21.50 ms` do ghi `INSERT INTO orders` xuống SQLite).
2. **Stress Test (`900 VUs`):** Khi đẩy lên 600–900 VUs, luồng Event Loop đơn nhân của `node.exe` chạm ngưỡng bão hòa (`8.00%` trên máy 12 cores $\approx$ **96% công suất 1 nhân logic**). Các request ghi phải xếp hàng tuần tự khiến `p95` nhảy vọt **125 lần** lên `490.32 ms`, `p99 = 1.10s`, `Max = 2.11s`. Tuy nhiên backend xử lý xếp hàng ổn định (`0.00%` lỗi, `28,968` đơn hàng thành công) và CPU tự hạ về `0%` khi giảm tải.
3. **Spike Test (`10 -> 600 -> 10 VUs`):** Trong cú sốc 10 giây vọt lên 600 VUs, CPU tăng vọt lên `7.44%` (~89% công suất 1 core), `p95` tăng lên `31.29 ms` (gấp 8x Load), `Max = 122.87 ms`. Ngay khi hạ về 10 VUs, hệ thống hồi phục tức thì không treo tiến trình (`0.00%` lỗi, `4,574` đơn hàng).
4. **Endurance / Soak Test (`30 VUs`, 11 phút) & Ngưỡng Bền Bỉ Thực Nghiệm:**
   * **Maximum Stable Throughput (RPS):** Hệ thống duy trì ổn định **`31.08 req/s`** suốt 11 phút (`30 VUs`), **`48.91 req/s`** ở tải danh định (`50 VUs`), và đạt ngưỡng thông lượng ổn định tối đa trước khi chạm ngưỡng SLA `p95 < 500 ms` là **~`442.20 req/s`** (tại 900 VUs, `p95 = 490.32 ms`, `0.00%` lỗi).
   * **Memory Ceiling (Trần bộ nhớ):** **`75.32 MB`** ở mức tải bền `30 VUs` (sau phút đầu tiên, RAM giữ đi ngang cực kỳ ổn định trong khoảng `72.26 – 74.62 MB` suốt 10 phút) và trần RAM cao nhất ở Stress `900 VUs` là **`150.69 MB`**.
   * **Điểm nghẽn & Rủi ro phát hiện được (Defect Findings):**
     1. *Phình to kích thước phản hồi ở `GET /api/orders/my-orders`:* Do API không phân trang (`SELECT * ...` trả về toàn bộ lịch sử đơn), lượng `data_received` của Endurance (`94.74 MB` cho `3,433` vòng $\approx 27.6\text{ KB/vòng}$) tăng gấp **4.1 lần** so với Load (`16.37 MB`, $\approx 6.66\text{ KB/vòng}$), làm `p95` của Endurance (`7.07 ms`) cao hơn Load (`3.90 ms`) dù tải nhẹ hơn.
     2. *Rò rỉ bộ nhớ tiềm ẩn trong `userCarts[userId]`:* Kiểm tra mã nguồn [`server.js`](file:///d:/HCMUS/semester7/software-testing/Software-Testing/eshop-sut/backend/server.js#L290-L309) cho thấy `POST /api/cart` đẩy nguyên `req.body` vào mảng `userCarts[userId]` trên RAM và `POST /api/checkout` không xóa giỏ sau khi đặt hàng (`~200 bytes/lần`, tương đương `~0.7 MB` trong 11 phút Endurance nên chưa làm tràn RAM ngắn hạn nhưng sẽ gây OOM nếu chạy dài ngày).

#### Minh chứng Same-Frame Screenshots:
* Load Test: [`HW5/evidences/screenshots/load_same_frame.png`](file:///d:/HCMUS/semester7/software-testing/Software-Testing/HW5/evidences/screenshots/load_same_frame.png)
* Stress Test: [`HW5/evidences/screenshots/stress_same_frame.png`](file:///d:/HCMUS/semester7/software-testing/Software-Testing/HW5/evidences/screenshots/stress_same_frame.png)
* Spike Test: [`HW5/evidences/screenshots/spike_same_frame.png`](file:///d:/HCMUS/semester7/software-testing/Software-Testing/HW5/evidences/screenshots/spike_same_frame.png)
* Endurance Test: [`HW5/evidences/screenshots/endurance_same_frame.png`](file:///d:/HCMUS/semester7/software-testing/Software-Testing/HW5/evidences/screenshots/endurance_same_frame.png)

---

## Phần 2: Nhiệm Vụ 2 — Phân Tích Bằng AI & Săn Lỗi Diễn Giải (Misinterpretation Hunt)

### 2.1. Đối chiếu Ground Truth & Bắt lỗi Diễn giải / Ảo giác của AI
Sau khi sử dụng [`parse_k6_summary.mjs`](file:///d:/HCMUS/semester7/software-testing/Software-Testing/.agents/skills/k6-performance-testing/scripts/parse_k6_summary.mjs) để trích xuất số liệu chuẩn xác từ 4 file `*_summary.json`, sinh viên gửi trọn bộ 4 tệp JSON này cho công cụ AI ngoài (Gemini Web) phân tích. Dù AI đọc đúng các số liệu tổng hợp và phát hiện được hiện tượng `data_received` tăng lên `94.74 MB` ở Endurance, quá trình đối chiếu thủ công đã vạch trần **4 lỗi diễn giải sai & ảo giác kỹ thuật**:

| STT | Nhận định sai / Ảo giác của AI | Trích dẫn Bằng chứng Thực tế từ Log & Mã nguồn SUT / k6 | Phân loại |
| :---: | :--- | :--- | :--- |
| **1** | AI khẳng định 3 file `stress`, `spike`, `endurance` *"chưa gắn `tags`"* nên không tách được độ trễ từng API. | Trong [`23120319_Stress_20261125.js`](file:///d:/HCMUS/semester7/software-testing/Software-Testing/HW5/k6/23120319_Stress_20261125.js#L131), [`Spike`](file:///d:/HCMUS/semester7/software-testing/Software-Testing/HW5/k6/23120319_Spike_20261125.js#L131), [`Endurance`](file:///d:/HCMUS/semester7/software-testing/Software-Testing/HW5/k6/23120319_Endurance_20261125.js#L129), 100% request đều đã gắn `tags: { endpoint: '...' }`. Lý do chỉ `load_summary.json` có sub-metric là do **chỉ bài Load khai báo `options.thresholds` theo từng tag** (k6 chỉ xuất sub-metric ra summary khi có threshold gắn với tag đó). | **Diễn giải sai cơ chế k6** |
| **2** | AI giải thích `checkout` chậm do *"giao dịch ghi nhiều bước: tạo đơn, chi tiết đơn, xử lý mã giảm giá và làm rỗng giỏ"*. | Trong [`server.js`](file:///d:/HCMUS/semester7/software-testing/Software-Testing/eshop-sut/backend/server.js#L297-L309), `POST /api/checkout` chỉ chạy **1 câu `INSERT INTO orders`**. SUT không có bảng `order_items`, không ghi `coupon_usage` lúc checkout và quên làm rỗng `userCarts[userId]`. | **Ảo giác nghiệp vụ SUT** |
| **3** | AI đề xuất SLA `Auth p(95) < 100 ms` và bảo *"chừa biên độ nếu triển khai `bcrypt`/Argon2"*. | Trong [`server.js`](file:///d:/HCMUS/semester7/software-testing/Software-Testing/eshop-sut/backend/server.js#L46), SUT so sánh plain-text (`user.password === password`). Nếu bật `bcrypt` (~60–150 ms CPU/lần) khi 600–900 VUs login cùng lúc trên 1 nhân Node.js, `p95` sẽ vọt lên hàng giây chứ không thể giữ `< 250 ms`. | **Ảo giác & mâu thuẫn tính toán** |
| **4** | AI suy đoán độ trễ `checkout` tăng do *"kiểm tra tồn kho đồng thời"*. | Trong [`database.js`](file:///d:/HCMUS/semester7/software-testing/Software-Testing/eshop-sut/backend/database.js#L64-L71), bảng `products` **không hề có cột tồn kho (`stock`/`quantity`)**. | **Ảo giác schema CSDL** |

### 2.2. Thẩm định 6 Đề xuất Tối ưu hóa của AI (`Feasible` vs. `Hallucinated`)

| STT | Đề xuất của AI | Phân loại | Lập luận thẩm định theo kiến trúc thực tế của `eshop-sut` |
| :---: | :--- | :---: | :--- |
| **1** | Bật `PRAGMA journal_mode = WAL`, `synchronous = NORMAL`, `busy_timeout = 5000` | **Feasible** | Phù hợp hoàn toàn với `sqlite3` file đơn, tách được luồng đọc (`/api/products`) khỏi luồng ghi (`/api/checkout`). |
| **2** | Tạo Index (`orders`, `order_items`, `cart_items`, `coupons`) & transaction trừ tồn kho | **Partially Hallucinated** | AI tự bịa 2 bảng **`order_items`** và **`cart_items`** không tồn tại trong [`database.js`](file:///d:/HCMUS/semester7/software-testing/Software-Testing/eshop-sut/backend/database.js#L13-L81) — chạy SQL của AI sẽ lỗi `no such table`. Chỉ index `orders(user_id, created_at)` là khả thi. |
| **3** | Bật `PM2 Cluster (-i 4 / -i 8)` + Chuyển PostgreSQL & `PgBouncer` | **Hallucinated / Infeasible** | **Phá hỏng state SUT:** Vì `userCarts = {}` nằm trên RAM cục bộ từng worker và `database.js` tự `DROP TABLE` lúc boot, chạy PM2 nhiều workers sẽ làm mất giỏ hàng giữa các request và xung đột xóa DB lẫn nhau. |
| **4** | Cache (`lru-cache` hoặc `Redis`) cho `/products` | **Feasible (`lru-cache`)** | `lru-cache` trong 1 tiến trình Express giúp giảm truy vấn lặp lại; còn dựng cụm `Redis` riêng cho danh mục nhỏ của EShop là *over-engineered*. |
| **5** | Phân trang `GET /api/orders/my-orders` (`?page=1&limit=20`) | **Feasible** | Đánh trúng lỗi `SELECT *` không `LIMIT` tại [`server.js`](file:///d:/HCMUS/semester7/software-testing/Software-Testing/eshop-sut/backend/server.js#L311-L318) khiến `data_received` phình lên `94.74 MB` ở Endurance. |
| **6** | Bỏ `bcrypt.compareSync`, tắt `morgan`, tăng `UV_THREADPOOL_SIZE=8` | **Partially Hallucinated** | [`package.json`](file:///d:/HCMUS/semester7/software-testing/Software-Testing/eshop-sut/backend/package.json) của SUT không cài `bcrypt` hay `morgan`; chỉ phần tái sử dụng `db.prepare()` là hợp lý. |

*(Chi tiết đầy đủ lưu tại [`HW5/task2-ai-analysis.md`](file:///d:/HCMUS/semester7/software-testing/Software-Testing/HW5/task2-ai-analysis.md)).*

---

## Phần 3: Nhiệm Vụ 3 — Đề Xuất Mô Hình Kiểm Thử Hiệu Năng Liên Tục (Bloom-AI G9.6)

Để phát hiện sớm suy giảm hiệu năng qua từng commit mà không tốn chi phí chạy thừa, báo cáo đề xuất mô hình **Commit-Aware Continuous Performance Testing** tích hợp GitHub Actions + Grafana k6 + `parse_k6_summary.mjs`:

1. **Lọc Commit (Path Filtering):** Kiểm tra `git diff --name-only`. Nếu commit chỉ sửa `*.md`, `*.css`, hoặc thư mục `HW*/` $\rightarrow$ **Skip**. Nếu chạm vào `eshop-sut/backend/server.js`, `database.js`, hoặc `package.json` $\rightarrow$ dựng staging sạch, chạy `seed_users.mjs` và kích hoạt **Fast Load Gate (50 VUs, 2m)**.
2. **Phát hiện Hồi quy `p95` (`p95 Regression Flagging`):** So sánh `p95_current` từ `parse_k6_summary.mjs` với `p95_baseline` (`3.90 ms`):
   * *Hard Fail (Chặn Merge):* `http_req_failed > 0.1%` hoặc `p95_current > 100 ms`.
   * *Soft Warning (Gắn cờ Regression):* `p95_current > p95_baseline * 1.15` **VÀ** chênh lệch tuyệt đối `> 5 ms` $\rightarrow$ Retry 1 lần xác minh chống nhiễu trước khi gắn nhãn `perf-regression` lên PR.
3. **Phân tầng Chạy:** PR Gate nhẹ (2 phút) chạy theo commit; bộ nặng (`Stress 900 VUs` + `Endurance 11m`) chạy định kỳ **Nightly (2:00 AM)**.

```mermaid
flowchart TD
    A["Developer Push / Open PR"] --> B["CI Pipeline kiem tra git diff"]
    B --> C{"Co sua backend API, DB schema hay API client?"}
    C -- "Khong (chi sua Docs / CSS)" --> D["Skip k6 Perf Test -> Pass nhanh"]
    C -- "Co (server.js / database.js)" --> E["Build Staging + Start node server.js + Seed users"]
    E --> F["Chay k6 Fast Load Gate (50 VUs - 2m)"]
    F --> G["parse_k6_summary.mjs trich xuat p95 & Error Rate"]
    G --> H{"Error > 0.1% hoac p95 > 100ms?"}
    H -- "Co (Vi pham SLA cung)" --> I["FAIL Build & Block Merge + Luu HTML/JSON Artifact"]
    H -- "Khong" --> J{"p95 tang > 15% va lech > 5ms so voi Baseline?"}
    J -- "Co (Nghi ngo hoi quy)" --> K["Retry 1 lan xac minh (Chong nhieu Runner)"]
    K --> L{"Van vuot nguong > 15%?"}
    L -- "Co" --> M["Gan co 'p95 Regression' tren PR + Canh bao Slack"]
    L -- "Khong (Do nhieu ha tang)" --> N["PASS & Cap nhat Baseline neu la merge main"]
    J -- "Khong" --> N
```

### Thảo luận các sự Đánh đổi (Trade-offs)
* **Chi phí & Thời gian CI vs Độ bao phủ:** Chạy cả 4 bài mất ~25 phút/commit nên phải tách Fast PR Gate (2 phút) và Nightly Deep Suite.
* **Cảnh báo giả (*False Alarms*) trên Runner chia sẻ:** Cloud runner dùng chung vCPU làm `p95 = 3.90 ms` dễ biến động $>15\%$ do nhiễu nền $\rightarrow$ khắc phục bằng **điều kiện kép (`>15%` VÀ `>5 ms`)**, Retry 1 lần, hoặc dùng Self-hosted Runner.
* **Cô lập trạng thái DB:** Mỗi job CI phải khởi tạo DB sạch mới hoàn toàn để tránh đơn hàng tích lũy làm phình payload `/orders` gây lệch baseline.

*(Chi tiết đầy đủ lưu tại [`HW5/task3-continuous-perf.md`](file:///d:/HCMUS/semester7/software-testing/Software-Testing/HW5/task3-continuous-perf.md)).*

---

## Phần 4: Custom Agent Skill (`k6-performance-testing`)

Skill được đóng gói đồng bộ tại [`.agents/skills/k6-performance-testing/`](file:///d:/HCMUS/semester7/software-testing/Software-Testing/.agents/skills/k6-performance-testing) và [`.claude/skills/k6-performance-testing/`](file:///d:/HCMUS/semester7/software-testing/Software-Testing/.claude/skills/k6-performance-testing):
* **`SKILL.md`:** Bộ quy tắc 5 pha, áp đặt **SUT Immutability Rule** và quy chuẩn chống gian lận §11.
* **`templates/k6-e2e.template.js` & `bundle.js`:** Khung kịch bản End-to-End 3 nhóm endpoint, `SharedArray` CSV, và xuất HTML Report offline.
* **`scripts/validate_k6_plan.mjs`:** Cổng kiểm soát chất lượng tự động (đạt **`PASSED — 0 Errors, 0 Warnings`** trên toàn bộ `HW5/k6/`).
* **`scripts/parse_k6_summary.mjs`:** Trình trích xuất số liệu Ground Truth chuẩn xác phục vụ Task 2.
* **Video Demo Skill (End-to-End):** [https://youtu.be/yWhd2WUPSrg](https://youtu.be/yWhd2WUPSrg).

---

## Phần 5: Tổng kết Khiếm khuyết Hiệu năng & Phê bình AI (AI Critique)

### 5.1. Khiếm khuyết Hiệu năng Phát hiện (GitHub Issues)
Toàn bộ 4 kịch bản đạt `0.00%` lỗi HTTP, tuy nhiên quá trình đo đạc chuyên sâu đã ghi nhận **2 vấn đề hiệu năng & kiến trúc** trên `tthphat/eshop-sut` (chi tiết tại [`bugs-summary.md`](file:///d:/HCMUS/semester7/software-testing/Software-Testing/HW5/bugs-summary.md)):
1. **[BUG-PERF-01] ([Issue #127](https://github.com/tthphat/eshop-sut/issues/127)):** Độ trễ `p95`/`Max` tăng đột biến (`490.32 ms` / `2,105.36 ms`) do nghẽn 1 CPU core Node.js (`8.00%` trên 12 CPUs) và SQLite chưa bật WAL khi Stress `900 VUs`.
2. **[BUG-PERF-02] ([Issue #128](https://github.com/tthphat/eshop-sut/issues/128)):** `GET /api/orders/my-orders` thiếu phân trang (`LIMIT/OFFSET`) làm payload `data_received` phình gấp **4.1x** (`94.74 MB`) trong Endurance Test (`30 VUs`, 11 phút).

### 5.2. Phụ lục B — Phê bình AI (AI Critique, 288 từ)

Trong đồ án HW05 với Grafana k6 trên hệ thống EShop, AI giúp tăng tốc rõ rệt việc dựng khung kịch bản và tổng hợp bảng số liệu lớn, nhưng lại bộc lộ nhiều điểm mù nghiêm trọng khi thiếu ngữ cảnh thực thi thực tế.

Thứ nhất, ở khâu thiết kế kịch bản, AI tự suy đoán cấu hình mặc định (đặt cổng `localhost:5000` thay vì `3000`, chọn Stress chỉ `250 VUs` không đủ bão hòa máy 12 nhân) và bỏ qua trạng thái cơ sở dữ liệu. Do `eshop-sut` tự xóa và tạo lại bảng `users` về hai tài khoản mỗi lần khởi động server, kịch bản thô của AI gặp lỗi 401 tới 56,78% ở lần chạy đầu cho tới khi con người viết `seed_users.mjs`. Thứ hai, khi phân tích log JSON ở Nhiệm vụ 2, dù đọc đúng phân vị, AI lại mắc thiên lệch xác nhận theo mẫu thương mại điện tử phổ thông: tự bịa ra thuật toán băm `bcrypt`, bịa cột tồn kho và các bảng không tồn tại như `order_items`, `cart_items`, đồng thời đề xuất chạy PM2 Cluster nhiều tiến trình mà không thấy biến giỏ hàng `userCarts` nằm cục bộ trên RAM sẽ mất trạng thái. Nguyên nhân cốt lõi là AI chỉ suy luận trên xác suất văn bản huấn luyện thay vì đối chiếu mã nguồn và chạy trên phần cứng thật.

Nguyên tắc cộng tác quan trọng nhất tôi rút ra là luôn đặt AI dưới sự kiểm soát chặt chẽ của con người: mọi đầu ra của AI đều phải qua cổng kiểm định tự động (`validate_k6_plan.mjs`, `parse_k6_summary.mjs`), kiểm chứng trực tiếp với mã nguồn SUT và số liệu thực nghiệm trước khi kết luận.

*(Tài liệu AI Audit Report chi tiết được đính kèm tại [`[AI-02] - FIT@HCMUS - AI Audit Report_Vn.md`](file:///d:/HCMUS/semester7/software-testing/Software-Testing/HW5/%5BAI-02%5D%20-%20FIT@HCMUS%20-%20AI%20Audit%20Report_Vn.md)).*


