"use client"

import { useState } from "react"
import { Plus, X } from "lucide-react"

type Priority = "urgent" | "high" | "normal" | "low"

interface AddTodoFormProps {
  onAdd: (title: string, priority: Priority) => void
  onClose: () => void
}

const PRIORITIES: { value: Priority; label: string; color: string }[] = [
  { value: "urgent", label: "긴급", color: "bg-[#FFE602] text-gray-800 border-yellow-400" },
  { value: "high", label: "높음", color: "bg-primary/10 text-primary border-primary/30" },
  { value: "normal", label: "보통", color: "bg-blue-50 text-blue-700 border-blue-200" },
  { value: "low", label: "낮음", color: "bg-muted text-muted-foreground border-border" },
]

export default function AddTodoForm({ onAdd, onClose }: AddTodoFormProps) {
  const [title, setTitle] = useState("")
  const [priority, setPriority] = useState<Priority>("normal")

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return
    onAdd(title.trim(), priority)
    setTitle("")
    setPriority("normal")
    onClose()
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-secondary/50 border border-border rounded-lg p-3 flex flex-col gap-3"
    >
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-foreground">새 할일 추가</span>
        <button
          type="button"
          onClick={onClose}
          aria-label="닫기"
          className="w-5 h-5 flex items-center justify-center rounded text-muted-foreground hover:text-foreground hover:bg-border transition-colors"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      <input
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="할일을 입력하세요"
        autoFocus
        maxLength={80}
        className="w-full px-3 py-2 text-sm rounded border border-border bg-card text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary"
      />

      <div className="flex flex-wrap gap-1.5">
        {PRIORITIES.map((p) => (
          <button
            key={p.value}
            type="button"
            onClick={() => setPriority(p.value)}
            className={`
              px-2.5 py-1 text-xs font-medium rounded-full border transition-all
              ${priority === p.value ? `${p.color} font-bold shadow-sm scale-105` : "bg-card text-muted-foreground border-border hover:border-muted-foreground"}
            `}
          >
            {p.label}
          </button>
        ))}
      </div>

      <button
        type="submit"
        disabled={!title.trim()}
        className="w-full flex items-center justify-center gap-1.5 px-3 py-2 text-sm font-semibold rounded bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
      >
        <Plus className="w-4 h-4" />
        추가하기
      </button>
    </form>
  )
}
