"use client"

import Link from "next/link"
import { useAuth } from "@/components/providers/auth-provider"
import { Button } from "@/components/ui/button"
import { MapPin, Calendar, Camera, Share2, ArrowRight } from "lucide-react"

export default function HomePage() {
  const { user, status } = useAuth()
  const isLoading = status === "loading"
  const session = user

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <Link href="/" className="flex items-center gap-2">
            <MapPin className="h-6 w-6 text-primary" />
            <span className="text-xl font-bold text-foreground">TravelMap</span>
          </Link>
          <nav className="flex items-center gap-4">
            {isLoading ? (
              <Button disabled>로딩중...</Button>
            ) : session ? (
              <Link href="/dashboard">
                <Button>대시보드</Button>
              </Link>
            ) : (
              <Link href="/login">
                <Button>시작하기</Button>
              </Link>
            )}
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="mx-auto max-w-7xl px-6 py-24 lg:py-32">
          <div className="mx-auto max-w-3xl text-center">
            <h1 className="text-balance text-4xl font-bold tracking-tight text-foreground sm:text-5xl lg:text-6xl">
              여행의 모든 순간을
              <br />
              <span className="text-primary">지도 위에 기록하세요</span>
            </h1>
            <p className="mt-6 text-pretty text-lg leading-relaxed text-muted-foreground">
              일정별 경로 표시, 장소별 사진 업로드, 메모 작성까지.
              <br />
              친구들과 함께 여행 계획을 세우고 공유하세요.
            </p>
            <div className="mt-10 flex items-center justify-center gap-4">
              <Link href={session ? "/dashboard" : "/login"}>
                <Button size="lg" className="gap-2">
                  {session ? "대시보드로 이동" : "무료로 시작하기"}
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </div>
        </div>

        {/* Decorative background */}
        <div className="absolute inset-0 -z-10 overflow-hidden">
          <div className="absolute left-1/2 top-0 h-[600px] w-[600px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/5 blur-3xl" />
        </div>
      </section>

      {/* Features Section */}
      <section className="border-t border-border bg-card py-24">
        <div className="mx-auto max-w-7xl px-6">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight text-foreground">
              여행 계획의 모든 것
            </h2>
            <p className="mt-4 text-muted-foreground">
              직관적인 인터페이스로 쉽게 여행을 계획하세요
            </p>
          </div>

          <div className="mt-16 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            <FeatureCard
              icon={<MapPin className="h-6 w-6" />}
              title="지도에 장소 표시"
              description="Google Maps에서 방문할 장소를 검색하고 마커로 표시하세요"
            />
            <FeatureCard
              icon={<Calendar className="h-6 w-6" />}
              title="일정별 경로"
              description="Day 1, Day 2... 날짜별로 경로를 구분하고 순서를 정리하세요"
            />
            <FeatureCard
              icon={<Camera className="h-6 w-6" />}
              title="사진 업로드"
              description="각 장소에 사진을 첨부하고 여행의 추억을 기록하세요"
            />
            <FeatureCard
              icon={<Share2 className="h-6 w-6" />}
              title="공유 링크"
              description="고유 링크로 친구들에게 여행 계획을 공유하세요"
            />
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24">
        <div className="mx-auto max-w-7xl px-6">
          <div className="rounded-2xl bg-primary p-12 text-center">
            <h2 className="text-3xl font-bold text-primary-foreground">
              지금 바로 여행을 계획해보세요
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-primary-foreground/80">
              Google 계정으로 간편하게 시작하고, 도쿄 여행의 모든 순간을 기록하세요.
            </p>
            <div className="mt-8">
              <Link href={session ? "/dashboard" : "/login"}>
                <Button
                  size="lg"
                  variant="secondary"
                  className="gap-2"
                >
                  {session ? "내 여행 보기" : "Google로 시작하기"}
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-card py-8">
        <div className="mx-auto max-w-7xl px-6 text-center text-sm text-muted-foreground">
          <p>TravelMap - 여행의 모든 순간을 기록하세요</p>
        </div>
      </footer>
    </div>
  )
}

function FeatureCard({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode
  title: string
  description: string
}) {
  return (
    <div className="rounded-xl border border-border bg-background p-6">
      <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 text-primary">
        {icon}
      </div>
      <h3 className="mt-4 text-lg font-semibold text-foreground">{title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{description}</p>
    </div>
  )
}
