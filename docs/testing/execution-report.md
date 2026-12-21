# Báo Cáo Thực Thi Kiểm Thử — FE Cổng Tài xế (`ViVuViet-frontend-driver`)

- **Ngày thực thi:** 21/12/2026 (chạy R2 — cập nhật từ báo cáo 14/12/2026)
- **Môi trường:** Next.js 16.4.5, React 19.3.0, TypeScript 5, Vitest 3.2.7 + React Testing Library + MSW (`jsdom`, `TZ=Asia/Ho_Chi_Minh`)
- **Lệnh kiểm chứng tự động:** `npm run test` (tương đương `TZ=Asia/Ho_Chi_Minh npx vitest run`)
- **Cổng Production (Cloudflare Pages):** https://vivuviet-frontend-driver.pages.dev/

---

## 1. Tổng hợp kết quả theo tầng kiểm thử (Vitest)

| Tầng kiểm thử | Số file | Tổng ca | Pass | Fail | Skipped | Tỷ lệ |
|---|---:|---:|---:|---:|---:|---:|
| **Functional Test** | 27 | 199 | 199 | 0 | 0 | 100% |
| **UI Test** | 14 | 111 | 111 | 0 | 0 | 100% |
| **Integration Test** | 17 | 106 | 106 | 0 | 0 | 100% |
| **TỔNG CỘNG** | **58** | **416** | **416** | **0** | **0** | **100%** |

> So với báo cáo 14/12/2026 (56 file / 404 case): thêm 2 file test mới cho
> FE-P05 (`base-env.test.ts` 5 case — env API, `logout.test.ts` 4 case —
> BUG-DRV-20) và +3 case logout trong `session.test.ts` (9 → 12). Bộ FE-P06
> (BUG-DRV-21 — W-DUONG-04 fix mã, W-DUONG-05 thêm 3 file test) nằm trên nhánh
> `v4/duong-fix-incident` và **chưa** vào main tại thời điểm đo 58/416 này; sau
> khi merge sẽ cộng thêm 3 file test. Commit docs R2 (W-LOC-06) đi trước nhánh
> fix/test theo thứ tự R2 — deviation đã ghi trong biên bản phạm vi.

---

## 2. Kết quả Quality Gate & Tích hợp Live

| Hạng mục | Lệnh / Phạm vi | Kết quả | Chi tiết |
|---|---|---|---|
| **Automated Tests (Vitest)** | `npm run test` (`TZ=Asia/Ho_Chi_Minh npx vitest run`) | **PASS** | **58/58 files** · **416/416 cases pass** (`0` fail, `0` skipped) |
| **Route Typegen & TypeScript** | `npx next typegen && npx tsc --noEmit` | **PASS** | 0 lỗi kiểu tĩnh (exit code `0`) |
| **ESLint** | `npm run lint` | **PASS** | 0 errors, 0 warnings |
| **Production Static Build** | `npx next build --webpack` | **PASS** | Xuất sạch 9/9 static routes (`out/`) phục vụ Cloudflare Pages |
| **Regression Coverage** | Đối chiếu [`BUGS.md`](../../BUGS.md) & [`regression-checklist.md`](./regression-checklist.md) | **PASS** | `BUG-DRV-01..21` đã sửa — `BUG-DRV-01..20` khóa hồi quy 100%, `BUG-DRV-21` sửa bởi W-DUONG-04, test FE-P06 ở W-DUONG-05 (cùng nhánh `v4/duong-fix-incident`, merge sau docs này); còn lại audit `BUG-DRV-22..24` theo dõi ở `BUGS.md` |
| **Live Cloudflare Pages + Render BE** | `https://vivuviet-frontend-driver.pages.dev/` ↔ `vivuviet-backend-abq6.onrender.com` | **PASS** | HTTP `200 OK`, kết nối API thực tế qua Render Swagger / CORS ổn định |

---

## 3. Chi tiết thực thi từng file kiểm thử (58 files / 416 cases)

