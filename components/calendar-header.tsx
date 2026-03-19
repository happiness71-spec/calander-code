"use client"

import { ChevronLeft, ChevronRight } from "lucide-react"

interface CalendarHeaderProps {
  year: number
  month: number
  onPrev: () => void
  onNext: () => void
  onToday: () => void
}

export default function CalendarHeader({
  year,
  month,
  onPrev,
  onNext,
  onToday,
}: CalendarHeaderProps) {
  return (
    <div className="flex items-center justify-between px-6 py-4 border-b border-border bg-card">
      <div className="flex items-center gap-4">
        <h1 className="text-xl font-bold text-foreground tracking-tight">
          <span className="text-primary">{year}년</span>{" "}
          <span>{month}월</span>
        </h1>
      </div>
      <div className="flex items-center gap-2">
        <button
          onClick={onToday}
          className="px-4 py-1.5 text-sm font-medium rounded border border-border bg-background text-foreground hover:bg-secondary transition-colors"
        >
          오늘
        </button>
        <button
          onClick={onPrev}
          aria-label="이전 달"
          className="w-8 h-8 flex items-center justify-center rounded border border-border bg-background text-foreground hover:bg-secondary transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        <button
          onClick={onNext}
          aria-label="다음 달"
          className="w-8 h-8 flex items-center justify-center rounded border border-border bg-background text-foreground hover:bg-secondary transition-colors"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  )
}
