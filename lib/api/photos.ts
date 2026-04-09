import { api, API_BASE_URL } from "@/lib/api"
import type { PhotoResponse } from "./types"

export const photosApi = {
  upload: (placeId: string, file: File, caption?: string) => {
    const fd = new FormData()
    fd.append("file", file)
    fd.append("placeId", placeId)
    if (caption) fd.append("caption", caption)
    return api<PhotoResponse>("/api/photos", { method: "POST", formData: fd })
  },
  remove: (photoId: string) =>
    api<void>(`/api/photos/${photoId}`, { method: "DELETE" }),
}

/**
 * 백엔드가 반환한 사진 URL이 상대경로(`/uploads/xxx.jpg`)일 경우
 * API_BASE_URL을 붙여 절대경로로 만든다.
 * 이미 절대경로라면 그대로 반환.
 */
export function resolvePhotoUrl(url: string): string {
  if (!url) return url
  if (/^https?:\/\//.test(url)) return url
  return `${API_BASE_URL}${url.startsWith("/") ? "" : "/"}${url}`
}
