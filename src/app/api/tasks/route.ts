import { db } from '@/lib/db'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const listId = searchParams.get('listId')
    const filter = searchParams.get('filter')

    let tasks

    if (filter === 'inbox') {
      const defaultList = await db.taskList.findFirst({ where: { isDefault: true } })
      if (!defaultList) {
        return NextResponse.json([])
      }
      tasks = await db.task.findMany({
        where: {
          listId: defaultList.id,
          completed: false,
        },
        orderBy: { order: 'asc' },
        include: { list: { select: { id: true, name: true, color: true, icon: true } } },
      })
    } else if (filter === 'my-day') {
      tasks = await db.task.findMany({
        where: {
          myDay: true,
          completed: false,
        },
        orderBy: { order: 'asc' },
        include: { list: { select: { id: true, name: true, color: true, icon: true } } },
      })
    } else if (filter === 'important') {
      tasks = await db.task.findMany({
        where: {
          important: true,
          completed: false,
        },
        orderBy: { order: 'asc' },
        include: { list: { select: { id: true, name: true, color: true, icon: true } } },
      })
    } else if (filter === 'planned') {
      tasks = await db.task.findMany({
        where: {
          dueDate: { not: null },
          completed: false,
        },
        orderBy: [{ dueDate: 'asc' }, { order: 'asc' }],
        include: { list: { select: { id: true, name: true, color: true, icon: true } } },
      })
    } else if (filter === 'completed') {
      tasks = await db.task.findMany({
        where: { completed: true },
        orderBy: { updatedAt: 'desc' },
        include: { list: { select: { id: true, name: true, color: true, icon: true } } },
      })
    } else if (listId) {
      tasks = await db.task.findMany({
        where: { listId, completed: false },
        orderBy: { order: 'asc' },
        include: { list: { select: { id: true, name: true, color: true, icon: true } } },
      })
    } else {
      tasks = await db.task.findMany({
        where: { completed: false },
        orderBy: { order: 'asc' },
        include: { list: { select: { id: true, name: true, color: true, icon: true } } },
      })
    }

    return NextResponse.json(tasks)
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch tasks' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { title, listId, note, dueDate, important, myDay } = body

    if (!title || !title.trim()) {
      return NextResponse.json({ error: 'Title is required' }, { status: 400 })
    }

    if (!listId) {
      return NextResponse.json({ error: 'List ID is required' }, { status: 400 })
    }

    const maxOrder = await db.task.findFirst({
      where: { listId },
      orderBy: { order: 'desc' },
      select: { order: true },
    })

    const task = await db.task.create({
      data: {
        title: title.trim(),
        listId,
        note: note || null,
        dueDate: dueDate ? new Date(dueDate) : null,
        important: important || false,
        myDay: myDay || false,
        order: (maxOrder?.order ?? -1) + 1,
      },
      include: { list: { select: { id: true, name: true, color: true, icon: true } } },
    })

    return NextResponse.json(task, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create task' }, { status: 500 })
  }
}
