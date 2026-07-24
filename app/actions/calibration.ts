'use server'

import { db } from '@/lib/db'
import { calibration, auditLog } from '@/lib/db/schema'
import { eq, and, desc } from 'drizzle-orm'
import { getUserId } from '@/lib/auth-utils'
import { revalidatePath } from 'next/cache'

export async function addCalibration(data: {
  equipmentId: number
  calibrationDate: string
  nextDueDate: string
  calibrationCertificate?: string
  certifyingAuthority?: string
  notes?: string
}) {
  const userId = await getUserId()

  const newCalibration = await db
    .insert(calibration)
    .values({
      userId,
      equipmentId: data.equipmentId,
      calibrationDate: new Date(data.calibrationDate),
      nextDueDate: new Date(data.nextDueDate),
      calibrationCertificate: data.calibrationCertificate,
      certifyingAuthority: data.certifyingAuthority,
      notes: data.notes,
      status: 'Pending',
    })
    .returning()

  await db.insert(auditLog).values({
    userId,
    action: 'CREATE',
    resourceType: 'Calibration',
    resourceId: newCalibration[0].id,
    details: `Added calibration record for equipment ${data.equipmentId}`,
    changesAfter: JSON.stringify(newCalibration[0]),
  })

  revalidatePath('/dashboard')
  return newCalibration[0]
}

export async function getCalibrationHistory(equipmentId: number) {
  const userId = await getUserId()

  return db
    .select()
    .from(calibration)
    .where(and(eq(calibration.userId, userId), eq(calibration.equipmentId, equipmentId)))
    .orderBy(desc(calibration.calibrationDate))
}

export async function updateCalibrationStatus(
  id: number,
  status: 'Pending' | 'Completed' | 'Overdue'
) {
  const userId = await getUserId()

  const updated = await db
    .update(calibration)
    .set({ status, updatedAt: new Date() })
    .where(and(eq(calibration.id, id), eq(calibration.userId, userId)))
    .returning()

  await db.insert(auditLog).values({
    userId,
    action: 'UPDATE',
    resourceType: 'Calibration',
    resourceId: id,
    details: `Updated calibration status to ${status}`,
    changesAfter: JSON.stringify(updated[0]),
  })

  revalidatePath('/dashboard')
  return updated[0]
}
