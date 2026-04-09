import { api } from "@/lib/api"
import type {
  CreateTripRequest,
  UpdateTripRequest,
  TripSummary,
  TripDetail,
  DayResponse,
  CreateDayRequest,
} from "./types"

export const tripsApi = {
  list: () => api<TripSummary[]>("/api/trips"),
  get: (tripId: string) => api<TripDetail>(`/api/trips/${tripId}`),
  create: (body: CreateTripRequest) =>
    api<TripDetail>("/api/trips", { method: "POST", body }),
  update: (tripId: string, body: UpdateTripRequest) =>
    api<TripDetail>(`/api/trips/${tripId}`, { method: "PUT", body }),
  remove: (tripId: string) =>
    api<void>(`/api/trips/${tripId}`, { method: "DELETE" }),
  togglePublic: (tripId: string) =>
    api<TripDetail>(`/api/trips/${tripId}/toggle-public`, { method: "POST" }),
  addDay: (tripId: string, body: CreateDayRequest = {}) =>
    api<DayResponse>(`/api/trips/${tripId}/days`, { method: "POST", body }),
  // 익명 공개 공유 페이지
  getShared: (shareId: string) =>
    api<TripDetail>(`/api/share/${shareId}`),
}
