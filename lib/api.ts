/**
 * 백엔드(Spring Boot) REST API 호출을 위한 fetch 래퍼.
 *
 * - 모든 요청에 credentials: 'include' (JSESSIONID 자동 동봉)
 * - state-changing 메서드(POST/PUT/PATCH/DELETE)에는
 *   Spring CookieCsrfTokenRepository가 심어둔 XSRF-TOKEN 쿠키 값을
 *   X-XSRF-TOKEN 헤더로 자동 전송
 * - 비-2xx 응답은 ApiError 로 throw
 * - 401은 호출부에서 잡아서 로그인 페이지로 리다이렉트하는 정책
 */

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080"

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public body?: unknown
  ) {
    super(message)
    this.name = "ApiError"
  }
}

function readCookie(name: string): string | null {
  if (typeof document === "undefined") return null
  const match = document.cookie.match(
    new RegExp("(?:^|; )" + name.replace(/[.$?*|{}()[\]\\/+^]/g, "\\$&") + "=([^;]*)")
  )
  return match ? decodeURIComponent(match[1]) : null
}

interface ApiOptions extends Omit<RequestInit, "body"> {
  body?: unknown
  // multipart 업로드 시 직접 FormData 넘기고 싶을 때
  formData?: FormData
}

export async function api<T = unknown>(
  path: string,
  opts: ApiOptions = {}
): Promise<T> {
  const { body, formData, headers, method = "GET", ...rest } = opts

  const url = path.startsWith("http") ? path : `${API_BASE_URL}${path}`

  const finalHeaders: Record<string, string> = {
    ...(headers as Record<string, string>),
  }

  // CSRF 토큰: GET/HEAD 외 메서드에서 쿠키 → 헤더 복사
  const upperMethod = method.toUpperCase()
  if (!["GET", "HEAD", "OPTIONS"].includes(upperMethod)) {
    const xsrf = readCookie("XSRF-TOKEN")
    if (xsrf) finalHeaders["X-XSRF-TOKEN"] = xsrf
  }

  let finalBody: BodyInit | undefined
  if (formData) {
    finalBody = formData // Content-Type은 브라우저가 자동으로 multipart boundary 포함해 설정
  } else if (body !== undefined) {
    finalHeaders["Content-Type"] = "application/json"
    finalBody = JSON.stringify(body)
  }

  const res = await fetch(url, {
    ...rest,
    method: upperMethod,
    headers: finalHeaders,
    body: finalBody,
    credentials: "include",
  })

  if (!res.ok) {
    let errBody: unknown = undefined
    try {
      errBody = await res.json()
    } catch {
      try {
        errBody = await res.text()
      } catch {}
    }
    throw new ApiError(res.status, `${upperMethod} ${path} → ${res.status}`, errBody)
  }

  // 204 No Content
  if (res.status === 204) return undefined as T

  const contentType = res.headers.get("content-type") || ""
  if (contentType.includes("application/json")) {
    return (await res.json()) as T
  }
  return (await res.text()) as unknown as T
}
