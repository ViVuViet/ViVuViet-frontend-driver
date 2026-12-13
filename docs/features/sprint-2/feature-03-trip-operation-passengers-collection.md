# Feature 03 (FE Driver): Điều hành Chuyến, Đón/Trả Hành khách & Thu Tiền mặt

- **Sprint:** Sprint 2 (Nghiệp vụ Đặt vé & Điều hành)
- **Mã công việc:** `2.2` (`UC-14`)
- **Phụ thuộc:** Backend Feature 7 (`DriverController`)
- **Màn hình / Route:** `/(driver)/dieu-hanh`

---

## 1. Phạm vi màn hình, Component, State & API Client

- **Page, Components & Hook (`src/app/(driver)/dieu-hanh/`):**
  - `page.tsx`
  - `_components/{trip-sidebar,route-panel,passengers-panel,confirm-modal,incident-modal}.tsx`
  - `_hooks/use-operate-trip.ts`
- **Normalizer & API (`src/lib/driver/`, `src/api/driver/trips/`):**
  - `src/lib/driver/operate.ts` — tính tiến độ chuẩn bị, tổng tiền dự kiến thu (`fareAmount`), tiến độ đón/trả khách.
  - `src/api/driver/trips/api/{update-assignment-status,update-trip-status,update-passenger-status,collect-passenger-payment}.ts`
  - `src/api/driver/errors.ts` (`runDriverRequest`, `DriverApiError`)

---

## 2. Hợp đồng API tích hợp

| Method & Path | Mục đích | Request / Body | Response / State xử lý |
|---|---|---|---|
| `PATCH /me/driver/trips/{tripId}/assignment-status` | Cập nhật bước chuẩn bị | `{ wsRequest: { status: "PREPARING" \| "ARRIVED" } }` | Chuyển tuần tự `ACCEPTED → PREPARING → ARRIVED` |
| `PATCH /me/driver/trips/{tripId}/status` | Xuất bến / Hoàn thành chuyến | `{ wsRequest: { status: "IN_PROGRESS" \| "COMPLETED", actualAt? } }` | Chuyển `SCHEDULED → IN_PROGRESS → COMPLETED`, kích hoạt Observer ghi timeline |
| `PATCH /me/driver/trips/{tripId}/tickets/{ticketId}/passenger-status` | Điểm danh đón/trả vé | `{ wsRequest: { status: "PICKED_UP" \| "NO_SHOW" \| "DROPPED_OFF" } }` | Cập nhật `PassengersPanel` và tiến độ đón/trả |
| `POST /me/driver/trips/{tripId}/tickets/{ticketId}/collect` | Xác nhận thu tiền mặt tại xe | `{ wsRequest: { collectedAmount } }` | Lưu `ticket_collections` (idempotent), cập nhật tổng thực thu |

---

## 3. Quy tắc nghiệp vụ & Validation phía Frontend

1. **`BR-14` & `BR-15` (Tuần tự chuẩn bị & Khởi hành/Hoàn thành):**
   - `RoutePanel` và `useOperateTrip` dẫn dắt quy trình tuần tự: nhận lệnh (`ACCEPTED`) → đang chuẩn bị (`PREPARING`) → đã tới điểm đón (`ARRIVED`) → xuất bến (`IN_PROGRESS`) → hoàn thành (`COMPLETED`) với `ConfirmModal` xác nhận các mốc quan trọng.
2. **`BR-16` (Vòng đời trạng thái hành khách):**
   - Chỉ bật nút điểm danh khi chuyến đang `IN_PROGRESS`.
   - Hỗ trợ đúng các chuyển trạng thái hợp lệ: `WAITING_PICKUP → PICKED_UP` hoặc `NO_SHOW`; `PICKED_UP → DROPPED_OFF`.
3. **`BR-17` (Tính tổng tiền dự kiến & thu tiền mặt — `BUG-DRV-05`):**
   - `operate.ts` tính `totalFare` bằng tổng `Number(p.fareAmount || 0)` từ toàn bộ vé `CONFIRMED` thay vì cộng từ số đã thu (`collectedAmount`), giúp hiển thị chính xác `"Tiền mặt dự kiến"` ngay cả khi chưa thu vé nào.
   - `formatMoney()` dùng `Number.isFinite` để tránh hiển thị `"NaN ₫"` (`BUG-DRV-01`).

---

## 4. User Flow

### `UC-14`: Điều hành Chuyến xe từ Chuẩn bị đến Hoàn thành
- **Happy Path:**
  1. Tài xế vào `/(driver)/dieu-hanh?tripId=...`, chuyển lần lượt trạng thái chuẩn bị (`PREPARING` → `ARRIVED`), sau đó bấm **Xuất bến** (`IN_PROGRESS`).
  2. Trên đường đi, tài xế điểm danh từng hành khách (`PICKED_UP`, `NO_SHOW`, `DROPPED_OFF`) và bấm **Thu tiền** cho vé thanh toán tiền mặt.
  3. Khi về bến, tài xế bấm **Hoàn thành chuyến** (`COMPLETED`), xác nhận qua `ConfirmModal`.
- **Edge Cases:**
  - Bấm xuất bến quá sớm (> 60 phút trước giờ chạy) hoặc sai trình tự → `runDriverRequest` bắt lỗi `400`/`409` từ BE và hiển thị thông báo rõ ràng.
  - Gọi lặp xác nhận thu tiền với số tiền khác ban đầu → Backend trả `409 Conflict`, UI giữ nguyên trạng thái đã thu và thông báo cho tài xế.

---

## 5. Acceptance Criteria

- [x] Thực hiện đầy đủ tuần tự `ACCEPTED → PREPARING → ARRIVED → IN_PROGRESS → COMPLETED`.
- [x] Điểm danh `PICKED_UP` / `NO_SHOW` / `DROPPED_OFF` và thu tiền mặt đồng bộ với Backend.
- [x] Hiển thị đúng `"Tiền mặt dự kiến"` dựa trên `fareAmount` kể cả khi chưa thu vé nào (`BUG-DRV-05`).
- [x] Đã phủ Vitest: `operate.test.ts`, `errors.test.ts`, `format.test.ts`.
