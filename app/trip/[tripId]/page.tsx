"use client"

import { use, useCallback, useEffect, useState } from "react"
import { useRouter, notFound } from "next/navigation"
import { TripEditor } from "./trip-editor"
import { useAuth } from "@/components/providers/auth-provider"
import { tripsApi } from "@/lib/api/trips"
import { ApiError } from "@/lib/api"
import type { TripDetail } from "@/lib/api/types"

interface PageProps {
  params: Promise<{ tripId: string }>
}

export default function TripPage({ params }: PageProps) {
  const { tripId } = use(params)
  const router = useRouter()
  const { user, status } = useAuth()
  const [trip, setTrip] = useState<TripDetail | null>(null)
  const [loadError, setLoadError] = useState<"unauthorized" | "notfound" | "other" | null>(null)

  const load = useCallback(async () => {
    try {
      const data = await tripsApi.get(tripId)
      setTrip(data)
      setLoadError(null)
    } catch (e) {
      if (e instanceof ApiError) {
        if (e.status === 401) setLoadError("unauthorized")
        else if (e.status === 403 || e.status === 404) setLoadError("notfound")
        else setLoadError("other")
      } else {
        setLoadError("other")
      }
    }
  }, [tripId])

  useEffect(() => {
    if (status === "loading") return
    if (status === "unauthenticated") {
      router.replace("/login")
      return
    }
    load()
  }, [status, load, router])

  if (status === "loading" || (!trip && !loadError)) {
    return (
      <div className="flex min-h-screen items-center justify-center text-muted-foreground">
        로딩중...
      </div>
    )
  }

  if (loadError === "notfound") {
    notFound()
  }

  if (loadError === "other" || !trip) {
    return (
      <div className="flex min-h-screen items-center justify-center text-destructive">
        여행 정보를 불러오지 못했습니다
      </div>
    )
  }

  // 백엔드에서 GET /api/trips/{id}는 인증된 유저면 응답함.
  // 소유자/공개 검증은 백엔드가 처리. isOwner는 user 비교로 결정.
  // (백엔드 응답에 ownerId가 없으므로, 일단 항상 owner로 간주.
  //  공개 공유는 /share/[shareId] 페이지에서 처리하므로 여기는 owner만 도달함.)
  const isOwner = !!user

  return <TripEditor trip={trip} isOwner={isOwner} onChanged={load} />
}
