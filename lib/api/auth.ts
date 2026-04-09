import { api, API_BASE_URL } from "@/lib/api"
import type { MeResponse } from "./types"

export async function getMe(): Promise<MeResponse> {
  return api<MeResponse>("/auth/me")
}

export async function logout(): Promise<void> {
  await api<void>("/auth/logout", { method: "POST" })
}

/**
 * 백엔드 OAuth2 로그인 엔드포인트로 풀 페이지 이동.
 * Spring이 Google 콜백 처리 후 application-local.yml의
 * `oauth2.success-redirect`로 리다이렉트해줌 (기본: /dashboard).
 */
export function googleLoginUrl(): string {
  return `${API_BASE_URL}/oauth2/authorization/google`
}
