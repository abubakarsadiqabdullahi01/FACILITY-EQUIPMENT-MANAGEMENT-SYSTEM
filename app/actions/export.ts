'use server'

import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { equipment, maintenance, repair, calibration, spareParts } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'
import { headers } from 'next/headers'
import { ExportData } from '@/lib/export-service'

async function getUserId() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) throw new Error('Unauthorized')
  return session.user.id
}

export async function getEquipmentExportData(): Promise<ExportData> {
  const userId = await getUserId()
  const equipmentData = await db.select().from(equipment).where(eq(equipment.userId, userId))

  return {
    title: 'Equipment Registry',
    headers: [
      'Asset Tag',
      'Name',
      'Category',
      'Serial Number',
      'Manufacturer',
      'Model',
      'Location',
      'Status',
      'Purchase Cost',
      'Date Acquired',
      'Warranty Expiry',
    ],
    rows: equipmentData.map((e) => [
      e.assetTag,
      e.name,
      e.category,
      e.serialNumber,
      e.manufacturer,
      e.model,
      e.location,
      e.status,
      e.purchaseCost?.toFixed(2) || 'N/A',
      new Date(e.dateAcquired).toLocaleDateString(),
      e.warrantyExpiryDate ? new Date(e.warrantyExpiryDate).toLocaleDateString() : 'N/A',
    ]),
    generatedDate: new Date(),
  }
}

export async function getMaintenanceExportData(): Promise<ExportData> {
  const userId = await getUserId()
  const maintenanceData = await db
    .select()
    .from(maintenance)
    .where(eq(maintenance.userId, userId))

  const equipmentData = await db.select().from(equipment).where(eq(equipment.userId, userId))
  const equipmentMap = new Map(equipmentData.map((e) => [e.id, e.name]))

  return {
    title: 'Maintenance Schedule',
    headers: [
      'Equipment',
      'Type',
      'Scheduled Date',
      'Completed Date',
      'Technician',
      'Status',
      'Cost',
      'Next Maintenance',
    ],
    rows: maintenanceData.map((m) => [
      equipmentMap.get(m.equipmentId) || 'Unknown',
      m.maintenanceType,
      new Date(m.scheduledDate).toLocaleDateString(),
      m.completedDate ? new Date(m.completedDate).toLocaleDateString() : 'Pending',
      m.technician || 'N/A',
      m.status,
      m.cost?.toFixed(2) || 'N/A',
      m.nextMaintenanceDate ? new Date(m.nextMaintenanceDate).toLocaleDateString() : 'N/A',
    ]),
    generatedDate: new Date(),
  }
}

export async function getRepairExportData(): Promise<ExportData> {
  const userId = await getUserId()
  const repairData = await db.select().from(repair).where(eq(repair.userId, userId))

  const equipmentData = await db.select().from(equipment).where(eq(equipment.userId, userId))
  const equipmentMap = new Map(equipmentData.map((e) => [e.id, e.name]))

  return {
    title: 'Repair History',
    headers: [
      'Equipment',
      'Issue Description',
      'Report Date',
      'Resolution Date',
      'Status',
      'Downtime (hours)',
      'Cost',
      'Approved By',
    ],
    rows: repairData.map((r) => [
      equipmentMap.get(r.equipmentId) || 'Unknown',
      r.issueDescription.substring(0, 50),
      new Date(r.reportDate).toLocaleDateString(),
      r.resolutionDate ? new Date(r.resolutionDate).toLocaleDateString() : 'Pending',
      r.repairStatus,
      r.downtime_hours || 'N/A',
      r.repairCost?.toFixed(2) || 'N/A',
      r.approvedBy || 'Pending',
    ]),
    generatedDate: new Date(),
  }
}

export async function getCalibrationExportData(): Promise<ExportData> {
  const userId = await getUserId()
  const calibrationData = await db
    .select()
    .from(calibration)
    .where(eq(calibration.userId, userId))

  const equipmentData = await db.select().from(equipment).where(eq(equipment.userId, userId))
  const equipmentMap = new Map(equipmentData.map((e) => [e.id, e.name]))

  return {
    title: 'Calibration Records',
    headers: [
      'Equipment',
      'Calibration Date',
      'Next Due Date',
      'Certifying Authority',
      'Status',
      'Certificate',
    ],
    rows: calibrationData.map((c) => [
      equipmentMap.get(c.equipmentId) || 'Unknown',
      new Date(c.calibrationDate).toLocaleDateString(),
      new Date(c.nextDueDate).toLocaleDateString(),
      c.certifyingAuthority || 'N/A',
      c.status,
      c.calibrationCertificate || 'N/A',
    ]),
    generatedDate: new Date(),
  }
}

export async function getSparePartsExportData(): Promise<ExportData> {
  const userId = await getUserId()
  const sparepartsData = await db
    .select()
    .from(spareParts)
    .where(eq(spareParts.userId, userId))

  return {
    title: 'Spare Parts Inventory',
    headers: [
      'Part Name',
      'Part Code',
      'Equipment',
      'Supplier',
      'Quantity',
      'Reorder Level',
      'Unit Cost',
      'Total Value',
      'Last Restock',
    ],
    rows: sparepartsData.map((p) => [
      p.partName,
      p.partCode,
      p.equipmentId ? `EQ-${p.equipmentId}` : 'Generic',
      p.supplier || 'N/A',
      p.quantity,
      p.reorderLevel,
      p.unitCost?.toFixed(2) || 'N/A',
      ((p.quantity * (p.unitCost || 0)).toFixed(2)),
      p.lastRestockDate ? new Date(p.lastRestockDate).toLocaleDateString() : 'Never',
    ]),
    generatedDate: new Date(),
  }
}

export async function getComplianceReportData() {
  const userId = await getUserId()

  const equipmentData = await db.select().from(equipment).where(eq(equipment.userId, userId))
  const calibrationData = await db
    .select()
    .from(calibration)
    .where(eq(calibration.userId, userId))
  const maintenanceData = await db
    .select()
    .from(maintenance)
    .where(eq(maintenance.userId, userId))
  const repairData = await db.select().from(repair).where(eq(repair.userId, userId))

  const totalEquipment = equipmentData.length
  const calibratedEquipment = calibrationData.filter((c) => c.status === 'Completed').length
  const calibrationRate = totalEquipment > 0 ? (calibratedEquipment / totalEquipment) * 100 : 0

  const maintenanceCompleted = maintenanceData.filter((m) => m.status === 'Completed').length
  const maintenanceCompliance =
    maintenanceData.length > 0 ? (maintenanceCompleted / maintenanceData.length) * 100 : 0

  const repairsResolved = repairData.filter((r) => r.repairStatus === 'Resolved').length

  const downtimeTotals = repairData
    .filter((r) => r.downtime_hours !== null)
    .reduce((sum, r) => sum + (r.downtime_hours || 0), 0)
  const averageDowntime = repairData.length > 0 ? downtimeTotals / repairData.length : 0

  return {
    equipmentCount: totalEquipment,
    calibratedCount: calibratedEquipment,
    calibrationRate: Math.round(calibrationRate),
    maintenanceCompliance: Math.round(maintenanceCompliance),
    repairsResolved,
    averageDowntime,
  }
}
