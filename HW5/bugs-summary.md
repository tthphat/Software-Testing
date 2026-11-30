# Báo cáo Tổng kết Khiếm khuyết Hiệu năng SUT (Bugs Summary Report) – HW05

Báo cáo tổng kết các vấn đề hiệu năng và nút thắt cổ chai kiến trúc (Performance Bottlenecks & Architectural Issues) được phát hiện thông qua bộ kiểm thử hiệu năng **Grafana k6** (Load, Stress, Spike, Endurance) trên hệ thống thương mại điện tử **EShop SUT** (HW05 – CSC13003).

---

## 1. Thông tin Chung

| Mục | Nội dung chi tiết |
|:---|:---|
| **Sinh viên thực hiện** | **TRƯƠNG THÀNH PHÁT** – MSSV: **23120319** – Lớp: **CQ2023/3** |
| **Email học thuật / Watermark** | `23120319@student.hcmus.edu.vn` |
| **Môn học** | CS423 / CSC13003 – Kiểm thử phần mềm (FIT @ HCMUS) |
| **Công cụ kiểm thử hiệu năng** | Grafana k6 (Data-driven CSV `SharedArray`, 4 kịch bản) + PowerShell Resource Monitor |
| **Phần cứng thực nghiệm (`dxdiag`)** | LENOVO 82RE (`LEGION`), AMD Ryzen 5 6600H (12 CPUs), 16 GB RAM, Windows 11 Home 64-bit |
| **Hệ thống kiểm thử (SUT)** | EShop Backend Express & SQLite3 (`http://localhost:3000`, `https://github.com/ttbhanh/eshop-sut`) |
| **GitHub Issues Repository** | [https://github.com/tthphat/eshop-sut/issues](https://github.com/tthphat/eshop-sut/issues) |
| **Ngày lập báo cáo** | 30/11/2026 |

---

## 2. Bảng Tổng hợp Vấn đề Hiệu năng Phát hiện (Bug Matrix)

| STT | Mã Bug | Thành phần / Endpoint | Kịch bản phát hiện | Tên lỗi & Mô tả khiếm khuyết | Mức độ (Severity) | Độ ưu tiên (Priority) | GitHub Issue | Bằng chứng phát hiện |
|:---:|:---|:---|:---|:---|:---:|:---:|:---:|:---:|
| 1 | **BUG-PERF-01** | Node.js Event Loop + SQLite (`POST /api/checkout`) | Stress Test (`23120319_Stress_20261125.js`, 900 VUs) | Độ trễ `p95` / `Max` tăng đột biến (`490.32 ms` / `2,105.36 ms`) do nghẽn 1 CPU core (`8.00%` trên 12 CPUs) và SQLite khóa ghi tuần tự | **High** | High (P1) | [#127](https://github.com/tthphat/eshop-sut/issues/127) | `stress_summary.txt`, `stress_hardware_metrics.csv`, `stress_same_frame.png` |
| 2 | **BUG-PERF-02** | `GET /api/orders/my-orders` (`server.js`) | Endurance Test (`23120319_Endurance_20261125.js`, 30 VUs, 11m) | API thiếu phân trang (`LIMIT/OFFSET`) làm payload `data_received` phình gấp **4.1x** (`94.74 MB`, `4.59 KB/req`) theo thời gian | **Medium** | Medium (P2) | [#128](https://github.com/tthphat/eshop-sut/issues/128) | `endurance_summary.json`, `parse_k6_summary.mjs`, `endurance_same_frame.png` |

*(Ghi chú: Toàn bộ 4 kịch bản đều ghi nhận `0.00%` HTTP error và không xảy ra sập hệ thống/crash; lỗi chức năng `POST /api/checkout` không xóa `userCarts[userId]` đã được báo cáo từ HW04 tại Issue [#117](https://github.com/tthphat/eshop-sut/issues/117)).*

---

## 3. Phân bổ Vấn đề theo Mức độ Nghiêm trọng (Severity Distribution)

```mermaid
pie title Phân bổ Mức độ Nghiêm trọng của 2 Performance Issues (HW05)
    "High (Nghẽn 1 core Node.js & SQLite tại 900 VUs: BUG-PERF-01)" : 1
    "Medium (Payload tăng tuyến tính do thiếu phân trang: BUG-PERF-02)" : 1
```

- **High (50% – 1 vấn đề):**
  - `BUG-PERF-01`: Tiến trình `node.exe` chạy đơn luồng chạm ngưỡng bão hòa 1 nhân CPU (`8.00%` toàn máy 12 CPUs) kết hợp cơ chế rollback journal mặc định của SQLite khiến `p95` tăng ~126x (`3.90 ms` $\rightarrow$ `490.32 ms`) và `Max` đạt `2,105.36 ms` ở pha Stress 900 VUs.
- **Medium (50% – 1 vấn đề):**
  - `BUG-PERF-02`: `GET /api/orders/my-orders` truy vấn toàn bộ lịch sử đơn hàng của người dùng không có `LIMIT/OFFSET`, khiến lưu lượng `data_received` tăng tuyến tính lên `94.74 MB` trong Endurance Test 11 phút.

---

## 4. Tóm tắt Chi tiết Từng Vấn đề Hiệu năng

### 4.1. BUG-PERF-01: Long-tail Latency (`p95 = 490.32 ms`, `Max = 2,105.36 ms`) khi Stress 900 VUs
- **File tài liệu:** [BUG-PERF-01-stress-cpu-latency-spike.md](issues/BUG-PERF-01-stress-cpu-latency-spike.md)
- **GitHub Issue:** [#127](https://github.com/tthphat/eshop-sut/issues/127)
- **Vị trí mã nguồn SUT:** `eshop-sut/backend/database.js` & `eshop-sut/backend/server.js` (chưa bật SQLite WAL mode, xử lý đồng bộ trên 1 tiến trình Node.js).
- **Hành vi thực tế:** Ở Load Test (50 VUs), `p95` chỉ ở mức `3.90 ms`; nhưng khi Stress Test tăng lên 900 VUs (`442.20 req/s`), `node.exe` chạm trần 1 nhân CPU (`8.00%`) làm `p95` vọt lên `490.32 ms`, `p99` lên `1,098.60 ms` và `Max` lên `2,105.36 ms`.

---

### 4.2. BUG-PERF-02: `GET /api/orders/my-orders` Thiếu Phân trang Gây Phình Payload (`94.74 MB`)
- **File tài liệu:** [BUG-PERF-02-orders-unpaginated-payload.md](issues/BUG-PERF-02-orders-unpaginated-payload.md)
- **GitHub Issue:** [#128](https://github.com/tthphat/eshop-sut/issues/128)
- **Vị trí mã nguồn SUT:** `eshop-sut/backend/server.js` (route `GET /api/orders/my-orders`).
- **Hành vi thực tế:** Endpoint thực hiện `SELECT * FROM orders WHERE user_id = ?` trả về toàn bộ danh sách đơn hàng mà không có `LIMIT / OFFSET`. Khi Endurance Test chạy liên tục 11 phút (`20,629` requests), các đơn hàng mới tích lũy qua từng vòng lặp `POST /api/checkout` làm `data_received` tăng lên `94.74 MB` (~`4.59 KB/req`, gấp ~2.8x–3.0x mật độ dữ liệu/request so với Load `1.64 KB/req` và Spike `1.54 KB/req`).

