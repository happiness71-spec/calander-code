"use client"

import { useState, useCallback, useEffect } from "react"
import CalendarHeader from "@/components/calendar-header"
import CalendarGrid from "@/components/calendar-grid"
import TodoPanel from "@/components/todo-panel"
import type { Todo } from "@/components/calendar-grid"
import { loadAllTodos, saveTodosForDate } from "@/lib/todoService"

function generateId() {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36)
}

// Fixed date for initial render to avoid hydration mismatch
const INITIAL_DATE = "2026-03-19"
const INITIAL_YEAR = 2026
const INITIAL_MONTH = 3

export default function CalendarApp() {
  const [mounted, setMounted] = useState(false)
  const [year, setYear] = useState(INITIAL_YEAR)
  const [month, setMonth] = useState(INITIAL_MONTH)
  const [selectedDate, setSelectedDate] = useState<string | null>(INITIAL_DATE)
  const [todos, setTodos] = useState<Record<string, Todo[]>>({})
  const [loadError, setLoadError] = useState<string | null>(null)

  // Firestore에서 할일 목록을 불러와 초기화
  useEffect(() => {
    const today = new Date()
    setYear(today.getFullYear())
    setMonth(today.getMonth() + 1)
    setSelectedDate(today.toISOString().slice(0, 10))

    loadAllTodos()
      .then((data) => {
        setTodos(data)
        setMounted(true)
      })
      .catch((err) => {
        console.error("Firestore 불러오기 실패:", err)
        setLoadError("데이터를 불러오지 못했습니다.")
        setMounted(true)
      })
  }, [])

  const today = mounted ? new Date() : new Date(INITIAL_DATE)

  const handlePrev = () => {
    if (month === 1) { setYear(y => y - 1); setMonth(12) }
    else setMonth(m => m - 1)
  }

  const handleNext = () => {
    if (month === 12) { setYear(y => y + 1); setMonth(1) }
    else setMonth(m => m + 1)
  }

  const handleToday = () => {
    setYear(today.getFullYear())
    setMonth(today.getMonth() + 1)
    setSelectedDate(today.toISOString().slice(0, 10))
  }

  const handleSelectDate = useCallback((date: string) => {
    setSelectedDate(prev => prev === date ? null : date)
  }, [])

  const handleAddTodo = useCallback((title: string, priority: Todo["priority"]) => {
    if (!selectedDate) return
    const newTodo: Todo = {
      id: generateId(),
      title,
      priority,
      completed: false,
      date: selectedDate,
    }
    setTodos(prev => {
      const updated = [...(prev[selectedDate] || []), newTodo]
      saveTodosForDate(selectedDate, updated)
      return { ...prev, [selectedDate]: updated }
    })
  }, [selectedDate])

  const handleToggleTodo = useCallback((id: string) => {
    if (!selectedDate) return
    setTodos(prev => {
      const updated = (prev[selectedDate] || []).map(t =>
        t.id === id
          ? { ...t, completed: !t.completed, completedAt: !t.completed ? new Date().toISOString() : undefined }
          : t
      )
      saveTodosForDate(selectedDate, updated)
      return { ...prev, [selectedDate]: updated }
    })
  }, [selectedDate])

  const handleDeleteTodo = useCallback((id: string) => {
    if (!selectedDate) return
    setTodos(prev => {
      const updated = (prev[selectedDate] || []).filter(t => t.id !== id)
      saveTodosForDate(selectedDate, updated)
      return { ...prev, [selectedDate]: updated }
    })
  }, [selectedDate])

  const handleReorderTodos = useCallback((ordered: Todo[]) => {
    if (!selectedDate) return
    setTodos(prev => {
      saveTodosForDate(selectedDate, ordered)
      return { ...prev, [selectedDate]: ordered }
    })
  }, [selectedDate])

  const selectedTodos = selectedDate ? (todos[selectedDate] || []) : []

  if (!mounted) {
    return (
      <div className="flex items-center justify-center h-screen bg-background text-muted-foreground text-sm">
        데이터를 불러오는 중...
      </div>
    )
  }

  return (
    <div className="flex flex-col h-screen bg-background font-sans">
      {/* Top nav bar - Naver-style */}
      <header className="bg-card border-b border-border shadow-sm flex-shrink-0">
        <div className="max-w-screen-xl mx-auto px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5">
              <span className="text-primary font-black text-2xl tracking-tighter leading-none">My</span>
              <span className="font-black text-2xl tracking-tighter leading-none text-foreground">Cal</span>
            </div>
            <span className="text-xs text-muted-foreground border-l border-border pl-3 leading-tight">
              직장인 할일 캘린더
            </span>
          </div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            {loadError && (
              <span className="text-red-500">{loadError}</span>
            )}
            <span className="hidden sm:inline">
              {today.getFullYear()}년 {today.getMonth() + 1}월 {today.getDate()}일
            </span>
            <span className="w-px h-3 bg-border hidden sm:block" />
            <span className="font-medium text-foreground">
              {["일", "월", "화", "수", "목", "금", "토"][today.getDay()]}요일
            </span>
          </div>
        </div>
      </header>

      {/* Main content */}
      <div className="flex flex-1 overflow-hidden max-w-screen-xl w-full mx-auto">
        {/* Calendar section */}
        <main className="flex-1 flex flex-col overflow-hidden">
          <CalendarHeader
            year={year}
            month={month}
            onPrev={handlePrev}
            onNext={handleNext}
            onToday={handleToday}
          />
          <CalendarGrid
            year={year}
            month={month}
            todayStr={today.toISOString().slice(0, 10)}
            todos={todos}
            selectedDate={selectedDate}
            onSelectDate={handleSelectDate}
          />
        </main>

        {/* Todo panel */}
        {selectedDate && (
          <TodoPanel
            selectedDate={selectedDate}
            todos={selectedTodos}
            onAdd={handleAddTodo}
            onToggle={handleToggleTodo}
            onDelete={handleDeleteTodo}
            onReorder={handleReorderTodos}
            onClose={() => setSelectedDate(null)}
          />
        )}
      </div>
    </div>
  )
}
