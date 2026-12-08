# Phụ lục A — Báo cáo Kiểm toán AI (AI Audit Report)

**Môn học:** CS423 / CSC13003 — Kiểm thử phần mềm (HK1/2026–2027)
**Khoa Công nghệ Thông tin (FIT) — Trường Đại học Khoa học Tự nhiên (HCMUS)**
**CHÍNH SÁCH AI · BIỂU MẪU — 2026 v1.0 (Mẫu 5 mục cho mỗi Artifact theo quy chuẩn FIT@HCMUS)**

---

## 1. Thông tin Sinh viên

| Mục                                       | Giá trị                                         |
| :----------------------------------------- | :------------------------------------------------ |
| **Họ và tên sinh viên (in hoa)** | **TRƯƠNG THÀNH PHÁT**                   |
| **Mã số sinh viên (MSSV)**        | **23120319**                                |
| **Lớp / Khóa**                     | Kiểm thử phần mềm - CQ2023/3 - Khóa 2023     |
| **Mã bài tập**                    | HW#06 — API Testing with Postman, Newman & CI/CD |
| **Ngày lập báo cáo**             | 07/12/2026                                        |
| **Công cụ AI đã sử dụng**      | Antigravity IDE (Gemini 4 Hydrogen)               |
| **Khai báo sử dụng AI**           | [x] Có &nbsp;&nbsp;&nbsp;&nbsp; [ ] Không       |

---

## 2. Hướng dẫn & Cam kết Trung thực (§9)

*"I use AI tools for the following tasks: lập kế hoạch thực thi, xây dựng Custom Agent Skill `api-testing-generator`, sinh test cases theo 4 nhánh kỹ thuật cho FR-01 / FR-08 / FR-12, xuất Excel tổng hợp & Postman Collection, hỗ trợ rà soát kết quả Newman và viết tài liệu CI/CD / báo cáo."*

1. Mọi prompt được ghi nhận trung thực kèm ngày giờ và công cụ sử dụng.
2. Mọi đầu ra AI đều qua kiểm duyệt của sinh viên (gắn nhãn `VALID` / `INVALID` / `INCOMPLETE`), sửa lỗi và mở rộng thêm tối thiểu 5 test cases/API.
3. Sơ đồ kiến trúc Agent Skill (`diagrams/api-test-generator.png`) do sinh viên **tự vẽ hoàn toàn** trên Draw.io (§7 & §11).

---

## 3. Bảng Audit Tổng hợp — 1 hàng / Artifact

