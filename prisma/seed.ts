import { db } from '@/lib/db'

async function seed() {
  const defaultLists = [
    { name: 'Входящие', color: '#0078D4', icon: '📥', isDefault: true, order: 0 },
    { name: 'Работа', color: '#E74856', icon: '💼', isDefault: false, order: 1 },
    { name: 'Личное', color: '#00CC6A', icon: '👤', isDefault: false, order: 2 },
    { name: 'Покупки', color: '#F7630C', icon: '🛒', isDefault: false, order: 3 },
  ]

  for (const list of defaultLists) {
    await db.taskList.upsert({
      where: { id: `seed-${list.name.toLowerCase()}` },
      update: {},
      create: {
        id: `seed-${list.name.toLowerCase()}`,
        ...list,
      },
    })
  }

  console.log('Seed data created successfully')
}

seed()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await db.$disconnect()
  })
