'use client'

import { useState, useRef, useEffect } from 'react'
import { useTodoStore } from '@/store/todo-store'
import { Star, Calendar, MoreHorizontal, Sun, Pencil, Trash2 } from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { Calendar as CalendarComponent } from '@/components/ui/calendar'
import { Button } from '@/components/ui/button'
import { format } from 'date-fns'
import { ru } from 'date-fns/locale'

interface TaskItemProps {
  task: {
    id: string
    title: string
    note?: string | null
    completed: boolean
    important: boolean
    dueDate?: string | null
    myDay: boolean
    listId: string
    list?: { id: string; name: string; color: string; icon: string }
  }
}

export function TaskItem({ task }: TaskItemProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [editValue, setEditValue] = useState(task.title)
  const [isCalendarOpen, setIsCalendarOpen] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const { toggleComplete, toggleImportant, toggleMyDay, updateTask, deleteTask, setEditingTask } = useTodoStore()

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus()
      inputRef.current.select()
    }
  }, [isEditing])

  const handleEditSubmit = () => {
    if (editValue.trim() && editValue.trim() !== task.title) {
      updateTask(task.id, { title: editValue.trim() })
    } else {
      setEditValue(task.title)
    }
    setIsEditing(false)
  }

  const handleDateSelect = (date: Date | undefined) => {
    if (date) {
      updateTask(task.id, { dueDate: date.toISOString() })
    } else {
      updateTask(task.id, { dueDate: null })
    }
    setIsCalendarOpen(false)
  }

  const handleDoubleClick = () => {
    if (!task.completed) {
      setIsEditing(true)
      setEditValue(task.title)
    }
  }

  const openEditDialog = () => {
    setEditingTask(task)
  }

  return (
    <div
      className={`
        group flex items-start gap-3 py-2 px-3 rounded-lg
        transition-all duration-150 min-h-[48px]
        ${task.completed ? 'opacity-60' : 'hover:bg-gray-50'}
      `}
    >
      {/* Circular checkbox */}
      <button
        onClick={() => toggleComplete(task.id)}
        className={`
          mt-1.5 flex-shrink-0 w-[20px] h-[20px] rounded-full border-2
          flex items-center justify-center transition-all duration-200
          ${task.completed
            ? 'bg-[#0078D4] border-[#0078D4] text-white scale-100'
            : 'border-gray-300 hover:border-[#0078D4] hover:bg-blue-50'
          }
        `}
      >
        {task.completed && (
          <svg
            className="w-3 h-3"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polyline points="20 6 9 17 4 12" />
          </svg>
        )}
      </button>

      {/* Task content */}
      <div className="flex-1 min-w-0 mt-0.5">
        {isEditing ? (
          <input
            ref={inputRef}
            type="text"
            value={editValue}
            onChange={(e) => setEditValue(e.target.value)}
            onBlur={handleEditSubmit}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleEditSubmit()
              if (e.key === 'Escape') {
                setEditValue(task.title)
                setIsEditing(false)
              }
            }}
            className="w-full bg-transparent text-sm outline-none border-b border-[#0078D4] py-0.5"
          />
        ) : (
          <div
            onDoubleClick={handleDoubleClick}
            className={`
              cursor-pointer text-sm leading-5
              ${task.completed ? 'line-through text-gray-400' : 'text-gray-800'}
            `}
          >
            {task.title}
          </div>
        )}

        {/* Task meta row */}
        <div className="flex items-center gap-2 mt-1">
          {task.myDay && (
            <span className="inline-flex items-center gap-1 text-[11px] text-blue-500">
              <Sun className="w-3 h-3" />
              Мой день
            </span>
          )}
          {task.dueDate && (
            <span className="inline-flex items-center gap-1 text-[11px] text-gray-400">
              <Calendar className="w-3 h-3" />
              {format(new Date(task.dueDate), 'd MMM', { locale: ru })}
            </span>
          )}
          {task.list && !['inbox', 'my-day', 'important', 'planned', 'completed'].includes(useTodoStore.getState().activeView) && (
            <span className="inline-flex items-center gap-1 text-[11px]" style={{ color: task.list.color }}>
              {task.list.icon} {task.list.name}
            </span>
          )}
        </div>
      </div>

      {/* Action buttons */}
      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-150 flex-shrink-0 mt-0.5">
        {/* Star button */}
        <button
          onClick={() => toggleImportant(task.id)}
          className={`
            p-1.5 rounded-md transition-colors duration-150
            ${task.important
              ? 'text-yellow-500 hover:text-yellow-600'
              : 'text-gray-300 hover:text-yellow-400 hover:bg-yellow-50'
            }
          `}
        >
          <Star
            className="w-4 h-4"
            fill={task.important ? 'currentColor' : 'none'}
          />
        </button>

        {/* Date picker */}
        <Popover open={isCalendarOpen} onOpenChange={setIsCalendarOpen}>
          <PopoverTrigger asChild>
            <button className={`p-1.5 rounded-md transition-colors duration-150
              ${task.dueDate ? 'text-blue-500 hover:text-blue-600' : 'text-gray-300 hover:text-gray-500 hover:bg-gray-100'}
            `}>
              <Calendar className="w-4 h-4" />
            </button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="end">
            <CalendarComponent
              mode="single"
              selected={task.dueDate ? new Date(task.dueDate) : undefined}
              onSelect={handleDateSelect}
              initialFocus
            />
          </PopoverContent>
        </Popover>

        {/* More menu */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="p-1.5 rounded-md text-gray-300 hover:text-gray-500 hover:bg-gray-100 transition-colors duration-150">
              <MoreHorizontal className="w-4 h-4" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuItem onClick={() => toggleMyDay(task.id)}>
              <Sun className="w-4 h-4 mr-2" />
              {task.myDay ? 'Убрать из Моего дня' : 'Добавить в Мой день'}
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => toggleImportant(task.id)}>
              <Star className="w-4 h-4 mr-2" />
              {task.important ? 'Убрать из Важных' : 'Отметить как важное'}
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setIsCalendarOpen(true)}>
              <Calendar className="w-4 h-4 mr-2" />
              Установить дату
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={openEditDialog}>
              <Pencil className="w-4 h-4 mr-2" />
              Редактировать
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => deleteTask(task.id)}
              className="text-red-500 focus:text-red-500"
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Удалить
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  )
}