|       #       | Tác vụ / Artifact                                                                                                                                                         | Công cụ AI | Đánh giá (Verdict) | Tóm tắt thẩm tra & hiệu chỉnh của sinh viên                                                                                                                                                                                                                                                 |
| :-----------: | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :----------- | :-------------------: | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **A01** | Lập Kế hoạch Thực thi HW06 (`requirements/plan.md`)                                                                                                                   | Antigravity  |       `VALID`       | Bám sát đề bài §1–§17, map đúng 3 API (`FR-01`, `FR-08`, `FR-12`) với `api_specification.md` và lịch commit từng bước.                                                                                                                                                     |
| **A02** | Xây dựng Custom Agent Skill (`api-testing-generator`: `SKILL.md`, `prompt-templates.md`, `build_postman_collection.mjs`, `validate_api_suite.mjs`) & Pseudocode | Antigravity  |    `INCOMPLETE`    | Pseudocode ban đầu chỉ có 4 stage và gộp Stage 5. SV tự vẽ sơ đồ `api-test-generator.png` trên Draw.io và đồng bộ lại pseudocode thành 5 Stage song song Local/CI-CD.                                                                                                          |
| **A03** | Sinh & Audit Bộ Test Cases **FR-01** (`POST /api/register` — 36 AI TCs)                                                                                           | Antigravity  |    `INCOMPLETE`    | SV Audit (`31 VALID`, `2 INVALID`, `3 INCOMPLETE`) phát hiện AI bịa `confirmPassword`, kỳ vọng sai `201 Created`, thiếu check leo thang quyền; SV bổ sung `5` ca Extended (`TC-FR01-EXT-01..05`).                                                                            |
| **A04** | Sinh & Audit Bộ Test Cases **FR-08** (`POST /api/checkout` & `FR-10` — 36 AI TCs)                                                                               | Antigravity  |    `INCOMPLETE`    | SV Audit (`33 VALID`, `1 INVALID`, `2 INCOMPLETE`) sửa lỗi AI bịa mảng `items[]` trong checkout, thiếu tạo đơn trước `cancel` và bổ sung `save_id_var` trên `TC-FR08-EXT-04` + `5` ca Extended (`TC-FR08-EXT-01..05`, bắt được lỗi `canceled -> delivered`). |
| **A05** | Sinh & Audit Bộ Test Cases **FR-12** (`/api/admin/*` RBAC — 36 AI TCs)                                                                                            | Antigravity  |    `INCOMPLETE`    | SV Audit (`25 VALID`, `10 INVALID`, `1 INCOMPLETE`) phát hiện AI bịa `GET /api/admin/dashboard` và tự gắn sai tiền tố `/api/admin/` cho 9 test `/api/products`, `/api/coupons`; SV sửa chuẩn spec và tự mở rộng `5` ca (`TC-FR12-EXT-01..05`).                     |
| **A06** | Xuất Excel Test Cases (`HW06_API_TestCases_Audit.xlsx`), Collection Mock/Monitor & Báo cáo Bug (`bugs-summary.md`)                                                   | Antigravity  |    `INCOMPLETE`    | SV yêu cầu chuyển công thức động `COUNTIF/SUM`, thêm dropdown, tách cột `Correction` có payload sau sửa, đối chiếu 128 issues cũ để chỉ mở đúng `3` Issue mới (`#129`–`#131`) không trùng lặp.                                                                |
| **A07** | Thiết lập CI/CD GitHub Actions (`.github/workflows/hw06-api-ci.yml`, `EShop_HW06_CI_Collection.json`, `cicd-report.md`) & Báo cáo Tổng hợp                      | Antigravity  |       `VALID`       | Script lọc đầu bị `0` / sai dải HTML của `newman-report.html`. SV đối soát lại regex lọc đúng `68` requests xanh từ `123` TCs, tự chạy 2 sample commits (`79a8f51` PASS & `32048a4` FAIL) và chụp ảnh minh chứng.                                                  |
| **A08** | Chuyển đổi đặc tả `api_specification.md` sang chuẩn OpenAPI 3.0.3 (`HW6/openapi/eshop-openapi.yaml`)                                                             | Antigravity  |       `VALID`       | SV đối soát toàn bộ `23` paths / `30` operations và `13` schemas khớp 100% với `eshop-sut/api_specification.md` (đặc biệt giữ nguyên `/api/products`, `/api/categories`, `/api/coupons` không gán nhầm `/api/admin/`).                                             |

---

## 4. Chi tiết Audit từng Artifact — Mẫu 5 mục chuẩn FIT@HCMUS

### Artifact A01 — Lập Kế hoạch Thực thi HW06 (`requirements/plan.md`)

- **(1) Prompt + Công cụ:**
  - *Tool & Time:* Antigravity IDE (Gemini 4 Hydrogen) – `02/12/2026 23:19`.
  - *Prompt:* `“Dựa trên đặc tả EShop SUT (eshop-sut/api_specification.md) và yêu cầu HW06, hãy chọn 3 API đại diện gồm FR-01 (POST /api/register), FR-08 (POST /api/checkout & vòng đời đơn hàng FR-10) và FR-12 (/api/admin/* RBAC), sau đó lập HW6/requirements/plan.md nêu rõ lộ trình thực hiện từng giai đoạn từ chuẩn bị môi trường, thiết kế Agent Skill đến chạy Newman và tích hợp CI/CD GitHub Actions.”`
- **(2) Output AI:** Sinh ra tệp `requirements/plan.md` gồm bảng chọn 3 Pool (`FR-01`, `FR-08`, `FR-12`), lộ trình 5 giai đoạn từ chuẩn bị SUT, tự vẽ diagram Agent Skill (G9.5), chạy pipeline 5 bước/API, tích hợp GitHub Actions 2 sample commits đến checklist chống gian lận §11.
- **(3) Đánh giá (Verdict):** `VALID`.
- **(4) Lý do (ISTQB):** Đáp ứng **ISTQB FL v4.0 §5.1 (Test Planning)** về xác định mục tiêu, phạm vi API, tiêu chí đầu vào/đầu ra và quản trị rủi ro tuân thủ học thuật.
- **(5) Bản SV sửa:**

---

### Artifact A08 — Chuyển đổi đặc tả API sang OpenAPI 3.0.3 (`HW6/openapi/eshop-openapi.yaml`)

