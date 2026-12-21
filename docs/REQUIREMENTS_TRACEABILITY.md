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
| **Test Case (`TC`)** | `src/**/__tests__/*.test.ts(x)` | **61 file / 432 Vitest cases** pass 100% sau merge FE-P06 (R3, 21/12/2026 — 58/416 tại R2; chi tiết [`testing/execution-report.md`](testing/execution-report.md)) |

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
| **FN-01** | `UC-02` | `US-02.1`, `US-02.2` | Đăng nhập Tài xế, RBAC aliases & Logout (logout gửi `refreshToken` + blacklist access token — `BUG-DRV-20`) | `/dang-nhap`, `/khong-co-quyen`, `RequireSession`, `lib/auth/*`, `api/auth/api/logout`, `session-store` | `login-form.test.tsx`, `use-login.test.ts`, `require-session.test.tsx`, `logout-button.test.tsx`, `permissions.test.ts`, `paths.test.ts`, `token.test.ts`, `session.test.ts` (12 case), `session-store.test.ts`, `logout.test.ts` (FE-P05), `base-env.test.ts` (FE-P05) |
| **FN-01** | `UC-03` | `US-03.2` | Xem GPLX & Cập nhật `employeeCode` tài xế | `/(driver)/ho-so`, `use-profile`, `getProfileAPI`, `updateProfileAPI` | `route.test.ts`, `storage.test.ts` |
| **FN-03** | `UC-13` | `US-13.1`, `US-13.2` | Xem lịch chạy, chi tiết chuyến, nhận/từ chối lệnh & xem xe | `/(driver)/lich-chay`, `/(driver)/chuyen`, `/(driver)/xe`, `lib/driver/{trips,vehicle}.ts` | `trip-card.test.tsx`, `reject-trip-modal.test.tsx`, `assignment-panel.test.tsx`, `schedule.test.ts`, `trips.test.ts`, `trips-api.test.ts`, `vehicle.test.ts`, `vehicle-*.test.tsx` |
| **FN-03** | `UC-14` | `US-14.1`, `US-14.2`, `US-14.3` | Chuẩn bị, xuất bến/hoàn thành, đón trả khách & thu tiền; báo sự cố báo lỗi trên modal (`BUG-DRV-21`) | `/(driver)/dieu-hanh`, `use-operate-trip`, `lib/driver/operate.ts`, `api/driver/trips/` | `operate.test.ts`, `errors.test.ts`, `format.test.ts`, `use-dieu-hanh-page.test.tsx`, `use-operate-trip.incident.test.ts` (FE-P06), `incident-modal.error.test.tsx` (FE-P06), `use-dieu-hanh-page.incident.test.tsx` (FE-P06, page-level) |
| **FN-03** | `UC-16` | `US-16.1` | Tài xế báo cáo sự cố dọc đường (`OPEN`) — màn Điều hành báo lỗi trên modal, giữ form (BUG-DRV-21); màn chi tiết chuyến giữ hợp đồng BUG-DRV-07 | `/(driver)/dieu-hanh`, `/(driver)/chuyen`, `IncidentModal`, `reportIncidentAPI` | `incident-modal.test.tsx` (chuyến), `incident-modal.error.test.tsx` (điều hành), `use-operate-trip.incident.test.ts`, `use-dieu-hanh-page.incident.test.tsx` |

---

## 4. Truy xuất bug đã sửa → yêu cầu/UC liên quan (cập nhật R2, 21/12/2026)

| Bug | Bản chất vi phạm | UC/FN liên quan | Fix | Test hồi quy khóa |
|---|---|---|---|---|
| `BUG-DRV-01..05` | Format/normalize/map trạng thái sai lệch hợp đồng BE | `UC-02`, `UC-13` (FN-01, FN-03) | các lần trước | `format*.test.ts`, `operate.test.ts`, `schedule.test.ts`, `trips.test.ts`, `paths*.test.ts` |
| `BUG-DRV-06..09` | UX phản hồi: copy SĐT, controlled form, nút thu tiền, xác nhận kết thúc, nuốt lỗi thao tác | `UC-13`, `UC-14`, `UC-16` (FN-03) | các lần trước | `passengers-panel.test.tsx`, `incident-modal.test.tsx`, `confirm-modal.test.tsx`, `use-dieu-hanh-page.test.tsx` |
| `BUG-DRV-10..19` | Biên số liệu, TZ, session/JWT, dead exports | `UC-02`, `UC-03`, `UC-13`, `UC-14` (FN-01, FN-03) | các lần trước | bảng đầy đủ ở [`testing/regression-checklist.md`](testing/regression-checklist.md) §2 |
| `BUG-DRV-20` | Logout không gửi `refreshToken` ⇒ BE không thu hồi phiên refresh; mất refresh token thì bỏ luôn blacklist access token | `UC-02` / `US-02.2` (FN-01) — đồng bộ `AuthController.logout` + `AuthServiceImpl.logout` của BE | W-LOC-03/04/05 (`logoutAPI(refreshToken?)`, `logoutRequest` đọc token từ session store, giữ gọi API blacklist khi còn access token) | `logout.test.ts` (4), `session.test.ts` nhóm `logoutRequest`, `base-env.test.ts` (5 — FE-P05) |
| `BUG-DRV-21` | Báo sự cố màn Điều hành nuốt lỗi im lặng, reset form trước khi biết kết quả API | `UC-14`, `UC-16` / `US-16.1` (FN-03) | W-DUONG-04 (`runAction`/`submitIncident` trả kết quả boolean, ném lỗi ra ngoài; modal nhận `error`/`submitting`, hiện lỗi `role="alert"`, giữ form, chỉ reset khi thành công) | FE-P06 (W-DUONG-05 — cùng nhánh `v4/duong-fix-incident`, merge sau W-LOC-06): `use-operate-trip.incident.test.ts`, `incident-modal.error.test.tsx`, `use-dieu-hanh-page.incident.test.tsx` |
| `BUG-DRV-22..24` | Audit còn treo (checkbox ghi nhớ đăng nhập, …) | — | chưa fix — theo dõi ở `BUGS.md` | chưa có |
