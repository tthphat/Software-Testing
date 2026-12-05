# Biểu mẫu Khai báo Sử dụng AI (AI Disclosure Form)

**Khoa Công nghệ Thông tin (FIT) — Trường Đại học Khoa học Tự nhiên (HCMUS)**  
**Môn học:** CS423 / CSC13003 – Kiểm thử Phần mềm (AI-augmented · 2026)  
**CHÍNH SÁCH AI · BIỂU MẪU — 2026 v1.0**  
*(Đính kèm cho mọi bài tập có dùng AI ở bất kỳ mức nào — Biên soạn lại từ Med Kharbach, PhD 2026, CC BY-NC-SA 4.0)*

---

## 1. Thông tin Môn học & Sinh viên

| Mục | Giá trị |
| :--- | :--- |
| **Môn học** | CS423 / CSC13003 – Kiểm thử phần mềm |
| **Mã bài tập** | HW#05 |
| **Tên bài tập** | HW05 – Performance Testing with Grafana k6 on EShop SUT |
| **Cấp độ AI (1–5)** | Cấp 4 |
| **Ngày** | 30/11/2026 |
| **Họ tên sinh viên** | **TRƯƠNG THÀNH PHÁT** |
| **MSSV** | **23120319** |

---

## 2. Câu hỏi Khai báo

### 1. Công cụ AI đã dùng:
Antigravity IDE (Gemini 3.8 Flash / Gemini 4 Hydrogen), Gemini Web.

### 2. Giai đoạn nào của bài tập có dùng AI:
- [x] **brainstorm**
- [x] **outline**
- [x] **viết nháp**
- [ ] phản hồi
- [x] **sửa chữa**
- [x] **code** *(viết Custom Agent Skill `k6-performance-testing`, 4 kịch bản k6 Load/Stress/Spike/Endurance, `validate_k6_plan.mjs`, `parse_k6_summary.mjs`, `seed_users.mjs`, `monitor_server.ps1`)*
- [x] **phân tích dữ liệu** *(trích xuất Ground Truth từ 4 file JSON, đối chiếu 4 lỗi diễn giải/ảo giác của AI ở Task 2 với mã nguồn `eshop-sut/backend`, tính ngưỡng Stable RPS & Memory Ceiling)*
- [x] **thiết kế đồ họa** *(tổng hợp bảng so sánh số liệu liên kịch bản, sơ đồ Mermaid CI/CD Task 3 và biểu đồ phân bổ mức độ khiếm khuyết hiệu năng)*
- [ ] khác (ghi rõ)

### 3. Prompt / nhiệm vụ chính cho AI:
*(Chi tiết toàn bộ 7 artifact được ghi nhận đầy đủ tại Phụ lục A — `[AI-02] - FIT@HCMUS - AI Audit Report_Vn.md`)*

- **Prompt 1 — Xây dựng Custom Agent Skill `k6-performance-testing`:**  
  “Tôi chọn sử dụng Grafana k6 cho bài tập HW05, hãy xây dựng một Custom Agent Skill (`k6-performance-testing`) theo chuẩn cấu trúc skill của workspace. Tham khảo repo seminar `k6-eshop` tôi từng làm để viết mẫu `k6-e2e.template.js` cho chính xác, đồng thời bổ sung mục **SUT Immutability Rule (Strict Zero-Modification Policy)** vào `SKILL.md` tương tự như skill `cross-platform-gui-testing`.”

- **Prompt 2 — Sinh 4 Kịch bản Kiểm thử Hiệu năng k6 & Tinh chỉnh tải:**  
  “Hãy tạo 4 kịch bản kiểm thử hiệu năng k6 gồm Load, Stress, Spike và Endurance theo đúng quy chuẩn đặt tên của bài tập và bao phủ cả 3 nhóm endpoint của EShop SUT. Trong quá trình review, hãy tăng số lượng VUs lên cao hơn thay vì giảm think time (để mô phỏng hành vi người dùng thật), bổ sung thêm tài khoản vào `users.csv` lên 1.001 user và nâng mức tải đỉnh cho kịch bản Stress (900 VUs) và Spike (600 VUs).”