- **(1) Prompt + Công cụ:**
  - *Tool & Time:* Antigravity IDE (Gemini 4 Hydrogen) – `08/12/2026`.
  - *Prompt:* `“Chuyển đổi toàn bộ đặc tả eshop-sut/api_specification.md sang định dạng OpenAPI 3.0.3 YAML tại HW6/openapi/eshop-openapi.yaml, giữ đúng đường dẫn gốc (/api/products, /api/categories, /api/coupons, /api/admin/*), securitySchemes JWT Bearer và toàn bộ request schemas.”`
- **(2) Output AI:** Sinh tệp `HW6/openapi/eshop-openapi.yaml` gồm `23` paths, `30` operations, `13` component schemas và `bearerAuth` JWT.
- **(3) Đánh giá (Verdict):** `VALID`
- **(4) Lý do (ISTQB):** Đáp ứng **ISTQB FL v4.0 §4.2** & chuẩn **OpenAPI Specification 3.0.3**: phản ánh chính xác toàn bộ endpoint, method, tham số path/query và JSON schema từ `api_specification.md`, không mắc lỗi ảo giác tiền tố `/api/admin/` như ở A05.
- **(5) Bản SV sửa:** Không cần chỉnh sửa thêm; đã kiểm tra cú pháp YAML hợp lệ.

---

### Artifact A02 — Custom Agent Skill (`api-testing-generator`) & Pseudocode

- **(1) Prompt + Công cụ:**
  - *Tool & Time:* Antigravity IDE (Gemini 4 Hydrogen) – `03–04/12/2026`.
  - *Prompt:* `“Hãy xây dựng Custom Agent Skill api-testing-generator theo chuẩn workspace gồm SKILL.md, 4 nhánh prompt template (Domain/BVA, State Transitions, Security SEC-01..07, Schema/Contract), script build_postman_collection.mjs tự động gắn Pre-request header X-Student-Id: 23120319 và cổng kiểm duyệt validate_api_suite.mjs; đồng thời đối chiếu mã giả khớp 100% với sơ đồ kiến trúc 5 Stage tự vẽ trên Draw.io.”`
- **(2) Output AI:** Tạo thư mục `.agents/skills/api-testing-generator/` (đồng bộ `.claude/skills/`) gồm `SKILL.md`, `templates/prompt-templates.md` (4 nhánh prompt tách riêng), `templates/postman-env.template.json`, `scripts/build_postman_collection.mjs`, `scripts/validate_api_suite.mjs`, và `diagrams/api-test-generator-pseudocode.md`.
- **(3) Đánh giá (Verdict):** `INCOMPLETE`.
- **(4) Lý do (ISTQB):** Đáp ứng **ISTQB FL v4.0 §6.1–6.2** về chuẩn hóa kiến trúc sinh test tự động và áp đặt Quality Gate. Tuy nhiên ở bản khởi tạo, phần pseudocode chỉ ghi `4-Stage` và gộp `Newman Local` với `GitHub Actions CI/CD` thành một luồng tuần tự, chưa khớp luồng rẽ nhánh song song.
- **(5) Bản SV sửa:**

---

### Artifact A08 — Chuyển đổi đặc tả API sang OpenAPI 3.0.3 (`HW6/openapi/eshop-openapi.yaml`)

- **(1) Prompt + Công cụ:**
  - *Tool & Time:* Antigravity IDE (Gemini 4 Hydrogen) – `08/12/2026`.
  - *Prompt:* `“Chuyển đổi toàn bộ đặc tả eshop-sut/api_specification.md sang định dạng OpenAPI 3.0.3 YAML tại HW6/openapi/eshop-openapi.yaml, giữ đúng đường dẫn gốc (/api/products, /api/categories, /api/coupons, /api/admin/*), securitySchemes JWT Bearer và toàn bộ request schemas.”`
- **(2) Output AI:** Sinh tệp `HW6/openapi/eshop-openapi.yaml` gồm `23` paths, `30` operations, `13` component schemas và `bearerAuth` JWT.
- **(3) Đánh giá (Verdict):** `VALID`
- **(4) Lý do (ISTQB):** Đáp ứng **ISTQB FL v4.0 §4.2** & chuẩn **OpenAPI Specification 3.0.3**: phản ánh chính xác toàn bộ endpoint, method, tham số path/query và JSON schema từ `api_specification.md`, không mắc lỗi ảo giác tiền tố `/api/admin/` như ở A05.
- **(5) Bản SV sửa:** Không cần chỉnh sửa thêm; đã kiểm tra cú pháp YAML hợp lệ. Sinh viên **tự vẽ sơ đồ kiến trúc** [`diagrams/api-test-generator.png`](../diagrams/api-test-generator.png) bằng Draw.io (có chữ ký `TRƯƠNG THÀNH PHÁT - 23120319`), đồng bộ lại pseudocode thành **5-Stage Hybrid Pipeline** với nhánh điều kiện `[if has_state_machine]` và tách riêng Stage 5 thành Local Newman vs CI/CD GitHub Actions.

