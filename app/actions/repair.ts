'use server'

import { db } from '@/lib/db'
import { repair, auditLog } from '@/lib/db/schema'
import { eq, and, desc } from 'drizzle-orm'
import { getUserId } from '@/lib/auth-utils'
import { revalidatePath } from 'next/cache'

export async function reportRepair(data: {
  equipmentId: number
  issueDescription: string
  reportDate: string
}) {
  const userId = await getUserId()

  const newRepair = await db
    .insert(repair)
    .values({
      userId,
      equipmentId: data.equipmentId,
      issueDescription: data.issueDescription,
      reportDate: new Date(data.reportDate),
      repairStatus: 'Reported',
    })
    .returning()

  await db.insert(auditLog).values({
    userId,
    action: 'CREATE',
    resourceType: 'Repair',
    resourceId: newRepair[0].id,
    details: `Reported repair for equipment ${data.equipmentId}`,
    changesAfter: JSON.stringify(newRepair[0]),
  })

  revalidatePath('/dashboard')
  return newRepair[0]
}

export async function getRepairHistory(equipmentId?: number) {
  const userId = await getUserId()

  let query = db
    .select()
    .from(repair)
    .where(eq(repair.userId, userId))

  if (equipmentId) {
    query = db
      .select()
      .from(repair)
      .where(and(eq(repair.userId, userId), eq(repair.equipmentId, equipmentId)))
  }

  return query.orderBy(desc(repair.reportDate))
}

export async function resolveRepair(
  id: number,
  data: {
    resolutionDescription: string
    resolutionDate: string
    downtime_hours?: number
    repairCost?: string
    approvedBy?: string
  }
) {
  const userId = await getUserId()

  const existing = await db
    .select()
    .from(repair)
    .where(and(eq(repair.id, id), eq(repair.userId, userId)))

  if (!existing.length) throw new Error('Repair record not found')

  const updated = await db
    .update(repair)
    .set({
      resolutionDescription: data.resolutionDescription,
      resolutionDate: new Date(data.resolutionDate),
      downtime_hours: data.downtime_hours,
      repairCost: data.repairCost ? parseFloat(data.repairCost) : null,
      approvedBy: data.approvedBy,
      repairStatus: 'Resolved',
      updatedAt: new Date(),
    })
    .where(and(eq(repair.id, id), eq(repair.userId, userId)))
    .returning()

  await db.insert(auditLog).values({
    userId,
    action: 'UPDATE',
    resourceType: 'Repair',
    resourceId: id,
    details: `Resolved repair`,
    changesBefore: JSON.stringify(existing[0]),
    changesAfter: JSON.stringify(updated[0]),
  })

  revalidatePath('/dashboard')
  return updated[0]
}
