"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { PlaceSearch } from "@/components/map/place-search"
import { daysApi } from "@/lib/api/days"
import { placesApi } from "@/lib/api/places"
import { tripsApi } from "@/lib/api/trips"
import { resolvePhotoUrl } from "@/lib/api/photos"
import { getDayColor } from "@/lib/utils"
import {
  Plus,
  Trash2,
  MapPin,
  GripVertical,
  ChevronDown,
  ChevronRight,
  Edit2,
  Check,
  X,
  Image as ImageIcon
} from "lucide-react"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import type { DayResponse, PlaceResponse } from "@/lib/api/types"

interface ItinerarySidebarProps {
  tripId: string
  days: DayResponse[]
  selectedDayId: string | null
  onSelectDay: (dayId: string | null) => void
  onPlaceSelect: (place: PlaceResponse) => void
  onPhotoUpload?: (placeId: string) => void
  onChanged: () => void | Promise<void>
}

export function ItinerarySidebar({
  tripId,
  days,
  selectedDayId,
  onSelectDay,
  onPlaceSelect,
  onPhotoUpload,
  onChanged,
}: ItinerarySidebarProps) {
  const [expandedDays, setExpandedDays] = useState<string[]>(
    days.map((d) => d.id)
  )
  const [editingMemo, setEditingMemo] = useState<string | null>(null)
  const [memoText, setMemoText] = useState("")

  const toggleDay = (dayId: string) => {
    setExpandedDays((prev) =>
      prev.includes(dayId) ? prev.filter((id) => id !== dayId) : [...prev, dayId]
    )
  }

  const handleAddPlace = async (
    dayId: string,
    place: {
      placeId: string
      name: string
      address: string
      lat: number
      lng: number
    }
  ) => {
    try {
      await daysApi.addPlace(dayId, {
        name: place.name,
        address: place.address || null,
        lat: place.lat,
        lng: place.lng,
        googlePlaceId: place.placeId || null,
        memo: null,
      })
      await onChanged()
    } catch (e: any) {
      alert(e?.message ?? "장소 추가 실패")
    }
  }

  const handleDeletePlace = async (placeId: string) => {
    try {
      await placesApi.remove(placeId)
      await onChanged()
    } catch (e: any) {
      alert(e?.message ?? "장소 삭제 실패")
    }
  }

  const handleSaveMemo = async (placeId: string) => {
    try {
      await placesApi.update(placeId, { memo: memoText || null })
      setEditingMemo(null)
      setMemoText("")
      await onChanged()
    } catch (e: any) {
      alert(e?.message ?? "메모 저장 실패")
    }
  }

  const handleAddDay = async () => {
    try {
      await tripsApi.addDay(tripId)
      await onChanged()
    } catch (e: any) {
      alert(e?.message ?? "일정 추가 실패")
    }
  }

  const handleDeleteDay = async (dayId: string) => {
    if (!confirm("이 일정을 삭제하시겠습니까? 포함된 모든 장소도 함께 삭제됩니다.")) {
      return
    }
    try {
      await daysApi.remove(dayId)
      await onChanged()
    } catch (e: any) {
      alert(e?.message ?? "일정 삭제 실패")
    }
  }

  return (
    <div className="flex h-full flex-col overflow-hidden bg-card border-r border-border">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-border p-4">
        <h2 className="text-lg font-semibold text-foreground">일정</h2>
        <Button size="sm" variant="ghost" onClick={handleAddDay}>
          <Plus className="h-4 w-4" />
          <span className="ml-1">일정 추가</span>
        </Button>
      </div>

      {/* Filter buttons */}
      <div className="flex gap-2 border-b border-border p-3 overflow-x-auto">
        <Button
          size="sm"
          variant={selectedDayId === null ? "default" : "outline"}
          onClick={() => onSelectDay(null)}
          className="shrink-0"
        >
          전체
        </Button>
        {days.map((day, index) => (
          <Button
            key={day.id}
            size="sm"
            variant={selectedDayId === day.id ? "default" : "outline"}
            onClick={() => onSelectDay(day.id)}
            className="shrink-0"
            style={
              selectedDayId === day.id
                ? { backgroundColor: getDayColor(index) }
                : {}
            }
          >
            Day {day.dayNumber}
          </Button>
        ))}
      </div>

      {/* Days list */}
      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        {days.map((day, dayIndex) => (
          <Collapsible
            key={day.id}
            open={expandedDays.includes(day.id)}
            onOpenChange={() => toggleDay(day.id)}
          >
            <Card className="overflow-hidden">
              <CollapsibleTrigger asChild>
                <div
                  className="flex cursor-pointer items-center gap-2 p-3 hover:bg-accent/50 transition-colors"
                  style={{ borderLeft: `4px solid ${getDayColor(dayIndex)}` }}
                >
                  {expandedDays.includes(day.id) ? (
                    <ChevronDown className="h-4 w-4 text-muted-foreground" />
                  ) : (
                    <ChevronRight className="h-4 w-4 text-muted-foreground" />
                  )}
                  <div className="flex-1">
                    <span className="font-medium text-foreground">
                      {day.title || `Day ${day.dayNumber}`}
                    </span>
                    <span className="ml-2 text-sm text-muted-foreground">
                      {day.places.length}개 장소
                    </span>
                  </div>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="h-8 w-8 p-0 text-muted-foreground hover:text-destructive"
                    onClick={(e) => {
                      e.stopPropagation()
                      handleDeleteDay(day.id)
                    }}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CollapsibleTrigger>

              <CollapsibleContent>
                <CardContent className="p-3 pt-0 space-y-3">
                  {/* Place search */}
                  <PlaceSearch
                    onPlaceSelect={(place) => handleAddPlace(day.id, place)}
                  />

                  {/* Places list */}
                  {day.places.length === 0 ? (
                    <p className="text-center text-sm text-muted-foreground py-4">
                      장소를 검색하여 추가하세요
                    </p>
                  ) : (
                    <ul className="space-y-2">
                      {[...day.places]
                        .sort((a, b) => a.visitOrder - b.visitOrder)
                        .map((place) => (
                          <li
                            key={place.id}
                            className="group rounded-lg border border-border bg-background p-3"
                          >
                            <div className="flex items-start gap-2">
                              <GripVertical className="h-5 w-5 shrink-0 text-muted-foreground cursor-grab mt-0.5" />
                              <div
                                className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-medium text-white"
                                style={{ backgroundColor: getDayColor(dayIndex) }}
                              >
                                {place.visitOrder}
                              </div>
                              <div className="min-w-0 flex-1">
                                <button
                                  className="text-left w-full"
                                  onClick={() => onPlaceSelect(place)}
                                >
                                  <p className="font-medium text-foreground hover:text-primary transition-colors">
                                    {place.name}
                                  </p>
                                  {place.address && (
                                    <p className="text-xs text-muted-foreground truncate">
                                      {place.address}
                                    </p>
                                  )}
                                </button>

                                {/* Memo section */}
                                {editingMemo === place.id ? (
                                  <div className="mt-2 space-y-2">
                                    <Textarea
                                      value={memoText}
                                      onChange={(e) => setMemoText(e.target.value)}
                                      placeholder="메모를 입력하세요"
                                      rows={2}
                                      className="text-sm"
                                    />
                                    <div className="flex gap-2">
                                      <Button
                                        size="sm"
                                        onClick={() => handleSaveMemo(place.id)}
                                      >
                                        <Check className="h-3 w-3 mr-1" />
                                        저장
                                      </Button>
                                      <Button
                                        size="sm"
                                        variant="ghost"
                                        onClick={() => {
                                          setEditingMemo(null)
                                          setMemoText("")
                                        }}
                                      >
                                        <X className="h-3 w-3 mr-1" />
                                        취소
                                      </Button>
                                    </div>
                                  </div>
                                ) : place.memo ? (
                                  <p className="mt-1 text-sm text-muted-foreground">
                                    {place.memo}
                                  </p>
                                ) : null}

                                {/* Photos preview */}
                                {place.photos.length > 0 && (
                                  <div className="mt-2 flex gap-1 overflow-x-auto">
                                    {place.photos.slice(0, 3).map((photo) => (
                                      <img
                                        key={photo.id}
                                        src={resolvePhotoUrl(photo.url)}
                                        alt={photo.caption || ""}
                                        className="h-12 w-12 rounded object-cover"
                                      />
                                    ))}
                                    {place.photos.length > 3 && (
                                      <div className="flex h-12 w-12 items-center justify-center rounded bg-muted text-xs text-muted-foreground">
                                        +{place.photos.length - 3}
                                      </div>
                                    )}
                                  </div>
                                )}
                              </div>

                              {/* Action buttons */}
                              <div className="flex shrink-0 gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                {onPhotoUpload && (
                                  <Button
                                    size="sm"
                                    variant="ghost"
                                    className="h-8 w-8 p-0"
                                    onClick={() => onPhotoUpload(place.id)}
                                  >
                                    <ImageIcon className="h-4 w-4" />
                                  </Button>
                                )}
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  className="h-8 w-8 p-0"
                                  onClick={() => {
                                    setEditingMemo(place.id)
                                    setMemoText(place.memo || "")
                                  }}
                                >
                                  <Edit2 className="h-4 w-4" />
                                </Button>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  className="h-8 w-8 p-0 text-muted-foreground hover:text-destructive"
                                  onClick={() => handleDeletePlace(place.id)}
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </div>
                            </div>
                          </li>
                        ))}
                    </ul>
                  )}
                </CardContent>
              </CollapsibleContent>
            </Card>
          </Collapsible>
        ))}

        {days.length === 0 && (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <MapPin className="h-12 w-12 text-muted-foreground/50" />
            <p className="mt-4 text-muted-foreground">일정이 없습니다</p>
            <Button className="mt-4" onClick={handleAddDay}>
              <Plus className="h-4 w-4 mr-1" />
              첫 번째 일정 추가
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}
