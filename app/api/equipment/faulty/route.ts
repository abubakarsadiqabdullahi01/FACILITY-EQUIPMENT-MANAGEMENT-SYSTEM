import { NextResponse } from 'next/server'
import { headers } from 'next/headers'
import { and, eq } from 'drizzle-orm'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { equipment, facility, lga, state, repair } from '@/lib/db/schema'

/**
 * GET /api/equipment/faulty  (Assessment Q3)
 *
 * Returns only faulty equipment, sorted by number of days faulty (descending).
 * Each record: Equipment, Facility, LGA, State, DaysFaulty, RepairStatus.
 *
 * Scope-aware: a signed-in user only sees their own records (stands in for the
 * geographic scope a National/State/Cluster/Facility role would carry in a JWT).
 */
export async function GET() {
  try {
    const session = await auth.api.getSession({ headers: await headers() })
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    const userId = session.user.id

    // Faulty equipment joined up the location hierarchy: Facility → LGA → State.
    const rows = await db
      .select({
        id: equipment.id,
        equipment: equipment.name,
        facility: facility.name,
        lga: lga.name,
        state: state.name,
        faultReportedDate: equipment.faultReportedDate,
      })
      .from(equipment)
      .innerJoin(facility, eq(equipment.facilityId, facility.id))
      .innerJoin(lga, eq(facility.lgaId, lga.id))
      .innerJoin(state, eq(lga.stateId, state.id))
      .where(and(eq(equipment.userId, userId), eq(equipment.status, 'faulty')))

    // Latest repair status per equipment (most recent report wins).
    const repairs = await db
      .select({
        equipmentId: repair.equipmentId,
        repairStatus: repair.repairStatus,
        reportDate: repair.reportDate,
      })
      .from(repair)
      .where(eq(repair.userId, userId))

    const latestRepair = new Map<number, { status: string; date: number }>()
    for (const r of repairs) {
      const t = r.reportDate ? new Date(r.reportDate).getTime() : 0
      const prev = latestRepair.get(r.equipmentId)
      if (!prev || t > prev.date) latestRepair.set(r.equipmentId, { status: r.repairStatus, date: t })
    }

    const now = Date.now()
    const result = rows
      .map((row) => {
        const daysFaulty = row.faultReportedDate
          ? Math.floor((now - new Date(row.faultReportedDate).getTime()) / (24 * 60 * 60 * 1000))
          : 0
        return {
          Equipment: row.equipment,
          Facility: row.facility,
          LGA: row.lga,
          State: row.state,
          DaysFaulty: daysFaulty,
          RepairStatus: latestRepair.get(row.id)?.status ?? 'Not started',
        }
      })
      .sort((a, b) => b.DaysFaulty - a.DaysFaulty)

    return NextResponse.json(result, { status: 200 })
  } catch (err) {
    console.error('[api/equipment/faulty] failed:', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
