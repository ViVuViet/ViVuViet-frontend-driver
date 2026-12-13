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
