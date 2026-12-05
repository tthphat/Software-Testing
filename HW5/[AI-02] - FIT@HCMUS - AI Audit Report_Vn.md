# Phụ lục A — Báo cáo Kiểm toán AI (AI Audit Report)

**Môn học:** CS423 / CSC13003 — Kiểm thử phần mềm (HK1/2026–2027)
**Khoa Công nghệ Thông tin (FIT) — Trường Đại học Khoa học Tự nhiên (HCMUS)**
**CHÍNH SÁCH AI · BIỂU MẪU — 2026 v1.0 (Mẫu 5 mục cho mỗi Artifact theo quy chuẩn FIT@HCMUS)**

---

## 1. Thông tin Sinh viên

| Mục                                       | Giá trị                                                          |
| :----------------------------------------- | :----------------------------------------------------------------- |
| **Họ và tên sinh viên (in hoa)** | **TRƯƠNG THÀNH PHÁT**                                    |
| **Mã số sinh viên (MSSV)**        | **23120319**                                                 |
| **Lớp / Khóa**                     | Kiểm thử phần mềm - CQ2023/3 - Khóa 2023                      |
| **Mã bài tập**                    | HW#05 — Performance Testing with Grafana k6                       |
| **Ngày lập báo cáo**             | 30/11/2026                                                         |
| **Công cụ AI đã sử dụng**      | Antigravity IDE (Gemini 3.8 Flash / Gemini 4 Hydrogen), Gemini Web |
| **Khai báo sử dụng AI**           | [x] Có &nbsp;&nbsp;&nbsp;&nbsp; [ ] Không                        |

---

## 2. Hướng dẫn (đọc trước khi điền)

1. Thêm 1 hàng trong bảng tổng hợp và 1 mục chi tiết cho mỗi artifact do AI sinh (kế hoạch, Agent Skill, kịch bản k6, script giám sát, phân tích log Task 2, đề xuất CI/CD Task 3...).
2. Dán nguyên văn prompt — KHÔNG paraphrase.
3. Dán trung thực nội dung output AI đã sinh.
4. Gắn nhãn đánh giá rõ ràng: `VALID` / `INVALID` / `INCOMPLETE`.
5. Lý do đánh giá phải dẫn chiếu chuẩn kiểm thử quốc tế ISTQB FL v4.0, ISTQB CT-PT (Performance Testing), ISO/IEC 25010 hoặc IEEE 829.
6. Thể hiện rõ phần sinh viên sửa đổi, đối soát trực tiếp trên SUT thực tế (`eshop-sut`) và số liệu thực nghiệm.

---

## 3. Bảng Audit — 1 hàng / artifact (Tổng hợp)

