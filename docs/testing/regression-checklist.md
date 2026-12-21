# Regression Checklist (Chốt trước Release v1.0) — FE Cổng Tài xế (`ViVuViet-frontend-driver`)

- **Ngày kiểm chứng:** 21/12/2026 (R2 — cập nhật từ lần 14/12/2026)
- **Phạm vi:** 6 màn hình (`/`, `/dang-nhap`, `/lich-chay`, `/dieu-hanh`, `/chuyen`, `/ho-so`) & toàn bộ `src/`
- **Cổng Production (Cloudflare Pages):** https://vivuviet-frontend-driver.pages.dev/

---

## 1. Cổng kiểm tra Regression trước Release

- [x] **Vitest Suite:** `npm run test` (`TZ=Asia/Ho_Chi_Minh npx vitest run`) chạy sạch **58/58 files · 416/416 cases pass (0 fail, 0 `.skip`, 0 `it.fails`)** theo báo cáo [`execution-report.md`](./execution-report.md).
- [x] **Static Analysis & TypeScript:** `npx next typegen && npx tsc --noEmit` đạt `0` lỗi kiểu tĩnh; `npm run lint` đạt `0` errors, `0` warnings.
- [x] **Production Static Export Build:** `npx next build --webpack` xuất sạch thư mục tĩnh `out/` (`9/9` static routes) phục vụ Cloudflare Pages ([`docs/BUILD.md`](../BUILD.md)).
- [x] **Driver Auth, Token Expiry & Open-Redirect Guard:** Chỉ cho phép tài khoản `DRIVER` + `ACTIVE`; `session-store` theo dõi `accessTokenExpiresAt` và xóa `refreshToken` cũ khi đăng nhập mới; `safeRedirectPath` chặn open-redirect/vòng lặp.
- [x] **Operation & Safety Guards:** Tính đúng tiền mặt dự kiến/đã thu, số `lateMinutes`, kẹp ghế/NaN, yêu cầu xác nhận qua `ConfirmModal` trước khi "Kết thúc chuyến", thông báo rõ khi API vận hành hoặc clipboard thất bại.
- [x] **API Contract & Deployment Env:** `.env.example` cấu hình `NEXT_PUBLIC_API_BASE_URL` (tên chuẩn FE-4) trỏ `https://vivuviet-backend-abq6.onrender.com`; tên cũ `NEXT_PUBLIC_API_URL` còn fallback 1 phiên bản — khóa bởi `src/api/client/__tests__/base-env.test.ts`.

---

## 2. Truy vết Bug -> Regression Test (`BUG-DRV-01` .. `BUG-DRV-21`)

