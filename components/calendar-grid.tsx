"use client"

import { useMemo } from "react"
import Image from "next/image"

export interface Todo {
  id: string
  title: string
  priority: "urgent" | "high" | "normal" | "low"
  completed: boolean
  completedAt?: string
  date: string // "YYYY-MM-DD"
}

interface CalendarGridProps {
  year: number
  month: number
  todayStr: string
  todos: Record<string, Todo[]>
  selectedDate: string | null
  onSelectDate: (date: string) => void
}

const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"]

function getDaysInMonth(year: number, month: number) {
  return new Date(year, month, 0).getDate()
}

function getFirstDayOfMonth(year: number, month: number) {
  return new Date(year, month - 1, 1).getDay()
}

function toDateStr(year: number, month: number, day: number) {
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`
}

export default function CalendarGrid({
  year,
  month,
  todayStr,
  todos,
  selectedDate,
  onSelectDate,
}: CalendarGridProps) {
  const { days, prevPadding } = useMemo(() => {
    const daysInMonth = getDaysInMonth(year, month)
    const firstDay = getFirstDayOfMonth(year, month)
    return { days: daysInMonth, prevPadding: firstDay }
  }, [year, month])

  const prevMonthDays = useMemo(() => {
    const prevYear = month === 1 ? year - 1 : year
    const prevMonth = month === 1 ? 12 : month - 1
    return getDaysInMonth(prevYear, prevMonth)
  }, [year, month])

  const cells: { day: number; isCurrentMonth: boolean; dateStr: string }[] = []

  // prev month padding
  for (let i = prevPadding - 1; i >= 0; i--) {
    const prevYear = month === 1 ? year - 1 : year
    const prevMonth = month === 1 ? 12 : month - 1
    cells.push({
      day: prevMonthDays - i,
      isCurrentMonth: false,
      dateStr: toDateStr(prevYear, prevMonth, prevMonthDays - i),
    })
  }

  // current month
  for (let d = 1; d <= days; d++) {
    cells.push({
      day: d,
      isCurrentMonth: true,
      dateStr: toDateStr(year, month, d),
    })
  }

  // next month padding
  const remaining = (7 - (cells.length % 7)) % 7
  const nextYear = month === 12 ? year + 1 : year
  const nextMonth = month === 12 ? 1 : month + 1
  for (let d = 1; d <= remaining; d++) {
    cells.push({
      day: d,
      isCurrentMonth: false,
      dateStr: toDateStr(nextYear, nextMonth, d),
    })
  }

  return (
    <div className="flex-1 overflow-auto">
      {/* Weekday headers */}
      <div className="grid grid-cols-7 border-b border-border bg-secondary">
        {WEEKDAYS.map((wd, i) => (
          <div
            key={wd}
            className={`py-2 text-center text-xs font-semibold tracking-wide
              ${i === 0 ? "text-red-500" : i === 6 ? "text-blue-500" : "text-muted-foreground"}
            `}
          >
            {wd}
          </div>
        ))}
      </div>

      {/* Calendar cells */}
      <div className="grid grid-cols-7 h-[calc(100%-32px)]">
        {cells.map((cell, idx) => {
          const isToday = cell.isCurrentMonth && cell.dateStr === todayStr
          const isSelected = cell.dateStr === selectedDate
          const cellTodos = todos[cell.dateStr] || []
          const doneTodos = cellTodos.filter((t) => t.completed)
          const urgentTodos = cellTodos.filter((t) => t.priority === "urgent" && !t.completed)
          const dayOfWeek = idx % 7

          const is19th = cell.isCurrentMonth && cell.day === 19

          return (
            <button
              key={idx}
              onClick={() => onSelectDate(cell.dateStr)}
              className={`
                relative min-h-[90px] p-1.5 text-left border-b border-r border-border overflow-hidden
                transition-colors focus:outline-none
                ${!cell.isCurrentMonth ? "bg-secondary/40" : "bg-card hover:bg-secondary/60"}
                ${isSelected ? "ring-2 ring-inset ring-primary" : ""}
              `}
              aria-label={`${cell.dateStr} 날짜 선택`}
            >
              {/* 19일 칸 꽃 이미지 */}
              {is19th && (
                <div className="absolute inset-0 z-0">
                  <Image
                    src="/flowers-19.png"
                    alt=""
                    fill
                    className="object-cover opacity-40"
                    sizes="(max-width: 120px) 100vw, 120px"
                  />
                </div>
              )}
              {/* Day number */}
              <span
                className={`
                  relative z-10 inline-flex items-center justify-center w-8 h-8 text-sm font-semibold rounded-full mb-1 self-start
                  ${isToday ? "bg-today text-today-foreground" : ""}
                  ${!isToday && !cell.isCurrentMonth ? "text-muted-foreground/50" : ""}
                  ${!isToday && cell.isCurrentMonth && dayOfWeek === 0 ? "text-red-500" : ""}
                  ${!isToday && cell.isCurrentMonth && dayOfWeek === 6 ? "text-blue-500" : ""}
                  ${!isToday && cell.isCurrentMonth && dayOfWeek !== 0 && dayOfWeek !== 6 ? "text-foreground" : ""}
                `}
              >
                {cell.day}
              </span>

              {/* Todo indicators */}
              <div className="relative z-10 flex flex-col gap-0.5 mt-0.5">
                {urgentTodos.slice(0, 2).map((t) => (
                  <div
                    key={t.id}
                    className="text-[10px] leading-tight px-1 py-0.5 rounded truncate font-medium"
                    style={{ backgroundColor: "#FFE602", color: "#1a1a1a" }}
                    title={t.title}
                  >
                    {t.title}
                  </div>
                ))}
                {cellTodos
                  .filter((t) => t.priority !== "urgent")
                  .slice(0, 2)
                  .map((t) => (
                    <div
                      key={t.id}
                      className={`text-[10px] leading-tight px-1 py-0.5 rounded truncate
                        ${t.completed ? "opacity-40 line-through text-muted-foreground bg-muted" : "bg-primary/10 text-primary"}
                      `}
                      title={t.title}
                    >
                      {t.title}
                    </div>
                  ))}
                {cellTodos.length > 4 && (
                  <div className="text-[10px] text-muted-foreground pl-1">
                    +{cellTodos.length - 4}개 더
                  </div>
                )}
              </div>

              {/* Done badge */}
              {doneTodos.length > 0 && cellTodos.length > 0 && (
                <div className="absolute top-1.5 right-1.5 z-10">
                  <span className="text-[9px] bg-green-100 text-green-700 rounded-full px-1 font-medium">
                    {doneTodos.length}/{cellTodos.length}
                  </span>
                </div>
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}
