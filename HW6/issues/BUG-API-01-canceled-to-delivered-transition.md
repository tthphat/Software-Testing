# [BUG-API-01][FR-08/FR-10] PUT /api/admin/orders/:id/status cho phép chuyển trạng thái từ canceled sang delivered

| Mục | Nội dung |
|---|---|
| Tính năng | Quản lý trạng thái đơn hàng (Order State Machine – FR-08 / FR-10) |
| Test case liên quan | `TC-FR08-EXT-02` *(Extended Test Case)* |
| Mức độ (Severity) | Critical (Sai lệch nghiêm trọng nghiệp vụ trạng thái & đối soát đơn hàng) |
| Độ ưu tiên (Priority) | High (P1) |
| Khả năng tái hiện | Luôn luôn (100%) |
| Môi trường | Windows 11, Newman CLI / Postman, Backend Express & SQLite `http://localhost:3000` |
| Ngày phát hiện | 2026-12-06 |
| GitHub Issue | [#129](https://github.com/tthphat/eshop-sut/issues/129) |

## Điều kiện tiên quyết
- Backend EShop (`http://localhost:3000`) đang hoạt động.
- Có sẵn một đơn hàng `{{orderId}}` đã ở trạng thái `canceled` (ví dụ sau khi khách hàng gọi `PUT /api/orders/{{orderId}}/cancel`).
- Đã đăng nhập tài khoản Admin để có `adminToken`.

## Các bước tái hiện
1. Tạo đơn hàng mới qua `POST /api/checkout` rồi hủy đơn qua `PUT /api/orders/{{orderId}}/cancel` (trạng thái hiện tại: `canceled`).
2. Gửi request chuyển trạng thái:
   ```http
   PUT /api/admin/orders/{{orderId}}/status HTTP/1.1
   Host: localhost:3000
   Authorization: Bearer <adminToken>
   Content-Type: application/json

   {
     "status": "delivered"
   }
   ```
3. Quan sát HTTP status code và phản hồi trả về.

## Kết quả mong đợi
Theo máy trạng thái **FR-10** (`pending -> confirmed -> shipping -> delivered`), trạng thái `canceled` là trạng thái kết thúc (*terminal state*). Hệ thống bắt buộc phải từ chối mọi yêu cầu chuyển tiếp từ `canceled` sang `delivered` với mã **`HTTP 400 Bad Request`** hoặc **`409 Conflict`**.

## Kết quả thực tế
Hệ thống chấp nhận chuyển trạng thái bất hợp lệ từ `canceled` sang `delivered` và trả về **`HTTP 200 OK`** kèm `{"message": "Order status updated"}`. Trên báo cáo Newman, `TC-FR08-EXT-02` thất bại assertion: `expected [ 400, 409 ] to include 200`.

## Bằng chứng
- **GitHub Issue:** [#129](https://github.com/tthphat/eshop-sut/issues/129)
- **Newman Report Log (`HW6/newman/newman-report.html`):**
  ```text
  Iteration 1 - AssertionError - FR-08_Checkout_and_Order_States - TC-FR08-EXT-02
  [TC-FR08-EXT-02] Status code is 400 or 409
  expected [ 400, 409 ] to include 200
  ```

## Phân tích nguyên nhân (đã xác nhận từ mã nguồn SUT)
Tại `eshop-sut/backend/server.js:L550-L551`, route `PUT /api/admin/orders/:id/status` có nhánh kiểm tra sai nghiệp vụ cho phép `canceled -> delivered`:
```javascript
if (currentStatus === "canceled" && status === "delivered")
  isValidTransition = true;
```

## Đề xuất khắc phục
Xóa bỏ điều kiện `currentStatus === "canceled" && status === "delivered"` trong `PUT /api/admin/orders/:id/status` để đảm bảo đơn hàng đã hủy là trạng thái kết thúc bất biến.

