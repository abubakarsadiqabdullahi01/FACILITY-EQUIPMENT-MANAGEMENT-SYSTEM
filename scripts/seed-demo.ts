/**
 * Seeds the demo/guest account (see lib/demo.ts) with the assessment's FEMS domain:
 * State → Cluster → LGA → Facility hierarchy, Equipment Types, equipment with the
 * functional/faulty/under_repair/decommissioned vocabulary, repair history, and alerts.
 *
 * Run:  pnpm seed:demo   (idempotent — clears the demo account's data, upserts reference data)
 */
import 'dotenv/config'
import { auth } from '../lib/auth'
import { db } from '../lib/db'
import {
  user,
  state,
  cluster,
  lga,
  facility,
  equipmentType,
  equipment,
  maintenance,
  calibration,
  repair,
  spareParts,
  usageLog,
  staffUsers,
  notifications,
  alertLog,
  auditLog,
} from '../lib/db/schema'
import { eq } from 'drizzle-orm'
import { DEMO_USER } from '../lib/demo'

const money = (n: number | null | undefined) => (n == null ? null : String(n))
const daysAgo = (d: number) => new Date(Date.now() - d * 24 * 60 * 60 * 1000)
const hoursAgo = (h: number) => new Date(Date.now() - h * 60 * 60 * 1000)

async function ensureDemoUser(): Promise<string> {
  const existing = await db.select().from(user).where(eq(user.email, DEMO_USER.email))
  if (existing.length) return existing[0].id
  await auth.api.signUpEmail({
    body: { email: DEMO_USER.email, password: DEMO_USER.password, name: DEMO_USER.name },
  })
  const created = await db.select().from(user).where(eq(user.email, DEMO_USER.email))
  if (!created.length) throw new Error('Failed to create demo user')
  return created[0].id
}

// ── idempotent get-or-create helpers for global reference data ──
async function getOrCreateState(name: string) {
  const found = await db.select().from(state).where(eq(state.name, name))
  if (found.length) return found[0].id
  const [row] = await db.insert(state).values({ name }).returning()
  return row.id
}
async function getOrCreateCluster(name: string, stateId: number) {
  const found = await db.select().from(cluster).where(eq(cluster.name, name))
  if (found.length) return found[0].id
  const [row] = await db.insert(cluster).values({ name, stateId }).returning()
  return row.id
}
async function getOrCreateLga(name: string, stateId: number, clusterId: number) {
  const found = await db.select().from(lga).where(eq(lga.name, name))
  if (found.length) return found[0].id
  const [row] = await db.insert(lga).values({ name, stateId, clusterId }).returning()
  return row.id
}
async function getOrCreateFacility(name: string, lgaId: number, facilityType: string) {
  const found = await db.select().from(facility).where(eq(facility.name, name))
  if (found.length) return found[0].id
  const [row] = await db.insert(facility).values({ name, lgaId, facilityType }).returning()
  return row.id
}
async function getOrCreateType(name: string, category: string) {
  const found = await db.select().from(equipmentType).where(eq(equipmentType.name, name))
  if (found.length) return found[0].id
  const [row] = await db.insert(equipmentType).values({ name, category }).returning()
  return row.id
}

async function clearDemoData(userId: string) {
  await db.delete(alertLog).where(eq(alertLog.userId, userId))
  await db.delete(usageLog).where(eq(usageLog.userId, userId))
  await db.delete(maintenance).where(eq(maintenance.userId, userId))
  await db.delete(calibration).where(eq(calibration.userId, userId))
  await db.delete(repair).where(eq(repair.userId, userId))
  await db.delete(spareParts).where(eq(spareParts.userId, userId))
  await db.delete(notifications).where(eq(notifications.userId, userId))
  await db.delete(staffUsers).where(eq(staffUsers.userId, userId))
  await db.delete(auditLog).where(eq(auditLog.userId, userId))
  await db.delete(equipment).where(eq(equipment.userId, userId))
}