|       #       | Tác vụ / Artifact                                                                                                                          | Công cụ AI | Đánh giá (Verdict) | Ghi chú thẩm tra và hiệu chỉnh của sinh viên                                                                                                                                                                                                                          |
| :-----------: | :------------------------------------------------------------------------------------------------------------------------------------------- | :----------- | :-------------------: | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **A01** | Lập Kế hoạch Thực thi & Checklist Tuân thủ (`HW5/requirements/plan.md`)                                                              | Antigravity  |    `INCOMPLETE`    | Bản đầu dùng thuật ngữ JMeter (`.jmx`/`.jtl`). SV chuyển sang chuẩn Grafana k6, bổ sung kịch bản quay 2 video, bảng lệnh PowerShell, thứ tự `seed_users.mjs` và giải thích chỉ số báo cáo.                                                       |
| **A02** | Xây dựng Custom Agent Skill (`k6-performance-testing`: `SKILL.md`, `validate_k6_plan.mjs`, `parse_k6_summary.mjs`, `templates/`) | Antigravity  |    `INCOMPLETE`    | Sửa lỗi `validate_k6_plan.mjs` quét nhầm `bundle.js` như một test script; sửa `BASE_URL` mặc định từ `5000` $\rightarrow$ `3000`; bổ sung mục **SUT Immutability Rule** và viết `skill-explanation.md`.                                   |
| **A03** | Sinh 4 Kịch bản Kiểm thử k6 (`Load`, `Stress`, `Spike`, `Endurance`)                                                             | Antigravity  |    `INCOMPLETE`    | Human Review sửa 4 lỗi thực tế: sửa port `3000`; viết `seed_users.mjs` khắc phục lỗi 401 `56.78%` do `initDatabase()` xóa DB; nâng Stress `250->900 VUs`, Spike `200->600 VUs` & `users.csv` `501->1,001`; đổi `stdout` sang `textSummary`. |
| **A04** | Xây dựng Script Giám sát Tài nguyên Backend (`HW5/k6/monitor_server.ps1`)                                                            | Antigravity  |       `VALID`       | Tự động bắt PID trên Port 3000, tính Peak CPU/RAM, ghi `*_hardware_metrics.csv`. SV đối chiếu đúng PID qua Task Manager (`Command line`: `node server.js`) và cắt bỏ dòng `0%` dư thừa sau test ở `load_hardware_metrics.csv`.                   |
| **A05** | Phân tích 4 File Log JSON & Đề xuất SLA (`Task 2 — Prompt 1`)                                                                        | Gemini Web   |    `INCOMPLETE`    | Trích đúng số tổng hợp của cả 4 file và phát hiện payload `94.74 MB` ở Endurance; **nhưng mắc 4 lỗi diễn giải/ảo giác** (phán thiếu `tags`, bịa `checkout` 4 bước, bịa `bcrypt`, bịa cột tồn kho).                                 |
| **A06** | Đề xuất 6 Giải pháp Tối ưu hóa Kiến trúc & DB (`Task 2 — Prompt 2`)                                                             | Gemini Web   |    `INCOMPLETE`    | Đề xuất SQLite WAL, Pagination `/orders`, `lru-cache` là **Feasible**; nhưng bịa 2 bảng `order_items`/`cart_items` không tồn tại và đề xuất PM2 Cluster làm mất state `userCarts` (`Hallucinated/Infeasible`).                             |
| **A07** | Đề xuất Mô hình Continuous Performance Testing (`Task 3`) & Tổng hợp Báo cáo (`Main Report`, `README.md`)                     | Antigravity  |       `VALID`       | Xây dựng mô hình CI/CD lọc commit theo path, điều kiện kép `p95 > 15% && > 5ms` chống false alarm, sơ đồ Mermaid, đối chiếu phần cứng `dxdiag` (`LEGION`) và số liệu thực nghiệm.                                                               |

---

## 4. Chi tiết Audit từng Artifact — Mẫu 5 mục chuẩn FIT@HCMUS

### Artifact A01 — Lập Kế hoạch Thực thi & Checklist Tuân thủ (`HW5/requirements/plan.md`)

- **(1) Prompt + Công cụ:**
  - *Tool:* Antigravity IDE (Gemini) – 24/11/2026.
  - *Prompt:* `Đọc file đề bài 2026.HW05.Performance Testing_En.md rồi tạo plan.md trong HW5/requirements mô tả chi tiết các bước chúng ta sẽ làm cho bài tập này, kèm theo mục chú ý ghi rõ các điểm quan trọng phải được tuân thủ.`
- **(2) Output AI:** Sinh ra tệp `HW5/requirements/plan.md` dài 305 dòng gồm 8 giai đoạn thực hiện, bảng phân bổ 100 điểm và 10 quy tắc bắt buộc tuân thủ (§11 chống gian lận, tên file `{StudentID}_{ScenarioType}_{YYYYMMDD}`, 3 Report Views khác nhau, AI Critique 200–300 từ).
- **(3) Đánh giá (Verdict):** `INCOMPLETE`.
- **(4) Lý do (ISTQB):**
  - Tuân thủ **ISTQB FL v4.0 §5.1 (Test Planning)** về việc xác định phạm vi, chiến lược kiểm thử, tiêu chí hoàn thành (*Exit Criteria*) và quản trị rủi ro.
  - Tuy nhiên bản khởi tạo đầu tiên vẫn giữ mặc định JMeter (`.jmx`, `.jtl`) trong Giai đoạn 5 & 6 và chưa có bộ lệnh PowerShell cụ thể sau khi sinh viên chốt công cụ Grafana k6.
