import { db } from '@/lib/db'
import { equipment, maintenance, calibration, repair, usageLog } from '@/lib/db/schema'
import { eq, and, gte, lte, count, sql } from 'drizzle-orm'

export interface EquipmentKPIs {
  totalEquipment: number
  activeEquipment: number
  equipmentInMaintenance: number
  equipmentOutOfService: number
  faultyEquipment: number
  faultyOver24h: number
  utilizationRate: number
  healthScore: number
}

export interface MaintenanceKPIs {
  totalMaintenanceEvents: number
  pendingMaintenance: number
  completedThisMonth: number
  complianceRate: number
  averageTurnaroundDays: number
  upcomingMaintenance: number
}

export interface CalibrationKPIs {
  totalCalibrations: number
  calibratedEquipment: number
  overdueCalibrations: number
  upcomingCalibrations: number
  complianceRate: number
}

export interface RepairKPIs {
  totalRepairs: number
  activeRepairs: number
  resolvedThisMonth: number
  averageTurnaroundHours: number
  totalRepairCost: number
  costPerRepair: number
}

export interface CostAnalytics {
  maintenanceCosts: number
  repairCosts: number
  calibrationCosts: number
  totalOperatingCost: number
  costTrend: 'up' | 'down' | 'stable'
  costPerEquipment: number
}

export async function getEquipmentKPIs(userId: string): Promise<EquipmentKPIs> {
  const equipmentData = await db.select().from(equipment).where(eq(equipment.userId, userId))

  const total = equipmentData.length
  const active = equipmentData.filter((e) => e.status === 'functional').length
  const faulty = equipmentData.filter((e) => e.status === 'faulty').length
  const underRepair = equipmentData.filter((e) => e.status === 'under_repair').length
  const decommissioned = equipmentData.filter((e) => e.status === 'decommissioned').length

  // Equipment that has been faulty for more than 24 hours (the assessment's alert threshold).
  const now = Date.now()
  const faultyOver24h = equipmentData.filter(
    (e) =>
      e.status === 'faulty' &&
      e.faultReportedDate &&
      now - new Date(e.faultReportedDate).getTime() > 24 * 60 * 60 * 1000
  ).length

  const utilizationRate = total > 0 ? (active / total) * 100 : 0
  const healthScore = calculateHealthScore({
    total,
    active,
    maintenance: faulty + underRepair,
    outOfService: decommissioned,
  })

  return {
    totalEquipment: total,
    activeEquipment: active,
    equipmentInMaintenance: underRepair,
    equipmentOutOfService: decommissioned,
    faultyEquipment: faulty,
    faultyOver24h,
    utilizationRate: Math.round(utilizationRate),
    healthScore,
  }
}

export async function getMaintenanceKPIs(userId: string): Promise<MaintenanceKPIs> {
  const maintenanceData = await db.select().from(maintenance).where(eq(maintenance.userId, userId))

  const total = maintenanceData.length
  const pending = maintenanceData.filter((m) => m.status === 'Pending').length
  const completed = maintenanceData.filter(
    (m) => m.completedDate && new Date(m.completedDate).getMonth() === new Date().getMonth()
  ).length

  const turnaroundTimes = maintenanceData
    .filter((m) => m.completedDate && m.scheduledDate)
    .map(
      (m) =>
        (new Date(m.completedDate!).getTime() - new Date(m.scheduledDate).getTime()) /
        (1000 * 60 * 60 * 24)
    )

  const avgTurnaround =
    turnaroundTimes.length > 0
      ? Math.round(turnaroundTimes.reduce((a, b) => a + b, 0) / turnaroundTimes.length)
      : 0

  const upcoming = maintenanceData.filter((m) => m.nextMaintenanceDate).length

  return {
    totalMaintenanceEvents: total,
    pendingMaintenance: pending,
    completedThisMonth: completed,
    complianceRate: total > 0 ? Math.round((completed / total) * 100) : 0,
    averageTurnaroundDays: avgTurnaround,
    upcomingMaintenance: upcoming,
  }
}

