# Nhiệm Vụ 3 (Task 3): Đề Xuất Mô Hình Kiểm Thử Hiệu Năng Liên Tục (Continuous Performance Testing — Bloom-AI G9.6)

**Sinh viên:** TRƯƠNG THÀNH PHÁT — **MSSV:** `23120319` (`23120319@student.hcmus.edu.vn`)  
**Hệ thống mục tiêu:** EShop Backend REST API (`eshop-sut/backend`) + Grafana k6 + Agent Skill `k6-performance-testing`

---

## 1. Kiến Trúc Mô Hình Đề Xuất (Commit-Aware CI/CD Pipeline)

Để biến quy trình kiểm thử hiệu năng thủ công thành hệ thống tự động liên tục mà không làm nghẽn tiến độ phát triển, mô hình **Continuous Performance Testing** được thiết kế gồm **3 tầng quyết định**:

1. **Tầng 1 — Giám sát Commit & Lọc Đường dẫn (Commit Path Filtering):**
   * Pipeline (GitHub Actions) lắng nghe sự kiện `push` / `pull_request` trên kho mã nguồn.
   * Phân tích danh sách tệp thay đổi (`git diff --name-only`):
     * **Bỏ qua (Skip):** Nếu commit chỉ chỉnh sửa tài liệu (`*.md`), hình ảnh, giao diện tĩnh (`*.css`) hoặc thư mục bài tập (`HW*/`) $\rightarrow$ **không chạy k6** để tiết kiệm tài nguyên runner.
     * **Kích hoạt (Trigger):** Nếu commit chạm vào mã nguồn backend (`eshop-sut/backend/server.js`, `database.js`, `package.json`) hoặc cấu hình truy vấn API $\rightarrow$ tự động dựng server staging cô lập, chạy `seed_users.mjs`, và kích hoạt **Fast Performance Gate** (`50 VUs` trong 2 phút).
