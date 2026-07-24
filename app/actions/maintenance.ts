'use server'

import { db } from '@/lib/db'
import { maintenance, auditLog } from '@/lib/db/schema'
import { eq, and, desc } from 'drizzle-orm'
import { getUserId } from '@/lib/auth-utils'
import { revalidatePath } from 'next/cache'

export async function scheduleMaintenance(data: {
  equipmentId: number
  maintenanceType: string
  scheduledDate: string
  description?: string
  nextMaintenanceDate?: string
}) {
  const userId = await getUserId()

  const newMaintenance = await db
    .insert(maintenance)
    .values({
      userId,
      equipmentId: data.equipmentId,
      maintenanceType: data.maintenanceType,
      scheduledDate: new Date(data.scheduledDate),
      description: data.description,
      nextMaintenanceDate: data.nextMaintenanceDate
        ? new Date(data.nextMaintenanceDate)
        : null,
      status: 'Pending',
    })
    .returning()

  await db.insert(auditLog).values({
    userId,
    action: 'CREATE',
    resourceType: 'Maintenance',
    resourceId: newMaintenance[0].id,
    details: `Scheduled maintenance for equipment ${data.equipmentId}`,
    changesAfter: JSON.stringify(newMaintenance[0]),
  })

  revalidatePath('/dashboard')
  return newMaintenance[0]
}

export async function getMaintenanceList(equipmentId?: number) {
  const userId = await getUserId()

  let query = db
    .select()
    .from(maintenance)
    .where(eq(maintenance.userId, userId))

  if (equipmentId) {
    query = db
      .select()
      .from(maintenance)
      .where(and(eq(maintenance.userId, userId), eq(maintenance.equipmentId, equipmentId)))
  }

  return query.orderBy(desc(maintenance.scheduledDate))
}

export async function completeMaintenance(
  id: number,
  data: { completedDate: string; cost?: string; technician?: string }
) {
  const userId = await getUserId()

  const existing = await db
    .select()
    .from(maintenance)
    .where(and(eq(maintenance.id, id), eq(maintenance.userId, userId)))

  if (!existing.length) throw new Error('Maintenance record not found')

  const updated = await db
    .update(maintenance)
    .set({
      completedDate: new Date(data.completedDate),
      cost: data.cost ? parseFloat(data.cost) : null,
      technician: data.technician,
      status: 'Completed',
      updatedAt: new Date(),
    })
    .where(and(eq(maintenance.id, id), eq(maintenance.userId, userId)))
    .returning()

  await db.insert(auditLog).values({
    userId,
    action: 'UPDATE',
    resourceType: 'Maintenance',
    resourceId: id,
    details: `Completed maintenance`,
    changesBefore: JSON.stringify(existing[0]),
    changesAfter: JSON.stringify(updated[0]),
  })

  revalidatePath('/dashboard')
  return updated[0]
}
