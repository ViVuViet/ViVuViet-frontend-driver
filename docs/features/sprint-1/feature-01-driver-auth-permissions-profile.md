# Feature 01 (FE Driver): Xác thực JWT, Phân quyền RBAC & Hồ sơ Tài xế

- **Sprint:** Sprint 1 (Nền tảng & Quản lý danh mục)
- **Mã công việc:** `1.3` (`UC-02`, `UC-03`)
- **Phụ thuộc:** Backend Feature 3 (`AuthController`, `MeController`) & Feature 7 (`DriverController`)
- **Màn hình / Route:** `/dang-nhap`, `/khong-co-quyen`, `/(main)`, `/(driver)/ho-so`

---

## 1. Phạm vi màn hình, Component, State & API Client

- **Pages & Components (`src/app/` & `src/components/auth/`):**
  - `src/app/dang-nhap/page.tsx` + `_components/login-form.tsx`, `_hooks/use-login.ts`
  - `src/app/khong-co-quyen/page.tsx`, `src/app/(main)/page.tsx` (`portal.tsx`, `driver-header.tsx`)
  - `src/app/(driver)/ho-so/page.tsx` + `_components/{profile-panel,license-panel,readonly-fields}.tsx`, `_hooks/use-profile.ts`
  - `src/components/auth/{require-session,logout-button}.tsx`
- **Auth Lib & Store:**
  - `src/lib/auth/{paths,permissions,session,token}.ts`
  - `src/global-states/session-store.ts` (`setUser`, `markReady`, `clearSession`, `readyWithUser`)
- **API Client:**
  - `src/api/auth/api/{login,refresh,logout,get-me}.ts`
  - `src/api/driver/profile/api/{get-profile,update-profile,_shared}.ts`

---

## 2. Hợp đồng API tích hợp

| Method & Path | Mục đích | Request / Params | Response / State xử lý |
|---|---|---|---|
| `POST /auth/login` | Đăng nhập cổng Tài xế | `{ wsRequest: { identifier, password } }` | Lưu token, parse JWT & gọi `/me`, kiểm tra role hợp lệ trước khi chuyển hướng |
| `GET /me` | Đồng bộ phiên khi F5 | — | Nạp `user`, `authorities[]` (`DRIVER:<companyId>`), tính `readyWithUser` |
| `POST /auth/refresh` | Xoay vòng token khi `401` | `{ wsRequest: { refreshToken } }` | Cấp lại `accessToken`/`refreshToken`; lỗi xóa phiên |
| `POST /auth/logout` | Đăng xuất + thu hồi | `{ wsRequest: { refreshToken } }` | Xóa token & reset `session-store` |
| `GET /me/driver/profile` | Xem hồ sơ tài xế & GPLX | — | Trả `DriverProfileResponse` (họ tên, SĐT, email, mã nhân viên, GPLX, nhà xe) |
| `PATCH /me/driver/profile` | Cập nhật mã nhân viên | `{ wsRequest: { employeeCode } }` | Chỉ cập nhật `employeeCode`; tự bóc nếu BE trả mảng hoặc object |

---

## 3. Quy tắc nghiệp vụ & Validation phía Frontend

1. **`BR-02` & `BR-04` (Chuẩn hóa Role & Bảo vệ Route):**
   - `normalizeRole` nhận diện chính xác cả tên role tiếng Anh lẫn tiếng Việt có dấu gạch dưới (`driver`, `tai_xe`, `tài_xế`, `dieu_phoi`, `điều_phối` — `BUG-DRV-07`).
   - `RequireSession` kiểm tra `readyWithUser` và `ROUTE_PERMISSIONS` (`/chuyen`, `/dieu-hanh`, `/xe`, `/ho-so`); thiếu đăng nhập chuyển `/dang-nhap`, thiếu quyền chuyển `/khong-co-quyen`.
   - `setUser` trong `session-store.ts` luôn tính lại `readyWithUser: state.ready && Boolean(user)` (`BUG-DRV-02`).
2. **`BR-13` (Phạm vi hồ sơ Tài xế):** Tài xế chỉ được sửa `employeeCode` trên `ProfilePanel`; thông tin GPLX (`licenseNumber`, `licenseClass`, `licenseExpiresOn`) và tài khoản gốc hiển thị chỉ đọc tại `LicensePanel` & `ReadonlyFields`.

---

## 4. User Flow

### `UC-02` & `UC-03`: Đăng nhập & Quản lý Hồ sơ Tài xế
- **Happy Path:**
  1. Tài xế nhập SĐT/Email + mật khẩu (hoặc mật khẩu tạm do Admin cấp) tại `/dang-nhap` → `useLogin` xác thực, lưu phiên và chuyển vào `/(main)` hoặc `/lich-chay`.
  2. Tài xế mở `/(driver)/ho-so` → xem thông tin nhà xe, GPLX và cập nhật `employeeCode`.
- **Edge Cases:**
  - Khách hàng thường hoặc tài khoản không có quyền `DRIVER` truy cập route tài xế → `RequireSession` chuyển tới `/khong-co-quyen`.
  - Mở `?next=//evil.com` → `paths.ts` từ chối redirect ngoài ứng dụng.

---

## 5. Acceptance Criteria

- [x] `normalizeRole` ánh xạ đúng các biến thể tiếng Việt/tiếng Anh (`BUG-DRV-07`) và `setUser` đồng bộ `readyWithUser` (`BUG-DRV-02`).
- [x] `RequireSession` chặn truy cập trái phép về `/dang-nhap` hoặc `/khong-co-quyen`.
- [x] Màn `/ho-so` chỉ cho sửa `employeeCode`, giữ GPLX ở chế độ chỉ đọc.
- [x] Đã phủ Vitest: `login-form.test.tsx`, `use-login.test.ts`, `require-session.test.tsx`, `logout-button.test.tsx`, `permissions.test.ts`, `paths.test.ts`, `token.test.ts`, `session.test.ts`, `session-store.test.ts`.
