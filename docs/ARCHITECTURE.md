# Kiến Trúc Hệ Thống & Design Patterns (ViVuViet Frontend Driver)

> Ứng dụng **Cổng Tài Xế (`ViVuViet-frontend-driver`)** — Next.js 16 (App Router) + React 19 + TypeScript + Zustand + TanStack Query + Axios, phục vụ tác nghiệp lịch chạy, điều hành chuyến, đón/trả khách, thu tiền mặt và báo cáo sự cố dọc đường.

## 1. Component Diagram (Sơ đồ thành phần)

```mermaid
flowchart TD
    subgraph AppRouter["Presentation Layer — Next.js 16 App Router (8 Pages)"]
        Login["/dang-nhap/page.tsx<br/>Đăng nhập Tài xế"]
        NoPerm["/khong-co-quyen/page.tsx<br/>Trang từ chối quyền"]
        Portal["/(main)/page.tsx<br/>Cổng điều hướng chính"]
        Schedule["/(driver)/lich-chay/page.tsx<br/>Lịch chạy & Nhận/Từ chối lệnh"]
        TripDetail["/(driver)/chuyen/page.tsx<br/>Chi tiết chuyến & Phân công"]
        Operate["/(driver)/dieu-hanh/page.tsx<br/>Điều hành chuyến, Đón/Trả & Thu tiền"]
        Vehicle["/(driver)/xe/page.tsx<br/>Thông tin xe & Giấy tờ"]
        Profile["/(driver)/ho-so/page.tsx<br/>Hồ sơ Tài xế & GPLX"]
    end

    subgraph AuthAndGuards["Auth, RBAC & Providers"]
        Providers["QueryProvider + SessionSync"]
        RequireSess["RequireSession (components/auth/require-session.tsx)"]
        AuthLib["src/lib/auth/{paths,permissions,session,token}.ts"]
    end

    subgraph DomainLayer["Domain Normalizers & State"]
        SessionStore["global-states/session-store.ts"]
        DriverLib["src/lib/driver/{trips,operate,vehicle}.ts"]
        RouteHooks["app/(driver)/*/_hooks/use-{schedule,operate-trip,vehicle,profile}.ts"]
    end

    subgraph ApiLayer["API & Error Normalization Layer"]
        DriverApi["src/api/driver/{profile,trips,vehicle}/api/*"]
        Errors["src/api/driver/errors.ts (runDriverRequest + DriverApiError)"]
        AuthApi["src/api/auth/api/{login,refresh,logout,get-me}.ts"]
        Interceptor["src/api/interceptor.ts (AuthClient + NoAuthClient)"]
    end

    BE[("ViVuViet Backend API<br/>/me/driver/* & /auth/*")]

    AppRouter --> AuthAndGuards
    AppRouter --> DomainLayer
    AuthAndGuards --> AuthLib
    AuthAndGuards --> SessionStore
    DomainLayer --> DriverLib
    DomainLayer --> DriverApi
    DriverApi --> Errors
    Errors --> Interceptor
    AuthApi --> Interceptor
    Interceptor -->|HTTPS / JSON + Bearer JWT| BE
```

---

## 2. Kiến trúc phân tầng (Layered Driver Architecture)

| Tầng | Thư mục | Trách nhiệm |
|---|---|---|
| **App Router & Driver Shell** | `src/app/` | 8 trang Next.js App Router (`dang-nhap`, `khong-co-quyen`, `(main)`, `(driver)/{lich-chay,chuyen,dieu-hanh,xe,ho-so}`), dùng chung `(driver)/layout.tsx` và `RequireSession`. |
| **Auth & RBAC Library** | `src/lib/auth/` | Chuẩn hóa role tiếng Anh/Việt (`permissions.ts`), đọc JWT claims & expiry (`token.ts`), phân giải phiên (`session.ts`), lọc đường dẫn redirect an toàn (`paths.ts`). |
| **Driver Normalizers** | `src/lib/driver/` | Chuyển đổi DTO từ `/me/driver/*` sang ViewModel chuẩn cho lịch chạy (`trips.ts`), màn điều hành & dự kiến thu tiền (`operate.ts`), thông tin xe & 4 giấy tờ (`vehicle.ts`). |
| **Global State (Zustand)** | `src/global-states/session-store.ts` | Lưu `user`, `ready`, `readyWithUser` (tính lại đồng bộ trong `setUser` — `BUG-DRV-02`). |
| **API & Error Wrapper** | `src/api/` | `interceptor.ts` bóc envelope và xử lý `401` refresh rotation; `errors.ts` (`runDriverRequest`) chuẩn hóa lỗi HTTP/nghiệp vụ thành `DriverApiError`. |
| **Utilities** | `src/utils/` | Format tiền tệ, giờ, ngày hết hạn an toàn trước `NaN`/`Invalid Date` (`BUG-DRV-01`), cắt tên tuyến, đọc/ghi `localStorage` an toàn SSR. |

