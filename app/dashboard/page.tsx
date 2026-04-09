"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { MapPin, Plus, Calendar, ChevronRight, LogOut } from "lucide-react"
import { formatDate } from "@/lib/utils"
import { useAuth } from "@/components/providers/auth-provider"
import { tripsApi } from "@/lib/api/trips"
import { logout } from "@/lib/api/auth"
import type { TripSummary } from "@/lib/api/types"

export default function DashboardPage() {
  const router = useRouter()
  const { user, status, refresh } = useAuth()
  const [trips, setTrips] = useState<TripSummary[] | null>(null)
  const [error, setError] = useState<string | null>(null)

  // 비로그인 → 로그인 페이지
  useEffect(() => {
    if (status === "unauthenticated") {
      router.replace("/login")
    }
  }, [status, router])

  // trips 로드
  useEffect(() => {
    if (status !== "authenticated") return
    let cancelled = false
    tripsApi
      .list()
      .then((data) => {
        if (!cancelled) setTrips(data)
      })
      .catch((e) => {
        if (!cancelled) setError(e.message ?? "여행 목록을 불러오지 못했습니다")
      })
    return () => {
      cancelled = true
    }
  }, [status])

  const handleLogout = async () => {
    try {
      await logout()
    } catch {}
    await refresh()
    router.replace("/")
  }

  if (status === "loading" || (status === "authenticated" && trips === null && !error)) {
    return (
      <div className="flex min-h-screen items-center justify-center text-muted-foreground">
        로딩중...
      </div>
    )
  }

  if (status !== "authenticated") return null

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <Link href="/" className="flex items-center gap-2">
            <MapPin className="h-6 w-6 text-primary" />
            <span className="text-xl font-bold text-foreground">TravelMap</span>
          </Link>
          <div className="flex items-center gap-4">
            <span className="text-sm text-muted-foreground">
              {user?.name || user?.email}
            </span>
            <Button variant="ghost" size="sm" className="gap-2" onClick={handleLogout}>
              <LogOut className="h-4 w-4" />
              로그아웃
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-6 py-8">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">내 여행</h1>
            <p className="mt-1 text-muted-foreground">
              여행 계획을 만들고 관리하세요
            </p>
          </div>
          <Link href="/trip/new">
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              새 여행 만들기
            </Button>
          </Link>
        </div>

        {error && (
          <div className="mb-4 rounded-lg border border-destructive/50 bg-destructive/10 p-4 text-sm text-destructive">
            {error}
          </div>
        )}

        {trips && trips.length === 0 ? (
          <Card className="py-16 text-center">
            <CardContent>
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
                <MapPin className="h-8 w-8 text-primary" />
              </div>
              <h3 className="mt-4 text-lg font-semibold text-foreground">
                아직 여행 계획이 없습니다
              </h3>
              <p className="mt-2 text-muted-foreground">
                첫 번째 여행 계획을 만들어보세요!
              </p>
              <Link href="/trip/new">
                <Button className="mt-6 gap-2">
                  <Plus className="h-4 w-4" />
                  여행 만들기
                </Button>
              </Link>
            </CardContent>
          </Card>
        ) : trips ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {trips.map((trip) => (
              <Link key={trip.id} href={`/trip/${trip.id}`}>
                <Card className="group h-full transition-shadow hover:shadow-lg">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <CardTitle className="text-xl group-hover:text-primary transition-colors">
                        {trip.title}
                      </CardTitle>
                      <ChevronRight className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors" />
                    </div>
                    {trip.description && (
                      <CardDescription className="line-clamp-2">
                        {trip.description}
                      </CardDescription>
                    )}
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <Calendar className="h-4 w-4" />
                        {trip.startDate
                          ? formatDate(trip.startDate)
                          : "날짜 미정"}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        ) : null}
      </main>
    </div>
  )
}
