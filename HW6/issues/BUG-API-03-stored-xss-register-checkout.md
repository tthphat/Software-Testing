# [BUG-API-03][FR-01/FR-08] Backend chấp nhận và lưu payload Stored XSS trong POST /api/register (name) và POST /api/checkout (shipping_address)

| Mục | Nội dung |
|---|---|
| Tính năng | Đăng ký tài khoản (`FR-01`) & Thanh toán đặt hàng (`FR-08`) |
| Test case liên quan | `TC-FR01-21` (`POST /api/register`), `TC-FR08-29` (`POST /api/checkout`) |
| Mức độ (Severity) | High (Lỗ hổng bảo mật Stored XSS ở tầng lưu trữ dữ liệu API) |
| Độ ưu tiên (Priority) | High (P1) |
| Khả năng tái hiện | Luôn luôn (100%) |
| Môi trường | Windows 11, Newman CLI / Postman, Backend Express & SQLite `http://localhost:3000` |
| Ngày phát hiện | 2026-12-06 |
| GitHub Issue | [#131](https://github.com/tthphat/eshop-sut/issues/131) |

## Điều kiện tiên quyết
- Backend EShop (`http://localhost:3000`) đang hoạt động.

## Các bước tái hiện
1. Gửi `POST http://localhost:3000/api/register` với body:
   ```json
   {
     "name": "<script>alert(1)</script>",
     "email": "hw06_xss_name@eshop.com",
     "password": "Password123!"
   }
   ```
2. Đăng nhập user bất kỳ rồi gửi `POST http://localhost:3000/api/checkout` với body:
   ```json
   {
     "total_amount": 100000,
     "shipping_address": "<img src=x onerror=alert(1)>"
   }
   ```

## Kết quả mong đợi
Backend phải từ chối các chuỗi chứa thẻ HTML/JavaScript nguy hiểm bằng mã **`HTTP 400 Bad Request`** (hoặc thực hiện sanitize/escape trước khi lưu xuống database).

## Kết quả thực tế
Cả hai API đều trả về **`HTTP 200 OK`** và lưu nguyên văn payload `<script>alert(1)</script>` và `<img src=x onerror=alert(1)>` vào hai bảng `users` và `orders`, dẫn tới rủi ro Stored XSS khi dữ liệu được hiển thị lại trên giao diện quản trị hoặc đơn hàng.

## Bằng chứng
- **GitHub Issue:** [#131](https://github.com/tthphat/eshop-sut/issues/131)
- **Newman Report Log (`HW6/newman/newman-report.html`):**
  ```text
  [TC-FR01-21] Status code is 400 or 422 -> expected [ 400, 422 ] to include 200
  [TC-FR08-29] Status code is 400 or 422 -> expected [ 400, 422 ] to include 200
  ```
- *(Lưu ý đối chiếu: Issue [#94](https://github.com/tthphat/eshop-sut/issues/94) ở HW03 mới chỉ ghi nhận Reflected XSS ở thanh tìm kiếm trang chủ Customer Web; lỗi tại API đăng ký & checkout này là phát hiện mới của HW06.)*

## Đề xuất khắc phục
Áp dụng thư viện validation/sanitization (ví dụ `validator.escape()` hoặc regex whitelist ký tự hợp lệ) trên tầng Express cho `name` và `shipping_address` trước khi lưu SQLite.