2. **Tầng 2 — Trích xuất Ground Truth & Phát hiện Hồi quy `p95` (`p95 Regression Flagging`):**
   * Tái sử dụng script [`parse_k6_summary.mjs`](file:///d:/HCMUS/semester7/software-testing/Software-Testing/.agents/skills/k6-performance-testing/scripts/parse_k6_summary.mjs) từ Agent Skill để đọc giá trị `p95` thực tế từ `summary.json` (tránh AI ảo giác) và đối chiếu với `baseline_p95` của nhánh `main`:
     * **Baseline thực nghiệm hiện tại của EShop (Load 50 VUs):** `p95 = 3.90 ms`, `Error Rate = 0.00%`.
     * **Cảnh báo Hồi quy (Flag Warning - Soft Gate):** Khi `p95_current > p95_baseline * 1.15` (suy giảm $> 15\%$) **VÀ** độ lệch tuyệt đối $> 5\text{ ms}$ (tránh nhiễu ở mức mili-giây nhỏ) $\rightarrow$ gắn nhãn `perf-regression` lên Pull Request và gửi thông báo Slack/Discord.
     * **Chặn Merge (Hard Fail Gate):** Khi `http_req_failed > 0.1%`, hoặc `checks < 99.9%`, hoặc `p95_current > 100 ms` (vượt ngưỡng SLA Local Regression đã đề xuất ở Task 2).
3. **Tầng 3 — Phân tầng Tần suất Chạy (Tiered Execution):**
   * **PR / Commit Gate (2 phút):** Chạy Load Test rút gọn (`50 VUs`) cho mỗi PR sửa backend.
   * **Nightly Deep Suite (2:00 AM hằng ngày):** Chạy đầy đủ Stress (`900 VUs`), Spike (`600 VUs`), và Endurance (`11 phút`) để phát hiện sớm rò rỉ bộ nhớ (như biến `userCarts`) hoặc nghẽn khóa SQLite dài hạn.

---

## 2. Lưu Đồ Quy Trình Kiểm Thử Hiệu Năng Liên Tục (Flowchart)

```mermaid
flowchart TD
    A["Developer Push / Open PR"] --> B["CI Pipeline kiem tra git diff"]
    B --> C{"Co sua backend API, DB schema hay API client?"}
    C -- "Khong (chi sua Docs / CSS)" --> D["Skip k6 Perf Test -> Pass nhanh"]
    C -- "Co (server.js / database.js)" --> E["Build Staging + Start node server.js + Seed users"]
    E --> F["Chay k6 Fast Load Gate (50 VUs - 2m)"]
    F --> G["parse_k6_summary.mjs trich xuat p95 & Error Rate"]
    G --> H{"Error > 0.1% hoac p95 > 100ms?"}
    H -- "Co (Vi pham SLA cung)" --> I["FAIL Build & Block Merge + Luu HTML/JSON Artifact"]
    H -- "Khong" --> J{"p95 tang > 15% va lech > 5ms so voi Baseline?"}
    J -- "Co (Nghi ngo hoi quy)" --> K["Retry 1 lan xac minh (Chong nhieu Runner)"]
    K --> L{"Van vuot nguong > 15%?"}
    L -- "Co" --> M["Gan co 'p95 Regression' tren PR + Canh bao Slack"]
    L -- "Khong (Do nhieu ha tang)" --> N["PASS & Cap nhat Baseline neu la merge main"]
    J -- "Khong" --> N
```

---

## 3. Thảo Luận Các Sự Đánh Đổi (Trade-offs Discussion)

| Khía cạnh Đánh đổi | Vấn đề / Rủi ro thực tế | Giải pháp Cân bằng trong Mô hình |
| :--- | :--- | :--- |
| **1. Chi phí Hạ tầng & Thời gian CI vs Tần suất Commit** | Nếu mỗi lần commit đều chạy trọn bộ 4 kịch bản (`Load 5m + Stress 6.5m + Spike 2m + Endurance 11m = ~25 phút`), lập trình viên phải chờ quá lâu và nhanh chóng đốt hết phút chạy miễn phí của GitHub Actions. | Tách làm 2 tầng: **PR Gate siêu nhẹ (2 phút)** chỉ chạy khi đụng backend; còn bộ nặng (`Stress 900 VUs` + `Endurance 11m`) dời sang lịch chạy **Nightly (ban đêm)**. |
| **2. Cảnh báo giả (False Alarms) trên Runner chia sẻ** | Các runner cloud công cộng (GitHub-hosted `ubuntu-latest`) dùng chung vCPU với nhiều người khác (*Noisy Neighbor*). Với EShop có `p95` gốc rất nhỏ (`3.90 ms`), chỉ cần máy chủ CI khựng nhẹ `2 ms` là tỷ lệ phần trăm đã tăng $> 50\%$, gây báo động giả liên tục. | Áp dụng **Điều kiện kép** (`tăng > 15%` **VÀ** `chênh lệch tuyệt đối > 5 ms`), kết hợp **Retry 1 lần** trước khi gắn cờ hồi quy; hoặc dùng Self-hosted Runner cố định phần cứng cho môi trường kiểm thử chính thức. |
| **3. Bỏ qua Commit Frontend vs Rủi ro N+1 API Calls** | Lọc bỏ các commit ngoài `backend/` giúp tiết kiệm ~60–70% lượt chạy thừa, nhưng nếu lập trình viên sửa code React ở `frontend-web/` làm vòng lặp gọi `GET /api/products` gấp 10 lần trên trình duyệt thì pipeline backend sẽ không bắt được. | Mở rộng bộ lọc path: chỉ skip file tĩnh (`*.md`, `*.css`, ảnh), còn nếu sửa logic gọi API (`fetch`/`axios`) trong `frontend-web/src/` vẫn có thể kích hoạt kiểm tra nhẹ hoặc cảnh báo review. |
| **4. Tính bất biến dữ liệu (State Isolation)** | Chạy test ghi `2,000+` đơn hàng liên tục trên cùng một file `database.sqlite` dùng chung sẽ làm dữ liệu phình to và gây trôi độ trễ giả giữa các lần chạy CI. | Mỗi job CI luôn khởi tạo **container/database sạch mới hoàn toàn** rồi chạy `seed_users.mjs`, đảm bảo so sánh `p95` giữa các commit luôn công bằng trên cùng trạng thái khởi đầu. |