- **(5) Bản SV sửa:**
  - Cập nhật lại Giai đoạn 5 & 6 sang Grafana k6, bổ sung kịch bản quay chi tiết từng phút cho Video 1 ($\ge 6$ phút) và Video 2 (2–4 phút), bổ sung thứ tự chạy `seed_users.mjs` sau khi bật `node server.js`, lệnh `monitor_server.ps1`, cờ `--out json=..._raw.json` và mục giải thích toàn bộ các trường chỉ số trong `load_report.html`.

---

### Artifact A02 — Custom Agent Skill (`k6-performance-testing`)

- **(1) Prompt + Công cụ:**
  - *Tool:* Antigravity IDE (Gemini) – 24–25/11/2026.
  - *Prompt:* `Tôi chọn sử dụng Grafana k6 cho bài tập HW05, hãy xây dựng một Custom Agent Skill (k6-performance-testing) theo chuẩn cấu trúc skill của workspace. Tham khảo repo seminar k6-eshop tôi từng làm để viết mẫu k6-e2e.template.js cho chính xác, đồng thời bổ sung mục SUT Immutability Rule (Strict Zero-Modification Policy) vào SKILL.md tương tự như skill cross-platform-gui-testing.`
- **(2) Output AI:** Tạo cấu trúc đồng bộ tại `.agents/skills/k6-performance-testing/` và `.claude/skills/k6-performance-testing/` gồm:
  - `SKILL.md` (quy trình 5 pha + SUT Immutability Rule)
  - `templates/k6-e2e.template.js`, `bundle.js`, `users.template.csv`, `products.template.csv`
  - `scripts/validate_k6_plan.mjs` và `scripts/parse_k6_summary.mjs`
- **(3) Đánh giá (Verdict):** `INCOMPLETE`.
- **(4) Lý do (ISTQB):**
  - Đáp ứng **ISTQB FL v4.0 §6.1–6.2 (Test Tool Support & Test Automation Architecture)** về tái sử dụng template, kiểm soát chất lượng tự động (Quality Gate) và cô lập môi trường SUT.
  - Khi chạy thử `validate_k6_plan.mjs` trên thư mục chứa `bundle.js`, script ban đầu quét nhầm `bundle.js` như một file kịch bản k6 và báo lỗi thiếu metadata/endpoints; đồng thời `k6-e2e.template.js` ban đầu để mặc định cổng `5000` thay vì `3000`.
- **(5) Bản SV sửa:**
  - Bổ sung bộ lọc `!f.toLowerCase().includes('bundle')` trong `validate_k6_plan.mjs` (đạt `PASSED — 0 Errors, 0 Warnings`); sửa cổng mặc định trong `k6-e2e.template.js` về `http://localhost:3000`; viết tài liệu `HW5/requirements/skill-explanation.md` (bổ sung mục 4.1 giải thích chi tiết `SKILL.md`).

---

### Artifact A03 — Bộ 4 Kịch bản Kiểm thử Hiệu năng k6 (`Load`, `Stress`, `Spike`, `Endurance`)

- **(1) Prompt + Công cụ:**
  - *Tool:* Antigravity IDE (Gemini) – 24–29/11/2026.
  - *Prompt:* `Hãy tạo 4 kịch bản kiểm thử hiệu năng k6 gồm Load, Stress, Spike và Endurance theo đúng quy chuẩn đặt tên của bài tập và bao phủ cả 3 nhóm endpoint của EShop SUT. Trong quá trình review, hãy tăng số lượng VUs lên cao hơn thay vì giảm think time (để mô phỏng hành vi người dùng thật), bổ sung thêm tài khoản vào users.csv lên 1.001 user và nâng mức tải đỉnh cho kịch bản Stress (900 VUs) và Spike (600 VUs).`
