"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { GoogleMapsProvider } from "@/components/map/google-maps-provider"
import { TripMap } from "@/components/map/trip-map"
import { ItinerarySidebar } from "@/components/trip/itinerary-sidebar"
import { TripHeader } from "./trip-header"
import { PhotoUploadDialog } from "@/components/trip/photo-upload-dialog"
import {
  PanelLeftClose,
  PanelLeft,
} from "lucide-react"
import type { TripDetail, PlaceResponse } from "@/lib/api/types"

interface TripEditorProps {
  trip: TripDetail
  isOwner: boolean
  onChanged: () => void | Promise<void>
}

export function TripEditor({ trip, isOwner, onChanged }: TripEditorProps) {
  const [selectedDayId, setSelectedDayId] = useState<string | null>(null)
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [photoUploadPlaceId, setPhotoUploadPlaceId] = useState<string | null>(null)

  const handlePlaceSelect = (place: PlaceResponse) => {
    console.log("Selected place:", place)
  }

  return (
    <GoogleMapsProvider>
      <div className="flex h-screen flex-col bg-background">
        {/* Header */}
        <TripHeader trip={trip} isOwner={isOwner} onChanged={onChanged} />

        {/* Main content */}
        <div className="flex flex-1 overflow-hidden">
          {/* Sidebar */}
          {sidebarOpen && (
            <div className="w-96 shrink-0">
              <ItinerarySidebar
                tripId={trip.id}
                days={trip.days}
                selectedDayId={selectedDayId}
                onSelectDay={setSelectedDayId}
                onPlaceSelect={handlePlaceSelect}
                onPhotoUpload={isOwner ? setPhotoUploadPlaceId : undefined}
                onChanged={onChanged}
              />
            </div>
          )}

          {/* Map area */}
          <div className="relative flex-1">
            {/* Toggle sidebar button */}
            <Button
              variant="secondary"
              size="sm"
              className="absolute left-4 top-4 z-10 shadow-md"
              onClick={() => setSidebarOpen(!sidebarOpen)}
            >
              {sidebarOpen ? (
                <PanelLeftClose className="h-4 w-4" />
              ) : (
                <PanelLeft className="h-4 w-4" />
              )}
            </Button>

            {/* Map */}
            <TripMap
              days={trip.days}
              selectedDayId={selectedDayId}
              onPlaceClick={handlePlaceSelect}
            />
          </div>
        </div>

        {/* Photo upload dialog */}
        {photoUploadPlaceId && (
          <PhotoUploadDialog
            placeId={photoUploadPlaceId}
            open={!!photoUploadPlaceId}
            onClose={() => setPhotoUploadPlaceId(null)}
            onUploaded={onChanged}
          />
        )}
      </div>
    </GoogleMapsProvider>
  )
}