export async function getCalibrationKPIs(userId: string): Promise<CalibrationKPIs> {
  const calibrationData = await db
    .select()
    .from(calibration)
    .where(eq(calibration.userId, userId))

  const total = calibrationData.length
  const calibrated = calibrationData.filter((c) => c.status === 'Completed').length
  const overdue = calibrationData.filter(
    (c) => new Date(c.nextDueDate) < new Date() && c.status !== 'Completed'
  ).length
  const upcoming = calibrationData.filter(
    (c) => new Date(c.nextDueDate) > new Date() && new Date(c.nextDueDate) < addDays(new Date(), 30)
  ).length

  return {
    totalCalibrations: total,
    calibratedEquipment: calibrated,
    overdueCalibrations: overdue,
    upcomingCalibrations: upcoming,
    complianceRate: total > 0 ? Math.round((calibrated / total) * 100) : 0,
  }
}

export async function getRepairKPIs(userId: string): Promise<RepairKPIs> {
  const repairData = await db.select().from(repair).where(eq(repair.userId, userId))

  const total = repairData.length
  const active = repairData.filter((r) => r.repairStatus === 'Reported' || r.repairStatus === 'In Progress').length
  const resolved = repairData.filter(
    (r) => r.resolutionDate && new Date(r.resolutionDate).getMonth() === new Date().getMonth()
  ).length

  const turnaroundTimes = repairData
    .filter((r) => r.resolutionDate && r.reportDate)
    .map((r) => {
      const reportTime = new Date(r.reportDate).getTime()
      const resolutionTime = new Date(r.resolutionDate!).getTime()
      return (resolutionTime - reportTime) / (1000 * 60 * 60)
    })

  const avgTurnaround =
    turnaroundTimes.length > 0
      ? Math.round(turnaroundTimes.reduce((a, b) => a + b, 0) / turnaroundTimes.length)
      : 0

  const totalCost = repairData.reduce((sum, r) => sum + (r.repairCost || 0), 0)
  const costPerRepair = total > 0 ? Math.round(totalCost / total) : 0

  return {
    totalRepairs: total,
    activeRepairs: active,
    resolvedThisMonth: resolved,
    averageTurnaroundHours: avgTurnaround,
    totalRepairCost: Math.round(totalCost),
    costPerRepair,
  }
}

export async function getCostAnalytics(userId: string): Promise<CostAnalytics> {
  const maintenanceData = await db.select().from(maintenance).where(eq(maintenance.userId, userId))
  const repairData = await db.select().from(repair).where(eq(repair.userId, userId))

  const maintenanceCosts = maintenanceData.reduce((sum, m) => sum + (m.cost || 0), 0)
  const repairCosts = repairData.reduce((sum, r) => sum + (r.repairCost || 0), 0)
  const calibrationCosts = 0 // Add if tracking calibration costs

  const totalCost = maintenanceCosts + repairCosts + calibrationCosts

  const equipmentCount = await db
    .select({ count: count() })
    .from(equipment)
    .where(eq(equipment.userId, userId))

  const costPerEquipment = equipmentCount[0]?.count ? Math.round(totalCost / equipmentCount[0].count) : 0

  // Simple trend: compare last 30 days to previous 30 days
  const lastMonth = maintenanceData
    .concat(repairData as any)
    .filter((item) => {
      const date = new Date(item.createdAt || item.completedDate)
      return date > addDays(new Date(), -30)
    }).length

  const prevMonth = maintenanceData
    .concat(repairData as any)
    .filter((item) => {
      const date = new Date(item.createdAt || item.completedDate)
      return date > addDays(new Date(), -60) && date <= addDays(new Date(), -30)
    }).length

  const costTrend: 'up' | 'down' | 'stable' = lastMonth > prevMonth * 1.1 ? 'up' : lastMonth < prevMonth * 0.9 ? 'down' : 'stable'

  return {
    maintenanceCosts: Math.round(maintenanceCosts),
    repairCosts: Math.round(repairCosts),
    calibrationCosts,
    totalOperatingCost: Math.round(totalCost),
    costTrend,
    costPerEquipment,
  }
}

function calculateHealthScore(stats: {
  total: number
  active: number
  maintenance: number
  outOfService: number
}): number {
  if (stats.total === 0) return 100

  const activeScore = (stats.active / stats.total) * 100
  const maintenancePenalty = (stats.maintenance / stats.total) * 10
  const outOfServicePenalty = (stats.outOfService / stats.total) * 25

  const score = activeScore - maintenancePenalty - outOfServicePenalty
  return Math.max(0, Math.min(100, Math.round(score)))
}

function addDays(date: Date, days: number): Date {
  const result = new Date(date)
  result.setDate(result.getDate() + days)
  return result
}
