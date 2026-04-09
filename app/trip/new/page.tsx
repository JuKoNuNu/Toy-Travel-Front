"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { MapPin, ArrowLeft, Loader2 } from "lucide-react"
import { useAuth } from "@/components/providers/auth-provider"
import { tripsApi } from "@/lib/api/trips"

export default function NewTripPage() {
  const router = useRouter()
  const { status } = useAuth()
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (status === "unauthenticated") {
      router.replace("/login")
    }
  }, [status, router])

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError(null)
    setSubmitting(true)

    const fd = new FormData(e.currentTarget)
    const title = (fd.get("title") as string) || ""
    const description = (fd.get("description") as string) || null
    const startDate = (fd.get("startDate") as string) || null
    const endDate = (fd.get("endDate") as string) || null
    const daysCount = parseInt((fd.get("daysCount") as string) || "3", 10)

    try {
      const trip = await tripsApi.create({
        title,
        description: description || null,
        startDate: startDate || null,
        endDate: endDate || null,
        daysCount: Number.isFinite(daysCount) ? daysCount : 3,
      })
      router.push(`/trip/${trip.id}`)
    } catch (e: any) {
      setError(e?.message ?? "여행 생성에 실패했습니다")
      setSubmitting(false)
    }
  }

  if (status !== "authenticated") {
    return (
      <div className="flex min-h-screen items-center justify-center text-muted-foreground">
        로딩중...
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <Link href="/dashboard" className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors">
            <ArrowLeft className="h-5 w-5" />
            <span>대시보드로 돌아가기</span>
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-2xl px-6 py-12">
        <div className="mb-8 flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
            <MapPin className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-foreground">새 여행 만들기</h1>
            <p className="text-muted-foreground">여행 정보를 입력해주세요</p>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>여행 정보</CardTitle>
            <CardDescription>
              기본 정보를 입력하면 일정을 추가할 수 있습니다
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {error && (
                <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-3 text-sm text-destructive">
                  {error}
                </div>
              )}
              <div className="space-y-2">
                <Label htmlFor="title">여행 제목 *</Label>
                <Input
                  id="title"
                  name="title"
                  placeholder="예: 도쿄 3박 4일 여행"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">설명</Label>
                <Textarea
                  id="description"
                  name="description"
                  placeholder="여행에 대한 간단한 설명을 입력하세요"
                  rows={3}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="startDate">시작일</Label>
                  <Input
                    id="startDate"
                    name="startDate"
                    type="date"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="endDate">종료일</Label>
                  <Input
                    id="endDate"
                    name="endDate"
                    type="date"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="daysCount">일정 수</Label>
                <Input
                  id="daysCount"
                  name="daysCount"
                  type="number"
                  min={1}
                  max={30}
                  defaultValue={3}
                />
                <p className="text-sm text-muted-foreground">
                  Day 1, Day 2... 형태로 일정이 생성됩니다
                </p>
              </div>

              <div className="flex gap-4 pt-4">
                <Link href="/dashboard" className="flex-1">
                  <Button type="button" variant="outline" className="w-full" disabled={submitting}>
                    취소
                  </Button>
                </Link>
                <Button type="submit" className="flex-1" disabled={submitting}>
                  {submitting ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      생성 중...
                    </>
                  ) : (
                    "여행 만들기"
                  )}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
