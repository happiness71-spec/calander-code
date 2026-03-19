"use client"

import { useState } from "react"
import { Plus, X, ClipboardList, GripVertical } from "lucide-react"
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core"
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import type { Todo } from "./calendar-grid"
import TodoItem from "./todo-item"
import AddTodoForm from "./add-todo-form"

interface TodoPanelProps {
  selectedDate: string | null
  todos: Todo[]
  onAdd: (title: string, priority: Todo["priority"]) => void
  onToggle: (id: string) => void
  onDelete: (id: string) => void
  onReorder: (ordered: Todo[]) => void
  onClose: () => void
}

function formatDateKorean(dateStr: string) {
  const d = new Date(dateStr + "T00:00:00")
  const days = ["일", "월", "화", "수", "목", "금", "토"]
  const month = d.getMonth() + 1
  const day = d.getDate()
  const dow = days[d.getDay()]
  return `${month}월 ${day}일 (${dow})`
}

function SortableTodoRow({
  todo,
  onToggle,
  onDelete,
}: {
  todo: Todo
  onToggle: (id: string) => void
  onDelete: (id: string) => void
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: todo.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`flex items-stretch gap-1 rounded-lg ${isDragging ? "opacity-50 z-50" : ""}`}
    >
      <button
        type="button"
        aria-label="순서 변경"
        className="flex-shrink-0 flex items-center justify-center w-7 text-muted-foreground hover:text-foreground cursor-grab active:cursor-grabbing touch-none"
        {...attributes}
        {...listeners}
      >
        <GripVertical className="w-4 h-4" />
      </button>
      <div className="flex-1 min-w-0">
        <TodoItem todo={todo} onToggle={onToggle} onDelete={onDelete} />
      </div>
    </div>
  )
}

export default function TodoPanel({
  selectedDate,
  todos,
  onAdd,
  onToggle,
  onDelete,
  onReorder,
  onClose,
}: TodoPanelProps) {
  const [showForm, setShowForm] = useState(false)

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  )

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event
    if (!over || active.id === over.id) return
    const oldIndex = todos.findIndex((t) => t.id === active.id)
    const newIndex = todos.findIndex((t) => t.id === over.id)
    if (oldIndex === -1 || newIndex === -1) return
    onReorder(arrayMove(todos, oldIndex, newIndex))
  }

  if (!selectedDate) return null

  const todayStr = new Date().toISOString().slice(0, 10)
  const isToday = selectedDate === todayStr

  const doneTodos = todos.filter((t) => t.completed)
  const pendingTodos = todos.filter((t) => !t.completed)

  return (
    <aside className="w-80 min-w-[280px] bg-card border-l border-border flex flex-col h-full shadow-lg">
      {/* Panel header */}
      <div
        className={`
          flex items-center justify-between px-4 py-3 border-b border-border
          ${isToday ? "bg-today text-today-foreground" : "bg-secondary"}
        `}
      >
        <div>
          <p className={`text-xs font-medium ${isToday ? "opacity-80" : "text-muted-foreground"}`}>
            {isToday ? "오늘" : "선택된 날짜"}
          </p>
          <h2 className={`text-base font-bold ${isToday ? "text-today-foreground" : "text-foreground"}`}>
            {formatDateKorean(selectedDate)}
          </h2>
        </div>
        <div className="flex items-center gap-2">
          <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${isToday ? "bg-white/20 text-today-foreground" : "bg-muted text-muted-foreground"}`}>
            {pendingTodos.length}개 남음
          </span>
          <button
            onClick={onClose}
            aria-label="패널 닫기"
            className={`w-6 h-6 flex items-center justify-center rounded transition-colors ${isToday ? "hover:bg-white/20 text-today-foreground" : "hover:bg-border text-muted-foreground"}`}
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Progress bar */}
      {todos.length > 0 && (
        <div className="px-4 pt-3 pb-1">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[11px] text-muted-foreground">진행률</span>
            <span className="text-[11px] font-semibold text-foreground">
              {doneTodos.length}/{todos.length}
            </span>
          </div>
          <div className="h-1.5 bg-muted rounded-full overflow-hidden">
            <div
              className="h-full bg-primary rounded-full transition-all duration-300"
              style={{ width: `${todos.length ? (doneTodos.length / todos.length) * 100 : 0}%` }}
            />
          </div>
        </div>
      )}

      {/* Todo list */}
      <div className="flex-1 overflow-y-auto px-3 py-3 flex flex-col gap-2">
        {todos.length === 0 && !showForm ? (
          <div className="flex flex-col items-center justify-center flex-1 py-10 text-center">
            <ClipboardList className="w-10 h-10 text-muted-foreground/40 mb-3" />
            <p className="text-sm text-muted-foreground font-medium">등록된 할일이 없습니다</p>
            <p className="text-xs text-muted-foreground/60 mt-1">아래 버튼으로 할일을 추가해보세요</p>
          </div>
        ) : (
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext items={todos.map((t) => t.id)} strategy={verticalListSortingStrategy}>
              {todos.map((todo) => (
                <SortableTodoRow
                  key={todo.id}
                  todo={todo}
                  onToggle={onToggle}
                  onDelete={onDelete}
                />
              ))}
            </SortableContext>
          </DndContext>
        )}

        {/* Add form */}
        {showForm && (
          <AddTodoForm
            onAdd={(title, priority) => {
              onAdd(title, priority)
              setShowForm(false)
            }}
            onClose={() => setShowForm(false)}
          />
        )}
      </div>

      {/* Add button */}
      {!showForm && (
        <div className="px-3 py-3 border-t border-border bg-secondary/30">
          <button
            onClick={() => setShowForm(true)}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors shadow-sm"
          >
            <Plus className="w-4 h-4" />
            할일 추가
          </button>
        </div>
      )}
    </aside>
  )
}
