"use client"

import { useState, useEffect } from "react"
import { Trash2 } from "lucide-react"
import type { Todo } from "./calendar-grid"

interface TodoItemProps {
  todo: Todo
  onToggle: (id: string) => void
  onDelete: (id: string) => void
}

const PRIORITY_LABELS: Record<Todo["priority"], string> = {
  urgent: "긴급",
  high: "높음",
  normal: "보통",
  low: "낮음",
}

const PRIORITY_BADGE: Record<Todo["priority"], string> = {
  urgent: "text-[10px] font-bold px-1.5 py-0.5 rounded border border-yellow-400",
  high: "text-[10px] font-medium px-1.5 py-0.5 rounded bg-primary/10 text-primary border border-primary/20",
  normal: "text-[10px] font-medium px-1.5 py-0.5 rounded bg-blue-50 text-blue-600 border border-blue-200",
  low: "text-[10px] font-medium px-1.5 py-0.5 rounded bg-muted text-muted-foreground border border-border",
}

function formatCompletedTime(isoString: string) {
  const d = new Date(isoString)
  const h = String(d.getHours()).padStart(2, "0")
  const m = String(d.getMinutes()).padStart(2, "0")
  return `완료 ${h}:${m}`
}

export default function TodoItem({ todo, onToggle, onDelete }: TodoItemProps) {
  const isUrgent = todo.priority === "urgent"
  const [completedTimeText, setCompletedTimeText] = useState<string | null>(null)

  useEffect(() => {
    if (todo.completed && todo.completedAt) {
      setCompletedTimeText(formatCompletedTime(todo.completedAt))
    }
  }, [todo.completed, todo.completedAt])

  return (
    <div
      className={`
        group flex items-start gap-3 px-3 py-2.5 rounded-lg border transition-all
        ${todo.completed
          ? "bg-muted/40 border-border opacity-60"
          : isUrgent
          ? "border-yellow-300 bg-yellow-50/50"
          : "bg-card border-border hover:border-primary/30 hover:shadow-sm"
        }
      `}
    >
      {/* Checkbox */}
      <button
        onClick={() => onToggle(todo.id)}
        aria-label={todo.completed ? "완료 취소" : "완료 체크"}
        className={`
          flex-shrink-0 w-5 h-5 mt-0.5 rounded border-2 flex items-center justify-center transition-colors
          ${todo.completed
            ? "bg-primary border-primary"
            : "border-primary/40 hover:border-primary bg-card"
          }
        `}
      >
        {todo.completed && (
          <svg className="w-3 h-3 text-primary-foreground" fill="none" viewBox="0 0 12 12">
            <path
              d="M2 6l3 3 5-5"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        )}
      </button>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-start gap-2 flex-wrap">
          <span
            className={`
              text-sm leading-relaxed flex-1 min-w-0 break-words
              ${todo.completed ? "line-through text-muted-foreground" : "text-foreground font-medium"}
            `}
          >
            {todo.title}
          </span>
          {/* Priority badge */}
          <span
            className={PRIORITY_BADGE[todo.priority]}
            style={isUrgent ? { backgroundColor: "#FFE602", color: "#1a1a1a" } : undefined}
          >
            {PRIORITY_LABELS[todo.priority]}
          </span>
        </div>
        {/* Completed time */}
        {todo.completed && todo.completedAt && completedTimeText && (
          <p className="text-[11px] text-muted-foreground mt-0.5">
            {completedTimeText}
          </p>
        )}
      </div>

      {/* Delete */}
      <button
        onClick={() => onDelete(todo.id)}
        aria-label="할일 삭제"
        className="flex-shrink-0 opacity-0 group-hover:opacity-100 w-6 h-6 flex items-center justify-center rounded text-muted-foreground hover:text-red-500 hover:bg-red-50 transition-all"
      >
        <Trash2 className="w-3.5 h-3.5" />
      </button>
    </div>
  )
}
