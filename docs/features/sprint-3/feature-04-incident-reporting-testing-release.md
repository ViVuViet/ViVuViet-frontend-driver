# Feature 04 (FE Driver): Báo cáo Sự cố Dọc đường, Khóa lỗi Hồi quy & Release

- **Sprint:** Sprint 3 (Tính năng nâng cao, Tối ưu & Đóng gói)
- **Mã công việc:** `3.2`, `3.3` (`UC-16`)
- **Phụ thuộc:** Backend Feature 10 (`DriverController`, `CompanyIncidentController`)
- **Màn hình / Route:** `/(driver)/dieu-hanh`, `/(driver)/chuyen` & toàn bộ `25` file kiểm thử Vitest

---

## 1. Phạm vi màn hình, Component, State & API Client

- **Incident Modals & Hooks:**
  - `src/app/(driver)/dieu-hanh/_components/incident-modal.tsx`
  - `src/app/(driver)/chuyen/_components/incident-modal.tsx`
  - `src/app/(driver)/dieu-hanh/_hooks/use-operate-trip.ts`
- **API & Types:**
  - `src/api/driver/trips/api/report-incident.ts` (`POST /me/driver/trips/{tripId}/incidents`)
  - `src/types/driver.ts` (`DriverIncidentResponse`, loại sự cố & trạng thái `OPEN` / `IN_PROGRESS` / `RESOLVED`)
- **Tài liệu kiểm thử & lỗi:** [docs/testing/test-plan.md](../../testing/test-plan.md), [BUGS.md](../../../BUGS.md).

---

## 2. Hợp đồng API tích hợp

| Method & Path | Mục đích | Request / Body | Response / State xử lý |
|---|---|---|---|
| `POST /me/driver/trips/{tripId}/incidents` | Tài xế gửi báo cáo sự cố dọc đường | `{ wsRequest: { type, description } }` | Tạo sự cố trạng thái `OPEN`, cập nhật `incidents[]` và hiển thị ngay cho Admin tại `/chuyen` & `/tong-quan` |
| `GET /me/driver/trips/{tripId}` | Đồng bộ danh sách & tiến độ xử lý sự cố | `tripId` | Nhận thông tin `status` (`OPEN` → `IN_PROGRESS` → `RESOLVED`) sau khi Admin tiếp nhận/đóng sự cố |

---

## 3. Quy tắc nghiệp vụ, Sửa lỗi Hồi quy & Chất lượng Release

1. **`BR-18` (Báo cáo sự cố):**
   - Chỉ tài xế đang giữ phân công hợp lệ trên chuyến mới gửi được sự cố; bắt buộc chọn loại sự cố (`type`) và nhập mô tả (`description`).
   - Sau khi gửi thành công, modal đóng lại và làm mới chi tiết chuyến để hiển thị sự cố vừa báo.
2. **Tổng hợp 7 bug đã fix & kiểm chứng (`BUG-DRV-01` .. `BUG-DRV-07`):**
   - `BUG-DRV-01`: Guard `NaN`/`Invalid Date` trong `formatExpiryDate`, `formatTripTime`, `formatMoney` (`src/utils/format.ts`).
   - `BUG-DRV-02`: Tính lại `readyWithUser` trong `session-store.ts` `setUser`.
   - `BUG-DRV-03`: Xử lý dấu `"·"` thừa, `passengerCapacity = null` và trạng thái `"VALID" | "ACTIVE"` trong `lib/driver/vehicle.ts`.
   - `BUG-DRV-04`: Hiển thị ngày thực `formatWhen(item.trip.departureAt)` cho các chuyến gần đây của xe.
   - `BUG-DRV-05`: Tính `"Tiền mặt dự kiến"` theo `fareAmount` trong `lib/driver/operate.ts`.
   - `BUG-DRV-06`: Kiểm tra mảng phần tử `YYYY-MM-DD` trong `app/(driver)/_utils/schedule.ts`.
   - `BUG-DRV-07`: Khớp `ROLE_ALIASES` dạng gạch dưới (`tài_xế`, `điều_phối`) trong `lib/auth/permissions.ts`.
3. **Baseline kiểm thử:** **25 file / 61 test cases Vitest** pass 100%, `npx tsc --noEmit` và `npm run build` sạch.

---

## 4. User Flow

### `UC-16`: Tài xế Báo cáo Sự cố & Theo dõi Phản hồi
- **Happy Path:**
  1. Trong quá trình chạy chuyến tại `/(driver)/dieu-hanh` hoặc `/(driver)/chuyen`, tài xế bấm **Báo cáo sự cố** mở `IncidentModal`.
  2. Chọn loại sự cố (kẹt xe, hỏng xe, thời tiết, sự cố hành khách...), nhập mô tả chi tiết và gửi `POST /me/driver/trips/{tripId}/incidents`.
  3. Sự cố xuất hiện với trạng thái `OPEN`; khi Admin trên `ViVuViet-frontend-admin` tiếp nhận và đóng sự cố, trạng thái trên chuyến cập nhật thành `IN_PROGRESS` / `RESOLVED`.
- **Edge Cases:**
  - Bỏ trống mô tả sự cố hoặc mất quyền phân công → chặn submit tại modal hoặc hiển thị `DriverApiError`.

---

## 5. Acceptance Criteria

- [x] `IncidentModal` gửi đúng `type` và `description`, cập nhật ngay danh sách sự cố của chuyến.
- [x] Toàn bộ 7 bug `BUG-DRV-01..07` đã được sửa và khóa bằng test tự động.
- [x] Bộ kiểm thử Vitest đạt **25 file / 61 cases pass 100%** và build Next.js 16 sạch.
