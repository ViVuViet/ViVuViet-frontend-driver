# Bằng chứng Build Production — Cổng Tài xế (`ViVuViet-frontend-driver`)

- **Framework:** Next.js `16.4.5` (`output: "export"`, React `19.3.0`, TypeScript, Tailwind CSS)
- **Lệnh build:** `npm run build` (hoặc `npx next build --webpack` trong môi trường dùng proxy nội bộ cho Google Fonts)
- **Thư mục xuất tĩnh (Cloudflare Pages):** `out/` (gồm 6 route trang + `/_not-found` + `/icon.svg` prerender tĩnh)
- **Biến môi trường cấu hình lúc build:** `NEXT_PUBLIC_API_BASE_URL` (xem [.env.example](../.env.example), trỏ tới `https://vivuviet-backend-abq6.onrender.com` ở production; tên cũ `NEXT_PUBLIC_API_URL` deprecated, còn fallback 1 phiên bản — FE-4/F-15)
- **Thứ tự ưu tiên URL backend:** `NEXT_PUBLIC_API_BASE_URL` → `NEXT_PUBLIC_API_URL` (deprecated) → `http://localhost:8080`; dấu `/` cuối được cắt bỏ. Xem thêm README mục "Thứ tự ưu tiên biến môi trường API".
- **Trạng thái kiểm chứng:** Exit code `0` — biên dịch thành công, kiểm tra kiểu TypeScript sạch, sinh đủ các trang tĩnh tại `out/`.

## Kết quả chạy lệnh terminal thực tế

```text
> npx next build --webpack

▲ Next.js 16.4.5 (webpack)
✓ Running next.config.ts took 72ms
- Experiments (use with caution):
  ✓ agentFeedback
  · instantInsights

  Creating an optimized production build ...
✓ Compiled successfully in 12.8s
  Running TypeScript ...
  Finished TypeScript in 5.7s ...
  Collecting page data using 7 workers ...
  Generating static pages using 7 workers (0/9) ...
  Generating static pages using 7 workers (2/9)
  Generating static pages using 7 workers (4/9)
  Generating static pages using 7 workers (6/9)
✓ Generating static pages using 7 workers (9/9) in 628ms
  Finalizing page optimization ...
  Collecting build traces ...

Route (app)
┌ ○ /
├ ○ /_not-found
├ ○ /chuyen
├ ○ /dang-nhap
├ ○ /dieu-hanh
├ ○ /ho-so
├ ○ /icon.svg
└ ○ /lich-chay


○  (Static)  prerendered as static content
```

- **Production URL (Cloudflare Pages):** https://vivuviet-frontend-driver.pages.dev/
