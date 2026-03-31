'use client'

import { useTodoStore } from '@/store/todo-store'
import { TaskItem } from '@/components/task-item'
import { TaskInput } from '@/components/task-input'
import { format } from 'date-fns'
import { ru } from 'date-fns/locale'
import { CheckCircle2, Sun, Star, Calendar, Inbox, ListTodo, ClipboardList } from 'lucide-react'
import { useMemo } from 'react'

const viewConfig: Record<string, { title: string; subtitle?: string; icon: React.ReactNode; suggestion: string }> = {
  'my-day': {
    title: 'Мой день',
    subtitle: format(new Date(), 'd MMMM, EEEE', { locale: ru }),
    icon: <Sun className="w-7 h-7" />,
    suggestion: 'Добавьте задачи на сегодня',
  },
  'important': {
    title: 'Важное',
    icon: <Star className="w-7 h-7" />,
    suggestion: 'Важных задач пока нет',
  },
  'planned': {
    title: 'Запланировано',
    icon: <Calendar className="w-7 h-7" />,
    suggestion: 'Нет запланированных задач',
  },
  'inbox': {
    title: 'Входящие',
    icon: <Inbox className="w-7 h-7" />,
    suggestion: 'Задач пока нет. Добавьте!',
  },
  'completed': {
    title: 'Завершённые',
    icon: <CheckCircle2 className="w-7 h-7" />,
    suggestion: 'Завершённых задач пока нет',
  },
}

export function TaskView() {
  const { activeView, tasks, lists } = useTodoStore()

  const filteredTasks = useMemo(() => {
    const defaultList = lists.find((l) => l.isDefault)

    if (activeView === 'inbox') {
      return tasks.filter((t) => t.listId === defaultList?.id && !t.completed)
    }
    if (activeView === 'my-day') {
      return tasks.filter((t) => t.myDay && !t.completed)
    }
    if (activeView === 'important') {
      return tasks.filter((t) => t.important && !t.completed)
    }
    if (activeView === 'planned') {
      return tasks.filter((t) => t.dueDate && !t.completed).sort((a, b) => (a.dueDate || '').localeCompare(b.dueDate || ''))
    }
    if (activeView === 'completed') {
      return tasks.filter((t) => t.completed).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    }
    return tasks.filter((t) => t.listId === activeView && !t.completed)
  }, [activeView, tasks, lists])

  const customList = lists.find((l) => l.id === activeView)
  const config = viewConfig[activeView] || {
    title: customList?.name || 'Задачи',
    icon: customList ? <span className="text-2xl">{customList.icon}</span> : <ListTodo className="w-7 h-7" />,
    suggestion: 'Список пуст',
  }

  const isCompletedView = activeView === 'completed'

  return (
    <div className="flex flex-col h-full">
      {/* Header with gradient */}
      <div className="flex-shrink-0 px-6 pt-10 pb-6 bg-gradient-to-b from-blue-50/80 to-transparent">
        <div className="flex items-center gap-3">
          <div className={customList ? 'text-3xl' : 'text-[#0078D4]'}>
            {config.icon}
          </div>
          <div>
            <h1 className="text-2xl font-light text-gray-900">{config.title}</h1>
            {config.subtitle && (
              <p className="text-sm text-gray-500 mt-0.5">{config.subtitle}</p>
            )}
          </div>
        </div>
      </div>

      {/* Tasks area */}
      <div className="flex-1 overflow-y-auto px-6 pb-6">
        {!isCompletedView && <TaskInput />}

        {filteredTasks.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <ClipboardList className="w-16 h-16 text-gray-200 mb-4" />
            <p className="text-gray-400 text-sm">{config.suggestion}</p>
          </div>
        ) : (
          <div className="mt-4 space-y-0.5">
            {filteredTasks.map((task) => {
              const list = lists.find((l) => l.id === task.listId)
              return (
                <TaskItem key={task.id} task={{ ...task, list: list ? { id: list.id, name: list.name, color: list.color, icon: list.icon } : undefined }} />
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
