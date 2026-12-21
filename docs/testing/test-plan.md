# Test plan — Vi Vu Việt Tài xế (ViVuViet-frontend-driver) — Cổng tài xế

> Theo quy ước kỹ thuật và kiểm thử của dự án. Đã triển khai + chạy **Vitest** (functional + integration +
> UI component). Kết quả thực thi sau merge FE-P06 (`npm run test`, đo 21/12/2026 20:37):
> **61 file / 432 case pass 100%** (0 fail; 3 file FE-P06 cộng 16 case: 4+8+4); tại thời điểm commit docs R2
> (16:51) là **58 file / 416 case pass 100%**
> (0 fail; `BUG-DRV-01..21` đã sửa — `BUG-DRV-21` fix trong W-DUONG-04,
> test hồi quy FE-P06 ở W-DUONG-05 (3 file, thêm `use-dieu-hanh-page.incident.test.tsx`
> để đủ quy tắc E.4), cùng nhánh `v4/duong-fix-incident`, cộng thêm sau merge docs này).

## 1. Mục tiêu & phạm vi

- **In-scope**: tiện ích thuần (`utils/format`, `utils/route`, `utils/storage`),
  normalize nghiệp vụ (`lib/driver/operate`, `lib/driver/trips`), orchestration
  auth (`lib/auth/session`, `lib/auth/paths`), Zustand session-store, lớp API
  (envelope + refresh 401 + `driver/errors` + endpoints), UI & hooks.
- **Out-of-scope**: E2E Playwright (§12), backend.
- Điểm nhấn: `src/utils/format.ts` phụ thuộc TZ → mọi test pin
  `TZ=Asia/Ho_Chi_Minh`.

### 1.1. Phân loại ca kiểm thử theo 3 tầng (Functional / UI / Integration)

| Tầng kiểm thử | Số file | Số case | Tiêu chí phân loại |
|---|---:|---:|---|
| **Functional** | 27 | 199 | Logic thuần: `utils/*` (`format`, `route`, `storage` + boundaries), `lib/driver/*` (`operate`, `trips` + boundaries), `lib/auth/paths*`, `(driver)/_utils/schedule*`, `ho-so/_utils/profile*`, `dang-nhap/_utils/status`, `session-store`, `api/types`, `api/client-base`, `api/client/base-env` (mới — FE-P05), `api/driver/errors*`, `trips/api/_shared`, pure hooks không dùng MSW (`use-date-picker`, `use-mounted`, `use-popover-position`) |
| **UI** | 14 | 111 | Component React thuần (`render` với RTL, không MSW): `Icon`, `DatePicker`, `RequireSession`, `Portal`, `TripCard`, `ScheduleBoard`, `RejectTripModal`, `AssignmentPanel`, `IncidentModal`, `TripPassengersPanel`, `ConfirmModal`, `PassengersPanel`, `TripSidebar`, `ReadonlyFields` |
| **Integration** | 17 | 106 | Kiểm thử tích hợp với MSW/HTTP & session: `interceptor`, `method`, `profile-endpoints`, `trips/api/endpoints`, `lib/auth/session*` (+3 case logout BUG-DRV-20), `api/auth/api/logout` (mới — FE-P05), `use-login`, `use-dieu-hanh-page`, `use-access-denied`, `use-driver-access`, `use-logout-button`, `use-require-session`, `DriverHeader`, `LoginForm`, `AccessDenied`, `LogoutButton` |
| **Tổng cộng** | **58** | **416** | Pass 100% (Vitest + jsdom + RTL + MSW) |

## 2. Tham chiếu

- [Kiến trúc hệ thống](../ARCHITECTURE.md) và quy ước kỹ thuật và kiểm thử của dự án (endpoint `src/api/<domain>/api`).
- [Báo cáo lỗi & test hồi quy](../../BUGS.md) (bản đồ bug).
- Kiểu `src/types/*`; route `dang-nhap`, `(main)`, `(driver)/*`.

## 3. Rủi ro & ưu tiên

| Rủi ro | Mức | Vì sao dễ vỡ |
|---|---|---|
| Đăng nhập/kiểm quyền DRIVER | Cao | Không phải DRIVER vẫn vào được |
| Refresh token 401 | Cao | Vòng refresh, mất phiên |
| Tiến độ chuyến & tiền mặt | Cao | Cộng sai fare/collected, chia 0 |
| Che SĐT hành khách (PII) | Cao | Rò rỉ thông tin cá nhân |
| Tách tên tuyến | Trung bình | Nhiều dấu phân cách, 1 vế |
| TZ `formatTime` vs `formatLocalTime` | Trung bình | Nhãn giờ lệch |

## 4. Môi trường

