"use client"

import { use, useEffect, useState } from "react"
import { notFound } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { formatDate, getDayColor } from "@/lib/utils"
import { MapPin, Calendar, ArrowLeft, ExternalLink, Image as ImageIcon } from "lucide-react"
import { tripsApi } from "@/lib/api/trips"
import { resolvePhotoUrl } from "@/lib/api/photos"
import { ApiError } from "@/lib/api"
import type { TripDetail } from "@/lib/api/types"

interface PageProps {
  params: Promise<{ shareId: string }>
}

export default function SharePage({ params }: PageProps) {
  const { shareId } = use(params)
  const [trip, setTrip] = useState<TripDetail | null>(null)
  const [notFoundFlag, setNotFoundFlag] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    tripsApi
      .getShared(shareId)
      .then((data) => {
        if (cancelled) return
        if (!data.isPublic) {
          setNotFoundFlag(true)
        } else {
          setTrip(data)
        }
      })
      .catch((e) => {
        if (cancelled) return
        if (e instanceof ApiError && (e.status === 404 || e.status === 403)) {
          setNotFoundFlag(true)
        } else {
          setError(e?.message ?? "공유 페이지를 불러오지 못했습니다")
        }
      })
    return () => {
      cancelled = true
    }
  }, [shareId])

  if (notFoundFlag) notFound()

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center text-destructive">
        {error}
      </div>
    )
  }

  if (!trip) {
    return (
      <div className="flex min-h-screen items-center justify-center text-muted-foreground">
        로딩중...
      </div>
    )
  }

  const totalPlaces = trip.days.reduce((sum, day) => sum + day.places.length, 0)
  const totalPhotos = trip.days.reduce(
    (sum, day) => sum + day.places.reduce((s, p) => s + p.photos.length, 0),
    0
  )

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <Link href="/" className="flex items-center gap-2">
            <MapPin className="h-6 w-6 text-primary" />
            <span className="text-xl font-bold text-foreground">TravelMap</span>
          </Link>
          <Link href="/login">
            <Button variant="outline" size="sm">
              나도 만들기
            </Button>
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-5xl px-6 py-8">
        {/* Trip Info */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground">{trip.title}</h1>
          {trip.description && (
            <p className="mt-2 text-muted-foreground">{trip.description}</p>
          )}
          <div className="mt-4 flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
            {trip.startDate && (
              <div className="flex items-center gap-1">
                <Calendar className="h-4 w-4" />
                <span>
                  {formatDate(trip.startDate)}
                  {trip.endDate && ` - ${formatDate(trip.endDate)}`}
                </span>
              </div>
            )}
            <div className="flex items-center gap-1">
              <MapPin className="h-4 w-4" />
              <span>{totalPlaces}개 장소</span>
            </div>
            {totalPhotos > 0 && (
              <div className="flex items-center gap-1">
                <ImageIcon className="h-4 w-4" />
                <span>{totalPhotos}장 사진</span>
              </div>
            )}
          </div>
        </div>

        {/* Days */}
        <div className="space-y-6">
          {trip.days.map((day, dayIndex) => (
            <Card key={day.id}>
              <CardHeader
                className="pb-3"
                style={{ borderLeft: `4px solid ${getDayColor(dayIndex)}` }}
              >
                <CardTitle className="flex items-center gap-2">
                  <div
                    className="flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold text-white"
                    style={{ backgroundColor: getDayColor(dayIndex) }}
                  >
                    {day.dayNumber}
                  </div>
                  <span>{day.title || `Day ${day.dayNumber}`}</span>
                  <span className="ml-auto text-sm font-normal text-muted-foreground">
                    {day.places.length}개 장소
                  </span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {day.places.length === 0 ? (
                  <p className="text-sm text-muted-foreground">일정이 비어있습니다</p>
                ) : (
                  <div className="space-y-4">
                    {day.places.map((place, placeIndex) => (
                      <div key={place.id} className="flex gap-4">
                        {/* Order indicator */}
                        <div className="flex flex-col items-center">
                          <div
                            className="flex h-6 w-6 items-center justify-center rounded-full text-xs font-medium text-white"
                            style={{ backgroundColor: getDayColor(dayIndex) }}
                          >
                            {place.visitOrder}
                          </div>
                          {placeIndex < day.places.length - 1 && (
                            <div
                              className="mt-1 h-full w-0.5"
                              style={{ backgroundColor: getDayColor(dayIndex) }}
                            />
                          )}
                        </div>

                        {/* Place info */}
                        <div className="flex-1 pb-4">
                          <h3 className="font-medium text-foreground">{place.name}</h3>
                          {place.address && (
                            <p className="text-sm text-muted-foreground">{place.address}</p>
                          )}
                          {place.memo && (
                            <p className="mt-2 text-sm text-foreground">{place.memo}</p>
                          )}

                          {/* Photos */}
                          {place.photos.length > 0 && (
                            <div className="mt-3 grid grid-cols-4 gap-2">
                              {place.photos.map((photo) => (
                                <a
                                  key={photo.id}
                                  href={resolvePhotoUrl(photo.url)}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="group relative aspect-square overflow-hidden rounded-lg"
                                >
                                  <img
                                    src={resolvePhotoUrl(photo.url)}
                                    alt={photo.caption || ""}
                                    className="h-full w-full object-cover transition-transform group-hover:scale-105"
                                  />
                                  <div className="absolute inset-0 flex items-center justify-center bg-black/0 group-hover:bg-black/30 transition-colors">
                                    <ExternalLink className="h-5 w-5 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                                  </div>
                                </a>
                              ))}
                            </div>
                          )}

                          {/* Google Maps link */}
                          <a
                            href={`https://www.google.com/maps/search/?api=1&query=${place.lat},${place.lng}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-2 inline-flex items-center gap-1 text-xs text-primary hover:underline"
                          >
                            <MapPin className="h-3 w-3" />
                            Google Maps에서 보기
                          </a>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>

        {/* CTA */}
        <div className="mt-12 rounded-xl bg-primary/10 p-8 text-center">
          <h2 className="text-xl font-semibold text-foreground">
            나만의 여행 계획을 만들어보세요
          </h2>
          <p className="mt-2 text-muted-foreground">
            TravelMap으로 여행 일정을 쉽게 관리하고 공유하세요
          </p>
          <Link href="/login">
            <Button className="mt-4">무료로 시작하기</Button>
          </Link>
        </div>
      </main>

      {/* Footer */}
      <footer className="mt-16 border-t border-border bg-card py-8">
        <div className="mx-auto max-w-5xl px-6 text-center text-sm text-muted-foreground">
          <p>TravelMap - 여행의 모든 순간을 기록하세요</p>
        </div>
      </footer>
    </div>
  )
}
