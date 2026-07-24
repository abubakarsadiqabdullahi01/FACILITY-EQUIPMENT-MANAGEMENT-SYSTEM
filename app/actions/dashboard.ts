'use server'

import { db } from '@/lib/db'
import { spareParts } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'
import { getUserId } from '@/lib/auth-utils'
import {
  getEquipmentKPIs,
  getMaintenanceKPIs,
  getCalibrationKPIs,
  getRepairKPIs,
} from '@/lib/analytics'

export interface DashboardStats {
  totalEquipment: number
  activeEquipment: number
  faultyEquipment: number
  faultyOver24h: number
  maintenanceNeeded: number
  calibrationOverdue: number
  repairsOpen: number
  lowStockItems: number
  systemHealth: number
  alerts: number
}

/**
 * Real, DB-backed summary for the dashboard overview + summary cards.
 * Replaces the hardcoded values previously sourced from lib/dummy-data.
 */
export async function getDashboardStats(): Promise<DashboardStats> {
  const userId = await getUserId()

  const [equipment, maintenance, calibration, repair, parts] = await Promise.all([
    getEquipmentKPIs(userId),
    getMaintenanceKPIs(userId),
    getCalibrationKPIs(userId),
    getRepairKPIs(userId),
    db.select().from(spareParts).where(eq(spareParts.userId, userId)),
  ])

  const lowStockItems = parts.filter(
    (p) => (p.quantity ?? 0) <= (p.reorderLevel ?? 0)
  ).length

  const alerts =
    equipment.faultyOver24h +
    calibration.overdueCalibrations +
    repair.activeRepairs +
    lowStockItems

  return {
    totalEquipment: equipment.totalEquipment,
    activeEquipment: equipment.activeEquipment,
    faultyEquipment: equipment.faultyEquipment,
    faultyOver24h: equipment.faultyOver24h,
    maintenanceNeeded: maintenance.pendingMaintenance,
    calibrationOverdue: calibration.overdueCalibrations,
    repairsOpen: repair.activeRepairs,
    lowStockItems,
    systemHealth: equipment.healthScore,
    alerts,
  }
}