- **Prompt 3 — Phân tích 4 File Log JSON & Săn lỗi Diễn giải AI (Task 2):**  
  “Tôi vừa thực thi trọn bộ 4 kịch bản kiểm thử hiệu năng bằng Grafana k6 lên backend REST API của ứng dụng EShop (`load_summary.json`, `stress_summary.json`, `spike_summary.json`, `endurance_summary.json`). Hãy phân tích chi tiết: (1) Bảng so sánh 4 kịch bản; (2) Nguyên nhân chênh lệch Median và p95/Max trong Stress 900 VUs & đánh giá Endurance 11 phút; (3) Độ trễ theo nhóm endpoint; (4) Đề xuất SLA và giải pháp tối ưu hóa.”

### 4. Phần cụ thể AI đóng góp:
AI hỗ trợ soạn kế hoạch `HW5/requirements/plan.md`, xây dựng khung Agent Skill `k6-performance-testing`, sinh 4 kịch bản k6 (`Load`/`Stress`/`Spike`/`Endurance`) dùng `SharedArray`, viết `monitor_server.ps1`, đề xuất mô hình CI/CD Task 3 (`task3-continuous-perf.md`) và nháp báo cáo chính.

Sinh viên trực tiếp hiệu chỉnh cổng kết nối SUT (`5000` $\rightarrow$ `3000`), viết `seed_users.mjs` khắc phục lỗi `401` do `initDatabase()` reset DB, mở rộng `users.csv` lên `1,001` user, tinh chỉnh Stress (`900 VUs`) & Spike (`600 VUs`), thực thi toàn bộ 4 bài test thực tế trên máy `LEGION`, tự vạch trần 4 lỗi ảo giác và 3 giải pháp bất khả thi của AI ở Task 2 (`task2-ai-analysis.md`), quay 2 video minh chứng và tạo 2 Performance GitHub Issues (`#127`, `#128`).

### 5. Cách tôi rà soát / chỉnh sửa / xác minh đầu ra AI:
Xác minh đầu ra AI bằng cách:
1. Chạy cổng kiểm duyệt tự động `node .agents/skills/k6-performance-testing/scripts/validate_k6_plan.mjs --dir HW5/k6` (`PASSED — 0 Errors, 0 Warnings`).
2. Chạy trực tiếp 4 kịch bản k6 (Load 50 VUs, Stress 900 VUs, Spike 600 VUs, Endurance 30 VUs/11m) đối với backend `node server.js` (Port `3000`) cùng Task Manager & `monitor_server.ps1`.
3. Trích xuất Ground Truth bằng `parse_k6_summary.mjs` và đối chiếu trực tiếp từng dòng mã nguồn `eshop-sut/backend/server.js` + `database.js` để loại bỏ các suy diễn sai của AI.

### 6. Trích dẫn (Chuẩn IEEE):
- Google DeepMind. (2026). *Antigravity IDE (Gemini 3.8 Flash / Gemini 4 Hydrogen)* [AI Assistant]. https://antigravity.google
- Google. (2026). *Gemini Web* [Large language model]. https://gemini.google.com

---

## 3. Cam đoan Trung thực

Bằng việc ký tên dưới đây, tôi cam đoan thông tin khai báo ở trên là chính xác và đầy đủ. Tôi hiểu rằng việc khai báo trung thực là yêu cầu bắt buộc về liêm chính học thuật của Khoa Công nghệ Thông tin (FIT@HCMUS).

| Mục | Giá trị |
| :--- | :--- |
| **Họ tên sinh viên (in hoa)** | **TRƯƠNG THÀNH PHÁT** |
| **MSSV** | **23120319** |
| **Lớp / Khóa** | Kiểm thử phần mềm - CQ2023/3 - Khóa 2023 |
| **Môn học** | CS423 / CSC13003 – Kiểm thử phần mềm |
| **Giảng viên** | Trần Duy Hoàng / Trương Phước Lộc |
| **Ngày** | 30/11/2026 |
| **Chữ ký** | Trương Thành Phát |

---

## Tham khảo
1. Kharbach, M. (2026). *AI Use Policy Templates for Higher Education*. CC BY-NC-SA 4.0.
2. ISTQB Foundation Level Syllabus (v4.0) & Specialist Performance Testing (CT-PT).
3. Hardman, P. (2025). *A Post-AI Learning Taxonomy*.
4. Perkins, M., Roe, J., & Furze, L. (2025). *AI Assessment Scale*.

