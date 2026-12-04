# 4-Branch Structured Prompt Templates (HW06 — API Testing)

Use these 4 prompts sequentially for each target API (`FR-01`, `FR-08`, `FR-12`). Never collapse them into one generic prompt.

---

## Branch 1: Domain Partitioning (EP & BVA)
```text
Dựa trên đặc tả endpoint [<METHOD> <PATH>] trong api_specification.md:
Hãy áp dụng Phân hoạch tương đương (Equivalence Partitioning) và Giá trị biên (BVA) cho TỪNG tham số đầu vào (body, query, path).
Yêu cầu:
- Liệt kê các lớp tương đương hợp lệ (Valid) và không hợp lệ (Invalid: null, rỗng, khoảng trắng, sai định dạng, sai kiểu dữ liệu, vượt độ dài min/max, giá trị <= 0).
- Sinh tối thiểu 12 test cases dạng bảng (TC_ID, Tên TC, Input JSON, Expected HTTP Status, Expected Body).
```

## Branch 2: State Transitions (FR-10 & Lifecycle Rules)
```text
Dựa trên quy tắc vòng đời & chuyển trạng thái của [<FEATURE>] (ví dụ FR-10: pending -> confirmed -> shipping -> delivered, và quy tắc hủy đơn chỉ khi chưa giao):
Hãy lập bảng chuyển trạng thái (State Transition Table) và sinh tối thiểu 8 test cases kiểm thử:
- Các bước chuyển trạng thái hợp lệ tuần tự.
- Các bước nhảy cóc bất hợp lệ (ví dụ pending -> delivered).
- Chuyển ngược trạng thái (delivered -> pending) hoặc hủy đơn khi đang shipping / đã delivered / đã canceled.
- Gọi thao tác lên đơn hàng không tồn tại (ID = 999999).
```

## Branch 3: Security Testing (SEC-01..07 / OWASP API)
```text
Hãy đóng vai Security Tester kiểm thử endpoint [<METHOD> <PATH>] theo các nhóm lỗ hổng SEC-01..07:
1. SQL Injection trong các trường chuỗi (ví dụ `' OR '1'='1`, `'; DROP TABLE users;--`).
2. IDOR (User A dùng JWT hợp lệ truy cập/sửa/hủy tài nguyên `:id` của User B).
3. Broken Access Control / Role Escalation (Guest không token, Token sai/hết hạn, hoặc User thường role='user' gọi endpoint Admin).
4. Business Logic / Price Tampering (gửi `total_amount` âm, `0`, hoặc cố chèn `role: "admin"` khi đăng ký).
5. Sensitive Data Exposure (kiểm tra response có bị lộ `password` hay thông tin nhạy cảm của user khác không).
Sinh tối thiểu 10 test cases bảo mật kèm payload cụ thể và Expected Status an toàn (400/401/403).
```

## Branch 4: Schema & Contract Validation
```text
Dựa trên response mẫu của [<METHOD> <PATH>] trong api_specification.md:
Hãy sinh tối thiểu 5 test cases kiểm tra hợp đồng dữ liệu (Schema Validation):
- Kiểm tra chính xác HTTP Status Code, Content-Type (`application/json`).
- Kiểm tra đầy đủ các trường JSON bắt buộc (keys), kiểu dữ liệu từng trường (number, string, array, boolean) và không dư thừa trường nhạy cảm.
- Sinh đoạn script `pm.test(...)` cho Postman để tự động assert schema trả về.
```