- Vitest + jsdom + RTL + MSW; `TZ=Asia/Ho_Chi_Minh`; `@` → `src`.
- API qua `NEXT_PUBLIC_API_BASE_URL` (chuẩn — FE-4/F-15), fallback
  `NEXT_PUBLIC_API_URL` (deprecated, còn 1 phiên bản), cuối cùng
  `http://localhost:8080` (MSW chặn).
- Lệnh: `npm run test`, `npm run lint`, `npx tsc --noEmit`.

## 5. Chiến lược

- `utils`/`lib`: boundary + error + dữ liệu xấu (ưu tiên ★ theo quy ước kiểm thử của dự án).
- `lib/auth/session`: integration với store + queryClient + MSW (DRIVER/non-DRIVER/network).
- API: envelope, 401 refresh retry 1 lần, refresh fail, đồng thời.
- UI: RTL cho `Icon` (20 icon) và `AccessDenied` (đăng xuất thật qua MSW).
- **KHÔNG test**: code ngoài `src/`.

## 6. Test scenario

| ID | Scenario | Actor | Ưu tiên | Loại case |
|---|---|---|---|---|
| SC-01 | Đăng nhập DRIVER hợp lệ | DRIVER | P0 | Integration |
| SC-02 | Từ chối tài khoản không phải DRIVER / chưa ACTIVE | non-DRIVER | P0 | Integration |
| SC-03 | `/me` lỗi mạng → giữ phiên tạm | DRIVER | P1 | Integration |
| SC-04 | Phiên 401 → refresh & retry 1 lần; refresh chết → logout | DRIVER | P0 | Integration |
| SC-05 | Vận hành chuyến: tiến độ đón/trả, tiền mặt | DRIVER | P0 | Functional |
| SC-06 | Che SĐT hành khách | DRIVER | P0 | Functional |
| SC-07 | Tách tên tuyến lịch chạy | DRIVER | P1 | Functional |
| SC-08 | Lịch tuần: chọn ngày, gán chuyến | DRIVER | P1 | Functional |
| SC-09 | Hồ sơ tài xế + trạng thái GPLX | DRIVER | P1 | Functional |
| SC-10 | Đăng xuất dù API lỗi | DRIVER | P1 | Integration |
| SC-11 | Màn chặn truy cập + đăng xuất | — | P1 | UI |
| SC-12 | Chuẩn hoá lỗi API tài xế | DRIVER | P1 | Functional |
| SC-13 | Env API: ưu tiên `NEXT_PUBLIC_API_BASE_URL`, fallback tên cũ, cắt `/` cuối (FE-P05) | build/deploy | P0 | Functional |
| SC-14 | Logout gửi `refreshToken` để thu hồi phiên; lỗi API vẫn clear (BUG-DRV-20, FE-P05) | DRIVER | P0 | Integration |
| SC-15 | Báo sự cố lỗi → hiển thị lỗi trên modal, giữ form, không nuốt lỗi (BUG-DRV-21, FE-P06 — W-DUONG-04 đã fix, test theo W-DUONG-05) | DRIVER | P0 | UI/Integration |

## 7. Functional test case (trích)

| ID | Bước | Dữ liệu | Kết quả mong đợi | Truy vết |
|---|---|---|---|---|
| TC-01 | `splitRouteName("Hà Nội đi Vinh")` | — | `["Hà Nội","Vinh"]` | `utils/__tests__/route.test.ts` ★ |
| TC-02 | `formatDuration(90)` | — | `"1 giờ 30 phút"` | `utils/__tests__/format.test.ts` ★ |
| TC-03 | `maskPhone("123456")` | 6 số | **hiện trả nguyên bản → BUG-DRV-01** | format.test.ts (`it.fails`) |
| TC-04 | `normalizeOperateTrip` 2 khách chưa thu | — | "Tiền mặt dự kiến" **hiện 0đ → BUG-DRV-02** | `lib/driver/__tests__/operate.test.ts` (`it.fails`) |
| TC-05 | `normalizeOperateTrip` 0 khách | — | `percent=0`, không chia 0 | operate.test.ts |
| TC-06 | `normalizeTripDetail` steps ACCEPTED | — | `[done,done,current,upcoming]` | `lib/driver/__tests__/trips.test.ts` |
| TC-07 | `mapTripStatus("TERMINATED","ACCEPTED")` | — | **hiện `da-nhan` → BUG-DRV-03** | `(driver)/_utils/__tests__/schedule.test.ts` (`it.fails`) |
| TC-08 | `periodFromTime` các mốc 12/14/18 | — | Trưa/Chiều/Tối | schedule.test.ts |
| TC-09 | `pickFocusDate` chỉ có ngày quá khứ | — | lấy ngày cuối | schedule.test.ts |
| TC-10 | `normalizeProfile` status ≠ ACTIVE | — | "Hết hiệu lực", không badge | `ho-so/_utils/__tests__/profile.test.ts` |
| TC-11 | `safeRedirectPath("/dang-nhap?x")` | — | fallback (chống vòng lặp) | `lib/auth/__tests__/paths.test.ts` |
| TC-12 | `runDriverRequest` ApiError | — | `DriverApiError` + status | `api/driver/__tests__/errors.test.ts` |

