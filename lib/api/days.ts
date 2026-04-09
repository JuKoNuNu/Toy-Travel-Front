import { api } from "@/lib/api"
import type {
  DayResponse,
  UpdateDayRequest,
  CreatePlaceRequest,
  PlaceResponse,
  ReorderPlacesRequest,
} from "./types"

export const daysApi = {
  update: (dayId: string, body: UpdateDayRequest) =>
    api<DayResponse>(`/api/days/${dayId}`, { method: "PUT", body }),
  remove: (dayId: string) =>
    api<void>(`/api/days/${dayId}`, { method: "DELETE" }),
  addPlace: (dayId: string, body: CreatePlaceRequest) =>
    api<PlaceResponse>(`/api/days/${dayId}/places`, { method: "POST", body }),
  reorderPlaces: (dayId: string, body: ReorderPlacesRequest) =>
    api<void>(`/api/days/${dayId}/reorder`, { method: "POST", body }),
}
