'use client'

import { useState } from 'react'
import { useTodoStore } from '@/store/todo-store'
import { Sun, Star, Calendar, Inbox, CheckCircle2, Plus, ChevronDown, Menu } from 'lucide-react'
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
  ContextMenuSeparator,
} from '@/components/ui/context-menu'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

interface NavItemProps {
  icon: React.ReactNode
  label: string
  active: boolean
  onClick: () => void
  count?: number
}

function NavItem({ icon, label, active, onClick, count }: NavItemProps) {
  return (
    <button
      onClick={onClick}
      className={`
        w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-all duration-150
        ${active
          ? 'bg-white shadow-sm text-gray-900 font-medium'
          : 'text-gray-600 hover:bg-white/50 hover:text-gray-900'
        }
      `}
    >
      <span className={active ? 'text-[#0078D4]' : ''}>{icon}</span>
      <span className="flex-1 text-left">{label}</span>
      {count !== undefined && count > 0 && (
        <span className={`text-xs ${active ? 'text-gray-400' : 'text-gray-400'}`}>
          {count}
        </span>
      )}
    </button>
  )
}

export function Sidebar() {
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const [newListName, setNewListName] = useState('')
  const [newListColor, setNewListColor] = useState('#0078D4')
  const [newListIcon, setNewListIcon] = useState('📋')
  const [renameDialogOpen, setRenameDialogOpen] = useState(false)
  const [renameListId, setRenameListId] = useState('')
  const [renameValue, setRenameValue] = useState('')

  const { activeView, lists, setActiveView, setSidebarOpen, addList, deleteList, updateList, tasks } = useTodoStore()

  const presetColors = [
    '#0078D4', '#E74856', '#00CC6A', '#F7630C',
    '#8764B8', '#00B7C3', '#7A7574', '#767676',
  ]

  const presetIcons = [
    '📋', '💼', '👤', '🛒', '📚', '🏠', '❤️', '🎵',
    '✈️', '🎮', '💪', '🎨', '📱', '💡', '🔧', '🐱',
  ]

  const defaultLists = lists.filter((l) => l.isDefault)
  const customLists = lists.filter((l) => !l.isDefault)

  const getTaskCount = (view: string) => {
    if (['inbox', 'my-day', 'important', 'planned'].includes(view)) {
      return 0
    }
    return 0
  }

  const handleCreateList = () => {
    if (newListName.trim()) {
      addList(newListName.trim(), newListColor, newListIcon)
      setNewListName('')
      setNewListColor('#0078D4')
      setNewListIcon('📋')
      setIsCreateDialogOpen(false)
    }
  }

  const handleRenameList = () => {
    if (renameValue.trim()) {
      updateList(renameListId, { name: renameValue.trim() })
      setRenameDialogOpen(false)
    }
  }

  const openRenameDialog = (listId: string, name: string) => {
    setRenameListId(listId)
    setRenameValue(name)
    setRenameDialogOpen(true)
  }

  return (
    <>
      <div className="flex flex-col h-full bg-[#F3F2F1]">
        {/* Header */}
        <div className="flex items-center justify-between px-4 pt-5 pb-3">
          <button
            onClick={() => setSidebarOpen(true)}
            className="md:hidden p-1.5 rounded-md hover:bg-white/50 transition-colors"
          >
            <Menu className="w-5 h-5 text-gray-600" />
          </button>
          <h2 className="text-lg font-semibold text-gray-800 hidden md:block">Мои задачи</h2>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto px-2 space-y-0.5 custom-scrollbar">
          {/* Smart views */}
          <NavItem
            icon={<Sun className="w-4 h-4" />}
            label="Мой день"
            active={activeView === 'my-day'}
            onClick={() => setActiveView('my-day')}
          />
          <NavItem
            icon={<Star className="w-4 h-4" />}
            label="Важное"
            active={activeView === 'important'}
            onClick={() => setActiveView('important')}
          />
          <NavItem
            icon={<Calendar className="w-4 h-4" />}
            label="Запланировано"
            active={activeView === 'planned'}
            onClick={() => setActiveView('planned')}
          />
          <NavItem
            icon={<Inbox className="w-4 h-4" />}
            label="Входящие"
            active={activeView === 'inbox'}
            onClick={() => setActiveView('inbox')}
          />

          {/* Separator */}
          <div className="my-3 mx-3 border-t border-gray-300/50" />

          {/* My lists */}
          <div className="flex items-center justify-between px-3 py-1.5">
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Мои списки</span>
            <button
              onClick={() => setIsCreateDialogOpen(true)}
              className="p-0.5 rounded hover:bg-white/50 text-gray-400 hover:text-gray-600 transition-colors"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          {customLists.map((list) => (
            <ContextMenu key={list.id}>
              <ContextMenuTrigger>
                <NavItem
                  icon={<span className="text-base">{list.icon}</span>}
                  label={list.name}
                  active={activeView === list.id}
                  onClick={() => setActiveView(list.id)}
                  count={list._count?.tasks}
                />
              </ContextMenuTrigger>
              <ContextMenuContent className="w-48">
                <ContextMenuItem onClick={() => openRenameDialog(list.id, list.name)}>
                  Переименовать
                </ContextMenuItem>
                <ContextMenuSeparator />
                <ContextMenuItem
                  onClick={() => deleteList(list.id)}
                  className="text-red-500 focus:text-red-500"
                >
                  Удалить
                </ContextMenuItem>
              </ContextMenuContent>
            </ContextMenu>
          ))}

          {/* Separator */}
          <div className="my-3 mx-3 border-t border-gray-300/50" />

          {/* Completed */}
          <NavItem
            icon={<CheckCircle2 className="w-4 h-4" />}
            label="Завершённые"
            active={activeView === 'completed'}
            onClick={() => setActiveView('completed')}
          />
        </nav>
      </div>

      {/* Create list dialog */}
      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Создать список</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <Input
              value={newListName}
              onChange={(e) => setNewListName(e.target.value)}
              placeholder="Название списка"
              onKeyDown={(e) => e.key === 'Enter' && handleCreateList()}
              autoFocus
            />

            {/* Color picker */}
            <div>
              <label className="text-sm font-medium text-gray-700 mb-2 block">Цвет</label>
              <div className="flex flex-wrap gap-2">
                {presetColors.map((color) => (
                  <button
                    key={color}
                    onClick={() => setNewListColor(color)}
                    className={`w-8 h-8 rounded-full transition-all duration-150 ${
                      newListColor === color ? 'ring-2 ring-offset-2 ring-gray-400 scale-110' : 'hover:scale-105'
                    }`}
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
            </div>

            {/* Icon picker */}
            <div>
              <label className="text-sm font-medium text-gray-700 mb-2 block">Иконка</label>
              <div className="flex flex-wrap gap-2">
                {presetIcons.map((icon) => (
                  <button
                    key={icon}
                    onClick={() => setNewListIcon(icon)}
                    className={`w-9 h-9 rounded-lg flex items-center justify-center text-lg transition-all duration-150 ${
                      newListIcon === icon ? 'bg-gray-200 ring-2 ring-offset-1 ring-gray-400' : 'hover:bg-gray-100'
                    }`}
                  >
                    {icon}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
              Отмена
            </Button>
            <Button
              onClick={handleCreateList}
              disabled={!newListName.trim()}
              className="bg-[#0078D4] hover:bg-[#006cbd]"
            >
              Создать
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Rename list dialog */}
      <Dialog open={renameDialogOpen} onOpenChange={setRenameDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Переименовать список</DialogTitle>
          </DialogHeader>
          <Input
            value={renameValue}
            onChange={(e) => setRenameValue(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleRenameList()}
            autoFocus
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setRenameDialogOpen(false)}>
              Отмена
            </Button>
            <Button
              onClick={handleRenameList}
              disabled={!renameValue.trim()}
              className="bg-[#0078D4] hover:bg-[#006cbd]"
            >
              Сохранить
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