---

## 3. Kiểm chứng Design Patterns trong mã nguồn

| # | Pattern | Cài đặt thực tế trong mã nguồn | Vị trí |
|---|---|---|---|
| 1 | **RBAC & Route Guard Pattern** | `RequireSession` kết hợp `lib/auth/permissions.ts` kiểm tra `DRIVER` / `ROUTE_PERMISSIONS`, tự chuyển sang `/dang-nhap` hoặc `/khong-co-quyen`. | `src/components/auth/require-session.tsx`, `src/lib/auth/permissions.ts` |
| 2 | **Adapter / Normalizer Pattern** | `lib/driver/{trips,operate,vehicle}.ts` tách lớp thích ứng DTO Backend khỏi JSX, ngăn lỗi null/undefined và đồng bộ giá trị tiền dự kiến (`fareAmount`). | `src/lib/driver/*.ts` |
| 3 | **Error Wrapper / Facade Pattern** | `runDriverRequest` bọc toàn bộ API tác nghiệp tài xế, chuyển `ApiError` / `AxiosError` sang `DriverApiError` với thông điệp tiếng Việt thân thiện. | `src/api/driver/errors.ts` |
| 4 | **Interceptor & Token Rotation** | `AuthClient` tự gắn JWT và làm mới bằng `refreshAccessTokenAPI` khi gặp `401`, xóa phiên nếu refresh thất bại. | `src/api/interceptor.ts` |
| 5 | **Custom Hook Orchestration** | `useSchedule`, `useOperateTrip`, `useVehicle`, `useProfile`, `useLogin` đóng gói luồng gọi API, modal xác nhận và cập nhật UI. | `src/app/**/_hooks/use-*.ts` |

---

## 4. Ghi nhận v4 (BUG-DRV-20/21, FE-4)

- **BUG-DRV-20 (logout, `82fc41c` + `dc8323a`)**: `logoutAPI` gửi `wsRequest.refreshToken` để BE thu hồi phiên refresh; khi mất refresh token nhưng còn access token vẫn gọi `POST /auth/logout` (không body) để blacklist access token; clear phiên + cache `/me` kể cả khi API lỗi (`src/lib/auth/session.ts`).
- **BUG-DRV-21 (báo sự cố, `cd95489`)**: `runAction`/`submitIncident` (`dieu-hanh`) ném lỗi ra ngoài thay vì nuốt; `IncidentModal` nhận `error`/`submitting`, hiện `role="alert"`, giữ form, chỉ reset/đóng khi thành công. Màn chi tiết chuyến giữ hợp đồng BUG-DRV-07.

---

## 5. Residual risk (v4)

- **Token lưu `localStorage` (residual risk, F-18):** `src/utils/storage.ts` đọc/ghi `window.localStorage`; `session-store` lưu `accessToken`, `refreshToken`, `accessTokenExpiresAt`, `user` dưới `STORAGE_KEYS.*` (`vvv_driver_*`). Static export (`output: "export"`) không có server BFF giữ cookie `HttpOnly`, nên token đọc được bằng JS nếu có XSS. Kế hoạch phase sau: chuyển token sang cookie `HttpOnly` + `SameSite`, thêm CSP (hiện `next.config.ts` chưa cấu hình security header/CSP), giữ `clearSession()` + xoá cache `/me` như hiện tại.
- **Logout & thu hồi phiên (BUG-DRV-20, `82fc41c` + `dc8323a`):** logout gửi `refreshToken` trong body `wsRequest` để BE thu hồi `AuthSession`; mất refresh token nhưng còn access token vẫn gọi API (không body) để blacklist access token. Không còn token nào → bỏ qua gọi API, vẫn clear phiên local.
- **Env API (FE-4):** tên chuẩn `NEXT_PUBLIC_API_BASE_URL`; `NEXT_PUBLIC_API_URL` deprecated, còn được fallback 1 phiên bản kèm `console.warn` ở dev; không cấu hình → `http://localhost:8080`; cắt `/` cuối (`src/api/client/base.ts`).
- **Báo sự cố (BUG-DRV-21):** màn Điều hành hiện lỗi `role="alert"` và giữ form; hai hook `use-incident-modal.ts` (chuyến/điều hành) độc lập, không ảnh hưởng hợp đồng BUG-DRV-07.