---

### Artifact A03 — Bộ Test Cases FR-01 (`POST /api/register` — `test-cases/fr01_cases.json`)

- **(1) Prompt + Công cụ:**
  - *Tool & Time:* Antigravity IDE (Gemini 4 Hydrogen) – `05/12/2026 20:57`.
  - *Prompt:* `“Áp dụng skill api-testing-generator và đặc tả api_specification.md để sinh 36 test cases cho FR-01 (POST /api/register), bao phủ đầy đủ Domain/BVA, Security (SQLi, Mass Assignment, Sensitive Data Exposure, Prototype Pollution) và Schema/Contract kèm script assertion tự động trong Postman.”`
- **(2) Output AI:** Sinh ra 36 test cases AI cho `FR-01` (`TC-FR01-01`..`TC-FR01-36`: `18` Domain, `12` Security, `6` Schema).
- **(3) Đánh giá (Verdict):** `INCOMPLETE` *(31 `VALID`, 2 `INVALID`, 3 `INCOMPLETE`)*.
- **(4) Lý do (ISTQB):** Đáp ứng **ISTQB FL v4.0 §4.2 (EP & BVA)** và kiểm thử bảo mật OWASP. Tuy nhiên AI mắc 5 lỗi cần chỉnh: `TC-FR01-18` (bịa trường `confirmPassword` không có trong spec), `TC-FR01-31` (kỳ vọng sai `201 Created` thay vì `200 OK`), `TC-FR01-06` & `TC-FR01-20` (giả định cứng `400`), và `TC-FR01-22` (chưa kiểm chứng chéo role sau đăng ký).
- **(5) Bản SV sửa:**

---

### Artifact A08 — Chuyển đổi đặc tả API sang OpenAPI 3.0.3 (`HW6/openapi/eshop-openapi.yaml`)

- **(1) Prompt + Công cụ:**
  - *Tool & Time:* Antigravity IDE (Gemini 4 Hydrogen) – `08/12/2026`.
  - *Prompt:* `“Chuyển đổi toàn bộ đặc tả eshop-sut/api_specification.md sang định dạng OpenAPI 3.0.3 YAML tại HW6/openapi/eshop-openapi.yaml, giữ đúng đường dẫn gốc (/api/products, /api/categories, /api/coupons, /api/admin/*), securitySchemes JWT Bearer và toàn bộ request schemas.”`
- **(2) Output AI:** Sinh tệp `HW6/openapi/eshop-openapi.yaml` gồm `23` paths, `30` operations, `13` component schemas và `bearerAuth` JWT.
- **(3) Đánh giá (Verdict):** `VALID`
- **(4) Lý do (ISTQB):** Đáp ứng **ISTQB FL v4.0 §4.2** & chuẩn **OpenAPI Specification 3.0.3**: phản ánh chính xác toàn bộ endpoint, method, tham số path/query và JSON schema từ `api_specification.md`, không mắc lỗi ảo giác tiền tố `/api/admin/` như ở A05.
- **(5) Bản SV sửa:** Không cần chỉnh sửa thêm; đã kiểm tra cú pháp YAML hợp lệ. Sinh viên rà soát sửa toàn bộ 5 ca sai/thiếu trên, chuẩn hóa `audit_reasoning` tiếng Việt và tự mở rộng **5 ca `EXTENDED`** (`TC-FR01-EXT-01..05`: trùng email khác chữ hoa `ADMIN@ESHOP.COM`, khoảng trắng đầu/cuối, đăng nhập chéo kiểm tra role, payload 10KB, trùng lặp trên tài khoản mới tạo).

---

### Artifact A04 — Bộ Test Cases FR-08 (`POST /api/checkout` & `FR-10` — `test-cases/fr08_cases.json`)

- **(1) Prompt + Công cụ:**
  - *Tool & Time:* Antigravity IDE (Gemini 4 Hydrogen) – `05–06/12/2026`.
  - *Prompt:* `“Áp dụng quy trình 4 nhánh của skill api-testing-generator cho FR-08 (POST /api/checkout) kết hợp máy trạng thái đơn hàng FR-10 (pending -> processing -> shipped -> delivered / canceled), thiết kế 36 test cases kiểm chứng chuyển trạng thái hợp lệ/bất hợp lệ, IDOR và truyền biến {{orderId}} giữa các bước.”`