| Mã Bug | Nội dung lỗi đã khắc phục | Vị trí mã nguồn | File Regression Test đang khóa xanh | Trạng thái |
|---|---|---|---|---|
| `BUG-DRV-01` | `maskPhone` che SĐT hợp lệ/ngắn nhất quán | `src/utils/format.ts` | `src/utils/__tests__/format.test.ts` | **FIXED & LOCKED** |
| `BUG-DRV-02` | Tính đúng "Tiền mặt dự kiến" trong `normalizeOperateTrip` | `src/lib/driver/operate.ts` | `src/lib/driver/__tests__/operate.test.ts` | **FIXED & LOCKED** |
| `BUG-DRV-03` | `mapTripStatus` xử lý đúng `TERMINATED` không gán nhầm `da-nhan` | `src/app/(driver)/_utils/schedule.ts` | `src/app/(driver)/_utils/__tests__/schedule.test.ts` | **FIXED & LOCKED** |
| `BUG-DRV-04` | `safeRedirectPath` chặn open-redirect (`//`, `/dang-nhap?...`) | `src/lib/auth/paths.ts` | `src/lib/auth/__tests__/paths.test.ts`, `paths-open-redirect.test.ts` | **FIXED & LOCKED** |
| `BUG-DRV-05` | Kẹp số ghế hợp lệ trong `normalizeTripDetail` | `src/lib/driver/trips.ts` | `src/lib/driver/__tests__/trips.test.ts` | **FIXED & LOCKED** |
| `BUG-DRV-06` | Copy SĐT nhất quán ở màn Điều hành & Chi tiết chuyến | `passengers-panel.tsx`, `trip-passengers-panel.tsx` | `passengers-panel.test.tsx`, `trip-passengers-panel.test.tsx` | **FIXED & LOCKED** |
| `BUG-DRV-07` | Reset select/textarea controlled sau khi gửi form sự cố | `use-incident-modal.ts` | `src/app/(driver)/chuyen/_components/__tests__/incident-modal.test.tsx` | **FIXED & LOCKED** |
| `BUG-DRV-08` | Che SĐT hành khách ở màn chi tiết chuyến | `src/lib/driver/trips.ts` | `src/lib/driver/__tests__/trips.test.ts` | **FIXED & LOCKED** |
| `BUG-DRV-09` | Thao tác vận hành khi API lỗi đều báo rõ cho tài xế | `src/app/(driver)/dieu-hanh/_hooks/use-dieu-hanh-page.ts` | `src/app/(driver)/dieu-hanh/_hooks/__tests__/use-dieu-hanh-page.test.tsx` | **FIXED & LOCKED** |
| `BUG-DRV-10` | `formatMoney` chặn `null`/`NaN`/`±Infinity` -> `"—"` | `src/utils/format.ts` | `src/utils/__tests__/format-boundaries.test.ts` | **FIXED & LOCKED** |
| `BUG-DRV-11` | Đồng bộ mọi formatter giờ/ngày dùng `TIME_ZONE = "Asia/Ho_Chi_Minh"` | `src/utils/format.ts` | `src/utils/__tests__/format-boundaries.test.ts` | **FIXED & LOCKED** |
| `BUG-DRV-12` | `session-store` theo dõi `expiresIn`/`accessTokenExpiresAt` | `src/global-states/session-store.ts` | `src/global-states/__tests__/session-store.test.ts` | **FIXED & LOCKED** |
| `BUG-DRV-13` | `useLogin` dùng `submittingRef` chặn double-submit đồng bộ | `src/app/dang-nhap/_hooks/use-login.ts` | `src/app/dang-nhap/_hooks/__tests__/use-login.test.ts` | **FIXED & LOCKED** |
| `BUG-DRV-14` | `session-store.login` xóa `refreshToken` cũ khi response mới không có | `src/global-states/session-store.ts` | `session-store.test.ts`, `src/lib/auth/__tests__/session-boundaries.test.ts` | **FIXED & LOCKED** |
| `BUG-DRV-15` | Nút "Copy SĐT" kiểm tra rỗng, bắt lỗi clipboard & báo "Đã copy" | `passengers-panel.tsx`, `trip-passengers-panel.tsx` | `passengers-panel.test.tsx`, `trip-passengers-panel.test.tsx` | **FIXED & LOCKED** |
| `BUG-DRV-16` | Khóa nút "Thu tiền" kèm tooltip khi `fareAmount <= 0` hoặc `NaN` | `passengers-panel.tsx` | `src/app/(driver)/dieu-hanh/_components/__tests__/passengers-panel.test.tsx` | **FIXED & LOCKED** |
| `BUG-DRV-17` | Bật hộp thoại `ConfirmModal` xác nhận trước khi "Kết thúc chuyến" | `confirm-modal.tsx`, `use-dieu-hanh-page.ts` | `confirm-modal.test.tsx`, `use-dieu-hanh-page.test.tsx` | **FIXED & LOCKED** |
| `BUG-DRV-18` | Tính `lateMinutes` trong `normalizeDriverTrip` cho badge "Trễ" | `src/lib/driver/trips.ts`, `schedule.ts` | `src/lib/driver/__tests__/trips.test.ts`, `src/app/(driver)/_utils/__tests__/schedule.test.ts` | **FIXED & LOCKED** |
| `BUG-DRV-19` | Xóa dead exports (`startTrip`/`reload`/`today`) ở `use-operate-trip.ts` | `src/app/(driver)/dieu-hanh/_hooks/use-operate-trip.ts` | `npm run lint` + `npx tsc --noEmit` + `execution-report.md` | **FIXED & LOCKED** |
| `BUG-DRV-20` | `logoutAPI` gửi `wsRequest.refreshToken` để BE thu hồi phiên refresh; mất refresh token vẫn gọi API blacklist access token; API lỗi vẫn clear phiên + cache `/me` (W-LOC-04/05 + commit bổ sung `dc8323a`, deviation đã ghi) | `src/api/auth/api/logout.ts`, `src/lib/auth/session.ts` | `src/api/auth/api/__tests__/logout.test.ts` (4 case), `src/lib/auth/__tests__/session.test.ts` (12 case — gồm 1 case blacklist của `dc8323a`), `src/api/client/__tests__/base-env.test.ts` (5 case) | **FIXED & LOCKED** |
| `BUG-DRV-21` | Báo sự cố màn Điều hành: lỗi hiện trên modal (`role="alert"`), giữ form, không nuốt lỗi, chỉ đóng/reset khi thành công (W-DUONG-04) | `src/app/(driver)/dieu-hanh/_hooks/use-operate-trip.ts`, `_components/incident-modal.tsx` | `use-operate-trip.incident.test.ts`, `incident-modal.error.test.tsx`, `use-dieu-hanh-page.incident.test.tsx` (FE-P06 — W-DUONG-05, cùng nhánh `v4/duong-fix-incident`, merge sau docs này) | **FIXED** (test FE-P06 cùng nhánh, chờ merge) |

