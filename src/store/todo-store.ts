import { create } from 'zustand'

export interface Task {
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

export interface TaskList {
  id: string
  name: string
  color: string
  icon: string
  isDefault: boolean
  order: number
}

interface TodoStore {
  activeView: string
  tasks: Task[]
  lists: TaskList[]
  editingTask: Task | null
  sidebarOpen: boolean

  setActiveView: (view: string) => void
  setSidebarOpen: (open: boolean) => void
  setEditingTask: (task: Task | null) => void
  addTask: (title: string, listId?: string) => void
  updateTask: (id: string, data: Partial<Task>) => void
  deleteTask: (id: string) => void
  toggleComplete: (id: string) => void
  toggleImportant: (id: string) => void
  toggleMyDay: (id: string) => void
  addList: (name: string, color: string, icon: string) => void
  deleteList: (id: string) => void
  updateList: (id: string, data: Partial<TaskList>) => void
}

const STORAGE_TASKS = 'todo-app-tasks'
const STORAGE_LISTS = 'todo-app-lists'

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substring(2, 9)
}

const defaultLists: TaskList[] = [
  { id: 'inbox', name: 'Входящие', color: '#0078D4', icon: '📥', isDefault: true, order: 0 },
  { id: 'work', name: 'Работа', color: '#E74856', icon: '💼', isDefault: false, order: 1 },
  { id: 'personal', name: 'Личное', color: '#00CC6A', icon: '👤', isDefault: false, order: 2 },
  { id: 'shopping', name: 'Покупки', color: '#F7630C', icon: '🛒', isDefault: false, order: 3 },
]

let tasksCache: Task[] | null = null
let listsCache: TaskList[] | null = null

function loadTasks(): Task[] {
  if (tasksCache !== null) return tasksCache
  try {
    const data = localStorage.getItem(STORAGE_TASKS)
    tasksCache = data ? JSON.parse(data) : []
  } catch {
    tasksCache = []
  }
  return tasksCache
}

function loadLists(): TaskList[] {
  if (listsCache !== null) return listsCache
  try {
    const data = localStorage.getItem(STORAGE_LISTS)
    if (data) {
      listsCache = JSON.parse(data)
    } else {
      listsCache = [...defaultLists]
      localStorage.setItem(STORAGE_LISTS, JSON.stringify(defaultLists))
    }
  } catch {
    listsCache = [...defaultLists]
    localStorage.setItem(STORAGE_LISTS, JSON.stringify(defaultLists))
  }
  return listsCache
}

function saveTasks(tasks: Task[]) {
  tasksCache = [...tasks]
  localStorage.setItem(STORAGE_TASKS, JSON.stringify(tasks))
}

function saveLists(lists: TaskList[]) {
  listsCache = [...lists]
  localStorage.setItem(STORAGE_LISTS, JSON.stringify(lists))
}

export const useTodoStore = create<TodoStore>((set, get) => ({
  activeView: 'inbox',
  tasks: [],
  lists: [],
  editingTask: null,
  sidebarOpen: false,

  setActiveView: (view) => set({ activeView: view, sidebarOpen: false }),
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  setEditingTask: (task) => set({ editingTask: task }),

  addTask: (title, listId) => {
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

      const allTasks = loadTasks()
      const maxOrder = allTasks.filter((t) => t.listId === targetListId).reduce((max, t) => Math.max(max, t.order), -1)

      const newTask: Task = {
        id: generateId(),
        title,
        completed: false,
        important: false,
        myDay: false,
        listId: targetListId,
        order: maxOrder + 1,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }

      allTasks.push(newTask)
      saveTasks(allTasks)
      set({ tasks: allTasks })
    } catch (e) {
      console.error('addTask error:', e)
    }
  },

  updateTask: (id, data) => {
    try {
      const allTasks = loadTasks()
      const index = allTasks.findIndex((t) => t.id === id)
      if (index !== -1) {
        allTasks[index] = { ...allTasks[index], ...data, updatedAt: new Date().toISOString() }
        saveTasks(allTasks)
        set({ tasks: allTasks })
      }
    } catch (e) {
      console.error('updateTask error:', e)
    }
  },

  deleteTask: (id) => {
    try {
      const allTasks = loadTasks().filter((t) => t.id !== id)
      saveTasks(allTasks)
      set({ tasks: allTasks })
    } catch (e) {
      console.error('deleteTask error:', e)
    }
  },

  toggleComplete: (id) => {
    try {
      const allTasks = loadTasks()
      const index = allTasks.findIndex((t) => t.id === id)
      if (index !== -1) {
        allTasks[index] = { ...allTasks[index], completed: !allTasks[index].completed, updatedAt: new Date().toISOString() }
        saveTasks(allTasks)
        set({ tasks: allTasks })
      }
    } catch (e) {
      console.error('toggleComplete error:', e)
    }
  },

  toggleImportant: (id) => {
    try {
      const allTasks = loadTasks()
      const index = allTasks.findIndex((t) => t.id === id)
      if (index !== -1) {
        allTasks[index] = { ...allTasks[index], important: !allTasks[index].important, updatedAt: new Date().toISOString() }
        saveTasks(allTasks)
        set({ tasks: allTasks })
      }
    } catch (e) {
      console.error('toggleImportant error:', e)
    }
  },

  toggleMyDay: (id) => {
    try {
      const allTasks = loadTasks()
      const index = allTasks.findIndex((t) => t.id === id)
      if (index !== -1) {
        allTasks[index] = { ...allTasks[index], myDay: !allTasks[index].myDay, updatedAt: new Date().toISOString() }
        saveTasks(allTasks)
        set({ tasks: allTasks })
      }
    } catch (e) {
      console.error('toggleMyDay error:', e)
    }
  },

  addList: (name, color, icon) => {
    try {
      const allLists = loadLists()
      const maxOrder = allLists.reduce((max, l) => Math.max(max, l.order), -1)
      const newList: TaskList = {
        id: generateId(),
        name,
        color,
        icon,
        isDefault: false,
        order: maxOrder + 1,
      }
      allLists.push(newList)
      saveLists(allLists)
      set({ lists: allLists })
    } catch (e) {
      console.error('addList error:', e)
    }
  },

  deleteList: (id) => {
    try {
      const allLists = loadLists().filter((l) => l.id !== id)
      saveLists(allLists)
      const allTasks = loadTasks().filter((t) => t.listId !== id)
      saveTasks(allTasks)
      const { activeView } = get()
      if (activeView === id) {
        set({ activeView: 'inbox', lists: allLists, tasks: allTasks })
      } else {
        set({ lists: allLists, tasks: allTasks })
      }
    } catch (e) {
      console.error('deleteList error:', e)
    }
  },

  updateList: (id, data) => {
    try {
      const allLists = loadLists()
      const index = allLists.findIndex((l) => l.id === id)
      if (index !== -1) {
        allLists[index] = { ...allLists[index], ...data }
        saveLists(allLists)
        set({ lists: allLists })
      }
    } catch (e) {
      console.error('updateList error:', e)
    }
  },
}))

// Initializer — call once on app start
export function initializeStore() {
  const state = useTodoStore.getState()
  if (state.tasks.length === 0 && state.lists.length === 0) {
    const tasks = loadTasks()
    const lists = loadLists()
    useTodoStore.setState({ tasks, lists })
  }
}