## 8. UI test case

| ID | Element/Màn | Trạng thái | Hành động | Kết quả mong đợi | A11y |
|---|---|---|---|---|---|
| UI-01 | `Icon` | 20 icon | render | mỗi icon ra `<svg>`, nhận className | — |
| UI-02 | `AccessDenied` | có/không `onRetry` | bấm "Thử lại", "Đăng xuất" | onRetry gọi; đăng xuất xoá phiên + về `/dang-nhap` | heading/role button |
| UI-03 | `/dang-nhap` | default/loading/lỗi | (E2E §12) | — | focus ô lỗi; 320px |
| UI-04 | `/lich-chay`, `/dieu-hanh` | empty/loading/error | (E2E §12) | — | bàn phím; 1280/768 |

## 9. Integration test case

| ID | Đường đi | Giả lập | Kết quả mong đợi |
|---|---|---|---|
| IT-01 | `loginRequest` DRIVER | MSW login+`/me` | lưu token, set user, cache `/me` |
| IT-02 | không phải DRIVER | `/me` authority CUSTOMER | `AuthApiError 403`, xoá phiên + cache |
| IT-03 | `/me` lỗi mạng | MSW 500 | giữ phiên tạm, tên từ identifier |
| IT-04 | `/me` INVALID_TOKEN | MSW 401+refresh 401 | xoá phiên, báo 502 |
| IT-05 | 401 → refresh OK | MSW 401→200 | retry 1 lần, lưu token mới |
| IT-06 | refresh fail | MSW 401+401 | xoá token, `clearSession()` |
| IT-07 | logout API lỗi | MSW 500 | vẫn xoá phiên + cache `/me` |
| IT-08 | 2 request 401 đồng thời | MSW delay | refresh 1 lần |
| IT-09 | `AccessDenied` đăng xuất | MSW logout | routing mock + store cleared |
| IT-10 | logout có refresh token (BUG-DRV-20) | MSW chặn POST `/auth/logout` | body chứa `wsRequest.refreshToken` |
| IT-11 | logout mất refresh token, còn access token | MSW chặn POST | vẫn gọi API không body (blacklist access), clear sạch |
| IT-12 | logout không còn token nào | MSW chặn POST | bỏ qua gọi API (0 request), vẫn clear |

## 9bis. Bổ sung R2 — chi tiết ca kiểm thử FE-P05 (BUG-DRV-20 + FE-4/F-15)

Bộ ca thêm/sửa trong R2 (chạy lần đầu 21/12/2026, toàn bộ PASS — bằng chứng
[`evidence.md` §3/§3bis](./evidence.md)):

| File | Ca kiểm thử | Kết quả mong đợi |
|---|---|---|
| `src/api/client/__tests__/base-env.test.ts` | cả hai biến có → `NEXT_PUBLIC_API_BASE_URL` thắng | URL gốc = biến chuẩn, không cảnh báo deprecated |
| `src/api/client/__tests__/base-env.test.ts` | chỉ có biến cũ → fallback `NEXT_PUBLIC_API_URL` kèm cảnh báo deprecated | dev console in cảnh báo 1 lần |
| `src/api/client/__tests__/base-env.test.ts` | không cấu hình → mặc định `http://localhost:8080` | MSW chặn được |
| `src/api/client/__tests__/base-env.test.ts` | cắt dấu `/` cuối kể cả nhiều dấu | `https://api.example.com///` → `https://api.example.com` |
| `src/api/client/__tests__/base-env.test.ts` | biến cũ có dấu `/` cuối → vẫn cắt | fallback cũng chuẩn hoá |
| `src/api/auth/api/__tests__/logout.test.ts` | có refreshToken → gửi body `wsRequest.refreshToken` để BE thu hồi phiên | body khớp envelope `wsRequest` |
| `src/api/auth/api/__tests__/logout.test.ts` | không có refreshToken → POST không body (BE chỉ blacklist access token) | `data` rỗng |
| `src/api/auth/api/__tests__/logout.test.ts` | refreshToken null/rỗng → không gửi body | không gửi chuỗi rỗng |
| `src/api/auth/api/__tests__/logout.test.ts` | API lỗi (500, envelope code≠0) → reject `ApiError` để caller quyết định clear | hook vẫn clear phiên |
| `src/lib/auth/__tests__/session.test.ts` (nhóm `logoutRequest`) | gửi refreshToken từ session store và xoá sạch phiên + cache `/me` | storage + React Query cache reset |
| `src/lib/auth/__tests__/session.test.ts` (nhóm `logoutRequest`) | dù logoutAPI lỗi vẫn xoá phiên và cache `/me` | không treo phiên chết |
| `src/lib/auth/__tests__/session.test.ts` (nhóm `logoutRequest`) | không còn token nào → bỏ qua gọi API nhưng vẫn clear phiên + cache | 0 request HTTP |
| `src/lib/auth/__tests__/session.test.ts` (nhóm `logoutRequest`) | mất refresh token nhưng còn access token → vẫn gọi API (không body) để blacklist | đúng hành vi BE thật (dc8323a) |
| `src/lib/auth/__tests__/session.test.ts` (nhóm `logoutRequest`) | logout thành công cũng xoá phiên | quay về `/dang-nhap` |

