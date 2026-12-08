# Báo Cáo Chính Kiểm Thử API — HW06 (EShop SUT)

**Họ và tên sinh viên:** TRƯƠNG THÀNH PHÁT
**Mã số sinh viên (MSSV):** `23120319` (`23120319@student.hcmus.edu.vn`)
**Lớp:** Kiểm thử phần mềm — CQ2023/3 (FIT@HCMUS)
**Môn học:** CS423 / CSC13003 — Kiểm thử phần mềm (HK1/2026–2027)
**Hệ thống mục tiêu (SUT):** EShop Backend REST API (`http://localhost:3000`, Repo gốc: `https://github.com/ttbhanh/eshop-sut`)
**Repository cá nhân (bài làm & CI/CD):** [https://github.com/tthphat/Software-Testing](https://github.com/tthphat/Software-Testing) *(Nhánh `HW6`)*
**GitHub Issues (Nhóm):** [https://github.com/tthphat/eshop-sut/issues](https://github.com/tthphat/eshop-sut/issues)
**Video Demo Agent Skill (§7):** [https://youtu.be/jbi1EZjffXQ](https://youtu.be/jbi1EZjffXQ) *(YouTube Unlisted)*

---

## Phần 1: Chiến Lược Chọn API & Bảng Tự Đánh Giá (§5 & §15)

### 1.1. 3 API Được Lựa Chọn (Mỗi Pool 1 API, Không Trùng Nhóm)

|       Pool       |     Mã FR     | Tính năng & Endpoints mục tiêu                                                                                                                                                   | Trọng tâm kiểm thử                                                                                                                            |    Điểm    |
| :--------------: | :-------------: | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------ | :-----------: |
| **Pool A** | **FR-01** | Account Registration (`POST /api/register`)                                                                                                                                        | Domain EP/BVA (`name`, `email`, `password`), Duplicate email, SQLi/XSS/Mass Assignment, Schema                                              | **30** |
| **Pool B** | **FR-08** | Checkout & Order State Machine `FR-10` (`POST /api/checkout`, `GET /api/orders/:id`, `PUT /api/orders/:id/cancel`, `PUT /api/admin/orders/:id/status`)                     | Validation `total_amount`/`shipping_address`, vòng đời `pending -> confirmed -> shipping -> delivered / canceled`, IDOR, Price Tampering | **30** |
| **Pool C** | **FR-12** | Admin Access Control (`/api/admin/users`, `/api/admin/orders`, `/api/admin/import-products`, `/api/admin/coupons`, `/api/products`, `/api/categories`, `/api/coupons`) | RBAC (`guest` 401 vs `user` 403 vs `admin` 200), Token forgery / `alg=none`, Password exposure, Schema                                    | **30** |
|  **G9.5**  |       —       | **Agent Skill (`api-testing-generator`)**                                                                                                                                    | Sơ đồ tự vẽ + Pseudocode + Reusable Skill (`build_postman_collection.mjs`, `validate_api_suite.mjs`)                                     | **10** |
|                  |                | **TỔNG ĐIỂM TỰ ĐÁNH GIÁ**                                                                                                                                               |                                                                                                                                                   | **100** |

---

## Phần 2: Quy Trình 5 Bước Cho Từng API (Generate $\rightarrow$ Audit $\rightarrow$ Extend $\rightarrow$ Execute)

### 2.1. Tổng Hợp Kết Quả Sinh & Kiểm Duyệt Test Cases (Excel & JSON)

Toàn bộ 123 test cases được dẫn dắt sinh theo **4 nhánh kỹ thuật tách riêng** (*Domain*, *State Transitions*, *Security SEC-01..07*, *Schema*) qua [`prompt-templates.md`](../../.agents/skills/api-testing-generator/templates/prompt-templates.md), sau đó được kiểm duyệt thủ công và lưu tại [`HW06_API_TestCases_Audit.xlsx`](../test-cases/HW06_API_TestCases_Audit.xlsx):

| API / Feature                                     | AI Generated |  `VALID`  | `INVALID` | `INCOMPLETE` | Human Extended (`EXTENDED`) |  Tổng cộng  |
| :------------------------------------------------ | :-----------: | :----------: | :----------: | :------------: | :---------------------------: | :-----------: |
| **FR-01 (Account Registration)**            |    `36`    |    `31`    |    `2`    |     `3`     |             `5`             | **41** |
| **FR-08 (Checkout & FR-10 States)**         |    `36`    |    `33`    |    `1`    |     `2`     |             `5`             | **41** |
| **FR-12 (Admin Access Control)**            |    `36`    |    `25`    |    `10`    |     `1`     |             `5`             | **41** |
| **Tổng cộng (`108` AI + `15` Human)** | **108** | **89** | **13** |  **6**  |         **15**         | **123** |

#### Các lỗi AI điển hình phát hiện khi Human Audit (`INVALID` & `INCOMPLETE`)

1. **Ảo giác trường & HTTP status không có trong `api_specification.md` (`FR-01`):**
   - `TC-FR01-18`: AI tự bịa trường `confirmPassword` kỳ vọng `400`; spec §1.1 chỉ nhận `name`, `email`, `password`.
   - `TC-FR01-31`: AI kỳ vọng `201 Created` thay vì `200 OK` theo đúng spec §1.1.
   - `TC-FR01-22`: Chỉ kiểm tra status tại `/api/register` mà thiếu bước đăng nhập lại kiểm chứng `role`.
2. **Ảo giác payload & thiếu xử lý trạng thái `orderId` (`FR-08`):**
   - `TC-FR08-12`: AI tự bịa mảng `items: [{product_id, quantity}]` thay vì `total_amount` và `shipping_address` (§4.3).
   - `TC-FR08-22` & `FR-08 -> FR-12 state coupling`: AI bỏ qua bước tạo đơn trước khi test hủy đơn; khi `FR-08` hủy/chuyển trạng thái `orderId` xong thì các ca phía sau gặp lỗi `400` nếu không cấp lại `orderId` ở trạng thái `pending` (sinh viên đã gắn `save_id_var: "orderId"` tại `TC-FR08-EXT-04`).
3. **Ảo giác tiền tố `/api/admin/...` và endpoint không tồn tại (`FR-12`):**
   - `TC-FR12-10`: AI bịa endpoint `GET /api/admin/dashboard` không tồn tại.
   - **9 ca khác (`TC-FR12-03, 04, 05, 12, 13, 22, 23, 25, 36`):** AI tự suy diễn toàn bộ endpoint Admin đều có tiền tố `/api/admin/`, gây 100% `404` giả trên Newman; sinh viên đối chiếu `api_specification.md` (§3.3, §3.4, §5.2) sửa lại đúng `/api/products`, `/api/categories` và `GET /api/coupons`.

### 2.2. 15 Test Cases Tự Mở Rộng (`Human Extended`) & Lý Do AI Bỏ Sót

- **FR-01 (`TC-FR01-EXT-01..05`):** Trùng email khác chữ hoa `ADMIN@ESHOP.COM` *(Characteristics of API — SQLite case-sensitive)*; email có khoảng trắng đầu/cuối; đăng nhập lại user vừa chèn `role:"admin"` kiểm tra leo thang quyền *(Model limitations — AI chỉ test từng request đơn lẻ)*; payload 10KB DoS; trùng email trên user mới vừa đăng ký động (`hw06_user_01@eshop.com` — *phát hiện thiếu UNIQUE*).
- **FR-08 (`TC-FR08-EXT-01..05`):** Hủy lặp lại đơn đã `canceled` (idempotency); nhảy cóc trạng thái sang `delivered` (**bắt trúng lỗ hổng `canceled -> delivered` tại `server.js:L550-L551`**); kiểm tra `GET /api/cart` sau checkout *(Characteristics of API — `userCarts` lưu RAM)*; biên số thực `total_amount = 199999.99`; IDOR kết hợp SQLi trên path `/api/orders/1 OR 1=1`.
- **FR-12 (`TC-FR12-EXT-01..05`):** Tấn công JWT `alg=none` không chữ ký *(Model limitations — AI chỉ tạo chuỗi rác ngẫu nhiên)*; user thường gọi `POST /api/categories` & `PUT /api/products/1` *(AI sót method PUT/categories)*; gửi token thiếu tiền tố `Bearer `; bypass RBAC qua dấu gạch chéo cuối `/api/admin/users/`.

---

## Phần 3: Thực Thi Với Postman & Newman (`localhost:3000`)

### 3.1. Các Tính Năng Postman Đã Sử Dụng (§6)

1. **Workspaces:** Tạo workspace riêng `HW06 - EShop API Testing`.
2. **Collections & Nested Folders:** [`EShop_HW06_Collection.json`](../postman/EShop_HW06_Collection.json) chia 3 thư mục `FR-01_Account_Registration`, `FR-08_Checkout_and_Order_States`, `FR-12_Admin_Access_Control` (`123` requests).
3. **Environments & Dynamic Variables:** [`EShop_Local.postman_environment.json`](../postman/EShop_Local.postman_environment.json) (`baseUrl = http://localhost:3000`, `studentId = 23120319`, tự động gán `userToken`, `user2Token`, `adminToken`, `orderId`, `productId`) và [`EShop_Mock_Environment.json`](../postman/EShop_Mock_Environment.json).
4. **Collection Pre-request Script (§11 Anti-Cheat):** Tự động chèn header **`X-Student-Id: 23120319`** vào mọi request và xuất log ra Postman Console.
5. **Post-response Test Scripts (`pm.test`):** Kiểm tra Status code, Response time `< 2000ms`, cấu trúc JSON Schema keys bắt buộc và chặn rò rỉ khóa nhạy cảm (`password`, `password_hash`).
6. **Collection Runner & Data-Driven Testing (CSV):** Chạy đối chứng với tệp dữ liệu [`fr01_datadriven.csv`](../postman/fr01_datadriven.csv).
7. **Mock Server:** Tạo `EShop Mock Server` từ [`EShop_Mock_Monitor_Collection.json`](../postman/EShop_Mock_Monitor_Collection.json) (đính kèm Saved Examples chuẩn `api_specification.md`).
8. **Cloud Monitor:** Cấu hình Postman Monitor kiểm tra định kỳ dựa trên Mock Server URL.

| Bằng chứng Postman                                                                        |                                    Hình ảnh                                    |
| :------------------------------------------------------------------------------------------ | :------------------------------------------------------------------------------: |
| **Header `X-Student-Id: 23120319` trên `localhost:3000` (Postman Console §11)** | ![Postman Console](../evidences/screenshots/01-postman-console-x-student-id.png) |
| **Workspace & Collection chia 3 thư mục**                                           |  ![Postman Folders](../evidences/screenshots/02-postman-workspace-folders.png)  |
| **Data-Driven CSV Runner (`fr01_datadriven.csv`)**                                  |  ![Data Driven](../evidences/screenshots/03-postman-runner-data-driven-csv.png)  |
| **Mock Server Logs & Response JSON**                                                  |  ![Mock Response](../evidences/screenshots/05-postman-mock-server-response.png)  |
| **Postman Monitor Dashboard**                                                         |      ![Monitor](../evidences/screenshots/06-postman-monitor-dashboard.png)      |

### 3.2. Kết Quả Chạy Newman CLI & HTML Report (`newman-report.html`)

- **Lệnh thực thi trên `http://localhost:3000`:**
  ```powershell
  newman run HW6/postman/EShop_HW06_Collection.json -e HW6/postman/EShop_Local.postman_environment.json -r "cli,htmlextra" --reporter-htmlextra-export HW6/newman/newman-report.html
  ```
- **Tổng hợp kết quả ([`newman-report.html`](../newman/newman-report.html)):**
  - **Total Requests:** `123` | **Skipped:** `0`
  - **Total Assertions:** `273` | **Passed Assertions:** **`216`** (`68` requests PASS toàn bộ) | **Failed Assertions:** **`57`** (`55` requests FAIL do lỗi thật của EShop SUT, `0` lỗi 404 sai đường dẫn).

---

## Phần 4: Tổng Hợp Báo Cáo Lỗi (Bug Report Summary)

Qua quá trình triage 55 requests thất bại từ Newman và đối soát lịch sử Issues trên `tthphat/eshop-sut` (`#1`–`#128`), ghi nhận tổng cộng **13 nhóm khiếm khuyết xác nhận** (chi tiết đầy đủ xem tại [`bugs-summary.md`](bugs-summary.md)):

- **3 lỗi MỚI hoàn toàn phát hiện tại HW06 (đã tạo GitHub Issues mới):**
  1. **`BUG-API-01` ([Issue #129](https://github.com/tthphat/eshop-sut/issues/129) — Critical):** `PUT /api/admin/orders/:id/status` cho phép chuyển trạng thái trực tiếp từ **`canceled` $\rightarrow$ `delivered`** (`server.js:L550-L551`), phát hiện nhờ ca tự mở rộng `TC-FR08-EXT-02`.
  2. **`BUG-API-02` ([Issue #130](https://github.com/tthphat/eshop-sut/issues/130) — High):** `DELETE /api/admin/users/:id` trả về `HTTP 200 OK` cho ID không tồn tại (`999999`) và cho phép Admin tự xóa chính tài khoản của mình (`id = 1`).
  3. **`BUG-API-03` ([Issue #131](https://github.com/tthphat/eshop-sut/issues/131) — High):** Backend chấp nhận và lưu trực tiếp payload Stored XSS (`<script>alert(1)</script>`, `<img src=x onerror=alert(1)>`) trong `/api/register` (`name`) và `/api/checkout` (`shipping_address`).
- **10 nhóm lỗi trùng lặp đã mở Issue ở HW02–HW04:** Dẫn chiếu trực tiếp các Issue gốc (**`#1`–`#5`**, **`#10`–`#12`**, **`#17`**, **`#18`**, **`#35`**, **`#45`**, **`#115`–`#118`**, **`#123`–`#124`**) kèm ảnh tại [`../evidences/reused-issues/`](../evidences/reused-issues/) và không tạo issue trùng.

---

## Phần 5: Tích Hợp CI/CD (GitHub Actions + Newman)

Pipeline cấu hình tại [`.github/workflows/hw06-api-ci.yml`](../../.github/workflows/hw06-api-ci.yml) tự động cài backend SUT, khởi chạy `node server.js` trên cổng `3000` và chạy bộ Baseline Regression Gate [`EShop_HW06_CI_Collection.json`](../postman/EShop_HW06_CI_Collection.json) (`68` requests / `161` assertions phủ đủ `FR-01`, `FR-08`, `FR-12`) để đảm bảo tính bất biến của SUT.

- **Sample Commit 1 (ALL PASS ✅):** Commit [`79a8f51`](https://github.com/tthphat/Software-Testing/commit/79a8f51523d9bf9a3d0bc9a7490e6575767c5e66) $\rightarrow$ [GitHub Actions Run #47673610066](https://github.com/tthphat/Software-Testing/actions/runs/47673610066) (`Success`, `28s`, `1` HTML artifact).
- **Sample Commit 2 (ONE TEST FAILING ❌):** Commit [`32048a4`](https://github.com/tthphat/Software-Testing/commit/32048a4cc01f17ead275c648e1562c61e16af5a1) thêm kiểm tra hồi quy RBAC `TC-FR12-CI-FAIL-DEMO` (*User thường gọi `GET /api/admin/users` phải trả `403`*) $\rightarrow$ [GitHub Actions Run #47674208973](https://github.com/tthphat/Software-Testing/actions/runs/47674208973) (`Failure`, `27s`, `exit code 1`).
- *(Chi tiết cấu hình và ảnh chụp đối chiếu lưu tại [`cicd-report.md`](cicd-report.md)).*

---

## Phần 6: Thiết Kế Agent Skill — AI-Driven API Test Generator (G9.5 Create)

Công cụ sinh test có kỷ luật được thiết kế theo mô hình **5 Stage** và đóng gói thành Reusable Skill tại [`.agents/skills/api-testing-generator/SKILL.md`](../../.agents/skills/api-testing-generator/SKILL.md), kèm cổng kiểm soát [`validate_api_suite.mjs`](../../.agents/skills/api-testing-generator/scripts/validate_api_suite.mjs) (đạt `PASSED — 0 Errors, 0 Warnings`) và trình biên dịch Postman [`build_postman_collection.mjs`](../../.agents/skills/api-testing-generator/scripts/build_postman_collection.mjs).

### 6.1. Sơ Đồ Kiến Trúc Tự Vẽ (§7 & §11)

![Sơ đồ kiến trúc AI-Driven API Test Generator](../diagrams/api-test-generator.png)

### 6.2. Pseudocode Thuật Toán

*(Tệp nguồn: [`../diagrams/api-test-generator-pseudocode.md`](../diagrams/api-test-generator-pseudocode.md) — **5-Stage Hybrid Pipeline** khớp đồng bộ 100% với sơ đồ tự vẽ `api-test-generator.png`.)*

```text
ALGORITHM Generate_And_Audit_API_Tests(api_spec_path, target_feature_id, student_id)
INPUT:
    api_spec_path      : Đường dẫn tới đặc tả API (eshop-sut/api_specification.md)
    target_feature_id  : Mã chức năng mục tiêu (FR-01 | FR-08 | FR-12)
    student_id         : MSSV bắt buộc gắn vào header X-Student-Id ("23120319")
OUTPUT:
    excel_file         : Bảng Test Cases (.xlsx) kèm trạng thái Audit
    postman_collection : Bộ sưu tập Postman (.json) + Env (.json) tích hợp X-Student-Id
    newman_report      : Báo cáo thực thi HTML trên localhost:3000 & Bug Reports / GitHub Issues
    cicd_report        : Báo cáo & Logs chạy GitHub Actions CI/CD (2 commits: PASS / FAIL)

BEGIN
    // === STAGE 1: SPEC PARSING ===
    raw_spec <- READ_FILE(api_spec_path)
    endpoints <- PARSE_ENDPOINTS(raw_spec, target_feature_id)
    // Trích xuất: method, path, body_schema, auth_required, roles, state_rules, security_rules

    raw_test_cases <- EMPTY_LIST

    // === STAGE 2: 4-DIMENSION DISCIPLINED AI GENERATION (No single generic prompt) ===
    FOR EACH ep IN endpoints DO
        // Nhánh 1: Domain Partitioning (EP & BVA cho từng trường)
        tc_domain <- LLM_GENERATE(
            prompt_template = "DOMAIN_PARTITIONING",
            context         = ep.body_schema,
            rules           = ["valid", "empty/null", "format_invalid", "min_max_boundary"]
        )

        // Nhánh 2: State Transitions (FR-10 Order State Machine & Cancel Rules)
        IF ep.has_state_machine THEN
            tc_state <- LLM_GENERATE(
                prompt_template = "STATE_TRANSITION",
                context         = ep.state_rules, // pending -> confirmed -> shipping -> delivered / canceled
                rules           = ["valid_transitions", "illegal_jumps", "cancel_after_shipping"]
            )
        ELSE
            tc_state <- EMPTY_LIST
        END IF

        // Nhánh 3: Security Testing (SEC-01..SEC-07)
        tc_security <- LLM_GENERATE(
            prompt_template = "SECURITY_MATRIX",
            context         = {ep, roles: ["guest", "user", "admin"]},
            rules           = ["SQL_Injection", "IDOR", "Role_Escalation", "Price_Tampering"]
        )

        // Nhánh 4: Schema Validation (Response shape, keys, types, status codes)
        tc_schema <- LLM_GENERATE(
            prompt_template = "SCHEMA_VALIDATION",
            context         = ep.response_schema
        )

        APPEND(raw_test_cases, tc_domain + tc_state + tc_security + tc_schema)
    END FOR

    // === STAGE 3: RULE-BASED VALIDATOR & DEDUPLICATOR ===
    normalized_cases <- DEDUPLICATE(raw_test_cases, key = [method, path, payload, expected_status])
    FOR EACH tc IN normalized_cases DO
        ASSERT HAS_REQUIRED_FIELDS(tc, ["tc_id", "category", "method", "url", "expected_status", "assertions"])
        INJECT_HEADER(tc, "X-Student-Id", student_id)
    END FOR
    RUN_QUALITY_GATE("validate_api_suite.mjs", normalized_cases)

    // === STAGE 4: HUMAN-IN-THE-LOOP AUDIT & EXTENSION ===
    // Stage 4a: Human Audit (Đối chiếu với api_specification.md)
    audited_cases <- EMPTY_LIST
    FOR EACH tc IN normalized_cases DO
        verdict <- HUMAN_REVIEW(tc, actual_spec = raw_spec) // VALID | INVALID | INCOMPLETE
        IF verdict == "INVALID" OR verdict == "INCOMPLETE" THEN
            tc <- HUMAN_FIX_AND_REFINE(tc)
        END IF
        tc.audit_label <- verdict
        APPEND(audited_cases, tc)
    END FOR

    // Stage 4b: Human Extend (>= 5 TCs bổ sung Security & State Transitions AI sót)
    manual_cases <- HUMAN_EXTEND_CASES(endpoints, min_count = 5)
    final_cases  <- audited_cases + manual_cases

    // === STAGE 5: EXPORT & EXECUTION ===
    excel_file         <- EXPORT_TO_EXCEL(final_cases)
    postman_collection <- BUILD_POSTMAN_COLLECTION(final_cases, pre_request_student_id = student_id)

    // Nhánh thực thi 1: Local Newman CLI
    newman_report, bug_issues <- RUN_NEWMAN_LOCAL(postman_collection, base_url = "http://localhost:3000")

    // Nhánh thực thi 2: CI/CD GitHub Actions + Newman (2 commits: PASS / FAIL)
    cicd_report <- RUN_CICD_GITHUB_ACTIONS(postman_collection, commits = ["ALL_PASS", "ONE_FAIL"])

    RETURN { excel_file, postman_collection, newman_report, bug_issues, cicd_report }
END
```

---

## Phần 7: Báo Cáo Kiểm Toán AI & Phê Bình AI (Phụ Lục A & B)

- **Báo cáo Kiểm toán AI chi tiết:** Xem [`[AI-02] - FIT@HCMUS - AI Audit Report_Vn.md`](<%5BAI-02%5D%20-%20FIT@HCMUS%20-%20AI%20Audit%20Report_Vn.md>).
- **Tổng kết Audit:** `2` `VALID`, `0` `INVALID`, `5` `INCOMPLETE` ở mức Artifact; ở mức Test Case AI (`108` TCs): **`89` `VALID` (`82.4%`)**, **`13` `INVALID` (`12.0%`)**, **`6` `INCOMPLETE` (`5.6%`)**.

### Phụ lục B — Phê bình AI (264 từ, chuẩn 200–300 từ)

Trong đồ án HW06 về kiểm thử API hệ thống EShop với Postman và Newman, việc ứng dụng AI từng bước giúp tăng tốc đáng kể khâu bóc tách đặc tả và sinh 108 test cases phủ đều 4 khía cạnh Domain, State, Security và Schema. Tuy nhiên, quá trình thẩm định thực tế đã bộc lộ ba nhóm sai sót đặc trưng khiến người kiểm thử không thể dùng trực tiếp đầu ra thô.

Thứ nhất, AI suy diễn theo thói quen REST thông thường và ảo giác trường không có trong `api_specification.md`: tự thêm `confirmPassword` vào `/api/register`, kỳ vọng `201` thay vì `200`, bịa mảng `items[]` ở `/api/checkout`, bịa `GET /api/admin/dashboard` và tự gắn tiền tố `/api/admin/` cho 9 ca kiểm thử `/api/products`, `/api/categories` và `/api/coupons` gây lỗi `404` giả. Thứ hai, AI thiếu tư duy ngữ cảnh đa bước có trạng thái (*stateful*), như bỏ qua bước tạo đơn trước khi hủy hoặc không lưu lại `orderId` mới khiến ca chuyển trạng thái ở `FR-12` xung đột dữ liệu. Thứ ba, về bảo mật và máy trạng thái, AI bỏ sót các ca kiểm chứng chéo tinh vi như lỗ hổng `canceled -> delivered` trên `server.js`, trùng email khác chữ hoa/thường hay JWT `alg=none`.

Nguyên nhân cốt lõi là AI dự đoán theo xác suất văn bản thay vì chạy thật lên backend SUT. Nguyên tắc cộng tác tôi rút ra là dùng AI như trợ lý tăng tốc, đồng thời luôn kiểm chứng qua cổng tự động, chạy thật bằng Newman và tự bổ sung các ca bảo mật biên.

### Cam Đoan Liêm Chính Học Thuật (Mandatory Disclosure)

> *"I use AI tools for the following tasks: drafting the HW06 plan, scaffolding the `api-testing-generator` Agent Skill, generating initial domain/state/security/schema test cases for FR-01, FR-08, and FR-12, exporting Excel audit sheets, and drafting markdown reports. I manually designed and drew the generator architecture diagram (`api-test-generator.png`), audited all 108 AI-generated cases (fixing 19 invalid/incomplete cases including 10 incorrect `/api/admin/*` path assumptions), added 15 extended test cases, executed all 123 requests via Postman and Newman against `http://localhost:3000` with `X-Student-Id: 23120319`, logged 3 new GitHub Issues (`#129`–`#131`), and ran both PASS (`79a8f51`) and FAIL (`32048a4`) GitHub Actions CI/CD pipelines. I confirm no test execution outputs or logs were fabricated."*