- **(2) Output AI:** Sinh ra 36 test cases AI (`TC-FR08-01`..`TC-FR08-36`: `12` Domain, `10` State, `9` Security, `5` Schema).
- **(3) Đánh giá (Verdict):** `INCOMPLETE` *(33 `VALID`, 1 `INVALID`, 2 `INCOMPLETE`)*.
- **(4) Lý do (ISTQB):** Đáp ứng **ISTQB FL v4.0 §4.2.4 (State Transition Testing)** cho vòng đời đơn hàng. Tuy nhiên AI bịa cấu trúc mảng `items[]` ở `TC-FR08-12` (trong khi spec §4.3 chỉ nhận `total_amount`, `shipping_address`), thiếu bước tạo đơn hàng trước khi hủy ở `TC-FR08-22`, và chưa xử lý vòng đời biến `{{orderId}}` cho bài test kế tiếp.
- **(5) Bản SV sửa:**

---

### Artifact A08 — Chuyển đổi đặc tả API sang OpenAPI 3.0.3 (`HW6/openapi/eshop-openapi.yaml`)

- **(1) Prompt + Công cụ:**
  - *Tool & Time:* Antigravity IDE (Gemini 4 Hydrogen) – `08/12/2026`.
  - *Prompt:* `“Chuyển đổi toàn bộ đặc tả eshop-sut/api_specification.md sang định dạng OpenAPI 3.0.3 YAML tại HW6/openapi/eshop-openapi.yaml, giữ đúng đường dẫn gốc (/api/products, /api/categories, /api/coupons, /api/admin/*), securitySchemes JWT Bearer và toàn bộ request schemas.”`
- **(2) Output AI:** Sinh tệp `HW6/openapi/eshop-openapi.yaml` gồm `23` paths, `30` operations, `13` component schemas và `bearerAuth` JWT.
- **(3) Đánh giá (Verdict):** `VALID`
- **(4) Lý do (ISTQB):** Đáp ứng **ISTQB FL v4.0 §4.2** & chuẩn **OpenAPI Specification 3.0.3**: phản ánh chính xác toàn bộ endpoint, method, tham số path/query và JSON schema từ `api_specification.md`, không mắc lỗi ảo giác tiền tố `/api/admin/` như ở A05.
- **(5) Bản SV sửa:** Không cần chỉnh sửa thêm; đã kiểm tra cú pháp YAML hợp lệ. Sửa `TC-FR08-12`, `TC-FR08-22`, `TC-FR08-28`, gắn `save_id_var: "orderId"` vào `TC-FR08-EXT-04` để cấp đơn `pending` sạch cho `FR-12`, và bổ sung **5 ca `EXTENDED`** (`TC-FR08-EXT-01..05`), qua đó **`TC-FR08-EXT-02` phát hiện lỗi nghiêm trọng `canceled -> delivered`** (`server.js:L550-L551`).

---

### Artifact A05 — Bộ Test Cases FR-12 (`/api/admin/*` RBAC — `test-cases/fr12_cases.json`)

- **(1) Prompt + Công cụ:**
  - *Tool & Time:* Antigravity IDE (Gemini 4 Hydrogen) – `05–06/12/2026`.
  - *Prompt:* `“Áp dụng quy trình 4 nhánh của skill api-testing-generator cho nhóm API quản trị & tài nguyên FR-12 (/api/admin/*, /api/products, /api/categories, /api/coupons), thiết kế 36 test cases tập trung kiểm thử phân quyền RBAC (401/403), leo thang đặc quyền, JWT edge cases và toàn vẹn schema.”`
- **(2) Output AI:** Sinh ra 36 test cases AI (`TC-FR12-01`..`TC-FR12-36`: `10` Domain, `6` State, `15` Security, `5` Schema).
- **(3) Đánh giá (Verdict):** `INCOMPLETE` *(25 `VALID`, 10 `INVALID`, 1 `INCOMPLETE`)*.
- **(4) Lý do (ISTQB):** Khi chạy thật bằng Newman vào `localhost:3000`, có tới **10 test cases bị `404`** do AI tự bịa endpoint `GET /api/admin/dashboard` (`TC-FR12-10`) và tự gắn nhầm tiền tố `/api/admin/` vào các endpoint sản phẩm/mã giảm giá vốn khai báo tại `/api/products` và `GET /api/coupons` trong `api_specification.md`; ngoài ra `TC-FR12-15` thiếu kiểm tra chặn Admin tự xóa chính mình.
- **(5) Bản SV sửa:**

