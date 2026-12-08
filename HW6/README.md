# HW06 — API Testing with Postman, Newman & CI/CD on EShop SUT

---

## Thông tin Sinh viên & Liên kết Nộp bài

| Mục | Nội dung chi tiết |
| :--- | :--- |
| **Họ và tên sinh viên** | **TRƯƠNG THÀNH PHÁT** |
| **Mã số sinh viên (MSSV)** | **23120319** |
| **Lớp / Môn học** | Kiểm thử phần mềm — CQ2023/3 \| CS423 / CSC13003 (FIT@HCMUS) |
| **Header định danh bắt buộc (§11)** | `X-Student-Id: 23120319` |
| **GitHub Repo cá nhân (chứa HW & CI/CD)** | [https://github.com/tthphat/Software-Testing](https://github.com/tthphat/Software-Testing) *(Nhánh `HW6`)* |
| **GitHub Repo nhóm (chứa Issues)** | [https://github.com/tthphat/eshop-sut/issues](https://github.com/tthphat/eshop-sut/issues) |
| **SUT Repository gốc** | [https://github.com/ttbhanh/eshop-sut](https://github.com/ttbhanh/eshop-sut) *(Giữ nguyên 100% bất biến)* |
| **CI/CD Actions PASS / FAIL (§6)** | [Run PASS (`79a8f51`)](https://github.com/tthphat/Software-Testing/actions/runs/47673610066) \| [Run FAIL (`32048a4`)](https://github.com/tthphat/Software-Testing/actions/runs/47674208973) |
| **Video Demo Agent Skill (Unlisted — §7)** | [https://youtu.be/jbi1EZjffXQ](https://youtu.be/jbi1EZjffXQ) |

---

## 1. Bảng Tự Đánh Giá Kết Quả (Self-Assessment Rubric — §15)

| STT | Tiêu chí (Criteria) | Thang điểm | Điểm tự chấm | Minh chứng thực hiện |
| :---: | :--- | :---: | :---: | :--- |
| **1** | **API 1 — FR-01 (Pool A: `POST /api/register`)** *(generate + audit + extend + execute + bugs)* | 30 | **30** | [`fr01_cases.json`](test-cases/fr01_cases.json) (`36` AI + `5` Extended = `41`), Audit Excel, Newman HTML, Issue [#131](https://github.com/tthphat/eshop-sut/issues/131) & [#1`–`#5](https://github.com/tthphat/eshop-sut/issues/1) |
| **2** | **API 2 — FR-08 (Pool B: `POST /api/checkout` & `FR-10` States)** *(generate + audit + extend + execute + bugs)* | 30 | **30** | [`fr08_cases.json`](test-cases/fr08_cases.json) (`36` AI + `5` Extended = `41`), Audit Excel, Newman HTML, Issue [#129](https://github.com/tthphat/eshop-sut/issues/129) (`canceled->delivered`), [#10`–`#12, #123`–`#124](https://github.com/tthphat/eshop-sut/issues/124) |
| **3** | **API 3 — FR-12 (Pool C: `/api/admin/*` RBAC)** *(generate + audit + extend + execute + bugs)* | 30 | **30** | [`fr12_cases.json`](test-cases/fr12_cases.json) (`36` AI + `5` Extended = `41`), Audit Excel sửa 10 path `/api/admin/*`, Newman HTML, Issue [#130](https://github.com/tthphat/eshop-sut/issues/130) & [#17`–`#18, #118](https://github.com/tthphat/eshop-sut/issues/118) |
| **4** | **Agent Skills (AI-driven API Test Generator — G9.5)** | 10 | **10** | Sơ đồ tự vẽ [`api-test-generator.png`](diagrams/api-test-generator.png) + [`api-test-generator-pseudocode.md`](diagrams/api-test-generator-pseudocode.md) + Skill `api-testing-generator` (`validate_api_suite.mjs` PASSED `0` errors) + [Video Demo](https://youtu.be/jbi1EZjffXQ) |
| | **Tổng cộng** | **100** | **100** | **Đạt đầy đủ 3 API, Postman features, Newman HTML, CI/CD 2 commits PASS/FAIL, Bug Reports & AI Audit/Critique.** |

---

## 2. Báo Cáo Tóm Tắt Kiểm Thử (Test Summary Report — §14)

| Chỉ số | Giá trị thực nghiệm |
| :--- | :--- |
| **Số lượng API được kiểm thử** | **3 API** từ 3 Pool (`FR-01`, `FR-08` + `FR-10`, `FR-12`) |
| **Test cases do AI sinh (Generated)** | **`108`** test cases (`36`/API) — Audit: `89 VALID`, `13 INVALID`, `6 INCOMPLETE` |
| **Test cases tự bổ sung (Added)** | **`15`** test cases (`5`/API: `TC-FR01-EXT-01..05`, `TC-FR08-EXT-01..05`, `TC-FR12-EXT-01..05`) |
| **Tổng Test cases thực thi (Executed)** | **`123`** requests (`273` assertions trong [`newman-report.html`](newman/newman-report.html)) |
| **Passed** | **`68`** requests Pass toàn bộ (**`216`** assertions Passed, `0` skipped) |
| **Failed** | **`55`** requests Fail (**`57`** assertions Failed — toàn bộ do khiếm khuyết thật của SUT, `0` lỗi 404 sai đường dẫn) |
| **Số lượng Lỗi phát hiện (Bugs)** | **`13`** nhóm lỗi xác nhận: **`3` lỗi MỚI hoàn toàn** ([`#129`](https://github.com/tthphat/eshop-sut/issues/129), [`#130`](https://github.com/tthphat/eshop-sut/issues/130), [`#131`](https://github.com/tthphat/eshop-sut/issues/131)) + **`10` nhóm lỗi trùng từ HW02–HW04** (`#1`–`#5`, `#10`–`#12`, `#17`, `#18`, `#35`, `#45`, `#115`–`#118`, `#123`–`#124`) |
| **CI/CD Pipeline (GitHub Actions)** | Baseline CI Gate (`68` requests / `161` assertions): [Run PASS (`79a8f51`)](https://github.com/tthphat/Software-Testing/actions/runs/47673610066) & [Run FAIL (`32048a4`)](https://github.com/tthphat/Software-Testing/actions/runs/47674208973) |

---

## 3. Cấu Trúc Thư Mục Bài Nộp (`23120319_HW06_AI_API_100.zip`)

```text
23120319_HW06_AI_API_100/
├── .agents/skills/api-testing-generator/           # Custom Agent Skill chuẩn HW06
│   ├── SKILL.md
│   ├── scripts/ (build_postman_collection.mjs, validate_api_suite.mjs)
│   └── templates/ (prompt-templates.md, postman-env.template.json)
├── .github/workflows/hw06-api-ci.yml               # GitHub Actions CI/CD Workflow
├── diagrams/
│   ├── api-test-generator.png                      # Sơ đồ kiến trúc TỰ VẼ trên Draw.io (§7 & §11)
│   ├── api-test-generator.drawio.xml
│   └── api-test-generator-pseudocode.md            # Mã giả thuật toán 5 Stage
├── evidences/
│   ├── cicd/ (ci-pass.png, ci-fail.png)            # Ảnh chụp GitHub Actions PASS & FAIL
│   ├── github-issues/                              # Ảnh chụp 3 GitHub Issues mới (#129-#131)
│   ├── reused-issues/                              # Ảnh đối chiếu 10 nhóm lỗi từ HW02
│   └── screenshots/ (01..06 Postman Console X-Student-Id, Folders, CSV, Mock, Monitor)
├── issues/                                         # Hồ sơ chi tiết 3 lỗi mới (#129, #130, #131)
│   ├── BUG-API-01-canceled-to-delivered-transition.md
│   ├── BUG-API-02-admin-delete-user-validation.md
│   └── BUG-API-03-stored-xss-register-checkout.md
├── newman/
│   └── newman-report.html                          # Báo cáo Newman HTML đầy đủ (localhost:3000)
├── openapi/
│   └── eshop-openapi.yaml                          # Đặc tả OpenAPI 3.0.3 chuyển đổi từ api_specification.md
├── postman/
│   ├── EShop_HW06_Collection.json                  # Bộ 123 requests (Pre-request X-Student-Id)
│   ├── EShop_HW06_CI_Collection.json               # Bộ 68 requests CI Regression Gate
│   ├── EShop_Local.postman_environment.json
│   ├── EShop_Mock_Monitor_Collection.json
│   ├── EShop_Mock_Environment.json
│   └── fr01_datadriven.csv
├── reports/
│   ├── 23120319_HW06_Main_Report.md / .pdf         # Báo cáo chính (kèm API report, CI/CD, Skill & Critique)
│   ├── [AI-02] - FIT@HCMUS - AI Audit Report_Vn.md / .pdf
│   ├── [AI-03] - FIT@HCMUS - AI Disclosure Form_Vn.md / .pdf
│   ├── [AI-05] - FIT@HCMUS - AI Privacy Checklist_Vn.md / .pdf
│   ├── appendix-B-ai-critique.md / .pdf            # AI Critique (264 từ, chuẩn 200-300 từ)
│   ├── bugs-summary.md                             # Bảng tổng kết bug mới & trùng lặp
│   └── cicd-report.md                              # Báo cáo tích hợp CI/CD & 2 sample commits
├── requirements/
│   ├── 2026.HW06.API Testing_En.pdf / _Vi.md
│   └── plan.md
├── test-cases/
│   ├── HW06_API_TestCases_Audit.xlsx               # Excel 4 sheets (Dropdowns, Correction, 2 Biểu đồ)
│   ├── fr01_cases.json / fr08_cases.json / fr12_cases.json
├── git-commit-log.txt                              # Nhật ký các bước commit trên nhánh HW6
└── README.md                                       # Tài liệu tổng quan & hướng dẫn chạy lại
```

---

## 4. Hướng Dẫn Chạy Lại Nhanh (Quick Verification)

1. **Terminal 1 — Khởi động EShop SUT Backend (Port `3000`):**
   ```powershell
   cd eshop-sut/backend
   node server.js
   ```
2. **Terminal 2 — Kiểm duyệt Quality Gate & Chạy Newman (Port `3000`):**
   ```powershell
   # Kiểm duyệt bộ test cases & Postman Collection
   node .agents/skills/api-testing-generator/scripts/validate_api_suite.mjs --cases HW6/test-cases --collection HW6/postman/EShop_HW06_Collection.json

   # Chạy toàn bộ 123 test cases (xuất HTML report)
   newman run HW6/postman/EShop_HW06_Collection.json -e HW6/postman/EShop_Local.postman_environment.json -r "cli,htmlextra" --reporter-htmlextra-export HW6/newman/newman-report.html

   # Hoặc chạy bộ CI Regression Gate (68 requests xanh 100%)
   newman run HW6/postman/EShop_HW06_CI_Collection.json -e HW6/postman/EShop_Local.postman_environment.json
   ```