- **(2) Output AI:** Sinh ra 4 kịch bản trong `HW5/k6/`: `23120319_Load_20261125.js` (50 VUs), `23120319_Stress_20261125.js` (ban đầu 250 VUs), `23120319_Spike_20261125.js` (ban đầu 200 VUs), `23120319_Endurance_20261125.js` (30 VUs, 11 phút) sử dụng `SharedArray` và `handleSummary()`.
- **(3) Đánh giá (Verdict):** `INCOMPLETE`.
- **(4) Lý do (ISTQB):**
  - Tuân thủ **ISTQB CT-PT (Performance Testing)** về phân tách 4 loại hình tải (*Load, Stress, Spike, Endurance/Soak*), mô phỏng *think-time* thực tế, và **Data-Driven Testing** không nhân bản RAM (`SharedArray`).
  - Tuy nhiên bản AI sinh ban đầu gặp 4 lỗi thực thi: (a) `BASE_URL` mặc định cổng `5000`; (b) không xử lý việc `eshop-sut/backend/database.js` tự chạy `DROP TABLE` reset về 2 user mỗi lần restart `server.js` (gây lỗi 401 tới `56.78%` ở lần chạy thử); (c) tải Stress `250 VUs` & Spike `200 VUs` quá nhẹ so với máy 12 cores; (d) tự format `stdout` làm mất bảng thống kê chuẩn k6.
- **(5) Bản SV sửa:**
  - Chuyển cổng mặc định về `3000`; viết `HW5/k6/seed_users.mjs` nạp user qua API công khai `POST /api/register` (tỷ lệ lỗi về `0.00%`); nâng Stress lên `100 -> 300 -> 600 -> 900 VUs` (chạm bão hòa CPU `8.00%`, `p95 = 490.32 ms`), Spike lên `10 -> 600 -> 10 VUs`; mở rộng `users.csv` từ `501` lên `1,001` tài khoản; chuyển `stdout` sang `textSummary` chuẩn k6 và xuất đủ HTML + JSON + TXT + Raw JSON.

---

### Artifact A04 — Script Giám sát Tài nguyên Backend (`HW5/k6/monitor_server.ps1`)

- **(1) Prompt + Công cụ:**
  - *Tool:* Antigravity IDE (Gemini) – 28/11/2026.
  - *Prompt:* `Hãy viết một PowerShell script (HW5/k6/monitor_server.ps1) để giám sát và xuất log CPU, RAM của tiến trình Node.js backend đang chạy trên cổng 3000 song song với quá trình chạy k6; tham khảo mẫu tại D:\HCMUS\semester7\software-testing\Performance-Testing-Seminar-Gr07\k6-eshop\monitor_server.ps1.`
- **(2) Output AI:** Sinh ra `HW5/k6/monitor_server.ps1` hỗ trợ tham số kịch bản (`load`/`stress`/`spike`/`endurance`), tự dò PID lắng nghe cổng `3000`, lấy mẫu mỗi 2 giây, ghi `results/<scenario>_hardware_metrics.csv` và in tổng kết `Peak CPU` / `Memory Ceiling (Peak RAM)` khi dừng.
- **(3) Đánh giá (Verdict):** `VALID`.
- **(4) Lý do (ISTQB):**
  - Đáp ứng **ISTQB CT-PT §3.2 (Monitoring Server-Side Resources)** và yêu cầu **§6 / §11** của đề bài về thu thập bằng chứng CPU/RAM tiến trình backend đồng bộ với quá trình tạo tải.
- **(5) Bản SV sửa:**

---

### Artifact A05 — Phân tích 4 File Log JSON & Đề xuất SLA (Task 2 — Prompt 1)

