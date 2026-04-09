"use client"

import { useCallback, useState, useEffect } from "react"
import { GoogleMap, Marker, Polyline, InfoWindow } from "@react-google-maps/api"
import { useGoogleMaps } from "./google-maps-provider"
import { getDayColor } from "@/lib/utils"
import { Spinner } from "@/components/ui/spinner"

interface Place {
  id: string
  name: string
  address: string | null
  lat: number
  lng: number
  memo: string | null
  visitOrder: number
  dayId: string
}

interface Day {
  id: string
  dayNumber: number
  title: string | null
  places: Place[]
}

interface TripMapProps {
  days: Day[]
  selectedDayId: string | null
  onPlaceClick?: (place: Place) => void
  onMapClick?: (lat: number, lng: number) => void
}

const defaultCenter = { lat: 35.6762, lng: 139.6503 } // Tokyo

export function TripMap({ 
  days, 
  selectedDayId, 
  onPlaceClick, 
  onMapClick 
}: TripMapProps) {
  const { isLoaded, loadError } = useGoogleMaps()
  const [map, setMap] = useState<google.maps.Map | null>(null)
  const [selectedPlace, setSelectedPlace] = useState<Place | null>(null)

  const onLoad = useCallback((map: google.maps.Map) => {
    setMap(map)
  }, [])

  const onUnmount = useCallback(() => {
    setMap(null)
  }, [])

  // Fit bounds to show all markers
  useEffect(() => {
    if (!map) return

    const allPlaces = days.flatMap(day => day.places)
    if (allPlaces.length === 0) {
      map.setCenter(defaultCenter)
      map.setZoom(12)
      return
    }

    const bounds = new google.maps.LatLngBounds()
    allPlaces.forEach(place => {
      bounds.extend({ lat: place.lat, lng: place.lng })
    })
    map.fitBounds(bounds, 50)
  }, [map, days])

  const handleMapClick = useCallback((e: google.maps.MapMouseEvent) => {
    if (e.latLng && onMapClick) {
      onMapClick(e.latLng.lat(), e.latLng.lng())
    }
  }, [onMapClick])

  if (loadError) {
    return (
      <div className="flex h-full items-center justify-center bg-muted">
        <div className="text-center">
          <p className="text-destructive">지도를 불러오는데 실패했습니다</p>
          <p className="text-sm text-muted-foreground mt-2">
            Google Maps API 키를 확인해주세요
          </p>
        </div>
      </div>
    )
  }

  if (!isLoaded) {
    return (
      <div className="flex h-full items-center justify-center bg-muted">
        <Spinner className="h-8 w-8" />
      </div>
    )
  }

  const visibleDays = selectedDayId 
    ? days.filter(d => d.id === selectedDayId) 
    : days

  return (
    <GoogleMap
      mapContainerClassName="w-full h-full"
      center={defaultCenter}
      zoom={12}
      onLoad={onLoad}
      onUnmount={onUnmount}
      onClick={handleMapClick}
      options={{
        disableDefaultUI: false,
        zoomControl: true,
        mapTypeControl: false,
        streetViewControl: false,
        fullscreenControl: true,
        styles: [
          {
            featureType: "poi",
            elementType: "labels",
            stylers: [{ visibility: "off" }],
          },
        ],
      }}
    >
      {/* Markers */}
      {visibleDays.map((day, dayIndex) =>
        day.places.map((place) => (
          <Marker
            key={place.id}
            position={{ lat: place.lat, lng: place.lng }}
            label={{
              text: String(place.visitOrder),
              color: "white",
              fontWeight: "bold",
              fontSize: "12px",
            }}
            icon={{
              path: google.maps.SymbolPath.CIRCLE,
              fillColor: getDayColor(dayIndex),
              fillOpacity: 1,
              strokeColor: "white",
              strokeWeight: 2,
              scale: 16,
            }}
            onClick={() => {
              setSelectedPlace(place)
              onPlaceClick?.(place)
            }}
          />
        ))
      )}

      {/* Polylines for routes */}
      {visibleDays.map((day, dayIndex) => {
        const sortedPlaces = [...day.places].sort((a, b) => a.visitOrder - b.visitOrder)
        if (sortedPlaces.length < 2) return null
        
        const path = sortedPlaces.map(p => ({ lat: p.lat, lng: p.lng }))
        
        return (
          <Polyline
            key={day.id}
            path={path}
            options={{
              strokeColor: getDayColor(dayIndex),
              strokeWeight: 3,
              strokeOpacity: 0.8,
            }}
          />
        )
      })}

      {/* Info Window */}
      {selectedPlace && (
        <InfoWindow
          position={{ lat: selectedPlace.lat, lng: selectedPlace.lng }}
          onCloseClick={() => setSelectedPlace(null)}
        >
          <div className="p-2 max-w-[200px]">
            <h3 className="font-semibold text-foreground">{selectedPlace.name}</h3>
            {selectedPlace.address && (
              <p className="text-sm text-muted-foreground mt-1">{selectedPlace.address}</p>
            )}
            {selectedPlace.memo && (
              <p className="text-sm mt-2">{selectedPlace.memo}</p>
            )}
          </div>
        </InfoWindow>
      )}
    </GoogleMap>
  )
}
