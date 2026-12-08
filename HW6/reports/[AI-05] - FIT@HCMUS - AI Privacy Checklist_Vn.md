# Bảng Kiểm Quyền Riêng tư & Sử dụng AI Có Trách nhiệm (AI Privacy Checklist)

**Khoa Công nghệ Thông tin (FIT) — Trường Đại học Khoa học Tự nhiên (HCMUS)**
**Môn học:** CS423 / CSC13003 – Kiểm thử Phần mềm (AI-augmented · 2026)
**CHÍNH SÁCH AI · BIỂU MẪU — 2026 v1.0**

---

## 1. Trước khi dùng AI

- [X] Đã xác nhận Cấp độ AI cho bài tập này (**Cấp 4**).
- [X] Dùng tài khoản Antigravity IDE cá nhân (không lưu dữ liệu cá nhân nhạy cảm).
- [X] Đã đọc Thỏa thuận AI của môn học.
- [X] Hiểu rõ các artifact KHÔNG được sinh bằng AI: Sơ đồ `api-test-generator.png` (**tự vẽ** trên Draw.io), ảnh chụp Postman Console (`X-Student-Id: 23120319`), kết quả chạy Newman tại `localhost:3000`, 2 lần chạy GitHub Actions (`79a8f51` & `32048a4`) và GitHub Issues `#129`–`#131`.

## 2. Trong khi dùng AI

- [X] Không nhập dữ liệu cá nhân thật (toàn bộ tài khoản đăng ký test như `hw06_user_01@eshop.com`, `ddt_user1@eshop.com` đều là dữ liệu giả lập cục bộ).
- [X] Không dán nguyên văn tài liệu có bản quyền hay mã nguồn thương mại ra ngoài.
- [X] Đã ghi nhận đầy đủ 8 artifact vào AI Audit Report (`[AI-02] - FIT@HCMUS - AI Audit Report_Vn.md`).

## 3. Trước khi nộp bài

- [X] Mọi test case AI sinh đều đã được kiểm duyệt (`89 VALID`, `13 INVALID`, `6 INCOMPLETE`) và bổ sung `15` test cases `EXTENDED` (`5`/API).
- [X] Mọi code/collection sinh ra đều đã được kiểm định (`validate_api_suite.mjs` PASSED `0` errors) và thực thi thật bằng Newman trên `localhost:3000`.
- [X] AI Critique đạt chuẩn **200–300 từ** (`appendix-B-ai-critique.md`).
- [X] Đính kèm đầy đủ AI Audit Report (`[AI-02]`), Disclosure Form (`[AI-03]`) và cam đoan trong Main Report.

---

## 4. Cam đoan Cuối cùng

*Trách nhiệm cuối cùng về độ chính xác, tính nguyên bản, và liêm chính của bài nộp này thuộc về tôi. Mọi việc dùng AI không khai báo đều bị coi là vi phạm liêm chính học thuật.*

## **Chữ ký**

| Họ tên sinh viên (in hoa): | TRƯƠNG THÀNH PHÁT                                                                                                      |
| :---------------------------- | :------------------------------------------------------------------------------------------------------------------------- |
| **MSSV:**               | 23120319                                                                                                                   |
| **Lớp / Khoá:**       | Kiểm thử phần mềm - CQ2023/3 - Khóa 2023                                                                              |
| **Môn học:**          | CS423 / CSC13003 – Kiểm thử phần mềm                                                                                  |
| **Giảng viên:**       | Giảng viên: Trần Duy HoàngGiảng viên: Trương Phước LộcGiảng viên: Hồ Tuấn ThanhGiảng viên: Lâm Quang Vũ |
| **Ngày:**              | 07/12/2026                                                                                                                 |
| **Chữ ký:**           | Trương Thành Phát                                                                                                      |

## **Tham khảo**

* Kharbach, M. (2026). AI Use Policy Templates for Higher Education. CC BY-NC-SA 4.0.
* ISTQB Foundation Level Syllabus (latest version).
* Hardman, P. (2025). A Post-AI Learning Taxonomy.
* Fuster Rabella, M. (2025). OECD Education Working Paper No. 338.
* Perkins, M., Roe, J., & Furze, L. (2025). AI Assessment Scale.
* Anthropic (2025). Building reliable AI test agents — engineering blog.
* DeepEval & Promptfoo documentation — testing frameworks for LLM systems.
