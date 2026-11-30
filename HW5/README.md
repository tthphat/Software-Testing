# HW05 — Performance Testing with Grafana k6 on EShop SUT

---

## Thông tin Sinh viên & Liên kết Nộp bài

| Mục                                             | Nội dung chi tiết                                                                                            |
| :----------------------------------------------- | :------------------------------------------------------------------------------------------------------------- |
| **Họ và tên sinh viên**                | **TRƯƠNG THÀNH PHÁT**                                                                                |
| **Mã số sinh viên (MSSV)**              | **23120319**                                                                                             |
| **Lớp**                                   | Kiểm thử phần mềm — CQ2023/3                                                                              |
| **Môn học**                              | CS423 / CSC13003 — Kiểm thử phần mềm (FIT@HCMUS)                                                          |
| **Email học thuật / Watermark**          | `23120319@student.hcmus.edu.vn`                                                                              |
| **GitHub Repo cá nhân (chứa HW)**       | [https://github.com/tthphat/Software-Testing](https://github.com/tthphat/Software-Testing) *(Nhánh `HW5`)* |
| **GitHub Repo nhóm (chứa Issues)**       | [https://github.com/tthphat/eshop-sut](https://github.com/tthphat/eshop-sut)                                    |
| **SUT Repository gốc**                    | [https://github.com/ttbhanh/eshop-sut](https://github.com/ttbhanh/eshop-sut) *(Giữ nguyên 100% bất biến)* |
| **Video 1 — Demo Task 1 (Unlisted)**      | [https://youtu.be/S7D65MwZx4U](https://youtu.be/S7D65MwZx4U)                                                    |
| **Video 2 — Demo Agent Skill (Unlisted)** | [https://youtu.be/yWhd2WUPSrg](https://youtu.be/yWhd2WUPSrg)                                                    |

---

## 1. Bảng Tự Đánh Giá Kết Quả (Self-Assessment Rubric — §15)

|     STT     | Tiêu chí (Criteria)                                                         | Thang điểm | Điểm tự chấm | Minh chứng thực hiện                                                                                                                                                                                                                                                                                                                                                                  |
| :---------: | :---------------------------------------------------------------------------- | :-----------: | :--------------: | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **1** | **Nhiệm vụ 1 — Kiểm thử tải (Load testing)**                      |      30      |   **30**   | [`23120319_Load_20261125.js`](file:///d:/HCMUS/semester7/software-testing/Software-Testing/HW5/k6/23120319_Load_20261125.js) (50 VUs, 5m) + HTML Dashboard [`load_report.html`](file:///d:/HCMUS/semester7/software-testing/Software-Testing/HW5/k6/results/load_report.html) + `load_raw.json` + ảnh Same-Frame.                                                                   |
| **2** | **Nhiệm vụ 1 — Kiểm thử chịu tải cực hạn (Stress testing)**    |      20      |   **20**   | [`23120319_Stress_20261125.js`](file:///d:/HCMUS/semester7/software-testing/Software-Testing/HW5/k6/23120319_Stress_20261125.js) (100 $\rightarrow$ 300 $\rightarrow$ 600 $\rightarrow$ 900 VUs) + CLI Aggregate [`stress_summary.txt`](file:///d:/HCMUS/semester7/software-testing/Software-Testing/HW5/k6/results/stress_summary.txt) + `stress_raw.json` + ảnh Same-Frame. |
| **3** | **Nhiệm vụ 1 — Kiểm thử đột biến (Spike testing)**              |      20      |   **20**   | [`23120319_Spike_20261125.js`](file:///d:/HCMUS/semester7/software-testing/Software-Testing/HW5/k6/23120319_Spike_20261125.js) (10 $\rightarrow$ 600 $\rightarrow$ 10 VUs) + Raw JSON [`spike_summary.json`](file:///d:/HCMUS/semester7/software-testing/Software-Testing/HW5/k6/results/spike_summary.json) + `spike_raw.json` + ảnh Same-Frame.                               |
| **4** | **Nhiệm vụ 2 — Phân tích AI + Săn lỗi diễn giải sai**          |      10      |   **10**   | [`task2-ai-analysis.md`](file:///d:/HCMUS/semester7/software-testing/Software-Testing/HW5/task2-ai-analysis.md): Bảng Ground Truth từ `parse_k6_summary.mjs`, vạch trần 4 lỗi diễn giải/ảo giác (thiếu `tags`, `bcrypt`, tồn kho, SLA Stress), thẩm định 6 đề xuất tối ưu hóa.                                                                                |
| **5** | **Nhiệm vụ 3 — Đề xuất Kiểm thử Hiệu năng Liên tục (G9.6)** |      10      |   **10**   | [`task3-continuous-perf.md`](file:///d:/HCMUS/semester7/software-testing/Software-Testing/HW5/task3-continuous-perf.md): Mô hình CI/CD lọc commit + bắt hồi quy `p95`, sơ đồ Mermaid và thảo luận Trade-offs.                                                                                                                                                              |
| **6** | **Agent Skill**                                                         |      10      |   **10**   | Skill [`k6-performance-testing`](file:///d:/HCMUS/semester7/software-testing/Software-Testing/.agents/skills/k6-performance-testing/SKILL.md) + `validate_k6_plan.mjs` (PASSED 0 errors) + `parse_k6_summary.mjs` + Video 2 ([https://youtu.be/yWhd2WUPSrg](https://youtu.be/yWhd2WUPSrg)).                                                                                          |
|            | **Tổng cộng**                                                         | **100** |  **100**  | **Đạt đầy đủ 100% yêu cầu, phụ lục `[AI-02]`, `appendix-B-ai-critique.md` và minh chứng phần cứng `LEGION`.**                                                                                                                                                                                                                                                  |

---

## 2. Báo Cáo Tóm Tắt Kiểm Thử (Test Summary Report — §14)

* **Các kịch bản đã thực thi:**
  1. **Load Test (`50 VUs`, 5m02s):** `14,793` requests | `48.91 req/s` | `0.00%` lỗi | `Avg = 1.52 ms`, `p95 = 3.90 ms`, `Max = 21.50 ms` | `Peak CPU = 1.42%`, `Peak RAM = 125.22 MB`.
  2. **Stress Test (`100 -> 300 -> 600 -> 900 VUs`, 6m35s):** `174,709` requests | `442.20 req/s` | `0.00%` lỗi | `Avg = 75.33 ms`, `p95 = 490.32 ms`, `p99 = 1,098.60 ms`, `Max = 2,105.36 ms` | `Peak CPU = 8.00%` (bão hòa 1 nhân Node.js trên 12 cores), `Peak RAM = 150.69 MB`.
  3. **Spike Test (`10 -> 600 -> 10 VUs`, 2m03s):** `28,045` requests | `227.74 req/s` | `0.00%` lỗi | `Avg = 9.22 ms`, `p95 = 31.29 ms`, `Max = 122.87 ms` | `Peak CPU = 7.44%`, `Peak RAM = 87.58 MB` (hồi phục hoàn toàn).
  4. **Endurance / Soak Test (`30 VUs`, 11m04s):** `20,629` requests | `31.08 req/s` | `0.00%` lỗi | `Avg = 2.48 ms`, `p95 = 7.07 ms`, `Max = 30.32 ms` | `Peak CPU = 1.03%`, `Peak RAM = 75.32 MB`.
* **Nhóm Endpoint được bao phủ (3/3 nhóm bắt buộc):**
  * *Auth-heavy:* `POST /api/login` (Data-driven `users.csv` 1,001 tài khoản qua `SharedArray` + JWT correlation).
  * *Read-heavy:* `GET /api/products?search=`, `GET /api/products/:id`.
  * *Transactional:* `POST /api/cart`, `POST /api/apply-coupon`, `POST /api/checkout`, `GET /api/orders/my-orders`.
* **Ngưỡng chịu tải bền bỉ thực nghiệm (Hardware: `LEGION` — Ryzen 5 6600H 12 CPUs, 16 GB RAM):**
  * **Maximum Stable RPS:** `31.08 req/s` ổn định dài hạn (30 VUs) / `48.91 req/s` tại Load (50 VUs), và chạm ngưỡng **`442.20 req/s`** tại Stress 900 VUs ngay sát giới hạn SLA `p95 < 500 ms` (`490.32 ms`).
  * **Memory Ceiling:** **`75.32 MB`** ở mức tải bền 30 VUs (`72.26–74.62 MB` đi ngang suốt 10 phút) và trần tối đa **`150.69 MB`** ở đỉnh Stress 900 VUs.
* **Số lượng lỗi / vấn đề hiệu năng phát hiện:**
  * `0` HTTP errors (0.00% failure rate trên cả 4 kịch bản).
  * Đã ghi nhận **2 Performance Issues** trên GitHub Issues (`tthphat/eshop-sut`):
    1. [[BUG-PERF-01] #127](https://github.com/tthphat/eshop-sut/issues/127): Độ trễ `p95`/`Max` tăng đột biến (`490.32 ms` / `2,105.36 ms`) do nghẽn 1 CPU core Node.js (`8.00%` trên 12 CPUs) và SQLite chưa bật WAL khi Stress `900 VUs`.
    2. [[BUG-PERF-02] #128](https://github.com/tthphat/eshop-sut/issues/128): `GET /api/orders/my-orders` thiếu phân trang (`LIMIT/OFFSET`) làm phình `data_received` gấp **4.1x** (`94.74 MB`) trong Endurance Test (`30 VUs`, 11 phút).
  * *(Lưu ý: Lỗi `POST /api/checkout` không xóa `userCarts[userId]` trên RAM đã được log ở HW04 tại Issue #117).*
* **Liên kết Video Demo (YouTube Unlisted):**
  * Video 1 (Task 1 — Live Load, Stress, Spike + Task Manager Same-Frame): [https://youtu.be/S7D65MwZx4U](https://youtu.be/S7D65MwZx4U)
  * Video 2 (Section 7 — Custom Agent Skill End-to-End Demo): [https://youtu.be/yWhd2WUPSrg](https://youtu.be/yWhd2WUPSrg)

---

## 3. Cấu Trúc Thư Mục Bài Nộp (`23120319_HW05_AI_Performance_100.zip`)

*(Đặt tên tệp nén theo quy chuẩn `<StudentID>_HW05_AI_Performance_<SelfAssessedGrade>.zip`, với `SelfAssessedGrade` là số 3 chữ số `[000, 100]` — ví dụ: `23120319_HW05_AI_Performance_100.zip`)*

```text
23120319_HW05_AI_Performance_100/
├── .agents/
│   └── skills/
│       └── k6-performance-testing/             # Custom Agent Skill chuẩn HW05
│           ├── SKILL.md                        # Quy trình 5 pha & SUT Immutability Rule
│           ├── scripts/
│           │   ├── parse_k6_summary.mjs        # Trích xuất Ground Truth phục vụ Task 2
│           │   └── validate_k6_plan.mjs        # Cổng kiểm soát chất lượng tự động
│           └── templates/
│               ├── bundle.js                   # k6-reporter HTML offline
│               ├── k6-e2e.template.js          # Mẫu kịch bản E2E 3 nhóm endpoint
│               ├── products.template.csv
│               └── users.template.csv
├── k6/                                         # Toàn bộ kịch bản, dữ liệu & kết quả kiểm thử k6
│   ├── 23120319_Load_20261125.js               # Kịch bản Load Test (50 VUs, 5m)
│   ├── 23120319_Stress_20261125.js             # Kịch bản Stress Test (100->300->600->900 VUs)
│   ├── 23120319_Spike_20261125.js              # Kịch bản Spike Test (10->600->10 VUs)
│   ├── 23120319_Endurance_20261125.js          # Kịch bản Endurance / Soak Test (30 VUs, 11m)
│   ├── bundle.js                               # Thư viện xuất HTML report offline
│   ├── monitor_server.ps1                      # Script ghi log CPU & RAM backend (Port 3000)
│   ├── seed_users.mjs                          # Script seed 1,001 user qua /api/register
│   ├── users.csv                               # Dữ liệu Data-Driven (1,001 tài khoản)
│   ├── products.csv                            # Danh mục sản phẩm fallback
│   └── results/                                # Kết quả chạy thực tế (HTML, JSON, TXT, Raw, CSV)
│       ├── load_report.html / load_summary.json / load_raw.json / load_hardware_metrics.csv
│       ├── stress_report.html / stress_summary.json / stress_summary.txt / stress_raw.json / stress_hardware_metrics.csv
│       ├── spike_report.html / spike_summary.json / spike_raw.json / spike_hardware_metrics.csv
│       └── endurance_report.html / endurance_summary.json / endurance_raw.json / endurance_hardware_metrics.csv
├── evidences/
│   ├── github-issues/                              # Ảnh chụp minh chứng GitHub Issues
│   │   ├── BUG-PERF-01-issue-127.png
│   │   └── BUG-PERF-02-issue-128.png
│   └── screenshots/                                # Ảnh chụp Same-Frame & cấu hình phần cứng (LEGION)
│       ├── endurance_same_frame.png
│       ├── hardware_dxdiag.png
│       ├── load_same_frame.png
│       ├── spike_same_frame.png
│       └── stress_same_frame.png
├── issues/                                         # Hồ sơ chi tiết từng Performance Issue (#127, #128)
│   ├── BUG-PERF-01-stress-cpu-latency-spike.md
│   └── BUG-PERF-02-orders-unpaginated-payload.md
├── reports/                                        # Các báo cáo phân tích, bug summary & phụ lục AI
│   ├── appendix-B-ai-critique.md / .pdf            # Bài luận Phê bình AI (288 từ, chuẩn 200-300 từ)
│   ├── bugs-summary.md / .pdf                      # Báo cáo tổng kết khiếm khuyết hiệu năng SUT
│   ├── task2-ai-analysis.md                        # Hồ sơ Task 2 (Ground Truth, Hunt, Tối ưu hóa)
│   ├── task3-continuous-perf.md                    # Hồ sơ Task 3 (CI/CD Continuous Testing & Mermaid)
│   ├── [AI-03] - FIT@HCMUS - AI Disclosure Form_Vn.md / .pdf
│   └── [AI-05] - FIT@HCMUS - AI Privacy Checklist_Vn.md / .pdf
├── requirements/                                   # Đề bài, kế hoạch & tài liệu giải thích
│   ├── 2026.HW05.Performance Testing_En.md / .pdf
│   ├── plan.md
│   ├── scenarios-explanation.md
│   └── skill-explanation.md
├── 23120319_HW05_Main_Report.md / .pdf             # Báo cáo chính toàn diện HW05 (kèm AI Critique)
├── [AI-02] - FIT@HCMUS - AI Audit Report_Vn.md / .pdf / .docx
├── git-commit-log.txt                              # Nhật ký Git commit minh chứng nhánh HW5
└── README.md                                       # Tổng kết, bảng tự chấm 100/100 & hướng dẫn chạy
```

---

## 4. Danh Sách Video Demo (YouTube Unlisted)

| Tên Video / Nội dung                                         |                    Đường dẫn YouTube                    | Mô tả chi tiết                                                                                                                                                                                                                                                                                                                                                    |
| :------------------------------------------------------------- | :---------------------------------------------------------: | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Video 1: Demo Kiểm thử Hiệu năng (Task 1 & §11)** | [https://youtu.be/S7D65MwZx4U](https://youtu.be/S7D65MwZx4U) | Định danh(bật webcam), chạy trực tiếp 3 kịch bản **Load (50 VUs)**, **Stress (900 VUs)**, **Spike (600 VUs)** hiển thị đồng khung hình (Same-Frame) với Task Manager theo dõi `node.exe`, trình bày 3 Report Views khác nhau (`load_report.html`, `stress_summary.txt`, `spike_summary.json`) bằng giọng tiếng Việt. |
| **Video 2: Demo Custom Agent Skill (§7)**               | [https://youtu.be/yWhd2WUPSrg](https://youtu.be/yWhd2WUPSrg) | Thuyết minh cấu trúc Skill `k6-performance-testing` (`SKILL.md`, `SUT Immutability`, `k6-e2e.template.js`), chạy kiểm duyệt tự động `validate_k6_plan.mjs` (0 errors) và trích xuất Ground Truth `parse_k6_summary.mjs` phục vụ Task 2.                                                                                                    |

---

## 5. Hướng Dẫn Chạy Lại Nhanh

Để tái hiện trọn vẹn bộ kiểm thử hiệu năng, bạn cần mở **2 Terminal** (hoặc **3 Terminal** nếu muốn bật thêm script ghi log CPU/RAM tự động):

### Terminal 1 — Khởi động Backend SUT (Bắt buộc)

```powershell
cd eshop-sut\backend
npm install   # (Chỉ chạy lần đầu nếu chưa có node_modules)
node server.js
```

*(Backend EShop sẽ lắng nghe tại `http://localhost:3000`. Lưu ý: mỗi lần khởi động lại, `database.js` tự reset bảng `users` về 2 tài khoản mặc định).*

### Terminal 2 *(Tùy chọn)* — Giám sát CPU & RAM Backend (`monitor_server.ps1`)

Nếu muốn xuất file CSV ghi nhận CPU % & Memory MB của tiến trình `node.exe` theo thời gian thực (bấm `Ctrl + C` để dừng sau khi k6 chạy xong):

```powershell
cd HW5\k6
.\monitor_server.ps1 load        # Đổi tham số thành: stress | spike | endurance cho từng bài
```

### Terminal 3 — Seed Dữ liệu, Kiểm duyệt Quality Gate & Chạy từng Kịch bản k6

1. **Nạp 1,001 tài khoản test & Kiểm tra Quality Gate (chạy từ thư mục gốc repo):**
   ```powershell
   # Bắt buộc chạy 1 lần sau mỗi lần bật/restart node server.js
   node HW5\k6\seed_users.mjs

   # Kiểm tra tự động bộ kịch bản k6
   node .agents\skills\k6-performance-testing\scripts\validate_k6_plan.mjs --dir HW5\k6
   ```
2. **Chạy lần lượt từng kịch bản (di chuyển vào `HW5\k6`):**
   ```powershell
   cd HW5\k6

   # 1. Load Test (50 VUs, 5 phút) -> load_report.html + load_summary.json + load_raw.json
   k6 run --out json=results/load_raw.json 23120319_Load_20261125.js

   # 2. Stress Test (100 -> 300 -> 600 -> 900 VUs, 6m30s) -> stress_summary.txt + stress_report.html + stress_summary.json
   k6 run --out json=results/stress_raw.json 23120319_Stress_20261125.js

   # 3. Spike Test (10 -> 600 -> 10 VUs, 2m) -> spike_summary.json + spike_report.html
   k6 run --out json=results/spike_raw.json 23120319_Spike_20261125.js

   # 4. Endurance / Soak Test (30 VUs, 11m) -> endurance_report.html + endurance_summary.json
   k6 run --out json=results/endurance_raw.json 23120319_Endurance_20261125.js
   ```
3. **Trích xuất Ground Truth phục vụ Task 2 (`parse_k6_summary.mjs`):**
   ```powershell
   node ..\..\.agents\skills\k6-performance-testing\scripts\parse_k6_summary.mjs --json results\load_summary.json
   node ..\..\.agents\skills\k6-performance-testing\scripts\parse_k6_summary.mjs --json results\stress_summary.json
   node ..\..\.agents\skills\k6-performance-testing\scripts\parse_k6_summary.mjs --json results\spike_summary.json
   node ..\..\.agents\skills\k6-performance-testing\scripts\parse_k6_summary.mjs --json results\endurance_summary.json
   ```
