# Bug report — Vi Vu Việt Tài xế (ViVuViet-frontend-driver)

Chạy `npm run test`: **61 file / 432 case pass** sau khi merge FE-P06 (R3
20:37 ngày 21/12/2026, `temp/v4-log/R3-test-fe-driver.log`); tại thời điểm commit
docs R2 (W-LOC-06, 16:51) là **416/416 case pass** (58 file). **Không còn case
`it.fails`** — mọi test hồi quy của các bug dưới đây đang xanh, phủ đúng hành vi
đã sửa.

Quy trình: đọc code → kết luận **code sai** → giữ
test làm bằng chứng + regression → sửa code cho khớp hợp đồng.

> **Trạng thái R2 (21/12/2026):**
> - `BUG-DRV-01..19` — FIXED & LOCKED từ các lần trước (bảng hồi quy:
>   [`docs/testing/regression-checklist.md`](docs/testing/regression-checklist.md)).
> - `BUG-DRV-20` logout mất phiên refresh — **FIXED** (W-LOC-03/04/05 của Lê
>   Quang Lộc trên `v4/loc-fix-driver`: normalize `NEXT_PUBLIC_API_BASE_URL`
>   FE-4; logout gửi `wsRequest.refreshToken`; commit bổ sung `dc8323a` —
>   ngoài kế hoạch, đã ghi deviation — giữ gọi API blacklist access token khi
>   mất refresh token) + test FE-P05 (`logout.test.ts`, `base-env.test.ts`,
>   `session.test.ts`).
> - `BUG-DRV-21` báo sự cố nuốt lỗi — **FIXED** (W-DUONG-04 của Vũ Hoàng
>   Dương trên `v4/duong-fix-incident`: modal hiện lỗi `role="alert"`, giữ
>   form, không nuốt lỗi) + test FE-P06 theo W-DUONG-05 (cùng nhánh, commit
>   ngay sau W-DUONG-04 — docs này đi trước theo thứ tự R2, deviation đã ghi).
> - `BUG-DRV-22..24` — audit còn treo, theo dõi ở bước sau.

> **BUG-DRV-01..09 đã được fix** (DRV-06..09 trong lần trước). Bằng chứng code:
> - BUG-DRV-01 `maskPhone` — `src/utils/format.ts:47-58`.
> - BUG-DRV-02 "Tiền mặt dự kiến" — `src/lib/driver/operate.ts:108`.
> - BUG-DRV-03 `TERMINATED` — `src/app/(driver)/_utils/schedule.ts:120,156`.
> - BUG-DRV-04 open-redirect — `src/lib/auth/paths.ts:14`.
> - BUG-DRV-05 kẹp ghế — `src/lib/driver/trips.ts:190-195`.
> - BUG-DRV-06 copy SĐT — `.../dieu-hanh/_components/passengers-panel.tsx:76-98`,
>   `.../chuyen/_components/trip-passengers-panel.tsx:31-52`.
> - BUG-DRV-07 select/textarea controlled —
>   `.../(chuyen|dieu-hanh)/_hooks/use-incident-modal.ts`.
> - BUG-DRV-08 che SĐT màn chi tiết chuyến — `src/lib/driver/trips.ts:279`.
> - BUG-DRV-09 thao tác vận hành lỗi được báo —
>   `.../dieu-hanh/_hooks/use-dieu-hanh-page.ts`.

---

## Đã fix trong lần này (các mục "Ghi nhận thêm" cũ)

Các mục rủi ro thấp được nêu cuối báo cáo trước đã được đưa thành bug và sửa
triệt để, kèm test hồi quy.

### BUG-DRV-10 — `formatMoney` không chặn NaN/Infinity → "NaN ₫"/"∞ ₫"

- **Đã fix**: `formatMoney` nhận `number | null | undefined`, trả `"—"` khi
  giá trị null/NaN/±Infinity — `src/utils/format.ts:60-65`.
- **Test hồi quy**: `src/utils/__tests__/format-boundaries.test.ts` (case
  "formatMoney chặn NaN/Infinity/null/undefined → —").

### BUG-DRV-11 — Lệch múi giờ giữa `formatTime` và `formatLocalTime`/`formatInspection`

- **Đã fix**: mọi formatter giờ/ngày dùng chung `TIME_ZONE = "Asia/Ho_Chi_Minh"`:
  `localTimeFormatter` (`format.ts:14-19`), `datePartsFormatter`
  (`format.ts:22-27`), `dayMonthFormatter` (`format.ts:29-33`); `formatWhen` so
  "hôm nay" theo TZ cố định (`format.ts:99-102`); `formatInspection` lấy
  tháng/năm qua `formatToParts` theo TZ cố định (`format.ts:133-140`).