- **(1) Prompt + Công cụ:**
  - *Tool:* Gemini Web (AI ngoài) – 29/11/2026.
  - *Prompt:*
    ```text
    Tôi vừa thực thi trọn bộ 4 kịch bản kiểm thử hiệu năng bằng Grafana k6 lên backend REST API của ứng dụng thương mại điện tử EShop:
    1. `load_summary.json`: Load Test (50 VUs, 5 phút)
    2. `stress_summary.json`: Stress Test bậc thang (100 -> 300 -> 600 -> 900 VUs, 6 phút 30 giây)
    3. `spike_summary.json`: Spike Test (10 -> 600 -> 10 VUs, 2 phút)
    4. `endurance_summary.json`: Endurance / Soak Test (30 VUs liên tục, 11 phút)
    Dưới đây là 4 tệp JSON kết quả đính kèm... Hãy phân tích chi tiết giúp tôi: (1) Tổng hợp bảng so sánh 4 kịch bản; (2) Giải thích nguyên nhân chênh lệch giữa Median và p95/Max trong Stress 900 VUs & đánh giá Endurance 11 phút; (3) So sánh độ trễ theo từng nhóm endpoint; (4) Đề xuất bộ ngưỡng SLA.
    ```
- **(2) Output AI:** AI trích xuất bảng số liệu 4 kịch bản (`14,793`, `174,709`, `28,045`, `20,629` reqs), phát hiện `data_received` của Endurance tăng gấp 4.1 lần (`94.74 MB`) do `GET /api/orders/my-orders` không phân trang. Tuy nhiên AI giải thích: (a) 3 file `stress`, `spike`, `endurance` *"không gắn tag phân tách từng endpoint"*; (b) `checkout` chậm do *"tạo đơn, chi tiết đơn, xử lý mã giảm giá và làm rỗng giỏ"* và *"kiểm tra tồn kho"*; (c) đề xuất `Auth p(95) < 100 ms` và bảo *"chừa biên độ nếu triển khai bcrypt/Argon2"*.
- **(3) Đánh giá (Verdict):** `INCOMPLETE` *(Giỏi tổng hợp số liệu nhưng mắc ảo giác về mã nguồn & cơ chế công cụ)*.
- **(4) Lý do (ISTQB):**
  - Theo **ISTQB FL v4.0 §5.5 (Test Completion & Reporting)** và **§1.3 (Testing Principles — Context Dependence)**, báo cáo phân tích hiệu năng phải dựa trên bằng chứng thực tế của SUT, không được suy diễn cơ chế không tồn tại trong hệ thống.
- **(5) Bản SV sửa:**
  - Đối chiếu trực tiếp với `parse_k6_summary.mjs`, script k6 và mã nguồn `eshop-sut/backend/server.js` + `database.js`, sinh viên bắt và ghi nhận **4 lỗi sai/ảo giác** vào `HW5/task2-ai-analysis.md`: (1) Cả 4 script đều gắn `tags: { endpoint: '...' }`, chỉ là Spike/Stress/Endurance không đặt threshold theo từng tag nên k6 không xuất sub-metric; (2) `POST /api/checkout` chỉ chạy 1 câu `INSERT INTO orders`, không có `order_items` và quên xóa `userCarts`; (3) `login` dùng plain-text `===`, không dùng `bcrypt` (nếu bật `bcrypt` thì `Auth p95 < 100 ms` ở Stress 900 VUs là bất khả thi); (4) `products` không có cột tồn kho.

---

### Artifact A06 — Đề xuất Giải pháp Tối ưu hóa Kiến trúc & DB (Task 2 — Prompt 2)

- **(1) Prompt + Công cụ:**
  - *Tool:* Gemini Web (AI ngoài) – 29/11/2026.
  - *Prompt:*
    ```text
    Dựa trên kết quả Stress Test 900 VUs vừa rồi (CPU backend Node.js chạm ngưỡng bão hòa 1 core ~8% trên máy 12 cores, p95 đạt 490.32 ms, p99 đạt 1.1s, Max 2.1s) cho ứng dụng EShop chạy trên Node.js Express + SQLite3:
    Hãy đề xuất 5-6 giải pháp tối ưu hóa hiệu năng cụ thể nhất về mặt kiến trúc, cơ sở dữ liệu và mã nguồn để cải thiện độ trễ p95/p99 và khả năng chịu tải đồng thời.
    ```
