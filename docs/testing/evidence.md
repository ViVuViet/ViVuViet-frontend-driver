# Bằng Chứng Kiểm Thử — FE Driver (`ViVuViet-frontend-driver`)

> **Ngày kiểm chứng:** 21/12/2026 (cập nhật V4; mốc trước đó: 14/12/2026)  
> **Phân hệ:** Cổng Tài xế (`ViVuViet-frontend-driver`)  
> **Ngăn xếp kiểm thử:** Next.js 16.4.5 · React 19.3.0 · Vitest 3.2.7 · jsdom · React Testing Library · MSW (`TZ=Asia/Ho_Chi_Minh`)

---

## 1. Tổng hợp kết quả Quality Gate tự động

| Kiểm tra | Lệnh thực thi | Kết quả | Chi tiết |
|---|---|---|---|
| **Automated Tests (Vitest + RTL + MSW)** | `npm run test` (`TZ=Asia/Ho_Chi_Minh npx vitest run`) | **PASS (100%)** | **61/61 files** · **432/432 cases passed** (`0` fail, `0` skipped) |
| **Route Typegen + TypeScript** | `npx next typegen && npx tsc --noEmit` | **PASS** | `0` lỗi kiểu tĩnh (exit code `0`) |
| **ESLint** | `npm run lint` | **PASS** | `0` errors (`eslint` exit code `0`) |
| **Production Static Build** | `npm run build` | **PASS** | `9/9` static routes (`out/`) |
| **Hồi quy (Regression)** | Đối chiếu `BUGS.md` & `docs/testing/test-plan.md` | **PASS** | Toàn bộ `BUG-DRV-01..21` đã sửa và khóa bằng test hồi quy |

- **So với mốc 14/12/2026 (`56` files / `404` cases):** thêm `5` file và `+28` case trong đợt V4 (`base-env.test.ts` `5`, `logout.test.ts` `4`, `+3` case logout trong `session.test.ts` `9 → 12` cho `BUG-DRV-20`/`F-15`; và `3` file test sự cố `use-operate-trip.incident.test.ts` `4`, `incident-modal.error.test.tsx` `8`, `use-dieu-hanh-page.incident.test.tsx` `4` cho `BUG-DRV-21`).
- **ESLint:** `0 errors, 0 warnings`.

---

## 2. Phân rã bằng chứng kiểm thử theo 3 tầng

Số liệu đối chiếu khớp 100% với [`docs/testing/test-plan.md`](./test-plan.md) và [`docs/testing/execution-report.md`](./execution-report.md):

| Tầng kiểm thử | Số file | Số case | Phạm vi bao phủ |
|---|---:|---:|---|
| **Functional Test** | 27 | 199 | Logic thuần, validators, formatters, mappers, Zustand stores, `api/types`, env API `base-env`, pure hooks (không MSW) |
| **UI Test** | 15 | 119 | Component React thuần (`render` với React Testing Library, không MSW), gồm `incident-modal.error.test.tsx` (`8` case) |
| **Integration Test** | 19 | 114 | Tích hợp MSW/HTTP, Axios interceptors (`401` refresh & retry), logout gửi `refreshToken` (`BUG-DRV-20`), `use-operate-trip.incident.test.ts` (`4` case), `use-dieu-hanh-page.incident.test.tsx` (`4` case), session/auth hooks và component kết nối API |
| **Tổng cộng** | **61** | **432** | **100% Pass (0 fail, 0 skip)** |

---

## 3. Log thực thi thực tế từ terminal

### 3.1. Kết quả `npx next typegen` & `npx tsc --noEmit`

```text
$ npx next typegen
Generating route types...
✓ Types generated successfully

$ npx tsc --noEmit
(0 errors — exit code 0)
```

### 3.2. Kết quả `npm run lint`

```text
$ npm run lint
> vivuviet-frontend-driver@0.1.0 lint
> eslint
```

### 3.3. Kết quả `npm run test` (61 files / 432 cases — tổng hợp V4)