| # | Tầng | File kiểm thử | Số ca | Pass | Fail | Thời gian (ms) | Trạng thái |
|---|---|---|---:|---:|---:|---:|---|
| 1 | Functional | `src/api/__tests__/client-base.test.ts` | 4 | 4 | 0 | 5 | PASS |
| 2 | Functional | `src/api/client/__tests__/base-env.test.ts` **(mới — FE-P05)** | 5 | 5 | 0 | 9 | PASS |
| 3 | Functional | `src/api/__tests__/types.test.ts` | 5 | 5 | 0 | 4 | PASS |
| 4 | Functional | `src/api/driver/__tests__/errors-boundaries.test.ts` | 6 | 6 | 0 | 7 | PASS |
| 5 | Functional | `src/api/driver/__tests__/errors.test.ts` | 4 | 4 | 0 | 4 | PASS |
| 6 | Functional | `src/api/driver/trips/api/__tests__/_shared.test.ts` | 8 | 8 | 0 | 5 | PASS |
| 7 | Functional | `src/app/(driver)/_utils/__tests__/schedule-boundaries.test.ts` | 15 | 15 | 0 | 15 | PASS |
| 8 | Functional | `src/app/(driver)/_utils/__tests__/schedule.test.ts` | 15 | 15 | 0 | 13 | PASS |
| 9 | Functional | `src/app/(driver)/ho-so/_utils/__tests__/profile-boundaries.test.ts` | 5 | 5 | 0 | 5 | PASS |
| 10 | Functional | `src/app/(driver)/ho-so/_utils/__tests__/profile.test.ts` | 4 | 4 | 0 | 6 | PASS |
| 11 | Functional | `src/app/dang-nhap/_utils/__tests__/status.test.ts` | 2 | 2 | 0 | 4 | PASS |
| 12 | Functional | `src/global-states/__tests__/session-store.test.ts` | 10 | 10 | 0 | 10 | PASS |
| 13 | Functional | `src/hooks/__tests__/use-date-picker.test.ts` | 9 | 9 | 0 | 35 | PASS |
| 14 | Functional | `src/hooks/__tests__/use-mounted.test.ts` | 1 | 1 | 0 | 17 | PASS |
| 15 | Functional | `src/hooks/__tests__/use-popover-position.test.ts` | 6 | 6 | 0 | 24 | PASS |
| 16 | Functional | `src/lib/auth/__tests__/paths-open-redirect.test.ts` | 6 | 6 | 0 | 4 | PASS |
| 17 | Functional | `src/lib/auth/__tests__/paths.test.ts` | 5 | 5 | 0 | 4 | PASS |
| 18 | Functional | `src/lib/driver/__tests__/operate-boundaries.test.ts` | 10 | 10 | 0 | 10 | PASS |
| 19 | Functional | `src/lib/driver/__tests__/operate.test.ts` | 8 | 8 | 0 | 8 | PASS |
| 20 | Functional | `src/lib/driver/__tests__/trips-boundaries.test.ts` | 9 | 9 | 0 | 8 | PASS |
| 21 | Functional | `src/lib/driver/__tests__/trips.test.ts` | 8 | 8 | 0 | 10 | PASS |
| 22 | Functional | `src/utils/__tests__/format-boundaries.test.ts` | 16 | 16 | 0 | 11 | PASS |
| 23 | Functional | `src/utils/__tests__/format.test.ts` | 14 | 14 | 0 | 9 | PASS |
| 24 | Functional | `src/utils/__tests__/route-boundaries.test.ts` | 8 | 8 | 0 | 5 | PASS |
| 25 | Functional | `src/utils/__tests__/route.test.ts` | 5 | 5 | 0 | 5 | PASS |
| 26 | Functional | `src/utils/__tests__/storage-boundaries.test.ts` | 7 | 7 | 0 | 7 | PASS |
| 27 | Functional | `src/utils/__tests__/storage.test.ts` | 4 | 4 | 0 | 4 | PASS |
| 28 | UI | `src/app/(driver)/chuyen/_components/__tests__/assignment-panel.test.tsx` | 9 | 9 | 0 | 372 | PASS |
| 29 | UI | `src/app/(driver)/chuyen/_components/__tests__/incident-modal.test.tsx` | 9 | 9 | 0 | 1830 | PASS |
| 30 | UI | `src/app/(driver)/chuyen/_components/__tests__/trip-passengers-panel.test.tsx` | 6 | 6 | 0 | 271 | PASS |
| 31 | UI | `src/app/(driver)/dieu-hanh/_components/__tests__/confirm-modal.test.tsx` | 5 | 5 | 0 | 329 | PASS |
| 32 | UI | `src/app/(driver)/dieu-hanh/_components/__tests__/passengers-panel.test.tsx` | 17 | 17 | 0 | 721 | PASS |
| 33 | UI | `src/app/(driver)/dieu-hanh/_components/__tests__/trip-sidebar.test.tsx` | 4 | 4 | 0 | 274 | PASS |
| 34 | UI | `src/app/(driver)/ho-so/_components/__tests__/readonly-fields.test.tsx` | 3 | 3 | 0 | 48 | PASS |
| 35 | UI | `src/app/(driver)/lich-chay/_component/__tests__/reject-trip-modal.test.tsx` | 10 | 10 | 0 | 1109 | PASS |
| 36 | UI | `src/app/(driver)/lich-chay/_component/__tests__/schedule-board.test.tsx` | 11 | 11 | 0 | 599 | PASS |
| 37 | UI | `src/app/(driver)/lich-chay/_component/__tests__/trip-card.test.tsx` | 20 | 20 | 0 | 528 | PASS |
| 38 | UI | `src/app/(main)/_components/__tests__/portal.test.tsx` | 1 | 1 | 0 | 31 | PASS |
| 39 | UI | `src/components/auth/__tests__/require-session.test.tsx` | 6 | 6 | 0 | 200 | PASS |
| 40 | UI | `src/components/ui/__tests__/date-picker.test.tsx` | 8 | 8 | 0 | 587 | PASS |
| 41 | UI | `src/components/ui/icon/__tests__/icon.test.tsx` | 2 | 2 | 0 | 56 | PASS |
| 42 | Integration | `src/api/__tests__/interceptor.test.ts` | 8 | 8 | 0 | 154 | PASS |
| 43 | Integration | `src/api/__tests__/method.test.ts` | 6 | 6 | 0 | 81 | PASS |
| 44 | Integration | `src/api/auth/api/__tests__/logout.test.ts` **(mới — FE-P05/BUG-DRV-20)** | 4 | 4 | 0 | 12 | PASS |
| 45 | Integration | `src/api/driver/profile/api/__tests__/profile-endpoints.test.ts` | 10 | 10 | 0 | 68 | PASS |
| 46 | Integration | `src/api/driver/trips/api/__tests__/endpoints.test.ts` | 16 | 16 | 0 | 140 | PASS |
| 47 | Integration | `src/app/(driver)/dieu-hanh/_hooks/__tests__/use-dieu-hanh-page.test.tsx` | 6 | 6 | 0 | 481 | PASS |
| 48 | Integration | `src/app/(main)/_components/__tests__/driver-header.test.tsx` | 8 | 8 | 0 | 624 | PASS |
| 49 | Integration | `src/app/dang-nhap/_components/__tests__/login-form.test.tsx` | 8 | 8 | 0 | 2296 | PASS |
| 50 | Integration | `src/app/dang-nhap/_hooks/__tests__/use-login.test.ts` | 2 | 2 | 0 | 123 | PASS |
| 51 | Integration | `src/components/auth/__tests__/access-denied.test.tsx` | 2 | 2 | 0 | 300 | PASS |
| 52 | Integration | `src/components/auth/__tests__/logout-button.test.tsx` | 2 | 2 | 0 | 310 | PASS |
| 53 | Integration | `src/hooks/__tests__/use-access-denied.test.tsx` | 2 | 2 | 0 | 63 | PASS |
| 54 | Integration | `src/hooks/__tests__/use-driver-access.test.tsx` | 6 | 6 | 0 | 410 | PASS |
| 55 | Integration | `src/hooks/__tests__/use-logout-button.test.tsx` | 3 | 3 | 0 | 84 | PASS |
| 56 | Integration | `src/hooks/__tests__/use-require-session.test.tsx` | 3 | 3 | 0 | 144 | PASS |
| 57 | Integration | `src/lib/auth/__tests__/session-boundaries.test.ts` | 8 | 8 | 0 | 110 | PASS |
| 58 | Integration | `src/lib/auth/__tests__/session.test.ts` (+3 case logout BUG-DRV-20) | 12 | 12 | 0 | 108 | PASS |