async function main() {
  console.log('→ Ensuring demo user…')
  const userId = await ensureDemoUser()

  console.log('→ Upserting location hierarchy (ACE-1 states)…')
  const yobe = await getOrCreateState('Yobe')
  const borno = await getOrCreateState('Borno')
  const adamawa = await getOrCreateState('Adamawa')
  const taraba = await getOrCreateState('Taraba')

  const yobeC = await getOrCreateCluster('Damaturu Cluster', yobe)
  const bornoC = await getOrCreateCluster('Maiduguri Cluster', borno)
  const adamawaC = await getOrCreateCluster('Yola Cluster', adamawa)
  const tarabaC = await getOrCreateCluster('Jalingo Cluster', taraba)

  const bade = await getOrCreateLga('Bade', yobe, yobeC)
  const damaturu = await getOrCreateLga('Damaturu', yobe, yobeC)
  const maiduguriMC = await getOrCreateLga('Maiduguri MC', borno, bornoC)
  const yolaN = await getOrCreateLga('Yola North', adamawa, adamawaC)
  const jalingoL = await getOrCreateLga('Jalingo', taraba, tarabaC)

  const facGashua = await getOrCreateFacility('General Hospital Gashua', bade, 'General Hospital')
  const facDamaturu = await getOrCreateFacility('State Specialist Hospital Damaturu', damaturu, 'Specialist Hospital')
  const facUMTH = await getOrCreateFacility('UMTH Maiduguri', maiduguriMC, 'Teaching Hospital')
  const facFMC = await getOrCreateFacility('FMC Yola', yolaN, 'Federal Medical Centre')
  const facJalingo = await getOrCreateFacility('General Hospital Jalingo', jalingoL, 'General Hospital')
  const facilities = [facGashua, facDamaturu, facUMTH, facFMC, facJalingo]

  console.log('→ Upserting equipment types…')
  const tCentrifuge = await getOrCreateType('Centrifuge', 'Laboratory')
  const tRefrigerator = await getOrCreateType('Refrigerator', 'Cold Chain')
  const tMicroscope = await getOrCreateType('Microscope', 'Laboratory')
  const tAnalyzer = await getOrCreateType('Haematology Analyzer', 'Laboratory')
  const tVentilator = await getOrCreateType('Ventilator', 'Respiratory')
  const tMonitor = await getOrCreateType('Patient Monitor', 'Monitoring')
  const tDefib = await getOrCreateType('Defibrillator', 'Cardiac')
  const tUltrasound = await getOrCreateType('Ultrasound', 'Diagnostic')

  console.log('→ Clearing previous demo data…')
  await clearDemoData(userId)

  console.log('→ Seeding equipment (assessment status vocabulary)…')
  // Explicit, realistic set. The first row mirrors the marking-guide example exactly.
  const items: Array<{
    name: string
    assetTag: string
    serial: string
    typeId: number
    facilityId: number
    category: string
    manufacturer: string
    model: string
    status: 'functional' | 'faulty' | 'under_repair' | 'decommissioned'
    faultReportedDate: Date | null
    location: string
  }> = [
    { name: 'Centrifuge', assetTag: 'EQ-YB-001', serial: 'CFG-2024-001', typeId: tCentrifuge, facilityId: facGashua, category: 'Laboratory', manufacturer: 'Hettich', model: 'EBA 200', status: 'faulty', faultReportedDate: daysAgo(21), location: 'General Hospital Gashua' },
    { name: 'Blood Bank Refrigerator', assetTag: 'EQ-YB-002', serial: 'REF-2024-002', typeId: tRefrigerator, facilityId: facGashua, category: 'Cold Chain', manufacturer: 'Haier', model: 'HBC-120', status: 'faulty', faultReportedDate: daysAgo(6), location: 'General Hospital Gashua' },
    { name: 'Binocular Microscope', assetTag: 'EQ-YB-003', serial: 'MIC-2024-003', typeId: tMicroscope, facilityId: facDamaturu, category: 'Laboratory', manufacturer: 'Olympus', model: 'CX23', status: 'functional', faultReportedDate: null, location: 'State Specialist Hospital Damaturu' },
    { name: 'Haematology Analyzer', assetTag: 'EQ-YB-004', serial: 'HAN-2024-004', typeId: tAnalyzer, facilityId: facDamaturu, category: 'Laboratory', manufacturer: 'Sysmex', model: 'XN-330', status: 'under_repair', faultReportedDate: daysAgo(3), location: 'State Specialist Hospital Damaturu' },
    { name: 'Vaccine Refrigerator', assetTag: 'EQ-BO-005', serial: 'REF-2024-005', typeId: tRefrigerator, facilityId: facUMTH, category: 'Cold Chain', manufacturer: 'Vestfrost', model: 'MK-304', status: 'faulty', faultReportedDate: daysAgo(2), location: 'UMTH Maiduguri' },
    { name: 'ICU Ventilator', assetTag: 'EQ-BO-006', serial: 'VEN-2024-006', typeId: tVentilator, facilityId: facUMTH, category: 'Respiratory', manufacturer: 'Dräger', model: 'Savina 300', status: 'functional', faultReportedDate: null, location: 'UMTH Maiduguri' },
    { name: 'Patient Monitor', assetTag: 'EQ-BO-007', serial: 'MON-2024-007', typeId: tMonitor, facilityId: facUMTH, category: 'Monitoring', manufacturer: 'Philips', model: 'MX450', status: 'faulty', faultReportedDate: hoursAgo(10), location: 'UMTH Maiduguri' },
    { name: 'Defibrillator', assetTag: 'EQ-AD-008', serial: 'DEF-2024-008', typeId: tDefib, facilityId: facFMC, category: 'Cardiac', manufacturer: 'Zoll', model: 'R Series', status: 'functional', faultReportedDate: null, location: 'FMC Yola' },
    { name: 'Ultrasound Scanner', assetTag: 'EQ-AD-009', serial: 'USS-2024-009', typeId: tUltrasound, facilityId: facFMC, category: 'Diagnostic', manufacturer: 'GE', model: 'LOGIQ V5', status: 'decommissioned', faultReportedDate: null, location: 'FMC Yola' },
    { name: 'Centrifuge', assetTag: 'EQ-TA-010', serial: 'CFG-2024-010', typeId: tCentrifuge, facilityId: facJalingo, category: 'Laboratory', manufacturer: 'Hettich', model: 'EBA 200', status: 'functional', faultReportedDate: null, location: 'General Hospital Jalingo' },
    { name: 'Chemistry Analyzer', assetTag: 'EQ-TA-011', serial: 'CAN-2024-011', typeId: tAnalyzer, facilityId: facJalingo, category: 'Laboratory', manufacturer: 'Mindray', model: 'BA-88A', status: 'faulty', faultReportedDate: daysAgo(9), location: 'General Hospital Jalingo' },
    { name: 'Vaccine Refrigerator', assetTag: 'EQ-YB-012', serial: 'REF-2024-012', typeId: tRefrigerator, facilityId: facDamaturu, category: 'Cold Chain', manufacturer: 'Haier', model: 'HBC-240', status: 'functional', faultReportedDate: null, location: 'State Specialist Hospital Damaturu' },
  ]

  const idBySerial = new Map<string, number>()
  for (const it of items) {
    const [row] = await db
      .insert(equipment)
      .values({
        userId,
        name: it.name,
        assetTag: it.assetTag,
        category: it.category,
        typeId: it.typeId,
        facilityId: it.facilityId,
        serialNumber: it.serial,
        manufacturer: it.manufacturer,
        model: it.model,
        dateAcquired: daysAgo(400),
        purchaseCost: money(20000),
        location: it.location,
        status: it.status,
        faultReportedDate: it.faultReportedDate,
      })
      .returning()
    idBySerial.set(it.serial, row.id)
  }

  console.log('→ Seeding repair history…')
  // Centrifuge at Gashua — matches the marking-guide example: "Awaiting Parts".
  await db.insert(repair).values({
    userId,
    equipmentId: idBySerial.get('CFG-2024-001')!,
    reportDate: daysAgo(21),
    issueDescription: 'Rotor not spinning; suspected motor failure.',
    repairStatus: 'Awaiting Parts',
    downtime_hours: 504,
    repairCost: money(45000),
    approvedBy: 'Biomedical Unit',
  })
  await db.insert(repair).values({
    userId,
    equipmentId: idBySerial.get('HAN-2024-004')!,
    reportDate: daysAgo(3),
    issueDescription: 'Reagent probe clog.',
    repairStatus: 'In Progress',
    downtime_hours: 72,
    repairCost: money(15000),
    approvedBy: 'Lab Manager',
  })
  // A completed repair (turnaround analytics): faulty then fixed.
  await db.insert(repair).values({
    userId,
    equipmentId: idBySerial.get('CFG-2024-010')!,
    reportDate: daysAgo(30),
    issueDescription: 'Lid latch broken.',
    repairStatus: 'Completed',
    resolutionDescription: 'Latch replaced.',
    resolutionDate: daysAgo(26),
    downtime_hours: 96,
    repairCost: money(8000),
    approvedBy: 'Biomedical Unit',
  })

  console.log('→ Seeding alerts (faulty > 24 hrs)…')
  for (const serial of ['CFG-2024-001', 'REF-2024-002', 'CAN-2024-011']) {
    const it = items.find((x) => x.serial === serial)!
    const days = Math.floor((Date.now() - it.faultReportedDate!.getTime()) / (24 * 60 * 60 * 1000))
    await db.insert(alertLog).values({
      userId,
      equipmentId: idBySerial.get(serial)!,
      triggeredAt: daysAgo(days - 1),
      daysFaulty: days,
      alertStatus: 'open',
    })
  }

  console.log('→ Seeding notifications + staff…')
  await db.insert(notifications).values({
    userId,
    title: 'Equipment faulty > 24 hrs',
    message: 'Centrifuge at General Hospital Gashua has been faulty for 21 days.',
    type: 'critical',
    relatedResourceType: 'Equipment',
    isRead: false,
  })
  await db.insert(staffUsers).values({
    userId,
    staffId: 'STAFF-DEMO-001',
    name: DEMO_USER.name,
    email: DEMO_USER.email,
    department: 'Biomedical Engineering',
    role: 'Admin',
    phone: '+234-800-000-0000',
    status: 'Active',
  })

  console.log('\n✅ Demo data seeded for', DEMO_USER.email)
  console.log('   Credentials:', DEMO_USER.email, '/', DEMO_USER.password)
  process.exit(0)
}

main().catch((err) => {
  console.error('Seed failed:', err)
  process.exit(1)
})