```text
$ TZ=Asia/Ho_Chi_Minh npx vitest run
 RUN  v3.2.7 <workspace>/ViVuViet-frontend-driver
 ✓ src/api/client/__tests__/base-env.test.ts (5 tests) 27ms
   ✓ API_ROOT_URL — ưu tiên biến môi trường > cả hai biến có → NEXT_PUBLIC_API_BASE_URL thắng
   ✓ API_ROOT_URL — ưu tiên biến môi trường > chỉ có biến cũ → fallback NEXT_PUBLIC_API_URL kèm cảnh báo deprecated
   ✓ API_ROOT_URL — ưu tiên biến môi trường > không cấu hình → mặc định http://localhost:8080
   ✓ API_ROOT_URL — ưu tiên biến môi trường > cắt dấu / cuối kể cả nhiều dấu
   ✓ API_ROOT_URL — ưu tiên biến môi trường > biến cũ có dấu / cuối → vẫn cắt
 ✓ src/api/auth/api/__tests__/logout.test.ts (4 tests) 391ms
   ✓ logoutAPI — BUG-DRV-20 > có refreshToken → gửi body wsRequest.refreshToken để BE thu hồi phiên
   ✓ logoutAPI — BUG-DRV-20 > không có refreshToken → POST không body (BE chỉ blacklist access token)
   ✓ logoutAPI — BUG-DRV-20 > refreshToken null/rỗng → không gửi body
   ✓ logoutAPI — BUG-DRV-20 > API lỗi (500, envelope code≠0) → reject ApiError để caller quyết định clear
 ✓ src/lib/auth/__tests__/session.test.ts (12 tests) 338ms
   ✓ logoutRequest > gửi refreshToken từ session store và xoá sạch phiên + cache /me
   ✓ logoutRequest > dù logoutAPI lỗi vẫn xoá phiên và cache /me
   ✓ logoutRequest > không còn token nào → bỏ qua gọi API nhưng vẫn clear phiên + cache
   ✓ logoutRequest > mất refresh token nhưng còn access token → vẫn gọi API (không body) để blacklist
 ✓ src/app/(driver)/dieu-hanh/_components/__tests__/incident-modal.error.test.tsx (8 tests) 3019ms
 ✓ src/app/(driver)/dieu-hanh/_hooks/__tests__/use-dieu-hanh-page.incident.test.tsx (4 tests) 662ms
 ✓ src/app/(driver)/dieu-hanh/_hooks/__tests__/use-operate-trip.incident.test.ts (4 tests) 587ms
 ✓ src/hooks/__tests__/use-access-denied.test.tsx (2 tests) 281ms
 (… các file còn lại đều pass — xem execution-report.md bảng chi tiết 61/61 …)
 Test Files  61 passed (61)
      Tests  432 passed (432)
```

### 3.4. Log đầy đủ 61 file test (V4 — 21/12/2026)

