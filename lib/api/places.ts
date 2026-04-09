import { api } from "@/lib/api"
import type {
  PlaceResponse,
  UpdatePlaceRequest,
  MovePlaceRequest,
} from "./types"

export const placesApi = {
  update: (placeId: string, body: UpdatePlaceRequest) =>
    api<PlaceResponse>(`/api/places/${placeId}`, { method: "PUT", body }),
  remove: (placeId: string) =>
    api<void>(`/api/places/${placeId}`, { method: "DELETE" }),
  move: (placeId: string, body: MovePlaceRequest) =>
    api<PlaceResponse>(`/api/places/${placeId}/move`, { method: "POST", body }),
}