---

## 3bis. Chạy R2 (21/12/2026) — cổng chất lượng trước merge docs W-LOC-06

| Bước | Lệnh | Kết quả | Ghi chú |
|---|---|---|---|
| 1 | `npm test -- --run` | **PASS — 58/58 files, 416/416 cases** (0 fail, 0 skip) | đo lúc 16:51 ngày 21/12/2026 trên `v4/loc-docs`, toàn repo; đúng trạng thái trước merge FE-P06 |
| 2 | `npx tsc --noEmit` | **PASS** — exit 0, không lỗi kiểu tĩnh | chạy sau khi docs đồng bộ BUG-DRV-20/21 |
| 3 | `npm run lint` | **PASS** — exit 0, 0 errors, 0 warnings | |
| 4 | `npm run build` | **PASS** — `✓ Compiled successfully in 1446ms`, `Generating static pages using 7 workers (9/9) in 716ms` | static export `out/` cho Cloudflare Pages |

> Thứ tự merge R2: docs này (W-LOC-06) → fix BUG-DRV-21 (W-DUONG-04) → test
> FE-P06 (W-DUONG-05). Bộ FE-P06 cộng thêm 3 file test (hook, modal, page-level
> theo W-DUONG-05) — bảng §3 và các tổng ở §1/§2 của docs này đúng tại thời
> điểm commit và không sửa lại sau merge (deviation đã ghi ở biên bản phạm vi
> R2); số liệu sau merge nằm ở log R2-test-fe-driver.log.

