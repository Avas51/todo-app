import { create } from 'zustand'

interface Task {
  id: string
  title: string
  note?: string | null
  completed: boolean
  important: boolean
  dueDate?: string | null
  myDay: boolean
  listId: string
  order: number
  createdAt: string
  updatedAt: string
  list?: { id: string; name: string; color: string; icon: string }
}

interface TaskList {
  id: string
  name: string
  color: string
  icon: string
  isDefault: boolean
  order: number
  _count?: { tasks: number }
}

interface TodoStore {
  activeView: string
  tasks: Task[]
  lists: TaskList[]
  loading: boolean
  sidebarOpen: boolean
  editingTask: Task | null

  setActiveView: (view: string) => void
  setSidebarOpen: (open: boolean) => void
  setEditingTask: (task: Task | null) => void
  fetchTasks: () => Promise<void>
  fetchLists: () => Promise<void>
  addTask: (title: string, listId?: string) => Promise<void>
  updateTask: (id: string, data: Partial<Task>) => Promise<void>
  deleteTask: (id: string) => Promise<void>
  toggleComplete: (id: string) => Promise<void>
  toggleImportant: (id: string) => Promise<void>
  toggleMyDay: (id: string) => Promise<void>
  addList: (name: string, color: string, icon: string) => Promise<void>
  deleteList: (id: string) => Promise<void>
  updateList: (id: string, data: Partial<TaskList>) => Promise<void>
}

export const useTodoStore = create<TodoStore>((set, get) => ({
  activeView: 'inbox',
  tasks: [],
  lists: [],
  loading: false,
  sidebarOpen: false,
  editingTask: null,

  setActiveView: (view) => {
    set({ activeView: view, sidebarOpen: false })
    get().fetchTasks()
  },

  setSidebarOpen: (open) => set({ sidebarOpen: open }),

  setEditingTask: (task) => set({ editingTask: task }),

  fetchTasks: async () => {
    set({ loading: true })
    try {
      const { activeView, lists } = get()
      const defaultList = lists.find((l) => l.isDefault)

      let url = '/api/tasks?'

      if (['inbox', 'my-day', 'important', 'planned', 'completed'].includes(activeView)) {
        url += `filter=${activeView}`
      } else {
        url += `listId=${activeView}`
      }

      const res = await fetch(url)
      const tasks = await res.json()
      set({ tasks })
    } catch (error) {
      console.error('Failed to fetch tasks:', error)
    } finally {
      set({ loading: false })
    }
  },

  fetchLists: async () => {
    try {
      const res = await fetch('/api/lists')
      const lists = await res.json()
      set({ lists })
    } catch (error) {
      console.error('Failed to fetch lists:', error)
    }
  },

  addTask: async (title, listId) => {
    try {
      const { lists, activeView } = get()
      let targetListId = listId

      if (!targetListId) {
        if (['inbox', 'my-day', 'important', 'planned'].includes(activeView)) {
          const defaultList = lists.find((l) => l.isDefault)
          targetListId = defaultList?.id
        } else {
          targetListId = activeView
        }
      }

      if (!targetListId) return

      await fetch('/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, listId: targetListId }),
      })

      await get().fetchTasks()
      await get().fetchLists()
    } catch (error) {
      console.error('Failed to add task:', error)
    }
  },

  updateTask: async (id, data) => {
    try {
      await fetch(`/api/tasks/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      await get().fetchTasks()
      await get().fetchLists()
    } catch (error) {
      console.error('Failed to update task:', error)
    }
  },

  deleteTask: async (id) => {
    try {
      await fetch(`/api/tasks/${id}`, { method: 'DELETE' })
      await get().fetchTasks()
      await get().fetchLists()
    } catch (error) {
      console.error('Failed to delete task:', error)
    }
  },

  toggleComplete: async (id) => {
    try {
      const task = get().tasks.find((t) => t.id === id)
      if (!task) return
      await fetch(`/api/tasks/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ completed: !task.completed }),
      })
      await get().fetchTasks()
      await get().fetchLists()
    } catch (error) {
      console.error('Failed to toggle complete:', error)
    }
  },

  toggleImportant: async (id) => {
    try {
      const task = get().tasks.find((t) => t.id === id)
      if (!task) return
      await fetch(`/api/tasks/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ important: !task.important }),
      })
      await get().fetchTasks()
      await get().fetchLists()
    } catch (error) {
      console.error('Failed to toggle important:', error)
    }
  },

  toggleMyDay: async (id) => {
    try {
      const task = get().tasks.find((t) => t.id === id)
      if (!task) return
      await fetch(`/api/tasks/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ myDay: !task.myDay }),
      })
      await get().fetchTasks()
      await get().fetchLists()
    } catch (error) {
      console.error('Failed to toggle my day:', error)
    }
  },

  addList: async (name, color, icon) => {
    try {
      await fetch('/api/lists', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, color, icon }),
      })
      await get().fetchLists()
    } catch (error) {
      console.error('Failed to add list:', error)
    }
  },

  deleteList: async (id) => {
    try {
      await fetch(`/api/lists/${id}`, { method: 'DELETE' })
      const { activeView } = get()
      if (activeView === id) {
        set({ activeView: 'inbox' })
        await get().fetchTasks()
      }
      await get().fetchLists()
    } catch (error) {
      console.error('Failed to delete list:', error)
    }
  },

  updateList: async (id, data) => {
    try {
      await fetch(`/api/lists/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      await get().fetchLists()
    } catch (error) {
      console.error('Failed to update list:', error)
    }
  },
}))
