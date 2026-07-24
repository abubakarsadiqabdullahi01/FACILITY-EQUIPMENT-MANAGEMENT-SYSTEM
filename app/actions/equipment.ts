'use server'

import { db } from '@/lib/db'
import { equipment, auditLog } from '@/lib/db/schema'
import { eq, and, desc } from 'drizzle-orm'
import { getUserId } from '@/lib/auth-utils'
import { revalidatePath } from 'next/cache'

export async function addEquipment(data: {
  name: string
  assetTag: string
  category: string
  serialNumber: string
  manufacturer: string
  model: string
  dateAcquired: string
  purchaseCost?: string
  location: string
  warrantyExpiryDate?: string
  description?: string
}) {
  const userId = await getUserId()

  const newEquipment = await db
    .insert(equipment)
    .values({
      userId,
      name: data.name,
      assetTag: data.assetTag,
      category: data.category,
      serialNumber: data.serialNumber,
      manufacturer: data.manufacturer,
      model: data.model,
      dateAcquired: new Date(data.dateAcquired),
      purchaseCost: data.purchaseCost ? parseFloat(data.purchaseCost) : null,
      location: data.location,
      warrantyExpiryDate: data.warrantyExpiryDate ? new Date(data.warrantyExpiryDate) : null,
      description: data.description,
      status: 'functional',
    })
    .returning()

  // Log the action
  await db.insert(auditLog).values({
    userId,
    action: 'CREATE',
    resourceType: 'Equipment',
    resourceId: newEquipment[0].id,
    details: `Added new equipment: ${data.name}`,
    changesAfter: JSON.stringify(newEquipment[0]),
  })

  revalidatePath('/dashboard')
  return newEquipment[0]
}

export async function getEquipmentList() {
  const userId = await getUserId()

  return db
    .select()
    .from(equipment)
    .where(eq(equipment.userId, userId))
    .orderBy(desc(equipment.createdAt))
}

export async function updateEquipment(
  id: number,
  data: Partial<typeof equipment.$inferInsert>
) {
  const userId = await getUserId()

  const existingEquipment = await db
    .select()
    .from(equipment)
    .where(and(eq(equipment.id, id), eq(equipment.userId, userId)))

  if (!existingEquipment.length) throw new Error('Equipment not found')

  const updated = await db
    .update(equipment)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(equipment.id, id), eq(equipment.userId, userId)))
    .returning()

  // Log the action
  await db.insert(auditLog).values({
    userId,
    action: 'UPDATE',
    resourceType: 'Equipment',
    resourceId: id,
    details: `Updated equipment`,
    changesBefore: JSON.stringify(existingEquipment[0]),
    changesAfter: JSON.stringify(updated[0]),
  })

  revalidatePath('/dashboard')
  return updated[0]
}

export async function deleteEquipment(id: number) {
  const userId = await getUserId()

  const existing = await db
    .select()
    .from(equipment)
    .where(and(eq(equipment.id, id), eq(equipment.userId, userId)))

  if (!existing.length) throw new Error('Equipment not found')

  await db
    .delete(equipment)
    .where(and(eq(equipment.id, id), eq(equipment.userId, userId)))

  // Log the action
  await db.insert(auditLog).values({
    userId,
    action: 'DELETE',
    resourceType: 'Equipment',
    resourceId: id,
    details: `Deleted equipment: ${existing[0].name}`,
    changesBefore: JSON.stringify(existing[0]),
  })

  revalidatePath('/dashboard')
}

export async function getEquipmentById(id: number) {
  const userId = await getUserId()

  const result = await db
    .select()
    .from(equipment)
    .where(and(eq(equipment.id, id), eq(equipment.userId, userId)))

  return result[0]
}