---

## 3quater. Chạy R3 (21/12/2026 20:37) — sau merge FE-P06 (`400757f`)

| Bước | Lệnh | Kết quả |
|---|---|---|
| 1 | `npm run test` | **PASS — 61/61 files, 432/432 cases** (0 fail, 0 skip; 58/416 → +3 file / +16 case của FE-P06) |
| 2 | `npx tsc --noEmit` | **PASS** — exit 0 |
| 3 | `npm run lint` | **PASS** — exit 0 |
| 4 | `npm run build` | **PASS** — `✓ Compiled successfully in 408ms`, `9/9` static routes (`out/`) |

Bằng chứng: `temp/v4-log/R3-test-fe-driver.log`, `temp/v4-test-measure.json`
(`frontend.driver`). Bảng §1/§3 ở trên giữ nguyên số 58/416 tại thời điểm commit docs R2.

---

## 4. Tài liệu kiểm thử & build liên quan

- **Kế hoạch & ma trận ca kiểm thử 3 tầng:** [`docs/testing/test-plan.md`](./test-plan.md)
- **Bằng chứng log terminal:** [`docs/testing/evidence.md`](./evidence.md)
- **Danh mục kiểm tra hồi quy:** [`docs/testing/regression-checklist.md`](./regression-checklist.md)
- **Báo cáo lỗi:** [`BUGS.md`](../../BUGS.md)
- **Bằng chứng Build Production:** [`docs/BUILD.md`](../BUILD.md)