*(Ghi chú: 5 phát hiện low/medium qua audit code `BUG-DRV-20..24` đã được ghi nhận ở [`BUGS.md`](../../BUGS.md#đã-fix-trong-lần-v4-này-audit-bug-drv-2024). `BUG-DRV-20` (FE-P05) và `BUG-DRV-21` (FE-P06) đã sửa — test FE-P06 merge vào main sau docs này; `BUG-DRV-22..24` theo dõi ở bước sau, không ảnh hưởng 416/416 test pass tại thời điểm đo.)*

---

## 3. Kịch bản hồi quy luồng chính (Core Driver Flows)

- [x] **Đăng nhập & Kiểm quyền Tài xế:** Đăng nhập tài khoản `DRIVER` -> lưu session + `/me` -> điều hướng an toàn; từ chối `CUSTOMER`/`COMPANY_ADMIN` hoặc tài khoản chưa `ACTIVE` qua `AccessDenied`.
- [x] **Lịch chạy & Chi tiết Chuyến:** Xem lịch tuần theo ngày/ca/trạng thái; xác nhận nhận chuyến hoặc từ chối chuyến có lý do; xem chi tiết chuyến, danh sách khách (đã che SĐT) và copy SĐT an toàn.
- [x] **Điều hành Chuyến (Bắt đầu -> Đón/Trả/Thu tiền -> Kết thúc):** Đón khách, thu tiền mặt đúng điều kiện `fareAmount > 0`, xác nhận qua `ConfirmModal` khi kết thúc chuyến; gửi báo cáo sự cố — màn Điều hành hiện lỗi trên modal và giữ form khi API lỗi (BUG-DRV-21), màn chi tiết chuyến giữ hợp đồng reset-sau-khi-gửi (BUG-DRV-07).
- [x] **Hồ sơ tài xế & Phiên JWT 401:** Xem thông tin GPLX/hồ sơ chỉ đọc; tự động refresh 1 lần khi 401 hoặc đăng xuất sạch dù API logout lỗi; đăng xuất gửi `refreshToken` để BE thu hồi phiên, mất refresh token vẫn blacklist access token (BUG-DRV-20).

---

## 4. Liên kết tài liệu liên quan

- **Báo cáo lỗi chi tiết:** [`BUGS.md`](../../BUGS.md)
- **Báo cáo thực thi kiểm thử:** [`docs/testing/execution-report.md`](./execution-report.md)
- **Bằng chứng log terminal:** [`docs/testing/evidence.md`](./evidence.md)
- **Kế hoạch kiểm thử:** [`docs/testing/test-plan.md`](./test-plan.md)