- **Test hồi quy**: `src/utils/__tests__/format-boundaries.test.ts` (nhóm
  "đồng bộ timezone cố định HCM…").

### BUG-DRV-12 — Session không theo dõi `expiresIn` → phiên "sống" khi token hết hạn

- **Đã fix**: thêm `STORAGE_KEYS.accessTokenExpiresAt`; `login` ghi mốc hết hạn
  từ `expiresIn`; `getStoredTokenExpiresAt`/`isAccessTokenExpired`/`hasStoredToken`
  đọc lại — `src/global-states/session-store.ts:83-131`. Access token hết hạn và
  không còn refresh token ⇒ `hasStoredToken()` trả `false`; còn refresh token thì
  vẫn cho khôi phục (interceptor tự refresh).
- **Test hồi quy**: `src/global-states/__tests__/session-store.test.ts` (nhóm
  "theo dõi hạn access token").

### BUG-DRV-13 — `useLogin` không chặn double-submit ở tầng hook

- **Đã fix**: thêm `submittingRef` (ref cập nhật đồng bộ) chặn ở đầu
  `handleSubmit` — `src/app/dang-nhap/_hooks/use-login.ts:40,55,74,106`.
- **Test hồi quy**: `src/app/dang-nhap/_hooks/__tests__/use-login.test.ts`.

### BUG-DRV-14 — `session-store.login` để sót refresh token cũ

- **Đã fix**: khi response không có `refreshToken` mới thì **xoá** token cũ —
  `src/global-states/session-store.ts:52-60`.
- **Test hồi quy**:
  `src/global-states/__tests__/session-store.test.ts`,
  `src/lib/auth/__tests__/session-boundaries.test.ts`.

### BUG-DRV-15 — Nút "Copy SĐT" nuốt lỗi / copy chuỗi rỗng / không phản hồi

- **Đã fix**: cả hai nút copy (điều hành + chi tiết chuyến) kiểm tra SĐT rỗng
  (cảnh báo, không copy), bọc `try/catch` và `alert` khi clipboard lỗi, phản hồi
  "Đã copy" khi thành công —
  `passengers-panel.tsx:76-98`, `trip-passengers-panel.tsx:31-52`.
- **Test hồi quy**: `.../dieu-hanh/_components/__tests__/passengers-panel.test.tsx`,
  `.../chuyen/_components/__tests__/trip-passengers-panel.test.tsx`.

### BUG-DRV-16 — "Thu tiền" im lặng khi `fareAmount ≤ 0`/NaN

- **Đã fix**: nút "Thu tiền" bị khoá khi giá vé không hợp lệ, kèm `title` giải
  thích — `passengers-panel.tsx:50-69,168-169`.
- **Test hồi quy**: `passengers-panel.test.tsx` (case giá vé NaN → nút khoá).

### BUG-DRV-17 — `ConfirmModal` là component chết; "Kết thúc chuyến" kết thúc ngay

- **Đã fix**: `ConfirmModal` thành component controlled
  (`open`/`title`/`description`/`confirmLabel`/`busy`/`onConfirm`/`onCancel`) —
  `.../dieu-hanh/_components/confirm-modal.tsx`. `useDieuHanhPage` thêm
  `confirmEndOpen`/`requestEndTrip`/`confirmEndTrip`
  (`use-dieu-hanh-page.ts:23,48,51`); nút "Kết thúc chuyến" mở hộp thoại; chỉ khi
  xác nhận mới gọi API — `.../dieu-hanh/page.tsx`.
