'use server'

import { and, eq, desc } from 'drizzle-orm'
import { db } from '@/lib/db'
import { alertLog, equipment, facility } from '@/lib/db/schema'
import { getUserId } from '@/lib/auth-utils'
import { revalidatePath } from 'next/cache'

const DAY_MS = 24 * 60 * 60 * 1000

/**
 * Alert engine (Assessment Q1 workflow): scan for equipment that has been
 * faulty for more than 24 hours and open an AlertLog entry for any that does
 * not already have one open. Idempotent — safe to run on a schedule (cron /
 * background job) or on demand. Returns the number of new alerts raised.
 */
export async function runFaultyAlertScan(): Promise<{ raised: number; open: number }> {
  const userId = await getUserId()
  const now = Date.now()

  const faulty = await db
    .select()
    .from(equipment)
    .where(and(eq(equipment.userId, userId), eq(equipment.status, 'faulty')))

  const open = await db
    .select()
    .from(alertLog)
    .where(and(eq(alertLog.userId, userId), eq(alertLog.alertStatus, 'open')))
  const openByEquipment = new Set(open.map((a) => a.equipmentId))

  let raised = 0
  for (const e of faulty) {
    if (!e.faultReportedDate) continue
    const ageMs = now - new Date(e.faultReportedDate).getTime()
    if (ageMs > DAY_MS && !openByEquipment.has(e.id)) {
      await db.insert(alertLog).values({
        userId,
        equipmentId: e.id,
        daysFaulty: Math.floor(ageMs / DAY_MS),
        alertStatus: 'open',
      })
      raised++
    }
  }

  revalidatePath('/')
  return { raised, open: open.length + raised }
}

export async function getOpenAlerts() {
  const userId = await getUserId()
  return db
    .select({
      id: alertLog.id,
      equipmentId: alertLog.equipmentId,
      equipmentName: equipment.name,
      facilityName: facility.name,
      daysFaulty: alertLog.daysFaulty,
      triggeredAt: alertLog.triggeredAt,
      alertStatus: alertLog.alertStatus,
    })
    .from(alertLog)
    .innerJoin(equipment, eq(alertLog.equipmentId, equipment.id))
    .leftJoin(facility, eq(equipment.facilityId, facility.id))
    .where(and(eq(alertLog.userId, userId), eq(alertLog.alertStatus, 'open')))
    .orderBy(desc(alertLog.daysFaulty))
}

export async function resolveAlert(id: number) {
  const userId = await getUserId()
  await db
    .update(alertLog)
    .set({ alertStatus: 'resolved', resolvedAt: new Date(), resolvedBy: userId })
    .where(and(eq(alertLog.id, id), eq(alertLog.userId, userId)))
  revalidatePath('/')
}
