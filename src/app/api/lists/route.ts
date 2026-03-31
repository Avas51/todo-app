import { db } from '@/lib/db'
import { NextRequest, NextResponse } from 'next/server'

export async function GET() {
  try {
    const lists = await db.taskList.findMany({
      orderBy: { order: 'asc' },
      include: {
        _count: {
          select: { tasks: true },
        },
      },
    })
    return NextResponse.json(lists)
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch lists' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { name, color, icon } = body

    if (!name || !name.trim()) {
      return NextResponse.json({ error: 'Name is required' }, { status: 400 })
    }

    const maxOrder = await db.taskList.findFirst({
      orderBy: { order: 'desc' },
      select: { order: true },
    })

    const list = await db.taskList.create({
      data: {
        name: name.trim(),
        color: color || '#0078D4',
        icon: icon || '📋',
        order: (maxOrder?.order ?? -1) + 1,
      },
    })

    return NextResponse.json(list, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create list' }, { status: 500 })
  }
}