- **(2) Output AI:** Đề xuất 6 giải pháp: (1) Bật SQLite `PRAGMA journal_mode = WAL`, `synchronous = NORMAL`, `busy_timeout = 5000`; (2) Tạo Index cho `orders`, `order_items`, `cart_items`, `coupons` và gom `BEGIN IMMEDIATE ... COMMIT` trừ tồn kho; (3) Bật `PM2 Cluster (-i 4 / -i 8)` + chuyển PostgreSQL/PgBouncer; (4) Cache `lru-cache` / Redis cho `/products`; (5) Phân trang `GET /api/orders/my-orders`; (6) Bỏ `bcrypt.compareSync`, tắt `morgan`, tăng `UV_THREADPOOL_SIZE=8`.
- **(3) Đánh giá (Verdict):** `INCOMPLETE` *(Chứa nhiều ảo giác schema và xung đột state kiến trúc)*.
- **(4) Lý do (ISTQB):**
  - Theo **ISO/IEC 25010 (Performance Efficiency & Compatibility)**, giải pháp tối ưu phải tương thích với kiến trúc stateful/stateless hiện tại của hệ thống.
- **(5) Bản SV sửa:**
  - Sinh viên phân loại rõ ràng trong `HW5/task2-ai-analysis.md`:
    * **Feasible:** Giải pháp 1 (SQLite WAL), Giải pháp 4 (`lru-cache` in-memory), Giải pháp 5 (Phân trang `LIMIT/OFFSET` cho `/orders`).
    * **Partially Hallucinated / Hallucinated:** Bác bỏ Index `order_items`, `cart_items` (2 bảng không tồn tại trong `database.js`, chạy sẽ lỗi `no such table`); bác bỏ `PM2 Cluster` (vì `userCarts = {}` lưu trên RAM cục bộ từng worker sẽ làm mất giỏ hàng giữa các request và nhiều worker cùng gọi `initDatabase()` sẽ xóa DB lẫn nhau lúc boot); bác bỏ phần `bcrypt`/`morgan` (không cài trong `package.json`).

---

### Artifact A07 — Đề xuất Continuous Performance Testing (Task 3) & Báo cáo Chính

- **(1) Prompt + Công cụ:**
  - *Tool:* Antigravity IDE (Gemini) – 29/11/2026.
  - *Prompt:* `Hãy hướng dẫn và triển khai Task 3 (Continuous Performance Testing với CI/CD) vào tệp task3-continuous-perf.md, sau đó tổng hợp đầy đủ số liệu từ 4 kịch bản kèm các ảnh minh chứng mới bổ sung (dxdiag, same-frame screenshots) để hoàn thiện báo cáo chính (23120319_HW05_Main_Report.md), AI Critique (appendix-B-ai-critique.md) và README.md.`
- **(2) Output AI:** Tạo `HW5/task3-continuous-perf.md` (mô hình CI/CD 3 tầng, sơ đồ Mermaid `flowchart TD`, phân tích 4 trade-offs), `HW5/23120319_HW05_Main_Report.md`, `HW5/appendix-B-ai-critique.md` (288 từ) và `HW5/README.md`.
- **(3) Đánh giá (Verdict):** `VALID`.
- **(4) Lý do (ISTQB):**
  - Đáp ứng **ISTQB AL-TAE / Continuous Testing** về tích hợp kiểm thử hiệu năng vào CI/CD (*Shift-Left Performance Testing*), kiểm soát hồi quy bằng ngưỡng định lượng và chuẩn **IEEE 829 Test Summary Report**.
- **(5) Bản SV sửa:**
