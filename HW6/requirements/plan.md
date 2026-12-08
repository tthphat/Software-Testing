# Kế Hoạch Thực Thi HW06 — API Testing (EShop SUT)

**Sinh viên:** TRƯƠNG THÀNH PHÁT — **MSSV:** `23120319` (`23120319@student.hcmus.edu.vn`)
**Môn học:** CS423 / CSC13003 — Kiểm thử phần mềm (FIT@HCMUS)
**Hệ thống mục tiêu (SUT):** EShop Backend REST API (`http://localhost:3000`, Repo gốc: `https://github.com/ttbhanh/eshop-sut`)
**Đặc tả tham chiếu:** [`eshop-sut/api_specification.md`](https://github.com/ttbhanh/eshop-sut/blob/main/api_specification.md)

---

## 1. Phạm Vi & Lựa Chọn 3 API (Mỗi Pool 1 API, Không Trùng Nhóm)

|       Pool       |     Mã FR     | Tên tính năng                                 | Endpoint chính & Nhóm kiểm thử trọng tâm                                                                                                                                                                                             |    Điểm    |
| :--------------: | :-------------: | :----------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :-----------: |
| **Pool A** | **FR-01** | Account Registration                             | `POST /api/register` (Domain partitions: `name`, `email`, `password`; Duplicate email; SQLi; Schema validation)                                                                                                                    | **30** |
| **Pool B** | **FR-08** | Checkout *(kèm State Transitions FR-10)*      | `POST /api/checkout` + kiểm tra trạng thái đơn (`GET /api/orders/:id`, `PUT /api/orders/:id/cancel`, `PUT /api/admin/orders/:id/status`: `pending -> confirmed -> shipping -> delivered / canceled`, price tampering, IDOR) | **30** |
| **Pool C** | **FR-12** | Access Control (Web Admin)                       | Nhóm API Admin: `GET /api/admin/users`, `DELETE /api/admin/users/:id`, `GET /api/admin/orders`, `PUT /api/admin/orders/:id/status` (RBAC, Missing/Invalid JWT, Role Escalation `user` vs `admin`, IDOR)                       | **30** |
|  **G9.5**  |       —       | **Agent Skill (AI-driven Test Generator)** | Sơ đồ tự vẽ + Pseudocode + Reusable Skill + Video YouTube demo                                                                                                                                                                        | **10** |
|                  |                | **Tổng cộng**                            |                                                                                                                                                                                                                                            | **100** |

---

## 2. Lộ Trình Thực Hiện Theo Giai Đoạn

### Giai đoạn 1: Chuẩn bị Môi trường & Phân tích Đặc tả

1. Đọc kỹ `eshop-sut/api_specification.md` và đối chiếu `eshop-sut/backend/server.js` + `database.js` (chỉ đọc để audit/tìm root cause bug, **tuyệt đối không sửa code SUT**).
2. Cài đặt và kiểm tra bộ công cụ local: `node` (`eshop-sut/backend`), **Postman**, **Newman** (`npm install -g newman newman-reporter-htmlextra`).
3. Khởi động SUT tại `http://localhost:3000` và kiểm tra health/seed data (`admin@eshop.com`, `test@eshop.com`).

### Giai đoạn 2: Thiết kế AI-driven API Test Generator (G9.5 Create — 10đ)

1. **Tự thiết kế & Tự vẽ sơ đồ kiến trúc (KHÔNG dùng AI vẽ trực tiếp — §7 & §11):**
   - Sinh viên tự thiết kế luồng xử lý từ `api_specification.md` $\rightarrow$ phân tích tham số/ràng buộc/state/security $\rightarrow$ sinh Test Case JSON/Excel + Postman Collection.
   - Vẽ bằng Draw.io / Excalidraw / tay và xuất PNG (`HW6/diagrams/api-test-generator.png`).
2. **Viết Pseudocode** (`HW6/diagrams/api-test-generator-pseudocode.md`).
3. **Đóng gói Reusable Agent Skill** tại `.agents/skills/api-testing-generator/` (đồng bộ `.claude/skills/`) gồm `SKILL.md`, script hỗ trợ/validate, template Postman.
4. **Quay Video YouTube Demo (Unlisted)** trình diễn Agent Skill tự động sinh bộ test case cho 1 API.

### Giai đoạn 3: Triển khai Pipeline 5 Bước cho Từng API (`FR-01` $\rightarrow$ `FR-08` $\rightarrow$ `FR-12`)

Thực hiện tuần tự cho **từng API** và **tạo Git commit riêng cho từng bước** (§12):

1. **Bước 3.1 — Generate with AI (Mục tiêu $\ge 35$ test cases / API):**
   - Dẫn dắt AI theo từng bước rõ ràng (không dùng 1 prompt chung chung):
     - *Prompt 1:* Domain Partitions (EP/BVA) cho mọi tham số input.
     - *Prompt 2:* State Transitions (luồng đơn hàng `FR-10`, quy tắc hủy đơn, chuyển trạng thái hợp lệ/bất hợp lệ).
     - *Prompt 3:* Security Testing (`SEC-01`–`SEC-07`: SQL Injection, IDOR, Broken Access Control / Role Escalation, Mass Assignment / Price Tampering).
     - *Prompt 4:* Schema Validation (status code, JSON keys, kiểu dữ liệu khớp `api_specification.md`).
   - Lưu prompt & output AI vào `[AI-02] - AI Audit Report`.
2. **Bước 3.2 — Audit (Human Review):**
   - Đánh giá từng test case do AI sinh, gắn nhãn **`VALID` / `INVALID` / `INCOMPLETE`** kèm lý do kỹ thuật và sửa lại các test case sai/thiếu.
3. **Bước 3.3 — Extend ($\ge 5$ test cases tự bổ sung / API):**
   - Tự thiết kế thêm ít nhất 5 test case nâng cao (trọng tâm Security & State Transitions) mà AI bỏ sót.
   - Giải thích rõ *vì sao AI bỏ sót* (do thiếu ngữ cảnh code thực tế, thiên lệch prompt hay giới hạn mô hình).
   - Tổng hợp toàn bộ test cases vào file **Excel (`.xlsx`)** kèm bảng thống kê (Generated / Valid / Invalid / Incomplete / Added).
4. **Bước 3.4 — Execute với Postman + Newman:**
   - Tạo **Postman Workspace**, **Collection** (chia thư mục theo `FR-01`, `FR-08`, `FR-12`), **Environment** (`baseUrl = http://localhost:3000`, `studentId = 23120319`, `userToken`, `adminToken`, `orderId`).
   - Viết **Pre-request Script** tự động gắn header `X-Student-Id: 23120319` cho mọi request và `console.log` ra Postman Console (**chụp ảnh màn hình làm bằng chứng §11**).
   - Tận dụng đa dạng tính năng Postman để ghi vào báo cáo: **Data-driven Collection Runner** (file CSV/JSON), **Postman Tests/Assertions** (status, schema `tv4`/`ajv`, response time), **Mock Server**, **Monitor** (nếu có).
   - Xuất Collection (`.json`) & chạy **Newman** trên `localhost:3000` xuất báo cáo **HTML (`htmlextra`)** + chụp ảnh terminal Newman.
5. **Bước 3.5 — Report Bugs:**
   - Triaging các test case `FAIL` để lọc ra **lỗi thật (Genuine Bugs)** của SUT (ví dụ: `POST /api/register` cho trùng email / crash 500, `POST /api/checkout` cho sửa `total_amount` âm / không xóa giỏ hàng, `GET /api/admin/users` lỗ hổng Broken Access Control, `PUT /api/orders/:id/cancel` cho hủy khi đang `shipping`...).
   - Báo cáo chi tiết vào Markdown (`HW6/reports/bugs-summary.md`, `HW6/issues/*.md`) và tạo **GitHub Issues** trên `tthphat/eshop-sut` kèm screenshot đính kèm.

### Giai đoạn 4: Tích hợp CI/CD (GitHub Actions + Newman)

1. Thiết lập workflow GitHub Actions (`.github/workflows/hw06-api-testing.yml`) tự động khởi động `eshop-sut/backend`, chờ port `3000` sẵn sàng, rồi chạy `newman run` toàn bộ Collection và upload HTML report artifact.
2. Thực hiện **2 sample commits** bắt buộc theo §6:
   - **Commit PASS:** Toàn bộ API test cases (theo baseline mong đợi của pipeline) đều **PASS** (xanh).
   - **Commit FAIL:** Cố tình tạo thay đổi/test case có **1 test FAIL** để minh họa CI bắt lỗi (đỏ).
3. Chụp ảnh GitHub Actions runs + gắn link vào báo cáo ngắn **CI/CD Report** (`HW6/reports/cicd-report.md`).

### Giai đoạn 5: Hoàn thiện Tài liệu AI, Báo cáo Tổng hợp & Đóng gói Nộp bài

1. **Main Report (`23120319_HW06_Main_Report.md` + `.pdf`):** Tổng hợp quy trình 3 API, bảng Postman features sử dụng, kết quả Newman, Bug summary, CI/CD report, sơ đồ & pseudocode Agent Skill.
2. **AI Audit Report (`[AI-02]` MD + PDF):** Ghi đầy đủ nhật ký prompt + output AI, tỷ lệ `VALID / INVALID / INCOMPLETE`.
3. **AI Critique (200–300 từ):** Trả lời 3 câu hỏi bắt buộc (AI sai/thiếu ở đâu? Vì sao AI không bắt được lỗi? Nguyên tắc cộng tác rút ra?).
4. **`README.md`:** Chứa bảng tự chấm điểm (§15 — 100 điểm) và Test Summary Report (số API, số TC generated/added/executed/passed/failed, số bug, link GitHub, link video).
5. **`git-commit-log.txt`:** Xuất log sau khi hoàn tất toàn bộ commit từng bước.
6. Nén thư mục chuẩn tên **`23120319_HW06_AI_API_<SelfAssessedGrade>.zip`** và nộp lên Moodle.

---

## 3. Mục Chú Ý — Các Quy Tắc Bắt Buộc Phải Tuân Thủ

> [!IMPORTANT]
> 1. **SUT Immutability (Không sửa `eshop-sut/`):** Chỉ chạy và đọc mã nguồn `eshop-sut/` để đối chiếu lỗi; tuyệt đối không sửa code SUT trên nhánh nộp bài (nếu test CI/CD cần chạy trên repo, giữ nguyên SUT gốc hoặc tách riêng đúng phạm vi không gian lận).
> 2. **Không dùng 1 prompt chung chung (§2):** Phải dẫn dắt AI từng bước theo kỹ thuật kiểm thử (Domain $\rightarrow$ State $\rightarrow$ Security $\rightarrow$ Schema), audit từng test case và tự mở rộng $\ge 5$ test cases/API.
> 3. **Anti-AI-Cheat Constraints (§11):**
>    - Mọi request trong Postman/Newman **bắt buộc** có header `X-Student-Id: 23120319` + ảnh chụp Postman Console.
>    - Newman report phải chạy trên hostname thật **`localhost` / `127.0.0.1`**.
>    - Sơ đồ AI Test Generator **bắt buộc tự vẽ**, không dùng AI sinh trực tiếp sơ đồ.
> 4. **Git Commit từng bước (§12):** Mỗi bước (*Generate, Audit, Extend, Execute* cho từng API) đều phải có commit rõ ràng để xuất `git-commit-log.txt`.
> 5. **Đếm từ AI Critique (§10):** Phải nằm chặt trong khoảng **200–300 từ**.
> 6. **Tính nguyên bản (§17):** Không sao chép prompt hay bài làm; thiếu bất kỳ tài liệu bắt buộc nào trong `.zip` sẽ bị **0 điểm**.
