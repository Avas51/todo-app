'use client'

import { useEffect } from 'react'
import { useTodoStore } from '@/store/todo-store'
import { Sidebar } from '@/components/sidebar'
import { TaskView } from '@/components/task-view'
import { EditTaskDialog } from '@/components/edit-task-dialog'
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet'
import { Menu } from 'lucide-react'

export function TodoApp() {
  const { sidebarOpen, setSidebarOpen, fetchTasks, fetchLists, activeView, editingTask } = useTodoStore()

  useEffect(() => {
    fetchLists()
  }, [fetchLists])

  useEffect(() => {
    fetchTasks()
  }, [fetchTasks, activeView])

  return (
    <div className="flex h-screen bg-white overflow-hidden">
      {/* Desktop sidebar */}
      <aside className="hidden md:flex w-[260px] flex-shrink-0 border-r border-gray-200/80">
        <Sidebar />
      </aside>

      {/* Mobile sidebar sheet */}
      <Sheet open={sidebarOpen} onOpenChange={setSidebarOpen}>
        <SheetContent side="left" className="w-[260px] p-0">
          <SheetTitle className="sr-only">Меню навигации</SheetTitle>
          <Sidebar />
        </SheetContent>
      </Sheet>

      {/* Main content */}
      <main className="flex-1 flex flex-col min-w-0 relative">
        {/* Mobile header */}
        <div className="md:hidden flex items-center gap-3 px-4 py-3 border-b border-gray-100 bg-white">
          <button
            onClick={() => setSidebarOpen(true)}
            className="p-1.5 rounded-md hover:bg-gray-100 transition-colors"
          >
            <Menu className="w-5 h-5 text-gray-600" />
          </button>
        </div>

        <TaskView />
      </main>

      {/* Edit task dialog */}
      {editingTask && <EditTaskDialog task={editingTask} />}
    </div>
  )
}