- **Test hồi quy**: `.../dieu-hanh/_components/__tests__/confirm-modal.test.tsx`,
  `.../dieu-hanh/_hooks/__tests__/use-dieu-hanh-page.test.tsx` (nhóm "xác nhận
  kết thúc chuyến").

### BUG-DRV-18 — `lateMinutes` không được set trong normalize ⇒ badge "Trễ" chỉ có ở fixture

- **Đã fix**: thêm `lateMinutes` vào `ScheduleTrip` (`src/types/driver.ts`),
  tính trong `normalizeDriverTrip` từ `actualDepartureAt` vs `departureAt`
  (`src/lib/driver/trips.ts` `computeLateMinutes`) và truyền qua
  `scheduleTripToTrip` (`src/app/(driver)/_utils/schedule.ts`).
- **Test hồi quy**: `src/lib/driver/__tests__/trips.test.ts`,
  `src/app/(driver)/_utils/__tests__/schedule.test.ts`.

### BUG-DRV-19 — `use-operate-trip.ts` export dead (`startTrip`/`reload`/`today`)

- **Đã fix**: xoá các export không dùng cùng helper đồng hồ
  (`useSyncExternalStore`, `todayKey`…) — `.../dieu-hanh/_hooks/use-operate-trip.ts`.

---

## Đã fix trong lần v4 này (audit BUG-DRV-20..24)

> Sinh từ phiên audit đọc code + đối chiếu backend `ViVuViet-backend`.

### BUG-DRV-20 — `logoutAPI` không gửi `refreshToken` ⇒ không thu hồi phiên refresh ở backend

- **Mức**: Cao (bảo mật/phiên).
- **Vị trí**: `src/api/auth/api/logout.ts` (trước đây `authApi.post("/auth/logout")`
  không body); gọi từ `src/lib/auth/session.ts`.
- **Thực vs mong đợi**: BE `AuthController.logout`
  (`.../controller/auth/AuthController.java:49-60`) chỉ lấy `refreshToken` từ
  body; `AuthServiceImpl.logout` chỉ revoke `AuthSession` khi có `refreshToken`,
  còn lại chỉ blacklist access token. FE bỏ trống body ⇒ refresh token cũ vẫn
  mint được access token mới nếu bị đánh cắp.
- **Đã fix (W-LOC-04, Lê Quang Lộc)**: `logoutAPI(refreshToken?)` gửi
  `wrapRequest({ refreshToken })` khi có token; `logoutRequest` đọc token từ
  storage của session store — còn access token (kể cả mất refresh token) vẫn
  gọi API để blacklist access token (commit bổ sung `dc8323a`, ngoài kế hoạch,
  deviation đã ghi), không còn token nào thì bỏ qua gọi API; API lỗi vẫn clear
  phiên + cache `/me` (`src/lib/auth/session.ts`).
- **Test hồi quy (FE-P05)**: `src/api/auth/api/__tests__/logout.test.ts` (4 case —
  assert body `wsRequest.refreshToken`),
  `src/lib/auth/__tests__/session.test.ts` (nhóm `logoutRequest` — 4 case,
  gồm 1 case của `dc8323a`), `src/api/client/__tests__/base-env.test.ts`
  (5 case env, kèm fix FE-4/F-15).

### BUG-DRV-21 — "Báo sự cố" ở màn Điều hành nuốt lỗi im lặng

- **Mức**: Trung bình (trái tinh thần BUG-DRV-09).
- **Vị trí**: `src/app/(driver)/dieu-hanh/_hooks/use-dieu-hanh-page.ts`
  (nhánh `catch {}` rỗng) + `_hooks/use-incident-modal.ts` (reset form ngay khi
  bấm Gửi, không chờ kết quả API).
- **Thực vs mong đợi**: `reportIncidentAPI` lỗi → modal đứng im, tài xế không
  biết vì sao, nội dung đã nhập bị mất. Mong đợi: lỗi hiện trên modal
  (`role="alert"`), giữ nội dung form, chỉ đóng/reset khi thành công.
- **Trạng thái**: **FIXED** (W-DUONG-04, Vũ Hoàng Dương, nhánh
  `v4/duong-fix-incident` — merge vào main sau docs này theo kế hoạch R2;
  test FE-P06 theo ở W-DUONG-05 ngay sau trên cùng nhánh). Phạm vi fix: `runAction`/`submitIncident` ở
  `use-operate-trip.ts` trả kết quả (`boolean`) và ném lỗi ra ngoài — không nuốt
  lỗi; `submitIncident` KHÔNG đóng modal khi API lỗi; `IncidentModal` nhận
  `error`/`submitting`, hiện lỗi bằng `role="alert"`, giữ nguyên nội dung form,
  disable nút Gửi khi đang submitting, chỉ reset/đóng khi thành công.
- **Test hồi quy (FE-P06 — W-DUONG-05, commit ngay sau W-DUONG-04 trên cùng
  nhánh, trước khi docs này merge)**: 3 file —
  `src/app/(driver)/dieu-hanh/_hooks/__tests__/use-operate-trip.incident.test.ts`
  (hook `useOperateTrip`: `reportIncidentAPI` lỗi → ném lỗi, giữ trạng thái
  `isMutating("incident")` tắt sau khi xong; thành công trả `true`),
  `src/app/(driver)/dieu-hanh/_components/__tests__/incident-modal.error.test.tsx`
  (modal nhận `error`/`submitting`: `role="alert"`, giữ nội dung form, disable
  nút Gửi khi submitting, xóa form chỉ khi gửi thành công) và
  `src/app/(driver)/dieu-hanh/_hooks/__tests__/use-dieu-hanh-page.incident.test.tsx`
  (page-level: lỗi API → modal còn mở + có lỗi, form giữ nguyên; thành công →
  modal đóng + form reset; thử lại gọi lại 1 lần). File test thứ 3 thêm để đủ
  quy tắc E.4 (≥3 file test/commit) — deviation đã ghi.
  Modal ở màn chi tiết chuyến (`chuyen/`) giữ nguyên hợp đồng BUG-DRV-07
  (reset ngay khi gửi) — hai bản hook độc lập, không ảnh hưởng nhau.

### BUG-DRV-22 — Checkbox "Ghi nhớ đăng nhập" vô tác dụng

- **Mức**: Thấp–Trung bình.
- **Vị trí**: `src/app/dang-nhap/_hooks/use-login.ts:75` truyền `remember` →
  `src/lib/auth/session.ts:55` `loginRequest` **bỏ qua** `remember`
  (`src/types/auth.ts:11`).
- **Thực vs mong đợi**: token luôn ghi `localStorage` bất kể tick hay không.
  Mong đợi: không tick ⇒ phiên chỉ trong tab (sessionStorage) / không persist.

### BUG-DRV-23 — Debug log sót trong mã nguồn

- **Mức**: Thấp (dọn code).
- **Vị trí**: `src/app/(driver)/chuyen/_hooks/use-chuyen-page.ts:128,132`
  (`// console.log("try tryt")`, `// console.log("done try")`). Đề xuất xoá.

### BUG-DRV-24 — Luồng cập nhật hồ sơ tài xế chết (dead export)

- **Mức**: Thấp.
- **Vị trí**: `src/app/(driver)/ho-so/_hooks/use-profile.ts:65-83` trả `update`
  nhưng không component nào dùng; `updateProfileAPI`
  (`src/api/driver/profile/api/update-profile.ts:15`) chỉ được gọi ở nhánh chết
  này. Các panel hồ sơ hiện read-only. Đề xuất: nối vào UI hoặc xoá để tránh chết.

---

## Điểm yếu còn lại (rủi ro thấp, chưa chắc là bug)

- `normalizeOperateTrip` `progress.boarded` không tính khách `DROPPED_OFF`
  (`src/lib/driver/operate.ts:93`); test `operate.test.ts` assert đúng hành vi
  này ⇒ coi là hiện trạng, nhưng header "x/y khách đã đón" dễ gây hiểu nhầm.
- `progress.totalStops = Math.max(2, … ? 2 : 1)` luôn = 2
  (`src/lib/driver/operate.ts:96`) — biểu thức dư, nên rút gọn.
- `listTripsAPI` ghép chi tiết cho **mọi** chuyến trong danh sách
  (`src/api/driver/trips/api/list-trips.ts:18-33`) — N+1 khi list dài; xem
  quy ước tối ưu hiệu năng API (chỉ ghép cho trang đang hiển thị / dùng cache).
- `ho-so/_utils/profile.ts:25` in "Ngày hết hạn" GPLX dạng ISO thô
  (`2027-05-01`) thay vì `dd/mm/yyyy`.
- `use-operate-trip.ts` `runAction` không tự chặn double-tap cùng action (chỉ
  dựa nút disabled); bấm nhanh trước khi re-render có thể gửi 2 request.
- `use-require-session.ts` chỉ kiểm `hasStoredToken()` trong effect khi
  `hydrated`/`user` đổi ⇒ phiên hết hạn *giữa chừng* không redirect ngay (dựa
  interceptor 401) — gap UX, không phải lỗi correctness.

---

## Ghi nhận giữ nguyên có chủ đích

- **Reset form "Báo sự cố" ngay trong `handleSubmit`** (không chờ API): GIỮ
  NGUYÊN theo hợp đồng test BUG-DRV-07 (`chuyen/_components/__tests__/incident-modal.test.tsx`
  — "sau khi gửi, form phải được xoá"). Modal ở **màn chi tiết chuyến** đóng khi
  API thành công, lỗi đã được báo ở tầng hook. Riêng **màn Điều hành**
  (`dieu-hanh/`) đổi hành vi theo BUG-DRV-21 (chỉ reset khi thành công, lỗi hiện
  trên modal) — hai thư mục dùng 2 bản `use-incident-modal.ts` độc lập, hợp đồng
  test BUG-DRV-07 không bị ảnh hưởng.
