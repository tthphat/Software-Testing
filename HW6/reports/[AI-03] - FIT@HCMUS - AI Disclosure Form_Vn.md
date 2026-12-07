# Biểu mẫu Khai báo Sử dụng AI (AI Disclosure Form)

**Khoa Công nghệ Thông tin (FIT) — Trường Đại học Khoa học Tự nhiên (HCMUS)**  
**Môn học:** CS423 / CSC13003 – Kiểm thử Phần mềm (AI-augmented · 2026)  
**CHÍNH SÁCH AI · BIỂU MẪU — 2026 v1.0**

---

## 1. Thông tin Môn học & Sinh viên

| Mục | Giá trị |
| :--- | :--- |
| **Môn học** | CS423 / CSC13003 – Kiểm thử phần mềm |
| **Mã bài tập** | HW#06 |
| **Tên bài tập** | HW06 – API Testing (Postman, Newman & CI/CD) |
| **Cấp độ AI (1–5)** | Cấp 4 |
| **Ngày** | 07/12/2026 |
| **Họ tên sinh viên** | **TRƯƠNG THÀNH PHÁT** |
| **MSSV** | **23120319** |

---

## 2. Câu hỏi Khai báo

### 1. Công cụ AI đã dùng:
Antigravity IDE (Gemini 4 Hydrogen).

### 2. Giai đoạn nào của bài tập có dùng AI:
- [x] **brainstorm**
- [x] **outline**
- [x] **viết nháp**
- [ ] phản hồi
- [x] **sửa chữa**
- [x] **code** *(xây dựng Custom Agent Skill `api-testing-generator`, `build_postman_collection.mjs`, `validate_api_suite.mjs`, kịch bản JSON 123 test cases, workflow `.github/workflows/hw06-api-ci.yml`)*
- [x] **phân tích dữ liệu** *(xuất bảng Excel Audit 4 sheets + biểu đồ, trích xuất & triage `newman-report.html` đối chiếu 128 issues cũ)*
- [ ] thiết kế đồ họa *(Sơ đồ kiến trúc `diagrams/api-test-generator.png` được sinh viên **tự vẽ hoàn toàn** trên Draw.io theo quy định §7 & §11)*

### 3. Prompt / nhiệm vụ chính cho AI:
- **Prompt 1 — Lập kế hoạch thực thi HW06 & chọn phạm vi 3 API (`FR-01`, `FR-08`, `FR-12`):**  
  `“Dựa trên đặc tả EShop SUT (api_specification.md) và yêu cầu HW06, hãy chọn 3 API đại diện gồm FR-01 (POST /api/register), FR-08 (POST /api/checkout & FR-10) và FR-12 (/api/admin/* RBAC), sau đó lập HW6/requirements/plan.md nêu rõ lộ trình thực hiện từng giai đoạn từ chuẩn bị môi trường, thiết kế Agent Skill đến chạy Newman và tích hợp CI/CD GitHub Actions.”`
- **Prompt 2 — Xây dựng Custom Agent Skill `api-testing-generator` & Quality Gate:**  
  `“Hãy xây dựng Custom Agent Skill api-testing-generator theo chuẩn workspace gồm SKILL.md, 4 nhánh prompt template (Domain/BVA, State Transitions, Security SEC-01..07, Schema/Contract), script build_postman_collection.mjs tự động gắn Pre-request header X-Student-Id: 23120319 và cổng kiểm duyệt validate_api_suite.mjs, đồng thời rà soát mã giả khớp 100% với sơ đồ kiến trúc 5 Stage tự vẽ.”`
- **Prompt 3 — Sinh 108 Test Cases (`36`/API), biên dịch Collection & thiết lập CI/CD:**  
  `“Áp dụng skill api-testing-generator và api_specification.md để sinh 36 test cases/API cho FR-01, FR-08 và FR-12; xuất bảng Excel Audit để sinh viên kiểm duyệt (VALID/INVALID/INCOMPLETE) và tự mở rộng 5 ca EXTENDED/API, thực thi thực tế bằng Newman trên localhost:3000 và trích xuất Regression Gate Collection cho GitHub Actions CI/CD.”`