---

### Artifact A08 — Chuyển đổi đặc tả API sang OpenAPI 3.0.3 (`HW6/openapi/eshop-openapi.yaml`)

- **(1) Prompt + Công cụ:**
  - *Tool & Time:* Antigravity IDE (Gemini 4 Hydrogen) – `08/12/2026`.
  - *Prompt:* `“Chuyển đổi toàn bộ đặc tả eshop-sut/api_specification.md sang định dạng OpenAPI 3.0.3 YAML tại HW6/openapi/eshop-openapi.yaml, giữ đúng đường dẫn gốc (/api/products, /api/categories, /api/coupons, /api/admin/*), securitySchemes JWT Bearer và toàn bộ request schemas.”`
- **(2) Output AI:** Sinh tệp `HW6/openapi/eshop-openapi.yaml` gồm `23` paths, `30` operations, `13` component schemas và `bearerAuth` JWT.
- **(3) Đánh giá (Verdict):** `VALID`
- **(4) Lý do (ISTQB):** Đáp ứng **ISTQB FL v4.0 §4.2** & chuẩn **OpenAPI Specification 3.0.3**: phản ánh chính xác toàn bộ endpoint, method, tham số path/query và JSON schema từ `api_specification.md`, không mắc lỗi ảo giác tiền tố `/api/admin/` như ở A05.
- **(5) Bản SV sửa:** Không cần chỉnh sửa thêm; đã kiểm tra cú pháp YAML hợp lệ. Gắn nhãn `INVALID` cho cả 10 ca sai đường dẫn của AI, sửa lại đúng đặc tả `api_specification.md` (§3.3, §3.4, §5.2), bổ sung **5 ca `EXTENDED`** (`TC-FR12-EXT-01..05`: JWT `alg=none`, `POST /api/categories`, `PUT /api/products/1`, thiếu tiền tố `Bearer`, trailing slash `/users/`), và chạy lại Newman hết sạch `404` giả.

---

### Artifact A06 — Xuất Excel Audit (`HW06_API_TestCases_Audit.xlsx`), Mock/Monitor & Báo cáo Bug

- **(1) Prompt + Công cụ:**
  - *Tool & Time:* Antigravity IDE (Gemini 4 Hydrogen) – `06/12/2026`.
  - *Prompt:* `“Hãy xuất bộ test cases (123 ca) ra tệp HW06_API_TestCases_Audit.xlsx chuẩn 9 cột có Data Validation dropdown, công thức động COUNTIF/SUM, biểu đồ và cột Correction ghi nhận payload sau sửa; tạo Postman Collection cho Mock Server/Monitor và đối chiếu 128 issues từ các bài trước để tổng hợp bug report tránh trùng lặp cho HW06.”`
- **(2) Output AI:** Sinh script `export_hw06_excel.py` xuất 4 sheet Excel, `EShop_Mock_Monitor_Collection.json`, `EShop_Mock_Environment.json`, `bugs-summary.md` và 3 file `issues/BUG-API-01..03.md`.
- **(3) Đánh giá (Verdict):** `INCOMPLETE`.
- **(4) Lý do (ISTQB):** Theo chuẩn **IEEE 829 Test Documentation & Defect Management**, báo cáo test và bug phải tự cập nhật khi audit và không được tạo issue trùng lặp làm nhiễu bảng theo dõi lỗi. Bản xuất Excel đầu chưa dùng dropdown list và cột `Correction` chưa kèm payload sau khi sửa; đồng thời Postman Cloud Monitor ban đầu bị `No response` do thiếu hướng dẫn đồng bộ biến *Shared value*.
- **(5) Bản SV sửa:**

---

### Artifact A08 — Chuyển đổi đặc tả API sang OpenAPI 3.0.3 (`HW6/openapi/eshop-openapi.yaml`)

- **(1) Prompt + Công cụ:**
  - *Tool & Time:* Antigravity IDE (Gemini 4 Hydrogen) – `08/12/2026`.
  - *Prompt:* `“Chuyển đổi toàn bộ đặc tả eshop-sut/api_specification.md sang định dạng OpenAPI 3.0.3 YAML tại HW6/openapi/eshop-openapi.yaml, giữ đúng đường dẫn gốc (/api/products, /api/categories, /api/coupons, /api/admin/*), securitySchemes JWT Bearer và toàn bộ request schemas.”`
