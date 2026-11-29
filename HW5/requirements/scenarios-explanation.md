# Giải Thích Chi Tiết 4 Kịch Bản Kiểm Thử Hiệu Năng k6 (HW05)

**Sinh viên:** TRƯƠNG THÀNH PHÁT — **MSSV:** `23120319` (`23120319@student.hcmus.edu.vn`)
**Hệ thống kiểm thử (SUT):** EShop Backend REST API (`http://localhost:3000`)
**Thư mục kịch bản:** [`HW5/k6/`](file:///d:/HCMUS/semester7/software-testing/Software-Testing/HW5/k6)

---

## 1. Kiến Trúc Chung Của Cả 4 Kịch Bản (Unified End-to-End Workflow)

Theo yêu cầu §6 của đề bài, cả 4 kịch bản đều chạy **cùng một luồng nghiệp vụ đầu-cuối (End-to-End User Journey)**, chỉ khác nhau ở mô hình tải (`stages`), ngưỡng chịu đựng (`thresholds`) và mục tiêu đo lường.

| Thành phần chung                              | Cơ chế hoạt động                                                                                                                                                                                                                                                  | Vị trí minh họa trong code (Load)                                                                                                                                                                                                                                                      |
| :---------------------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **1. Data-Driven CSV (`SharedArray`)**  | Đọc file [`users.csv`](file:///d:/HCMUS/semester7/software-testing/Software-Testing/HW5/k6/users.csv) (1,001 tài khoản) **1 lần duy nhất** vào bộ nhớ dùng chung cho tất cả VUs, tránh nhân bản tốn RAM khi chạy tới 900 VUs.              | [`SharedArray` (L51–L66)](file:///d:/HCMUS/semester7/software-testing/Software-Testing/HW5/k6/23120319_Load_20261125.js#L51-L66)                                                                                                                                                        |
| **2. Khám phá danh mục (`setup()`)** | Chạy 1 lần trước khi test bắt đầu: gọi `GET /api/products?search=` lấy danh sách sản phẩm thực tế từ SUT (có fallback nếu DB chưa có dữ liệu).                                                                                                  | [`setup()` (L96–L114)](file:///d:/HCMUS/semester7/software-testing/Software-Testing/HW5/k6/23120319_Load_20261125.js#L96-L114)                                                                                                                                                          |
| **3. Nhóm Endpoint 1 — Auth-heavy**     | Mỗi VU lấy 1 tài khoản riêng theo chỉ số `users[(__VU - 1) % users.length]`, gọi `POST /api/login`, kiểm tra `status === 200`, trích xuất JWT `token` và `currentUserId` để dùng cho các request sau (Dynamic Correlation).                  | [`loginVU()` (L133–L159)](file:///d:/HCMUS/semester7/software-testing/Software-Testing/HW5/k6/23120319_Load_20261125.js#L133-L159)                                                                                                                                                      |
| **4. Nhóm Endpoint 2 — Read-heavy**     | Tìm kiếm sản phẩm `GET /api/products?search=...` và xem chi tiết `GET /api/products/:id`, xác nhận đúng mảng kết quả và đúng `id` sản phẩm.                                                                                                    | [`actionSearch()` (L163–L180)](file:///d:/HCMUS/semester7/software-testing/Software-Testing/HW5/k6/23120319_Load_20261125.js#L163-L180)[`actionProductDetail()` (L182–L198)](file:///d:/HCMUS/semester7/software-testing/Software-Testing/HW5/k6/23120319_Load_20261125.js#L182-L198) |
| **5. Nhóm Endpoint 3 — Transactional**  | Thực hiện chuỗi giao dịch có gắn `Authorization: Bearer <token>`: `POST /api/cart` $\rightarrow$ `POST /api/apply-coupon` (`SAVE10`) $\rightarrow$ `POST /api/checkout` (kiểm tra có `orderId`) $\rightarrow$ `GET /api/orders/my-orders`. | [`actionCheckoutFlow()` (L202–L295)](file:///d:/HCMUS/semester7/software-testing/Software-Testing/HW5/k6/23120319_Load_20261125.js#L202-L295)                                                                                                                                           |
| **6. Pacing & Staggered Login**           | Ở vòng đầu tiên, các VU chờ ngẫu nhiên `0–3s` (`sleep(Math.random() * 3)`) để không dồn login cùng 1 tích tắc; giữa các bước có think-time ngẫu nhiên mô phỏng người dùng thật.                                                      | [`default()` (L300–L324)](file:///d:/HCMUS/semester7/software-testing/Software-Testing/HW5/k6/23120319_Load_20261125.js#L300-L324)                                                                                                                                                      |

---

## 2. Chi Tiết Từng Kịch Bản (4 Scenarios)

### Kịch bản 1: Load Testing — [`23120319_Load_20261125.js`](file:///d:/HCMUS/semester7/software-testing/Software-Testing/HW5/k6/23120319_Load_20261125.js)

* **Mục đích:** Đánh giá hiệu năng hệ thống ở mức **tải danh định / tải ổn định kỳ vọng (50 VUs)**: kiểm tra thời gian phản hồi (`Avg`, `p95`, `p99`), thông lượng (`RPS`) và tỷ lệ lỗi có đạt SLA hay không.
* **Cấu hình `stages` ([L72–L76](file:///d:/HCMUS/semester7/software-testing/Software-Testing/HW5/k6/23120319_Load_20261125.js#L72-L76)):** Tổng thời gian **5 phút**:
  1. `30s` $\rightarrow$ `50 VUs` (Ramp-up tăng dần đều).
  2. `4m` $\rightarrow$ `50 VUs` (Plateau giữ tải ổn định để đo baseline).
  3. `30s` $\rightarrow$ `0 VUs` (Ramp-down hạ tải).
* **Ngưỡng SLA `thresholds` ([L77–L89](file:///d:/HCMUS/semester7/software-testing/Software-Testing/HW5/k6/23120319_Load_20261125.js#L77-L89)):**
  * Toàn cục: `http_req_duration: ['p(95)<500']`, `http_req_failed: ['rate<0.01']` (< 1%), `checks: ['rate>0.99']` (> 99%).
  * Từng endpoint (`login`, `search`, `product_detail`, `add_to_cart`: `p(95)<500ms`; `checkout`: `p(95)<600ms`).
* **Đầu ra báo cáo `handleSummary()` ([L329–L335](file:///d:/HCMUS/semester7/software-testing/Software-Testing/HW5/k6/23120319_Load_20261125.js#L329-L335)):**
  * `results/load_report.html` (HTML Dashboard — Report View 1), `results/load_summary.json`, bảng Stdout chuẩn k6 (và `results/load_raw.json` khi chạy kèm `--out json=...`).

---

### Kịch bản 2: Stress Testing — [`23120319_Stress_20261125.js`](file:///d:/HCMUS/semester7/software-testing/Software-Testing/HW5/k6/23120319_Stress_20261125.js)

* **Mục đích:** Tăng tải **vượt ngưỡng danh định theo bậc thang** lên tới **900 VUs** để tìm **điểm bão hòa / điểm gãy (Saturation / Breaking Point)** của kiến trúc Node.js đơn luồng + SQLite đồng bộ (khi CPU luồng chính chạm trần, độ trễ tăng vọt hoặc xảy ra tranh chấp ghi `SQLITE_BUSY`).
* **Cấu hình `stages` ([L70–L80](file:///d:/HCMUS/semester7/software-testing/Software-Testing/HW5/k6/23120319_Stress_20261125.js#L70-L80)):** Tổng thời gian **6 phút 30 giây**:
  1. Bậc 1: `30s` lên `100 VUs`, giữ `1m` (mức nền cao).
  2. Bậc 2: `30s` lên `300 VUs`, giữ `1m` (tải cao).
  3. Bậc 3: `30s` lên `600 VUs`, giữ `1m` (áp lực nặng).
  4. Bậc 4: `30s` lên `900 VUs`, giữ `1m` (vùng bão hòa CPU / săn điểm gãy).
  5. Hạ tải: `30s` về `0 VUs`.
* **Ngưỡng SLA `thresholds` ([L81–L86](file:///d:/HCMUS/semester7/software-testing/Software-Testing/HW5/k6/23120319_Stress_20261125.js#L81-L86)):**
  * Nới ngưỡng để quan sát sự suy giảm: `p(95)<2000ms`, `http_req_failed: ['rate<0.10']`, `checks: ['rate>0.90']`.
* **Đầu ra báo cáo `handleSummary()` ([L301–L309](file:///d:/HCMUS/semester7/software-testing/Software-Testing/HW5/k6/23120319_Stress_20261125.js#L301-L309)):**
  * `results/stress_summary.txt` (CLI Aggregate Summary — Report View 2), `results/stress_report.html`, `results/stress_summary.json`, bảng Stdout chuẩn k6.

---

### Kịch bản 3: Spike Testing — [`23120319_Spike_20261125.js`](file:///d:/HCMUS/semester7/software-testing/Software-Testing/HW5/k6/23120319_Spike_20261125.js)

* **Mục đích:** Mô phỏng **lưu lượng tăng đột biến tức thời** (ví dụ giờ vàng Flash Sale) từ 10 VUs vọt lên **600 VUs** chỉ trong **10 giây**, giữ đỉnh 30 giây rồi tụt nhanh về 10 VUs để kiểm tra xem backend có bị sập (crash) hay tự hồi phục được độ trễ.
* **Cấu hình `stages` ([L70–L77](file:///d:/HCMUS/semester7/software-testing/Software-Testing/HW5/k6/23120319_Spike_20261125.js#L70-L77)):** Tổng thời gian **2 phút**:
  1. `20s` ở mức nền `10 VUs`.
  2. `10s` tăng sốc lên `600 VUs` (Spike Surge).
  3. `30s` giữ đỉnh `600 VUs`.
  4. `10s` tụt nhanh về `10 VUs`.
  5. `40s` giữ ở `10 VUs` (quan sát thời gian hệ thống hồi phục).
  6. `10s` về `0 VUs`.
* **Ngưỡng SLA `thresholds` ([L78–L83](file:///d:/HCMUS/semester7/software-testing/Software-Testing/HW5/k6/23120319_Spike_20261125.js#L78-L83)):**
  * `p(95)<2500ms`, `http_req_failed: ['rate<0.08']`, `checks: ['rate>0.92']`.
* **Đầu ra báo cáo `handleSummary()` ([L298–L305](file:///d:/HCMUS/semester7/software-testing/Software-Testing/HW5/k6/23120319_Spike_20261125.js#L298-L305)):**
  * `results/spike_summary.json` (Raw JSON Metrics Stream — Report View 3), `results/spike_report.html`, bảng Stdout chuẩn k6.

---

### Kịch bản 4: Endurance / Soak Testing — [`23120319_Endurance_20261125.js`](file:///d:/HCMUS/semester7/software-testing/Software-Testing/HW5/k6/23120319_Endurance_20261125.js)

* **Mục đích:** Chạy **ngâm tải liên tục trong 10 phút** ở mức tải vừa phải (**30 VUs**) theo yêu cầu §6 để xác định bằng thực nghiệm:
  * **Maximum Stable Throughput (RPS):** Thông lượng ổn định tối đa mà không phát sinh lỗi.
  * **Memory Ceiling / Memory Leak:** Quan sát RAM của `node.exe` trên Task Manager xem có tăng dần không giải phóng (rò rỉ bộ nhớ) hay ổn định ở mức trần cố định.
* **Cấu hình `stages` ([L71–L75](file:///d:/HCMUS/semester7/software-testing/Software-Testing/HW5/k6/23120319_Endurance_20261125.js#L71-L75)):** Tổng thời gian **11 phút**:
  1. `30s` $\rightarrow$ `30 VUs`.
  2. `10m` $\rightarrow$ `30 VUs` (duy trì liên tục).
  3. `30s` $\rightarrow$ `0 VUs`.
* **Ngưỡng SLA `thresholds` ([L76–L81](file:///d:/HCMUS/semester7/software-testing/Software-Testing/HW5/k6/23120319_Endurance_20261125.js#L76-L81)):**
  * `p(95)<600ms`, `http_req_failed: ['rate<0.01']`, `checks: ['rate>0.99']`.
* **Đầu ra báo cáo `handleSummary()` ([L296–L302](file:///d:/HCMUS/semester7/software-testing/Software-Testing/HW5/k6/23120319_Endurance_20261125.js#L296-L302)):**
  * `results/endurance_report.html`, `results/endurance_summary.json`, bảng Stdout chuẩn k6.
