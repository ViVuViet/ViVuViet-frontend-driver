# Bằng Chứng Kiểm Thử — FE Driver (`ViVuViet-frontend-driver`)

> **Ngày kiểm chứng:** 2026-12-14  
> **Phân hệ:** Cổng Tài xế (`ViVuViet-frontend-driver`)  
> **Ngăn xếp kiểm thử:** Next.js 16 · React 19 · Vitest 3.2.7 · jsdom · React Testing Library · MSW (`TZ=Asia/Ho_Chi_Minh`)

---

## 1. Tổng hợp kết quả Quality Gate tự động

| Kiểm tra | Lệnh thực thi | Kết quả | Chi tiết |
|---|---|---|---|
| **Automated Tests (Vitest + RTL + MSW)** | `TZ=Asia/Ho_Chi_Minh npx vitest run --no-file-parallelism` | **PASS (100%)** | **56/56 files** · **404/404 cases passed** (`0` fail, `0` skipped) |
| **Route Typegen + TypeScript** | `npx next typegen && npx tsc --noEmit` | **PASS** | `0` lỗi kiểu tĩnh (exit code `0`) |
| **ESLint** | `npm run lint` | **PASS** | `0` errors (`eslint` exit code `0`) |
| **Hồi quy (Regression)** | Đối chiếu `BUGS.md` & `docs/testing/test-plan.md` | **PASS** | Đã khóa bằng test cho toàn bộ `BUG-DRV-01..19` |

- **Lưu ý chạy Vitest trên Windows:** Chạy kèm `--no-file-parallelism` để tránh nghẽn CPU khi 7 worker khởi tạo jsdom đồng thời làm trượt cửa sổ loading 40ms trong `login-form.test.tsx`; khi chạy tuần tự toàn bộ `56/56 files (404/404 cases)` pass 100%.
- **ESLint:** `0 errors, 0 warnings`.

---

## 2. Phân rã bằng chứng kiểm thử theo 3 tầng

Số liệu đối chiếu khớp 100% với [`docs/testing/test-plan.md`](./test-plan.md):

| Tầng kiểm thử | Số file | Số case | Phạm vi bao phủ |
|---|---:|---:|---|
| **Functional Test** | 26 | 194 | Logic thuần, validators, formatters, mappers, Zustand stores, `api/types`, pure hooks (không MSW) |
| **UI Test** | 14 | 111 | Component React thuần (`render` với React Testing Library, không MSW) |
| **Integration Test** | 16 | 99 | Tích hợp MSW/HTTP, Axios interceptors (`401` refresh & retry), session/auth hooks và component kết nối API |
| **Tổng cộng** | **56** | **404** | **100% Pass (0 fail, 0 skip)** |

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

### 3.3. Kết quả `TZ=Asia/Ho_Chi_Minh npx vitest run --no-file-parallelism` (56 files / 404 cases)

```text
$ TZ=Asia/Ho_Chi_Minh npx vitest run --no-file-parallelism
 RUN  v3.2.7 d:/2026.1/CNPM/ViVuViet-frontend-driver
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
 ✓ src/lib/auth/__tests__/session.test.ts (9 tests) 109ms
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
 Test Files  56 passed (56)
      Tests  404 passed (404)
   Start at  23:28:48
   Duration  107.70s (transform 858ms, setup 21.44s, collect 5.67s, tests 12.88s, environment 55.06s, prepare 5.11s)
```

---

## 4. Liên kết triển khai & tài liệu liên quan

- **Cổng Production (Cloudflare Pages):** https://vivuviet-frontend-driver.pages.dev/
- **Backend Swagger UI (Render — mở trước 30–60s nếu server sleep):** https://vivuviet-backend-abq6.onrender.com/swagger-ui/index.html
- **Kế hoạch & ma trận ca kiểm thử 3 tầng:** [`docs/testing/test-plan.md`](./test-plan.md)
- **Báo cáo lỗi & Regression Tests:** [`BUGS.md`](../../BUGS.md)