- **(2) Output AI:** Sinh tệp `HW6/openapi/eshop-openapi.yaml` gồm `23` paths, `30` operations, `13` component schemas và `bearerAuth` JWT.
- **(3) Đánh giá (Verdict):** `VALID`
- **(4) Lý do (ISTQB):** Đáp ứng **ISTQB FL v4.0 §4.2** & chuẩn **OpenAPI Specification 3.0.3**: phản ánh chính xác toàn bộ endpoint, method, tham số path/query và JSON schema từ `api_specification.md`, không mắc lỗi ảo giác tiền tố `/api/admin/` như ở A05.
- **(5) Bản SV sửa:** Không cần chỉnh sửa thêm; đã kiểm tra cú pháp YAML hợp lệ. Sinh viên yêu cầu bổ sung dropdown Data Validation, công thức động `COUNTIF/SUM` + 2 biểu đồ, tách riêng 10 nhóm lỗi trùng để liên kết GitHub Issues cũ (`#1`–`#124`), tự mở **3 Issue mới (`#129`, `#130`, `#131`)** trên `tthphat/eshop-sut` và chụp ảnh bằng chứng Postman & GitHub Issues.

---

### Artifact A07 — Thiết lập CI/CD GitHub Actions (`.github/workflows/hw06-api-ci.yml`) & Báo cáo Tổng hợp

- **(1) Prompt + Công cụ:**
  - *Tool & Time:* Antigravity IDE (Gemini 4 Hydrogen) – `06–07/12/2026`.
  - *Prompt:* `“Hãy thiết lập pipeline CI/CD GitHub Actions (.github/workflows/hw06-api-ci.yml) chạy EShop SUT + Newman regression gate với EShop_HW06_CI_Collection.json (tách riêng từ 68 ca pass sạch), hướng dẫn chạy 2 sample commits PASS/FAIL thực tế và hoàn thiện hệ thống báo cáo HW06 (Main Report, AI Audit Report, AI Critique 200–300 từ, README.md).”`
- **(2) Output AI:** Sinh `.github/workflows/hw06-api-ci.yml`, `EShop_HW06_CI_Collection.json`, `reports/cicd-report.md`, `reports/23120319_HW06_Main_Report.md`, `reports/appendix-B-ai-critique.md`, `README.md`.
- **(3) Đánh giá (Verdict):** `VALID`
- **(4) Lý do (ISTQB):** Đáp ứng **ISTQB Continuous Testing** về kiểm thử hồi quy tự động trước khi merge. Trong lần sinh đầu `build_ci_collection.py`, biểu thức regex cắt HTML vượt quá thẻ `#pills-failed` làm sót test hoặc lọc nhầm `0` ca lỗi.
- **(5) Bản SV sửa:**

---

### Artifact A08 — Chuyển đổi đặc tả API sang OpenAPI 3.0.3 (`HW6/openapi/eshop-openapi.yaml`)

- **(1) Prompt + Công cụ:**
  - *Tool & Time:* Antigravity IDE (Gemini 4 Hydrogen) – `08/12/2026`.
  - *Prompt:* `“Chuyển đổi toàn bộ đặc tả eshop-sut/api_specification.md sang định dạng OpenAPI 3.0.3 YAML tại HW6/openapi/eshop-openapi.yaml, giữ đúng đường dẫn gốc (/api/products, /api/categories, /api/coupons, /api/admin/*), securitySchemes JWT Bearer và toàn bộ request schemas.”`
- **(2) Output AI:** Sinh tệp `HW6/openapi/eshop-openapi.yaml` gồm `23` paths, `30` operations, `13` component schemas và `bearerAuth` JWT.
- **(3) Đánh giá (Verdict):** `VALID`
- **(4) Lý do (ISTQB):** Đáp ứng **ISTQB FL v4.0 §4.2** & chuẩn **OpenAPI Specification 3.0.3**: phản ánh chính xác toàn bộ endpoint, method, tham số path/query và JSON schema từ `api_specification.md`, không mắc lỗi ảo giác tiền tố `/api/admin/` như ở A05.
- **(5) Bản SV sửa:** 

---

## 5. Tổng kết Độ chính xác AI (AI Accuracy Summary)