Bộ FE-P06 (BUG-DRV-21 — W-DUONG-04 fix mã, W-DUONG-05 thêm test) chưa vào main
tại thời điểm đo 58/416; merge sau W-LOC-06. 3 file test FE-P06 dự kiến:

| File | Ca kiểm thử | Kết quả mong đợi |
|---|---|---|
| `src/app/(driver)/dieu-hanh/_hooks/__tests__/use-operate-trip.incident.test.ts` | `submitIncident` gọi `reportIncidentAPI` lỗi → hook ném lỗi ra ngoài (không nuốt), `isMutating("incident")` tắt lại; thành công → trả kết quả `true` | caller (page) biết thất bại để giữ modal |
| `src/app/(driver)/dieu-hanh/_components/__tests__/incident-modal.error.test.tsx` | modal nhận `error` → `role="alert"` hiện thông báo; giữ giá trị select + textarea; `isSubmitting` → nút Gửi khoá; gửi thành công → form reset; đóng modal → xoá draft | không mất nội dung đã nhập khi lỗi |
| `src/app/(driver)/dieu-hanh/_hooks/__tests__/use-dieu-hanh-page.incident.test.tsx` | page-level: API lỗi → `incidentOpen` giữ `true`, `incidentError` có message; thành công → modal đóng + lỗi xoá; thử lại → gọi API đúng 1 lần | modal không đóng giả, không double-submit |

Xem thêm [`BUGS.md` BUG-DRV-21](../../BUGS.md) và deviation R2.

## 10. Test data

- Fixtures: `src/test/fixtures/{operate-trip,me,schedule-trips,profile}.ts`.
- `makeOperateData/makePassenger`, `makeMe` (DRIVER/CUSTOMER/PENDING),
  `makeScheduleTrip`, `makeProfile`.
- Ma trận biên: tên tuyến 1 vế/nhiều dấu/rỗng; SĐT rỗng/ngắn/đủ/lạ;
  tiền `0/null/NaN/Infinity/âm`; thời lượng `0/-1/null/NaN/>60`; ISO rỗng/`"abc"`/
  hôm nay (ranh giới `formatWhen`); danh sách rỗng/trùng; token thiếu/hết hạn/refresh chết.

## 11. Entry/exit criteria

- **Entry**: devDeps test đã cài; `npm run lint` + `npx tsc --noEmit` xanh.
- **Exit**: 416/416 case pass (tại thời điểm W-LOC-06; sẽ tăng thêm bộ FE-P06 khi merge W-DUONG-05); `BUG-DRV-01..21` đã sửa kèm test hồi quy trong `BUGS.md`; không `.skip`.

## 12. Lệch đã biết / rủi ro còn lại

- **BUG-DRV-21** (báo sự cố nuốt lỗi): ĐÃ FIX trong W-DUONG-04
  (nhánh `v4/duong-fix-incident`); bộ test hồi quy FE-P06 ở W-DUONG-05 (3 file
  test cùng nhánh, thêm 1 file page-level để đủ E.4 ≥3 file test) — docs này
  commit trước nhánh đó nên số case tổng sẽ tăng sau merge (deviation R2);
  các mục khác xem `BUGS.md`.
- **Commit bổ sung `dc8323a`** (Lộc, ngoài kế hoạch): logout vẫn gọi API
  blacklist access token khi mất refresh token — thuộc BUG-DRV-20, net nhỏ
  (+20/−4), test đi kèm trong `session.test.ts`; đã ghi deviation R2.
- E2E Playwright chưa chạy (thiếu browser). Cần backend + seed tài xế để chạy.
- Rủi ro thấp khác: `formatMoney(NaN/Infinity)` ra `"NaN ₫"`/`"∞ ₫"`;
  `formatTime` (TZ cố định) vs `formatLocalTime` (TZ máy) có thể lệch khi máy
  không ở `Asia/Ho_Chi_Minh`; `useLogin` còn phụ thuộc nút disabled ở 1 nhánh.