### 4. Phần cụ thể AI đóng góp & Phần sinh viên tự thực hiện:
- **AI hỗ trợ:** Lập `requirements/plan.md`, xây dựng khung skill `api-testing-generator`, sinh 108 test cases (36/API), xuất Excel/Collection JSON và viết nháp báo cáo.
- **Sinh viên thực hiện:** Tự vẽ sơ đồ `api-test-generator.png` trên Draw.io; rà soát gắn nhãn Audit (`89` `VALID`, `13` `INVALID`, `6` `INCOMPLETE`), tự sửa 10 lỗi sai đường dẫn `/api/admin/*` ở `FR-12` và các ca bịa schema (`confirmPassword`, `items[]`, `/admin/dashboard`); tự viết thêm `15` test cases `EXTENDED` kèm giải thích; chạy trực tiếp Postman (Console `X-Student-Id: 23120319`, Runner CSV, Mock Server, Monitor) và Newman CLI trên `localhost:3000`; tự mở `3` GitHub Issues mới (`#129`–`#131`) trên `tthphat/eshop-sut`; thực hiện 2 sample commits CI/CD trên GitHub Actions.

### 5. Cách rà soát / xác minh đầu ra AI:
1. Chạy Quality Gate tự động `node .agents/skills/api-testing-generator/scripts/validate_api_suite.mjs --cases HW6/test-cases --collection HW6/postman/EShop_HW06_Collection.json` (`PASSED — 0 Errors, 0 Warnings`).
2. Chạy thực tế toàn bộ `123` requests bằng Newman trên backend `node server.js` tại `http://localhost:3000` và đối soát `server.js` + `api_specification.md`.

### 6. Trích dẫn (Chuẩn IEEE):
- Google DeepMind. (2026). *Antigravity IDE (Gemini 4 Hydrogen)* [AI Assistant]. https://antigravity.google

---

## 3. Cam đoan Trung thực

*Bằng việc ký tên dưới đây, tôi cam đoan thông tin khai báo ở trên là chính xác và đầy đủ. Tôi hiểu rằng việc không khai báo hoặc khai báo sai lệch về việc dùng AI sẽ bị coi là vi phạm liêm chính học thuật và có thể dẫn đến điểm 0 cho bài tập cùng việc bị chuyển lên hội đồng kỷ luật.*

## **Chữ ký**

| Họ tên sinh viên (in hoa): | TRƯƠNG THÀNH PHÁT |
| :---- | :---- |
| **MSSV:** | 23120319 |
| **Lớp / Khoá:** | Kiểm thử phần mềm - CQ2023/3 - Khóa 2023 |
| **Môn học:** | CS423 / CSC13003 – Kiểm thử phần mềm |
| **Giảng viên:** | Giảng viên: Trần Duy Hoàng<br>Giảng viên: Trương Phước Lộc<br>Giảng viên: Hồ Tuấn Thanh<br>Giảng viên: Lâm Quang Vũ |
| **Ngày:** | 07/12/2026 |
| **Chữ ký:** | Trương Thành Phát |

## **Tham khảo**

* Kharbach, M. (2026). AI Use Policy Templates for Higher Education. CC BY-NC-SA 4.0.  
* ISTQB Foundation Level Syllabus (latest version).  
* Hardman, P. (2025). A Post-AI Learning Taxonomy.  
* Fuster Rabella, M. (2025). OECD Education Working Paper No. 338.  
* Perkins, M., Roe, J., & Furze, L. (2025). AI Assessment Scale.  
* Anthropic (2025). Building reliable AI test agents — engineering blog.  
* DeepEval & Promptfoo documentation — testing frameworks for LLM systems.
