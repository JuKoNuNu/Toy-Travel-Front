/**
 * 백엔드 DTO와 1:1로 대응되는 타입 (TripDtos.java).
 * 날짜 필드는 ISO 문자열로 직렬화되어 옴.
 */

export interface MeResponse {
  id: string
  name: string | null
  email: string
  image: string | null
}

export interface TripSummary {
  id: string
  title: string
  description: string | null
  startDate: string | null // LocalDate "YYYY-MM-DD"
  endDate: string | null
  shareId: string | null
  isPublic: boolean
  createdAt: string // Instant ISO
  updatedAt: string
}

export interface PhotoResponse {
  id: string
  placeId: string
  url: string // 백엔드 상대경로 "/uploads/xxx.jpg" — 표시할 때 API_BASE_URL 붙여야 함
  caption: string | null
  createdAt: string
}

export interface PlaceResponse {
  id: string
  dayId: string
  name: string
  address: string | null
  lat: number
  lng: number
  googlePlaceId: string | null
  memo: string | null
  visitOrder: number
  photos: PhotoResponse[]
}

export interface DayResponse {
  id: string
  tripId: string
  dayNumber: number
  date: string | null
  title: string | null
  places: PlaceResponse[]
}

export interface TripDetail {
  id: string
  title: string
  description: string | null
  startDate: string | null
  endDate: string | null
  shareId: string | null
  isPublic: boolean
  days: DayResponse[]
  createdAt: string
  updatedAt: string
}

// ========== Requests ==========

export interface CreateTripRequest {
  title: string
  description?: string | null
  startDate?: string | null
  endDate?: string | null
  daysCount?: number
}

export interface UpdateTripRequest {
  title: string
  description?: string | null
  startDate?: string | null
  endDate?: string | null
}

export interface CreateDayRequest {
  date?: string | null
  title?: string | null
}

export interface UpdateDayRequest {
  date?: string | null
  title?: string | null
}

export interface CreatePlaceRequest {
  name: string
  address?: string | null
  lat: number
  lng: number
  googlePlaceId?: string | null
  memo?: string | null
}

export interface UpdatePlaceRequest {
  name?: string
  address?: string | null
  lat?: number
  lng?: number
  googlePlaceId?: string | null
  memo?: string | null
}

export interface ReorderPlacesRequest {
  placeIds: string[]
}

export interface MovePlaceRequest {
  newDayId: string
}
