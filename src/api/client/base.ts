import type { AxiosRequestConfig } from "axios";

/*
 * FE-4 / F-15: thống nhất tên biến môi trường `NEXT_PUBLIC_API_BASE_URL`.
 * Tên cũ `NEXT_PUBLIC_API_URL` còn được nhận làm fallback trong 1 phiên bản
 * (deprecated) để các môi trường đang deploy không vỡ.
 */
const rawBaseUrl =
  process.env.NEXT_PUBLIC_API_BASE_URL ??
  process.env.NEXT_PUBLIC_API_URL ??
  "http://localhost:8080";

if (
  !process.env.NEXT_PUBLIC_API_BASE_URL &&
  process.env.NEXT_PUBLIC_API_URL &&
  process.env.NODE_ENV !== "production"
) {
  console.warn(
    "[driver] NEXT_PUBLIC_API_URL đã deprecated, hãy dùng NEXT_PUBLIC_API_BASE_URL (fallback còn 1 phiên bản)."
  );
}

export const API_ROOT_URL = rawBaseUrl.replace(/\/+$/, "");

export const API_BASE_URL = API_ROOT_URL;

export const CLIENT_CONFIG: AxiosRequestConfig = {
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: { "Content-Type": "application/json" },
};