```text
$ TZ=Asia/Ho_Chi_Minh npx vitest run
 RUN  v3.2.7 <workspace>/ViVuViet-frontend-driver
 ✓ src/app/dang-nhap/_components/__tests__/login-form.test.tsx (8 tests) 2364ms
   ✓ LoginForm — đăng nhập tài xế > đăng nhập thất bại: hiện message từ server và mở khoá nút  486ms
   ✓ LoginForm — đăng nhập tài xế > lỗi mạng: hiện thông báo kết nối  346ms
   ✓ LoginForm — đăng nhập tài xế > đăng nhập thành công: báo thành công và điều hướng về trang chủ  434ms
   ✓ LoginForm — đăng nhập tài xế > đang gửi: nút bị khoá và hiện trạng thái đang xác thực  464ms
 ✓ src/app/(driver)/chuyen/_components/__tests__/incident-modal.test.tsx (9 tests) 1827ms
   ✓ IncidentModal (chi tiết chuyến) — báo sự cố > hợp lệ: gửi loại + mô tả đã trim  519ms
   ✓ IncidentModal (chi tiết chuyến) — báo sự cố > BUG-DRV-07: sau khi gửi, form phải được xoá cả trên UI (select + textarea)  320ms
 ✓ src/app/(driver)/lich-chay/_component/__tests__/reject-trip-modal.test.tsx (10 tests) 1093ms
   ✓ RejectTripModal — từ chối chuyến > lý do hợp lệ: gửi bản đã trim và đóng khi thành công  399ms
 ✓ src/app/(driver)/dieu-hanh/_components/__tests__/passengers-panel.test.tsx (17 tests) 793ms
 ✓ src/app/(driver)/lich-chay/_component/__tests__/schedule-board.test.tsx (11 tests) 592ms
 ✓ src/components/ui/__tests__/date-picker.test.tsx (8 tests) 556ms
 ✓ src/app/(driver)/lich-chay/_component/__tests__/trip-card.test.tsx (20 tests) 530ms
 ✓ src/app/(main)/_components/__tests__/driver-header.test.tsx (8 tests) 565ms
 ✓ src/app/(driver)/chuyen/_components/__tests__/assignment-panel.test.tsx (9 tests) 347ms
 ✓ src/app/(driver)/dieu-hanh/_hooks/__tests__/use-dieu-hanh-page.test.tsx (6 tests) 483ms
 ✓ src/components/auth/__tests__/logout-button.test.tsx (2 tests) 318ms
 ✓ src/components/auth/__tests__/access-denied.test.tsx (2 tests) 277ms
 ✓ src/app/(driver)/dieu-hanh/_components/__tests__/confirm-modal.test.tsx (5 tests) 317ms
 ✓ src/app/(driver)/chuyen/_components/__tests__/trip-passengers-panel.test.tsx (6 tests) 301ms
 ✓ src/app/(driver)/dieu-hanh/_components/__tests__/trip-sidebar.test.tsx (4 tests) 271ms
 ✓ src/components/auth/__tests__/require-session.test.tsx (6 tests) 268ms
 ✓ src/hooks/__tests__/use-driver-access.test.tsx (6 tests) 393ms
 ✓ src/lib/auth/__tests__/session-boundaries.test.ts (8 tests) 100ms
 ✓ src/api/driver/trips/api/__tests__/endpoints.test.ts (16 tests) 138ms
 ✓ src/api/__tests__/interceptor.test.ts (8 tests) 161ms
 ✓ src/hooks/__tests__/use-require-session.test.tsx (3 tests) 161ms
 ✓ src/lib/auth/__tests__/session.test.ts (12 tests) 338ms
 ✓ src/app/dang-nhap/_hooks/__tests__/use-login.test.ts (2 tests) 124ms
 ✓ src/hooks/__tests__/use-logout-button.test.tsx (3 tests) 75ms
 ✓ src/hooks/__tests__/use-access-denied.test.tsx (2 tests) 64ms
 ✓ src/api/driver/profile/api/__tests__/profile-endpoints.test.ts (10 tests) 75ms
 ✓ src/api/__tests__/method.test.ts (6 tests) 88ms
 ✓ src/components/ui/icon/__tests__/icon.test.tsx (2 tests) 64ms
 ✓ src/app/(driver)/ho-so/_components/__tests__/readonly-fields.test.tsx (3 tests) 43ms
 ✓ src/hooks/__tests__/use-date-picker.test.ts (9 tests) 37ms
 ✓ src/app/(main)/_components/__tests__/portal.test.tsx (1 test) 35ms
 ✓ src/hooks/__tests__/use-popover-position.test.ts (6 tests) 30ms
 ✓ src/app/(driver)/_utils/__tests__/schedule.test.ts (15 tests) 16ms
 ✓ src/hooks/__tests__/use-mounted.test.ts (1 test) 18ms
 ✓ src/app/(driver)/_utils/__tests__/schedule-boundaries.test.ts (15 tests) 14ms
 ✓ src/utils/__tests__/format-boundaries.test.ts (16 tests) 12ms
 ✓ src/global-states/__tests__/session-store.test.ts (10 tests) 11ms
 ✓ src/utils/__tests__/format.test.ts (14 tests) 14ms
 ✓ src/lib/driver/__tests__/trips.test.ts (8 tests) 12ms
 ✓ src/lib/driver/__tests__/operate.test.ts (8 tests) 11ms
 ✓ src/lib/driver/__tests__/trips-boundaries.test.ts (9 tests) 11ms
 ✓ src/lib/driver/__tests__/operate-boundaries.test.ts (10 tests) 11ms
 ✓ src/utils/__tests__/storage-boundaries.test.ts (7 tests) 9ms
 ✓ src/api/driver/__tests__/errors-boundaries.test.ts (6 tests) 9ms
 ✓ src/api/driver/trips/api/__tests__/_shared.test.ts (8 tests) 10ms
 ✓ src/api/driver/__tests__/errors.test.ts (4 tests) 8ms
 ✓ src/utils/__tests__/route-boundaries.test.ts (8 tests) 10ms
 ✓ src/api/__tests__/types.test.ts (5 tests) 13ms
 ✓ src/app/(driver)/ho-so/_utils/__tests__/profile-boundaries.test.ts (5 tests) 8ms
 ✓ src/utils/__tests__/route.test.ts (5 tests) 10ms
 ✓ src/utils/__tests__/storage.test.ts (4 tests) 20ms
 ✓ src/lib/auth/__tests__/paths.test.ts (5 tests) 15ms
 ✓ src/app/(driver)/ho-so/_utils/__tests__/profile.test.ts (4 tests) 9ms
 ✓ src/api/__tests__/client-base.test.ts (4 tests) 13ms
 ✓ src/lib/auth/__tests__/paths-open-redirect.test.ts (6 tests) 9ms
 ✓ src/app/dang-nhap/_utils/__tests__/status.test.ts (2 tests) 5ms
 ✓ src/app/(driver)/dieu-hanh/_components/__tests__/incident-modal.error.test.tsx (8 tests) 3019ms
 ✓ src/app/(driver)/dieu-hanh/_hooks/__tests__/use-dieu-hanh-page.incident.test.tsx (4 tests) 662ms
 ✓ src/app/(driver)/dieu-hanh/_hooks/__tests__/use-operate-trip.incident.test.ts (4 tests) 587ms
 ✓ src/api/auth/api/__tests__/logout.test.ts (4 tests) 391ms
 ✓ src/api/client/__tests__/base-env.test.ts (5 tests) 27ms
 Test Files  61 passed (61)
      Tests  432 passed (432)
```

```text
$ npx tsc --noEmit           # exit code 0 — không lỗi kiểu tĩnh
$ npm run lint               # exit code 0 — 0 errors, 0 warnings
$ npm run build              # exit code 0 — 9/9 static routes (out/)
```

---

## 4. Liên kết triển khai & tài liệu liên quan

- **Cổng Production (Cloudflare Pages):** https://vivuviet-frontend-driver.pages.dev/
- **Backend Swagger UI (Render — mở trước 1–2,5 phút nếu server sleep):** https://vivuviet-backend-abq6.onrender.com/swagger-ui/index.html
- **Kế hoạch & ma trận ca kiểm thử 3 tầng:** [`docs/testing/test-plan.md`](./test-plan.md)
- **Báo cáo lỗi & Regression Tests:** [`BUGS.md`](../../BUGS.md)
