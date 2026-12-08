# [BUG-API-02][FR-12] DELETE /api/admin/users/:id trả HTTP 200 với ID không tồn tại và cho phép Admin tự xóa chính mình

| Mục | Nội dung |
|---|---|
| Tính năng | Quản trị người dùng & Kiểm soát truy cập (Admin User Management – FR-12) |
| Test case liên quan | `TC-FR12-09` (ID `999999` không tồn tại), `TC-FR12-15` (Admin tự xóa ID `1`) |
| Mức độ (Severity) | High (Mất toàn vẹn quản trị & sai chuẩn REST API) |
| Độ ưu tiên (Priority) | High (P1) |
| Khả năng tái hiện | Luôn luôn (100%) |
| Môi trường | Windows 11, Newman CLI / Postman, Backend Express & SQLite `http://localhost:3000` |
| Ngày phát hiện | 2026-12-06 |
| GitHub Issue | [#130](https://github.com/tthphat/eshop-sut/issues/130) |

## Điều kiện tiên quyết
- Backend EShop (`http://localhost:3000`) đang hoạt động.
- Tài khoản quản trị mặc định `admin@eshop.com` có `id = 1`.

## Các bước tái hiện
1. **Trường hợp 1 (`TC-FR12-09`):** Gửi `DELETE http://localhost:3000/api/admin/users/999999` kèm `adminToken`.
2. **Trường hợp 2 (`TC-FR12-15`):** Gửi `DELETE http://localhost:3000/api/admin/users/1` (chính ID của Admin đang đăng nhập) kèm `adminToken`.

## Kết quả mong đợi
- Với ID không tồn tại (`999999`): Trả về **`HTTP 404 Not Found`**.
- Với thao tác Admin tự xóa chính tài khoản của mình (`id = 1`): Từ chối với **`HTTP 400 Bad Request`** hoặc **`403 Forbidden`** để tránh mất hoàn toàn tài khoản quản trị hệ thống.

## Kết quả thực tế
Cả hai trường hợp đều trả về **`HTTP 200 OK`** (`{"message": "User deleted"}`). Sau khi `TC-FR12-15` chạy, bản ghi `admin@eshop.com` bị xóa vĩnh viễn khỏi bảng `users` trong phiên chạy.

## Bằng chứng
- **GitHub Issue:** [#130](https://github.com/tthphat/eshop-sut/issues/130)
- **Newman Report Log (`HW6/newman/newman-report.html`):**
  ```text
  [TC-FR12-09] Status code is 404 -> expected [ 404 ] to include 200
  [TC-FR12-15] Status code is 400 or 403 -> expected [ 400, 403 ] to include 200
  ```

## Phân tích nguyên nhân (đã xác nhận từ mã nguồn SUT)
Tại `eshop-sut/backend/server.js:L504-L508`:
```javascript
app.delete("/api/admin/users/:id", authenticateToken, (req, res) => {
  db.run("DELETE FROM users WHERE id = ?", [req.params.id], function (err) {
    res.json({ message: "User deleted" });
  });
});
```
Hàm không kiểm tra `Number(req.params.id) === req.user.id` và không kiểm tra `this.changes === 0` để trả về `404`.

## Đề xuất khắc phục
Kiểm tra `if (Number(req.params.id) === req.user.id) return res.status(400).json(...)` trước khi chạy `DELETE`, và kiểm tra `if (this.changes === 0) return res.status(404).json(...)` trong callback SQLite.

