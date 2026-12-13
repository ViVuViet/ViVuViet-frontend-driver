# Feature 02 (FE Driver): Lịch chạy, Chi tiết Chuyến, Nhận/Từ chối Lệnh & Thông tin Xe

- **Sprint:** Sprint 2 (Nghiệp vụ Đặt vé & Điều hành)
- **Mã công việc:** `2.2` (`UC-13`)
- **Phụ thuộc:** Backend Feature 7 (`DriverController`)
- **Màn hình / Route:** `/(driver)/lich-chay`, `/(driver)/chuyen`, `/(driver)/xe`

---

## 1. Phạm vi màn hình, Component, State & API Client

- **Lịch chạy (`src/app/(driver)/lich-chay/`):**
  - `page.tsx`, `_component/{schedule-board,trip-card,reject-trip-modal,operations}.tsx`
  - `_hooks/use-schedule.ts`, `src/app/(driver)/_utils/schedule.ts`
- **Chi tiết chuyến (`src/app/(driver)/chuyen/`):**
  - `page.tsx`, `_components/{trip-summary,trip-info-panel,assignment-panel,trip-passengers-panel,trip-timeline-panel,incident-modal}.tsx`
- **Xe được phân công (`src/app/(driver)/xe/`):**
  - `page.tsx`, `_components/{vehicle-info,vehicle-documents,vehicle-trips}.tsx`, `_hooks/use-vehicle.ts`
- **Normalizers & API (`src/lib/driver/`, `src/api/driver/`):**
  - `src/lib/driver/{trips,vehicle}.ts`
  - `src/api/driver/trips/api/{list-trips,get-trip,accept-trip,reject-trip}.ts`
  - `src/api/driver/vehicle/api/{get-vehicle,list-documents,list-recent-trips}.ts`

---

## 2. Hợp đồng API tích hợp

| Method & Path | Mục đích | Request / Params | Response / State xử lý |
|---|---|---|---|
| `GET /me/driver/trips` | Lấy danh sách chuyến được phân công | — | Chuẩn hóa thành các `TripCard` phân theo ngày/tuần trên `ScheduleBoard` |
| `GET /me/driver/trips/{tripId}` | Chi tiết chuyến, hành khách & timeline | `tripId` | Nạp `AssignmentPanel`, `TripPassengersPanel`, `TripTimelinePanel` |
| `POST /me/driver/trips/{tripId}/accept` | Tài xế nhận lệnh chạy | `tripId` | Chuyển `assignmentStatus` từ `ASSIGNED → ACCEPTED` |
| `POST /me/driver/trips/{tripId}/reject` | Từ chối lệnh (bắt buộc lý do) | `{ wsRequest: { reason } }` | Mở `RejectTripModal`, chuyển phân công sang `REJECTED` |
| `GET /me/driver/vehicle` | Thông tin xe đang được gán | — | Nạp `VehicleInfo` (biển số, loại xe, số chỗ an toàn khi `null`) |
| `GET /me/driver/vehicle/documents` | 4 loại giấy tờ của xe | — | Nạp `VehicleDocuments`, nhận diện hiệu lực `VALID`/`ACTIVE` |
| `GET /me/driver/vehicle/recent-trips` | Các chuyến gần đây của xe | — | Nạp `VehicleTrips` hiển thị ngày/giờ thực qua `formatWhen()` |

---

## 3. Quy tắc nghiệp vụ & Validation phía Frontend

1. **`BR-14` (Nhận / Từ chối lệnh phân công):**
   - Thao tác nhận/từ chối chỉ khả dụng khi chuyến ở `SCHEDULED` và phân công ở `ASSIGNED`.
   - Từ chối phân công bắt buộc nhập lý do qua `RejectTripModal`.
2. **An toàn định dạng ngày & dữ liệu Xe (`BUG-DRV-01`, `BUG-DRV-03`, `BUG-DRV-04`, `BUG-DRV-06`):**
   - `schedule.ts` kiểm tra chuỗi ngày `YYYY-MM-DD` hợp lệ trước khi render `formatShortDate` / `formatLongDate` (tránh `"undefined/undefined"`).
   - `vehicle.ts` ghép thông tin số giấy tờ & nơi cấp không để dấu `"·"` thừa khi trống, xử lý `passengerCapacity = null`, chấp nhận cả `"VALID"` và `"ACTIVE"`, và hiển thị ngày thực của chuyến gần đây thay vì gán cứng `"Hôm nay"`.

---

## 4. User Flow

### `UC-13`: Xem Lịch chạy, Phản hồi Lệnh & Kiểm tra Xe
- **Happy Path:**
  1. Tài xế mở `/(driver)/lich-chay` → xem danh sách chuyến phân công theo lịch ngày/tuần.
  2. Tài xế bấm **Nhận chuyến** (`acceptTripAPI`) hoặc mở `/(driver)/chuyen?tripId=...` để kiểm tra chi tiết hành khách và lịch sử sự kiện chuyến.
  3. Tài xế mở `/(driver)/xe` để kiểm tra thông số xe và hạn đăng kiểm/bảo hiểm trước khi xuất bến.
- **Edge Cases:**
  - Tài xế bấm **Từ chối** nhưng để trống lý do → nút xác nhận trong `RejectTripModal` không cho gửi.
  - Dữ liệu ngày hết hạn giấy tờ lỗi hoặc thiếu → `formatExpiryDate` trả fallback an toàn thay vì `"HSD NaN/N"`.

---

## 5. Acceptance Criteria

- [x] Hiển thị lịch chạy đúng ngày/tuần, không lỗi `"undefined/undefined"` khi ngày thiếu/rỗng (`BUG-DRV-06`).
- [x] Tài xế nhận lệnh (`accept`) và từ chối lệnh có lý do (`reject`) đồng bộ tức thì với Backend.
- [x] Màn `/xe` hiển thị đúng trạng thái giấy tờ `VALID`/`ACTIVE`, sức chứa null-safe và ngày chuyến gần đây chuẩn xác (`BUG-DRV-03`, `BUG-DRV-04`).
- [x] Đã phủ Vitest: `trip-card.test.tsx`, `reject-trip-modal.test.tsx`, `assignment-panel.test.tsx`, `schedule.test.ts`, `trips.test.ts`, `trips-api.test.ts`, `vehicle.test.ts`, `vehicle-info.test.tsx`, `vehicle-documents.test.tsx`, `vehicle-trips.test.tsx`.
