# Đặc Tả Yêu Cầu, Quy Tắc Nghiệp Vụ & Ma Trận Truy Xuất 2 Chiều (ViVuViet Frontend Driver)

Tài liệu này ánh xạ toàn bộ yêu cầu của **Cổng Tài Xế (`ViVuViet-frontend-driver`)** theo cấu trúc **`FN → UC → US → AC / BR → FE Route / Lib / API → TC`**, đồng bộ với tài liệu Backend.

- Kiến trúc Frontend Driver: [ARCHITECTURE.md](ARCHITECTURE.md)
- Danh mục đặc tả tính năng theo Sprint: [features/README.md](features/README.md)
- Kế hoạch kiểm thử & Báo cáo lỗi: [testing/test-plan.md](testing/test-plan.md), [../BUGS.md](../BUGS.md)

---

## 1. Quy ước mã định danh

| Cấp độ | Định dạng | Ý nghĩa |
|---|---|---|
| **Chức năng (`FN`)** | `FN-01`, `FN-03` | Xác thực/Hồ sơ & Tác nghiệp Tài xế trên chuyến |
| **Use Case (`UC`)** | `UC-02`, `UC-03`, `UC-13`, `UC-14`, `UC-16` | Ca sử dụng khớp 1-1 với Backend Use Case Diagram |
| **User Story (`US`)** | `US-XX.Y` | Câu chuyện người dùng theo từng UC |
| **Acceptance Criteria (`AC`)** | `AC-XX.Y.Z` | Tiêu chí chấp nhận `[Happy Path]` / `[Edge Case]` |
| **Business Rule (`BR`)** | `BR-01`..`BR-04`, `BR-13`..`BR-18` | Quy tắc nghiệp vụ phía Driver FE đồng bộ Backend |
| **Test Case (`TC`)** | `src/**/__tests__/*.test.ts(x)` | **25 file / 61 Vitest cases** pass 100% |

---

## 2. Quy tắc nghiệp vụ Frontend Driver (`BR-01`..`BR-04`, `BR-13`..`BR-18`)

| Mã BR | Tên quy tắc | Thực thi tại `ViVuViet-frontend-driver` | Vị trí mã nguồn |
|---|---|---|---|
| **BR-01..04** | Đăng nhập, RBAC Tài xế & `readyWithUser` | `normalizeRole` nhận diện `driver`/`tài_xế`/`điều_phối` (`BUG-DRV-07`); `RequireSession` bảo vệ route theo `ROUTE_PERMISSIONS`; `setUser` luôn tính lại `readyWithUser` (`BUG-DRV-02`). | `src/lib/auth/permissions.ts`, `src/global-states/session-store.ts`, `src/components/auth/require-session.tsx` |
| **BR-13** | Phạm vi sửa hồ sơ tài xế | Màn `/ho-so` tách `ProfilePanel` (chỉ sửa `employeeCode` qua `PATCH /me/driver/profile`) và `ReadonlyFields` + `LicensePanel` (GPLX chỉ đọc). | `src/app/(driver)/ho-so/`, `src/api/driver/profile/api/` |
| **BR-14** | Phản hồi lệnh & chuẩn bị chuyến | Nhận (`acceptTripAPI`) hoặc từ chối (`rejectTripAPI` bắt buộc lý do qua `RejectTripModal`) khi phân công `ASSIGNED`; chuyển bước chuẩn bị `ACCEPTED → PREPARING → ARRIVED` qua `updateAssignmentStatusAPI`. | `src/api/driver/trips/api/{accept-trip,reject-trip,update-assignment-status}.ts`, `src/app/(driver)/lich-chay/` |
| **BR-15** | Vòng đời khởi hành & hoàn thành chuyến | Chỉ xuất bến (`IN_PROGRESS`) khi đã nhận lệnh/chuẩn bị xong; hoàn thành (`COMPLETED`) qua `updateTripStatusAPI` kèm xác nhận modal. | `src/api/driver/trips/api/update-trip-status.ts`, `src/app/(driver)/dieu-hanh/` |
| **BR-16** | Điểm danh đón/trả hành khách | Chuyển trạng thái vé `WAITING_PICKUP → PICKED_UP | NO_SHOW`, `PICKED_UP → DROPPED_OFF` qua `updatePassengerStatusAPI` trong `PassengersPanel`. | `src/api/driver/trips/api/update-passenger-status.ts`, `src/app/(driver)/dieu-hanh/_components/passengers-panel.tsx` |
| **BR-17** | Dự kiến thu & xác nhận tiền mặt idempotent | Tổng tiền dự kiến cộng từ `fareAmount` của tất cả vé (`BUG-DRV-05`); xác nhận thu tiền qua `collectPassengerPaymentAPI` gửi `amount` hợp lệ. | `src/lib/driver/operate.ts`, `src/api/driver/trips/api/collect-passenger-payment.ts` |
| **BR-18** | Báo cáo sự cố & xem thông tin xe | Gửi sự cố qua `IncidentModal` (`reportIncidentAPI`); màn `/xe` hiển thị thông tin xe, 4 giấy tờ hỗ trợ cả `VALID` và `ACTIVE` (`BUG-DRV-03`), lịch sử chuyến dùng ngày thật (`BUG-DRV-04`). | `src/api/driver/trips/api/report-incident.ts`, `src/lib/driver/vehicle.ts` |

---

## 3. Ma trận truy xuất 2 chiều (`FN → UC → US → Route/Lib/API → Vitest`)

| FN | UC | US | Mô tả ngắn | Màn hình / Lib / API | Bộ kiểm thử Vitest (`src/**/__tests__/`) |
|---|---|---|---|---|---|
| **FN-01** | `UC-02` | `US-02.1`, `US-02.2` | Đăng nhập Tài xế, RBAC aliases & Logout | `/dang-nhap`, `/khong-co-quyen`, `RequireSession`, `lib/auth/*`, `session-store` | `login-form.test.tsx`, `use-login.test.ts`, `require-session.test.tsx`, `logout-button.test.tsx`, `permissions.test.ts`, `paths.test.ts`, `token.test.ts`, `session.test.ts`, `session-store.test.ts` |
| **FN-01** | `UC-03` | `US-03.2` | Xem GPLX & Cập nhật `employeeCode` tài xế | `/(driver)/ho-so`, `use-profile`, `getProfileAPI`, `updateProfileAPI` | `route.test.ts`, `storage.test.ts` |
| **FN-03** | `UC-13` | `US-13.1`, `US-13.2` | Xem lịch chạy, chi tiết chuyến, nhận/từ chối lệnh & xem xe | `/(driver)/lich-chay`, `/(driver)/chuyen`, `/(driver)/xe`, `lib/driver/{trips,vehicle}.ts` | `trip-card.test.tsx`, `reject-trip-modal.test.tsx`, `assignment-panel.test.tsx`, `schedule.test.ts`, `trips.test.ts`, `trips-api.test.ts`, `vehicle.test.ts`, `vehicle-*.test.tsx` |
| **FN-03** | `UC-14` | `US-14.1`, `US-14.2`, `US-14.3` | Chuẩn bị, xuất bến/hoàn thành, đón trả khách & thu tiền | `/(driver)/dieu-hanh`, `use-operate-trip`, `lib/driver/operate.ts`, `api/driver/trips/` | `operate.test.ts`, `errors.test.ts`, `format.test.ts` |
| **FN-03** | `UC-16` | `US-16.1` | Tài xế báo cáo sự cố dọc đường (`OPEN`) | `/(driver)/dieu-hanh`, `/(driver)/chuyen`, `IncidentModal`, `reportIncidentAPI` | `incident-modal.test.tsx` |
