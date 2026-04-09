import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(date: Date | string): string {
  const d = new Date(date)
  return d.toLocaleDateString("ko-KR", {
    year: "numeric",
    month: "short",
    day: "numeric",
  })
}

export function getDayColor(index: number): string {
  const colors = [
    "oklch(0.6 0.18 250)",
    "oklch(0.6 0.18 145)",
    "oklch(0.65 0.18 75)",
    "oklch(0.6 0.18 350)",
    "oklch(0.55 0.15 280)",
  ]
  return colors[index % colors.length]
}
