import { authApi } from "../../method";
import { wrapRequest } from "../../types";

/*
 * BUG-DRV-20: BE `AuthController.logout` chỉ thu hồi phiên refresh khi nhận
 * `refreshToken` trong body (envelope `wsRequest`, body tuỳ chọn). Không gửi
 * token ⇒ refresh token cũ vẫn mint được access token mới nếu bị đánh cắp.
 */
export function logoutAPI(refreshToken?: string | null): Promise<void> {
  const payload = refreshToken ? { refreshToken } : undefined;

  return authApi.post<void>("/auth/logout", payload ? wrapRequest(payload) : undefined);
}
