'use client'

import { useState, useRef, useEffect } from 'react'
import { useTodoStore } from '@/store/todo-store'
import { Plus } from 'lucide-react'

export function TaskInput() {
  const [value, setValue] = useState('')
  const [isFocused, setIsFocused] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const addTask = useTodoStore((s) => s.addTask)

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isFocused) {
        setValue('')
        inputRef.current?.blur()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isFocused])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (value.trim()) {
      addTask(value.trim())
      setValue('')
    }
  }

  return (
    <form onSubmit={handleSubmit} className="w-full">
      <div
        className={`
          flex items-center gap-3 rounded-lg transition-all duration-150
          ${isFocused ? 'bg-white shadow-sm ring-1 ring-blue-100' : 'bg-gray-50/50'}
        `}
      >
        <div className="flex items-center justify-center w-10 h-10 flex-shrink-0">
          <div className="w-[20px] h-[20px] rounded-full border-2 border-gray-300 flex-shrink-0" />
        </div>
        <input
          ref={inputRef}
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          placeholder="Добавить задачу"
          className="flex-1 bg-transparent text-sm py-3 outline-none placeholder:text-gray-400"
        />
        {value && (
          <button
            type="submit"
            className="flex items-center justify-center w-10 h-10 text-blue-500 hover:text-blue-600 hover:bg-blue-50 rounded-r-lg transition-colors duration-150"
          >
            <Plus className="w-5 h-5" />
          </button>
        )}
      </div>
    </form>
  )
}
