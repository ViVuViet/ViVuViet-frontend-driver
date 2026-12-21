# Vi Vu Việt — Cổng Tài xế (`ViVuViet-frontend-driver`)

Ứng dụng web **Cổng Tài xế** thuộc hệ thống đặt vé và điều hành vận tải hành khách **Vi Vu Việt**, hỗ trợ tài xế đăng nhập, xem lịch chạy tuần/ngày, nhận hoặc từ chối lệnh phân công, điều hành chuyến xe theo thời gian thực (chuẩn bị, xuất bến, đón/trả khách, thu tiền mặt, báo cáo sự cố), theo dõi thông tin phương tiện cùng giấy tờ đăng kiểm và quản lý hồ sơ cá nhân.

---

## Ngăn xếp công nghệ

- **Framework:** Next.js 16 (App Router, `output: "export"` static export)
- **UI & Ngôn ngữ:** React 19, TypeScript 5, Tailwind CSS v4
- **State & Data Fetching:** Zustand, TanStack React Query, Axios
- **Kiểm thử & Chất lượng mã:** Vitest, Testing Library, MSW, ESLint

---

## Đường dẫn Production trực tuyến

| Thành phần | Nền tảng | Đường dẫn |
|---|---|---|
| **Backend API** | Render Free Tier | https://vivuviet-backend-abq6.onrender.com/ |
| **Backend Swagger UI** | Render Free Tier | https://vivuviet-backend-abq6.onrender.com/swagger-ui/index.html |
| **Cổng Tài xế** | Cloudflare Pages | https://vivuviet-frontend-driver.pages.dev/ |
| **Cổng Hành khách** | Cloudflare Pages | https://vivuviet-frontend-user.pages.dev/ |
| **Cổng Quản trị** | Cloudflare Pages | https://vivuviet-frontend-admin.pages.dev/ |

> **Lưu ý quan trọng cho giảng viên và người dùng thử nghiệm:**
> Backend của hệ thống được triển khai trên **Render Free Tier** (server không bật 24/7 và sẽ tự động ngủ khi không có request trong một khoảng thời gian). Khi bắt đầu kiểm thử hoặc sử dụng, vui lòng mở trước trang **Swagger UI** tại https://vivuviet-backend-abq6.onrender.com/swagger-ui/index.html và **đợi server khởi động xong (khoảng 30–60 giây cho đến khi Swagger UI tải hoàn tất)** rồi mới truy cập vào 3 cổng Frontend trên Cloudflare Pages (`driver`, `user`, `admin`) để hệ thống hoạt động ổn định, tránh lỗi timeout ở các request đầu tiên.

---

## Tài khoản mẫu để kiểm thử

Mật khẩu dùng chung cho các tài khoản mẫu: `Password123!`

| Email | Vai trò | Mục đích |
|---|---|---|
| `driver1@vivuviet.vn` | `DRIVER` | Tài khoản tài xế mẫu số 1 |
| `driver2@vivuviet.vn` | `DRIVER` | Tài khoản tài xế mẫu số 2 |

---

## Triển khai trên Cloudflare Pages

Dự án được cấu hình xuất tĩnh (`output: "export"` và `images: { unoptimized: true }` trong `next.config.ts`) để triển khai trực tiếp lên **Cloudflare Pages**:

- **Node.js version:** `22` (xem `.nvmrc`)
- **Build command:** `npm run build` (xuất static files ra thư mục `out/`)
- **Build output directory:** `out`
- **Biến môi trường (Environment Variable):**
  ```env
  NEXT_PUBLIC_API_BASE_URL=https://vivuviet-backend-abq6.onrender.com
  ```

> **Lưu ý (FE-4):** tên biến chuẩn là `NEXT_PUBLIC_API_BASE_URL`. Tên cũ
> `NEXT_PUBLIC_API_URL` đã deprecated nhưng vẫn được nhận làm fallback trong
> 1 phiên bản (ưu tiên theo thứ tự: `NEXT_PUBLIC_API_BASE_URL` →
> `NEXT_PUBLIC_API_URL` → `http://localhost:8080`).

### Thứ tự ưu tiên biến môi trường API (FE-4/F-15)

`src/api/client/base.ts` chọn URL gốc của backend theo thứ tự:

1. `NEXT_PUBLIC_API_BASE_URL` — **tên chuẩn**, ưu tiên cao nhất;
2. `NEXT_PUBLIC_API_URL` — tên cũ, deprecated, chỉ còn được nhận trong 1 phiên bản
   (dev console sẽ in cảnh báo khi chỉ cấu hình tên cũ);
3. `http://localhost:8080` — mặc định khi không cấu hình.

URL được chọn luôn được cắt dấu `/` thừa ở cuối (`https://api.example.com/` →
`https://api.example.com`) trước khi gán vào axios client.

---

## Chạy và kiểm thử trên môi trường Local

### 1. Cài đặt dependencies

```bash
npm install
```

### 2. Cấu hình biến môi trường (tùy chọn)

Mặc định ứng dụng gọi `http://localhost:8080` nếu không cấu hình biến môi trường. Để trỏ tới Backend Render hoặc local khác, tạo tệp `.env.local`:

```env
NEXT_PUBLIC_API_BASE_URL=https://vivuviet-backend-abq6.onrender.com
```

### 3. Các lệnh phát triển và kiểm thử

```bash
# Chạy dev server tại http://localhost:3000
npm run dev

# Chạy toàn bộ unit & integration test (Vitest)
npm run test

# Kiểm tra quy tắc ESLint
npm run lint

# Kiểm tra kiểu TypeScript
npm run typecheck

# Build static export ra thư mục out/
npm run build
```

---

## Tài liệu kỹ thuật liên quan

- [Kiến trúc hệ thống & Design Patterns](docs/ARCHITECTURE.md)
- [Ma trận truy xuất yêu cầu (RTM)](docs/REQUIREMENTS_TRACEABILITY.md)
- [Danh mục đặc tả tính năng theo 3 Sprint](docs/features/README.md)
- [Kế hoạch kiểm thử](docs/testing/test-plan.md) & [Báo cáo lỗi BUG-DRV-01..24](BUGS.md)

---

## Trạng thái kiểm thử (R2 — 21/12/2026)

- `npm run test`: **61 file / 432 case pass 100%** (0 fail, 0 skip, 0 `it.fails`)
  — đo lúc 20:37 ngày 21/12/2026 sau khi merge bộ FE-P06
  (`temp/v4-log/R3-test-fe-driver.log`); trước merge FE-P06 là 58 file / 416 case
  (đo 16:51 cùng ngày).
- `npx tsc --noEmit` + `npm run lint` + `npm run build`: sạch lỗi.
- Bug đã sửa kèm test hồi quy: `BUG-DRV-01..21` (chi tiết tại [BUGS.md](BUGS.md));
  audit còn `BUG-DRV-22..24` theo dõi ở bước sau.
- Bộ test FE-P06 (BUG-DRV-21 — 3 file `use-operate-trip.incident.test.ts`,
  `incident-modal.error.test.tsx`, `use-dieu-hanh-page.incident.test.tsx`)
  đã merge vào main (`400757f`) — số liệu trên (61/432) là sau merge.
