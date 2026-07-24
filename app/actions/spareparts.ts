'use server'

import { db } from '@/lib/db'
import { spareParts, auditLog } from '@/lib/db/schema'
import { eq, and, desc, lt } from 'drizzle-orm'
import { getUserId } from '@/lib/auth-utils'
import { revalidatePath } from 'next/cache'

export async function addSparePart(data: {
  equipmentId?: number
  partName: string
  partCode: string
  supplier?: string
  quantity: number
  reorderLevel: number
  unitCost?: string
  location?: string
  description?: string
}) {
  const userId = await getUserId()

  const newPart = await db
    .insert(spareParts)
    .values({
      userId,
      equipmentId: data.equipmentId,
      partName: data.partName,
      partCode: data.partCode,
      supplier: data.supplier,
      quantity: data.quantity,
      reorderLevel: data.reorderLevel,
      unitCost: data.unitCost ? parseFloat(data.unitCost) : null,
      location: data.location,
      description: data.description,
    })
    .returning()

  await db.insert(auditLog).values({
    userId,
    action: 'CREATE',
    resourceType: 'SparePart',
    resourceId: newPart[0].id,
    details: `Added spare part: ${data.partName}`,
    changesAfter: JSON.stringify(newPart[0]),
  })

  revalidatePath('/dashboard')
  return newPart[0]
}

export async function getSparePartsList() {
  const userId = await getUserId()

  return db
    .select()
    .from(spareParts)
    .where(eq(spareParts.userId, userId))
    .orderBy(desc(spareParts.createdAt))
}

export async function getLowStockParts() {
  const userId = await getUserId()

  return db
    .select()
    .from(spareParts)
    .where(and(eq(spareParts.userId, userId), lt(spareParts.quantity, spareParts.reorderLevel)))
}

export async function updateSparePartQuantity(id: number, quantity: number) {
  const userId = await getUserId()

  const updated = await db
    .update(spareParts)
    .set({
      quantity,
      lastRestockDate: new Date(),
      updatedAt: new Date(),
    })
    .where(and(eq(spareParts.id, id), eq(spareParts.userId, userId)))
    .returning()

  await db.insert(auditLog).values({
    userId,
    action: 'UPDATE',
    resourceType: 'SparePart',
    resourceId: id,
    details: `Updated spare part quantity to ${quantity}`,
    changesAfter: JSON.stringify(updated[0]),
  })

  revalidatePath('/dashboard')
  return updated[0]
}