| Chỉ số                                                       |   Số lượng Artifact   | Tỉ lệ (%) |
| :------------------------------------------------------------- | :-----------------------: | :---------: |
| **Tổng artifact AI sinh đã audit**                    |           `8`           | `100.0%` |
| **VALID (đúng, dùng nguyên hoặc tinh chỉnh nhỏ)** | `3` *(A01, A07, A08)* |  `37.5%`  |
| **INVALID (sai hoàn toàn; loại bỏ)**                 |           `0`           |  `0.0%`  |
| **INCOMPLETE (chấp nhận sau khi SV sửa / bổ sung)**  |   `5` *(A02–A06)*   |  `62.5%`  |

*(Xét ở mức độ chi tiết **108 Test Cases** do AI sinh ra cho 3 API: **`89` `VALID` (`82.4%`)**, **`13` `INVALID` (`12.0%`)**, **`6` `INCOMPLETE` (`5.6%`)**; cộng thêm **`15` Test Cases tự mở rộng** của sinh viên thành **`123` Test Cases** hoàn chỉnh.)*

---

## 6. Kết luận — Khi nào nên / không nên dùng AI?

> Trong đồ án HW06, AI giúp tăng tốc rõ rệt ở khâu lập kế hoạch (`plan.md`), dựng khung Custom Agent Skill (`api-testing-generator`), sinh `108` test cases phủ 4 kỹ thuật (Domain, State Transitions, Security, Schema), xuất Excel Audit nhiều sheet, biên dịch Postman Collection và khởi tạo workflow CI/CD GitHub Actions. Tuy nhiên, AI bộc lộ 3 điểm mù kỹ thuật rõ rệt khi kiểm thử API thực tế: (1) suy diễn theo thói quen REST và ảo giác route/schema ngoài `api_specification.md` (tự bịa `confirmPassword`, `items[]`, `GET /api/admin/dashboard` và gắn nhầm tiền tố `/api/admin/` cho `9` ca `/api/products`, `/api/coupons`); (2) thiếu tư duy chuỗi có trạng thái (*stateful*) để cấp `{{orderId}}` sạch cho bước tiếp theo; và (3) bỏ sót các ca bảo mật tinh vi như lỗ hổng `canceled -> delivered` trong `server.js` hay JWT `alg=none`.
>
> **Khuyến nghị:** Dùng AI như trợ lý tăng tốc sinh test ban đầu, nhưng bắt buộc kết hợp Quality Gate (`validate_api_suite.mjs`), đối soát đặc tả/mã nguồn, thực thi thật bằng Newman trên SUT (`localhost:3000`) và giữ vai trò phê duyệt cuối (*Human-in-the-Loop*).

---

## 7. Mandatory Disclosure (dán nguyên văn)

> *"I use AI tools for the following tasks: drafting the HW06 plan, scaffolding the `api-testing-generator` Agent Skill, generating initial domain/state/security/schema test cases for FR-01, FR-08, and FR-12, exporting Excel audit sheets, and drafting markdown reports. I manually designed and drew the generator architecture diagram (`api-test-generator.png`), audited all 108 AI-generated cases (fixing 19 invalid/incomplete cases including 10 incorrect `/api/admin/*` path assumptions), added 15 extended test cases, executed all 123 requests via Postman and Newman against `http://localhost:3000` with `X-Student-Id: 23120319`, logged 3 new GitHub Issues (`#129`–`#131`), and ran both PASS (`79a8f51`) and FAIL (`32048a4`) GitHub Actions CI/CD pipelines. I confirm no test execution outputs or logs were fabricated."*

---

### Chữ ký xác nhận của Sinh viên

- **Họ tên sinh viên (in hoa):** TRƯƠNG THÀNH PHÁT
- **MSSV:** 23120319
- **Lớp / Khóa:** Kiểm thử phần mềm - CQ2023/3 - Khóa 2023
- **Môn học:** CS423 / CSC13003 – Kiểm thử phần mềm
- **Giảng viên:** TS. Trần Duy Hoàng, ThS. Trương Phước Lộc, ThS. Hồ Tuấn Thanh, TS. Lâm Quang Vũ
- **Ngày:** 07/12/2026
- **Chữ ký:** *Trương Thành Phát*

---

### Tham khảo

- Kharbach, M. (2026). *AI Use Policy Templates for Higher Education*. CC BY-NC-SA 4.0.
- ISTQB Foundation Level Syllabus (v4.0.1).
- Postman Inc. (2026). *Postman Learning Center & Newman CLI Documentation*.
- OWASP Foundation (2023). *OWASP API Security Top 10:2023*.
- Hardman, P. (2025). *A Post-AI Learning Taxonomy*.
