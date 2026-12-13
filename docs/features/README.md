# Danh Mục Đặc Tả Frontend Driver Theo 3 Sprint (`ViVuViet-frontend-driver`)

Bộ tài liệu đặc tả kỹ thuật cho **Cổng Tài Xế (`ViVuViet-frontend-driver`)**, đối chiếu trực tiếp với Backend Feature 3, Feature 7, Feature 10 (`ViVuViet-backend/docs/features/`) và mã nguồn Next.js 16 tại `src/`.

## Tài liệu nền tảng dùng chung
- **Kiến trúc hệ thống & Design Patterns Driver FE:** [docs/ARCHITECTURE.md](../ARCHITECTURE.md)
- **Ma trận truy xuất yêu cầu 2 chiều (`FN → UC → US → AC / BR → TC`):** [docs/REQUIREMENTS_TRACEABILITY.md](../REQUIREMENTS_TRACEABILITY.md)
- **Kế hoạch kiểm thử & Báo cáo sửa lỗi:** [Test Plan](../testing/test-plan.md) | [Bug Report (BUG-DRV-01..07)](../../BUGS.md)

---

## Sprint 1: Nền tảng Xác thực Tài xế, Phân quyền & Hồ sơ

| Mã | Tài liệu đặc tả | Màn hình (`src/app/`) | Trọng tâm |
|---|---|---|---|
| **Feature 01** (`1.3`) | [feature-01-driver-auth-permissions-profile.md](sprint-1/feature-01-driver-auth-permissions-profile.md) | `/dang-nhap`, `/khong-co-quyen`, `/(main)`, `/(driver)/ho-so` | Đăng nhập 1 API, RBAC `DRIVER:<companyId>`, `RequireSession`, `session-store`, hồ sơ tài xế (chỉ sửa `employeeCode`, GPLX read-only) |

---

## Sprint 2: Lịch chạy, Nhận/Từ chối Lệnh, Xe & Điều hành Chuyến

| Mã | Tài liệu đặc tả | Màn hình (`src/app/`) | Trọng tâm |
|---|---|---|---|
| **Feature 02** (`2.2`) | [feature-02-schedule-trip-detail-vehicle.md](sprint-2/feature-02-schedule-trip-detail-vehicle.md) | `/(driver)/lich-chay`, `/(driver)/chuyen`, `/(driver)/xe` | Lịch chạy tuần/ngày, nhận hoặc từ chối phân công kèm lý do, thông tin xe & 4 giấy tờ |
| **Feature 03** (`2.2`) | [feature-03-trip-operation-passengers-collection.md](sprint-2/feature-03-trip-operation-passengers-collection.md) | `/(driver)/dieu-hanh` | Chuẩn bị (`ACCEPTED → PREPARING → ARRIVED`), xuất bến/hoàn thành chuyến, điểm danh đón/trả khách, thu tiền mặt |

---

## Sprint 3: Báo cáo Sự cố, Khóa lỗi Hồi quy & Kiểm thử Release

| Mã | Tài liệu đặc tả | Phạm vi | Trọng tâm |
|---|---|---|---|
| **Feature 04** (`3.2`, `3.3`) | [feature-04-incident-reporting-testing-release.md](sprint-3/feature-04-incident-reporting-testing-release.md) | `/(driver)/dieu-hanh`, `/(driver)/chuyen` + `25` file test | Báo cáo sự cố dọc đường (`OPEN`), đồng bộ trạng thái xử lý từ Admin, fix `BUG-DRV-01..07`, **25 file / 61 Vitest cases** pass 100% |
