'use client'

import { useState } from 'react'
import { useTodoStore } from '@/store/todo-store'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { Calendar as CalendarComponent } from '@/components/ui/calendar'
import { CalendarIcon, Trash2 } from 'lucide-react'
import { format } from 'date-fns'
import { ru } from 'date-fns/locale'

interface EditTaskDialogProps {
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

export function EditTaskDialog({ task }: EditTaskDialogProps) {
  const { setEditingTask, updateTask, deleteTask, lists } = useTodoStore()

  const [title, setTitle] = useState(task.title)
  const [note, setNote] = useState(task.note || '')
  const [listId, setListId] = useState(task.listId)
  const [dueDate, setDueDate] = useState<Date | undefined>(
    task.dueDate ? new Date(task.dueDate) : undefined
  )
  const [calendarOpen, setCalendarOpen] = useState(false)

  const handleSave = () => {
    if (title.trim()) {
      updateTask(task.id, {
        title: title.trim(),
        note: note.trim() || null,
        listId,
        dueDate: dueDate?.toISOString() || null,
      })
      setEditingTask(null)
    }
  }

  const handleDelete = () => {
    deleteTask(task.id)
    setEditingTask(null)
  }

  return (
    <Dialog open={true} onOpenChange={(open) => !open && setEditingTask(null)}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Редактировать задачу</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-2">
          {/* Title */}
          <div className="space-y-1.5">
            <Label className="text-sm font-medium text-gray-700">Название</Label>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Название задачи"
              onKeyDown={(e) => e.key === 'Enter' && handleSave()}
            />
          </div>

          {/* Note */}
          <div className="space-y-1.5">
            <Label className="text-sm font-medium text-gray-700">Заметка</Label>
            <Textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Добавить заметку..."
              rows={3}
              className="resize-none"
            />
          </div>

          {/* Due date */}
          <div className="space-y-1.5">
            <Label className="text-sm font-medium text-gray-700">Дата</Label>
            <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className="w-full justify-start text-left font-normal"
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {dueDate ? format(dueDate, 'd MMMM yyyy', { locale: ru }) : 'Установить дату'}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <CalendarComponent
                  mode="single"
                  selected={dueDate}
                  onSelect={(d) => {
                    setDueDate(d)
                    setCalendarOpen(false)
                  }}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
            {dueDate && (
              <Button
                variant="ghost"
                size="sm"
                className="text-xs text-gray-400 hover:text-red-500"
                onClick={() => setDueDate(undefined)}
              >
                Удалить дату
              </Button>
            )}
          </div>

          {/* List selector */}
          <div className="space-y-1.5">
            <Label className="text-sm font-medium text-gray-700">Список</Label>
            <Select value={listId} onValueChange={setListId}>
              <SelectTrigger>
                <SelectValue placeholder="Выбрать список" />
              </SelectTrigger>
              <SelectContent>
                {lists.map((list) => (
                  <SelectItem key={list.id} value={list.id}>
                    <span className="flex items-center gap-2">
                      <span>{list.icon}</span>
                      <span>{list.name}</span>
                    </span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <DialogFooter className="flex justify-between">
          <Button
            variant="ghost"
            className="text-red-500 hover:text-red-600 hover:bg-red-50"
            onClick={handleDelete}
          >
            <Trash2 className="w-4 h-4 mr-2" />
            Удалить
          </Button>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setEditingTask(null)}>
              Отмена
            </Button>
            <Button
              onClick={handleSave}
              disabled={!title.trim()}
              className="bg-[#0078D4] hover:bg-[#006cbd]"
            >
              Сохранить
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
