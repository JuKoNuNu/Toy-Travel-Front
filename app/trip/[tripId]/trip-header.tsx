"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { tripsApi } from "@/lib/api/trips"
import { formatDate } from "@/lib/utils"
import {
  MapPin,
  ArrowLeft,
  MoreHorizontal,
  Share2,
  Trash2,
  Globe,
  Lock,
  Copy,
  Check,
  ExternalLink,
} from "lucide-react"
import type { TripDetail } from "@/lib/api/types"

interface TripHeaderProps {
  trip: TripDetail
  isOwner: boolean
  onChanged: () => void | Promise<void>
}

export function TripHeader({ trip, isOwner, onChanged }: TripHeaderProps) {
  const router = useRouter()
  const [showShareDialog, setShowShareDialog] = useState(false)
  const [copied, setCopied] = useState(false)

  const shareUrl =
    typeof window !== "undefined" && trip.shareId
      ? `${window.location.origin}/share/${trip.shareId}`
      : ""

  const handleCopyLink = async () => {
    await navigator.clipboard.writeText(shareUrl)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleDelete = async () => {
    if (!confirm("정말 이 여행을 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다.")) {
      return
    }
    try {
      await tripsApi.remove(trip.id)
      router.push("/dashboard")
    } catch (e: any) {
      alert(e?.message ?? "삭제에 실패했습니다")
    }
  }

  const handleTogglePublic = async () => {
    try {
      await tripsApi.togglePublic(trip.id)
      await onChanged()
    } catch (e: any) {
      alert(e?.message ?? "공개 상태 변경 실패")
    }
  }

  return (
    <>
      <header className="flex items-center justify-between border-b border-border bg-card px-4 py-3">
        <div className="flex items-center gap-4">
          <Link
            href="/dashboard"
            className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <div className="flex items-center gap-3">
            <MapPin className="h-5 w-5 text-primary" />
            <div>
              <h1 className="text-lg font-semibold text-foreground">{trip.title}</h1>
              {trip.startDate && (
                <p className="text-sm text-muted-foreground">
                  {formatDate(trip.startDate)}
                  {trip.endDate && ` - ${formatDate(trip.endDate)}`}
                </p>
              )}
            </div>
          </div>
        </div>

        {isOwner && (
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowShareDialog(true)}
              className="gap-2"
            >
              <Share2 className="h-4 w-4" />
              공유
            </Button>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm">
                  <MoreHorizontal className="h-5 w-5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={handleTogglePublic}>
                  {trip.isPublic ? (
                    <>
                      <Lock className="mr-2 h-4 w-4" />
                      비공개로 전환
                    </>
                  ) : (
                    <>
                      <Globe className="mr-2 h-4 w-4" />
                      공개로 전환
                    </>
                  )}
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={handleDelete}
                  className="text-destructive focus:text-destructive"
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  여행 삭제
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        )}
      </header>

      {/* Share Dialog */}
      <Dialog open={showShareDialog} onOpenChange={setShowShareDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>여행 공유</DialogTitle>
            <DialogDescription>
              링크를 공유하여 다른 사람들과 여행 계획을 공유하세요
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            {/* Public/Private toggle */}
            <div className="flex items-center justify-between rounded-lg border border-border p-4">
              <div className="flex items-center gap-3">
                {trip.isPublic ? (
                  <Globe className="h-5 w-5 text-primary" />
                ) : (
                  <Lock className="h-5 w-5 text-muted-foreground" />
                )}
                <div>
                  <p className="font-medium text-foreground">
                    {trip.isPublic ? "공개 상태" : "비공개 상태"}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {trip.isPublic
                      ? "링크가 있는 누구나 볼 수 있습니다"
                      : "본인만 볼 수 있습니다"}
                  </p>
                </div>
              </div>
              <Button
                variant={trip.isPublic ? "default" : "outline"}
                size="sm"
                onClick={handleTogglePublic}
              >
                {trip.isPublic ? "공개 중" : "공개하기"}
              </Button>
            </div>

            {/* Share link */}
            {trip.isPublic && (
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">공유 링크</label>
                <div className="flex gap-2">
                  <Input
                    value={shareUrl}
                    readOnly
                    className="flex-1"
                  />
                  <Button onClick={handleCopyLink} className="shrink-0">
                    {copied ? (
                      <Check className="h-4 w-4" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </Button>
                  <a href={shareUrl} target="_blank" rel="noopener noreferrer">
                    <Button variant="outline" className="shrink-0">
                      <ExternalLink className="h-4 w-4" />
                    </Button>
                  </a>
                </div>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
