# Báo cáo Tổng kết Khiếm khuyết SUT (Bugs Summary Report) – HW06

Báo cáo tổng kết các khiếm khuyết phần mềm và lỗ hổng bảo mật được phát hiện thông qua kiểm thử API tự động với **Postman + Newman CLI** (`123` test cases trên **FR-01**, **FR-08**, **FR-12**) trên hệ thống **EShop SUT**.

---

## 1. Thông tin Chung

| Mục                                       | Nội dung chi tiết                                                                       |
| :----------------------------------------- | :---------------------------------------------------------------------------------------- |
| **Sinh viên thực hiện**           | **TRƯƠNG THÀNH PHÁT** – MSSV: **23120319** – Lớp: **CQ2023/3**   |
| **Email học thuật / Header**       | `23120319@student.hcmus.edu.vn` / `X-Student-Id: 23120319`                            |
| **Môn học**                        | CS423 / CSC13003 – Kiểm thử phần mềm (FIT@HCMUS)                                     |
| **Bộ công cụ thực thi**          | Postman + Newman (`newman-reporter-htmlextra`), `http://localhost:3000`               |
| **Hệ thống kiểm thử (SUT)**      | EShop Backend (`https://github.com/ttbhanh/eshop-sut`)                                  |
| **GitHub Issues Repository (Nhóm)** | [https://github.com/tthphat/eshop-sut/issues](https://github.com/tthphat/eshop-sut/issues) |
| **Ngày lập báo cáo**             | 06/12/2026                                                                                |

---

## 2. Phân Loại Kết Quả Triage Từ Newman

Khi đối chiếu các lỗi phát hiện ở HW06 với lịch sử issues từ **HW02, HW03, HW04, HW05** trên `tthphat/eshop-sut` (`#1`–`#128`):

- **3 lỗi MỚI hoàn toàn** chưa từng được log issue ở các bài trước (`BUG-API-01`, `BUG-API-02`, `BUG-API-03`).
- **10 nhóm lỗi TRÙNG** với các GitHub Issues đã mở ở HW02–HW04 $\rightarrow$ **không tạo lại issue trùng**, dẫn chiếu trực tiếp tới `#Issue` gốc kèm ảnh minh chứng copy vào [`../evidences/reused-issues/`](../evidences/reused-issues/).

```mermaid
pie title Phân bổ 13 Nhóm Lỗi SUT Xác Nhận Tại HW06
    "Lỗi mới phát hiện tại HW06 (BUG-API-01..03)" : 3
    "Lỗi trùng lặp đã có GitHub Issues (HW02-HW04)" : 10
```

---

## 3. Các Lỗi MỚI Phát Hiện Tại HW06 (Tạo GitHub Issues Mới)

| STT | Mã Bug | Tính năng | Test Case phát hiện | Tên lỗi & Mô tả khiếm khuyết | Mức độ | Tài liệu chi tiết | GitHub Issue | Ảnh minh chứng |
|:---:|:---|:---|:---|:---|:---:|:---|:---:|:---:|
|  1  | **BUG-API-01** | FR-08 / FR-10 | `TC-FR08-EXT-02` *(Human Extended)* | `PUT /api/admin/orders/:id/status` cho phép chuyển trực tiếp đơn hàng đã hủy (`canceled`) sang đã giao (`delivered`) tại `server.js:L550-L551`  | **Critical** | [BUG-API-01](../issues/BUG-API-01-canceled-to-delivered-transition.md) | [#129](https://github.com/tthphat/eshop-sut/issues/129) | [issue-129.png](../evidences/github-issues/BUG-API-01-issue-129.png) |
|  2  | **BUG-API-02** | FR-12         | `TC-FR12-09`, `TC-FR12-15`          | `DELETE /api/admin/users/:id` trả `HTTP 200 OK` cho ID không tồn tại (`999999`) và cho phép Admin tự xóa tài khoản chính mình (`id = 1`)         |   **High**   | [BUG-API-02](../issues/BUG-API-02-admin-delete-user-validation.md)     | [#130](https://github.com/tthphat/eshop-sut/issues/130) | [issue-130.png](../evidences/github-issues/BUG-API-02-issue-130.png) |
|  3  | **BUG-API-03** | FR-01 / FR-08 | `TC-FR01-21`, `TC-FR08-29`          | Backend chấp nhận & lưu payload Stored XSS (`<script>`, `onerror=`) trong `POST /api/register` (`name`) và `POST /api/checkout` (`shipping_address`) |   **High**   | [BUG-API-03](../issues/BUG-API-03-stored-xss-register-checkout.md)     | [#131](https://github.com/tthphat/eshop-sut/issues/131) | [issue-131.png](../evidences/github-issues/BUG-API-03-issue-131.png) |


---

## 4. Các Lỗi Đã Được Ghi Nhận Từ HW02–HW04 (Không Tạo Trùng — Dẫn Chiếu Link Gốc)

| STT | Tính năng     | Test Case HW06 tái phát hiện                                 | Mô tả lỗi                                                                                                                                                                                    |                                                                       GitHub Issue đã có                                                                       | Ảnh minh chứng (từ `evidences/reused-issues/`)                                                                        |
| :-: | :-------------- | :-------------------------------------------------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------: | :------------------------------------------------------------------------------------------------------------------------- |
|  1  | **FR-01** | `TC-FR01-03..05`, `14..15`, `27`                          | Thiếu kiểm tra trường bắt buộc `name`, `email`, `password` (rỗng/thiếu vẫn trả `200 OK`)                                                                                      |                                                         [#1](https://github.com/tthphat/eshop-sut/issues/1)                                                         | [BUG-FR01-01.png](../evidences/reused-issues/BUG-FR01-01.png)                                                               |
|  2  | **FR-01** | `TC-FR01-08..11`, `19`, `24..26`, `29`                  | Không kiểm tra định dạng email và kiểu dữ liệu đầu vào (thiếu `@`, JSON array/int, SQLi string)                                                                                  |                                                         [#2](https://github.com/tthphat/eshop-sut/issues/2)                                                         | [BUG-FR01-02.png](../evidences/reused-issues/BUG-FR01-02.png)                                                               |
|  3  | **FR-01** | `TC-FR01-12`, `EXT-01`, `EXT-02`, `EXT-05`              | Cho phép đăng ký trùng lặp email (`admin@eshop.com`, `ADMIN@ESHOP.COM`, tài khoản mới) do thiếu `UNIQUE`                                                                        |                             [#3](https://github.com/tthphat/eshop-sut/issues/3), [#115](https://github.com/tthphat/eshop-sut/issues/115)                             | [BUG-FR01-03.png](../evidences/reused-issues/BUG-FR01-03.png)                                                               |
|  4  | **FR-01** | `TC-FR01-13`, `16`                                          | Không kiểm tra độ dài tối thiểu và độ phức tạp mật khẩu (`Ab1!`, `password123`)                                                                                               |                                                         [#4](https://github.com/tthphat/eshop-sut/issues/4)                                                         | [BUG-FR01-04.png](../evidences/reused-issues/BUG-FR01-04.png)                                                               |
|  5  | **FR-01** | `TC-FR01-EXT-04`                                              | Không giới hạn cận trên độ dài họ tên/mật khẩu (chấp nhận payload `10KB`)                                                                                                       |                                                         [#5](https://github.com/tthphat/eshop-sut/issues/5)                                                         | [BUG-FR01-05.png](../evidences/reused-issues/BUG-FR01-05.png)                                                               |
|  6  | **FR-08** | `TC-FR08-06`, `07`, `10`, `11`, `27`                  | Thiếu validation `total_amount` (`0`, `-50000`, `"abc"`) & lỗ hổng Parameter Tampering (`total_amount = 1`)                                                                        | [#10](https://github.com/tthphat/eshop-sut/issues/10), [#11](https://github.com/tthphat/eshop-sut/issues/11), [#116](https://github.com/tthphat/eshop-sut/issues/116) | [BUG-FR08-01.png](../evidences/reused-issues/BUG-FR08-01.png), [BUG-FR08-02.png](../evidences/reused-issues/BUG-FR08-02.png) |
|  7  | **FR-08** | `TC-FR08-08`, `09`                                          | Backend thiếu validation `shipping_address` (chấp nhận rỗng hoặc thiếu key)                                                                                                             |                                                        [#12](https://github.com/tthphat/eshop-sut/issues/12)                                                        | [BUG-FR08-03.png](../evidences/reused-issues/BUG-FR08-03.png)                                                               |
|  8  | **FR-08** | `TC-FR08-25`                                                  | Lỗ hổng **IDOR** tại `GET /api/orders/:id` (User 2 đọc được đơn hàng của User 1)                                                                                            |                            [#35](https://github.com/tthphat/eshop-sut/issues/35), [#123](https://github.com/tthphat/eshop-sut/issues/123)                            | *(Đã đính kèm trong Issue #35 / #123)*                                                                              |
|  9  | **FR-08** | `TC-FR08-16`                                                  | Cho phép user tự hủy đơn hàng (`PUT /api/orders/:id/cancel`) khi đang ở trạng thái **`shipping`**                                                                           |                                                       [#124](https://github.com/tthphat/eshop-sut/issues/124)                                                       | *(Đã đính kèm trong Issue #124)*                                                                                    |
| 10 | **FR-12** | `TC-FR12-18..21`, `24`, `26..27`, `EXT-05`, `FR08-30` | **Broken Access Control (OWASP A01:2021):** `authenticateToken` không kiểm tra role `admin` trên `/api/admin/*`, user thường đọc/xóa user & sửa đơn hàng bình thường |                            [#17](https://github.com/tthphat/eshop-sut/issues/17), [#118](https://github.com/tthphat/eshop-sut/issues/118)                            | [BUG-FR12-01.png](../evidences/reused-issues/BUG-FR12-01.png)                                                               |
