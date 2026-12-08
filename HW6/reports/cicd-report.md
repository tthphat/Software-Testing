# Báo Cáo Tích Hợp CI/CD (GitHub Actions + Newman) — HW06

**Sinh viên:** TRƯƠNG THÀNH PHÁT — **MSSV:** `23120319` (`23120319@student.hcmus.edu.vn`)
**Repository:** [https://github.com/tthphat/Software-Testing](https://github.com/tthphat/Software-Testing) *(Nhánh `HW6`)*
**Workflow File:** [`.github/workflows/hw06-api-ci.yml`](../../.github/workflows/hw06-api-ci.yml)

---

## 1. Cấu Hình Pipeline CI/CD

Pipeline tự động kiểm thử hồi quy API cho EShop SUT bằng **Newman CLI** trên hạ tầng **GitHub Actions (`ubuntu-latest`)**:

- **Trigger (`on:`):** Kích hoạt tự động mỗi khi `push` hoặc `pull_request` lên nhánh `HW6` / `main` (hỗ trợ chạy tay qua `workflow_dispatch`).
- **Quy trình 7 bước trên Runner:**
  1. `actions/checkout@v4` & `actions/setup-node@v4` (Node.js 20).
  2. Cài đặt dependency backend `eshop-sut/backend` (`npm install --prefix eshop-sut/backend`).
  3. Cài đặt công cụ chạy test toàn cục: `npm install -g newman newman-reporter-htmlextra`.
  4. Khởi chạy EShop backend (`node eshop-sut/backend/server.js`) dưới nền và thăm dò `http://localhost:3000/api/products` tới khi nhận `HTTP 200` (tối đa 30 giây).
  5. **CI Regression Gate:** Chạy `newman run HW6/postman/EShop_HW06_CI_Collection.json -e HW6/postman/EShop_Local.postman_environment.json -r cli,htmlextra --reporter-htmlextra-export HW6/newman/ci-gate-report.html`.
     - Mọi request đều tự động gắn header `X-Student-Id: 23120319` qua Pre-request Script.
     - Toàn bộ test đạt $\rightarrow$ `exit code 0` (**PASS ✅**); có $\ge 1$ assertion fail $\rightarrow$ `exit code 1` (**FAIL ❌**).
  6. **Upload Artifact (`if: always()`):** Xuất và lưu giữ tệp `ci-gate-report.html` làm bằng chứng kiểm toán cho cả lần chạy đạt lẫn lỗi.

### Thiết kế Suite cho CI Gate (`EShop_HW06_CI_Collection.json`)

Vì quy tắc **SUT Immutability** không cho phép sửa mã nguồn `eshop-sut/backend` để vá 55 ca lỗi đã báo cáo thành GitHub Issues (`#1`–`#131`), nếu chạy trực tiếp bộ 123 test săn bug thì mọi build CI đều sẽ đỏ. Do đó pipeline sử dụng [`EShop_HW06_CI_Collection.json`](../postman/EShop_HW06_CI_Collection.json) (**68 requests / 161 assertions**, lọc từ chính bộ test gốc bao phủ đủ `FR-01` (`17`), `FR-08` (`29`), `FR-12` (`22`)) làm **Baseline Regression Gate**.

---

## 2. Minh Chứng 2 Sample Commits (PASS vs. 1 Test FAIL)

| Kịch bản CI                                   | Mã Commit & Liên kết                                                                                                                                                                    | GitHub Actions Run                                                                      | Thời gian | Kết quả thực thi                                                                                                                                                                                                                                       |
| :---------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :-------------------------------------------------------------------------------------- | :--------: | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Sample Commit 1 (ALL PASS ✅)**         | [`79a8f51`](https://github.com/tthphat/Software-Testing/commit/79a8f51523d9bf9a3d0bc9a7490e6575767c5e66) — *ci(hw06): add GitHub Actions Newman CI pipeline (all 68 tests passing)*    | [Run #47673610066](https://github.com/tthphat/Software-Testing/actions/runs/47673610066) |  `28s`  | **Success ✅** (`68` requests, `161` assertions, `0` failed, `1` artifact HTML)                                                                                                                                                             |
| **Sample Commit 2 (ONE TEST FAILING ❌)** | [`32048a4`](https://github.com/tthphat/Software-Testing/commit/32048a4cc01f17ead275c648e1562c61e16af5a1) — *ci(hw06): add RBAC regression check causing 1 test failure in CI pipeline* | [Run #47674208973](https://github.com/tthphat/Software-Testing/actions/runs/47674208973) |  `27s`  | **Failure ❌ (`exit code 1`)**: Bổ sung đúng **1** kiểm tra hồi quy `TC-FR12-CI-FAIL-DEMO` (*User thường gọi `GET /api/admin/users` phải trả `403`, thực tế SUT trả `200`*), khiến pipeline chặn build kịp thời. |

### Ảnh chụp GitHub Actions Run 1 — ALL PASS ✅

![CI Run All Passing](../evidences/cicd/ci-pass.png)

### Ảnh chụp GitHub Actions Run 2 — ONE TEST FAILING ❌

![CI Run One Test Failing](../evidences/cicd/ci-fail.png)

---

## 3. Khôi phục Trạng thái Pipeline

Sau khi hoàn tất kiểm chứng Sample Commit 2 (`32048a4`), test demo `TC-FR12-CI-FAIL-DEMO` đã được gỡ khỏi `EShop_HW06_CI_Collection.json` (khôi phục về `68` requests xanh) để nhánh `HW6` giữ trạng thái **PASS ✅**.
