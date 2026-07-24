'use server'

import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { staffUsers, auditLog } from '@/lib/db/schema'
import { eq, and, desc, ilike } from 'drizzle-orm'
import { headers } from 'next/headers'
import { revalidatePath } from 'next/cache'

async function getUserId() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) throw new Error('Unauthorized')
  return session.user.id
}

export async function addStaffMember(data: {
  staffId: string
  name: string
  email: string
  department: string
  role: string
  phone?: string
}) {
  const userId = await getUserId()

  const existing = await db
    .select()
    .from(staffUsers)
    .where(
      and(
        eq(staffUsers.userId, userId),
        eq(staffUsers.email, data.email)
      )
    )

  if (existing.length > 0) {
    throw new Error('Staff member with this email already exists')
  }

  const staff = await db
    .insert(staffUsers)
    .values({
      userId,
      staffId: data.staffId,
      name: data.name,
      email: data.email,
      department: data.department,
      role: data.role,
      phone: data.phone,
      status: 'Active',
      createdAt: new Date(),
      updatedAt: new Date(),
    })
    .returning()

  await db.insert(auditLog).values({
    userId,
    action: 'CREATE',
    resourceType: 'Staff',
    resourceId: staff[0]?.id,
    details: `Added staff member: ${data.name}`,
    timestamp: new Date(),
  })

  revalidatePath('/staff')
  return staff[0]
}

export async function getStaffList() {
  const userId = await getUserId()
  return db
    .select()
    .from(staffUsers)
    .where(eq(staffUsers.userId, userId))
    .orderBy(desc(staffUsers.createdAt))
}

export async function getStaffMember(staffId: number) {
  const userId = await getUserId()
  const result = await db
    .select()
    .from(staffUsers)
    .where(and(eq(staffUsers.id, staffId), eq(staffUsers.userId, userId)))

  if (result.length === 0) throw new Error('Staff member not found')
  return result[0]
}

export async function updateStaffMember(
  id: number,
  data: {
    name?: string
    email?: string
    department?: string
    role?: string
    phone?: string
    status?: string
  }
) {
  const userId = await getUserId()

  const staff = await db
    .select()
    .from(staffUsers)
    .where(and(eq(staffUsers.id, id), eq(staffUsers.userId, userId)))

  if (staff.length === 0) throw new Error('Staff member not found')

  const updated = await db
    .update(staffUsers)
    .set({
      ...data,
      updatedAt: new Date(),
    })
    .where(and(eq(staffUsers.id, id), eq(staffUsers.userId, userId)))
    .returning()

  await db.insert(auditLog).values({
    userId,
    action: 'UPDATE',
    resourceType: 'Staff',
    resourceId: id,
    details: `Updated staff member: ${data.name || staff[0]?.name}`,
    changesBefore: JSON.stringify(staff[0]),
    changesAfter: JSON.stringify(updated[0]),
    timestamp: new Date(),
  })

  revalidatePath('/staff')
  return updated[0]
}

export async function deleteStaffMember(id: number) {
  const userId = await getUserId()

  const staff = await db
    .select()
    .from(staffUsers)
    .where(and(eq(staffUsers.id, id), eq(staffUsers.userId, userId)))

  if (staff.length === 0) throw new Error('Staff member not found')

  await db.delete(staffUsers).where(and(eq(staffUsers.id, id), eq(staffUsers.userId, userId)))

  await db.insert(auditLog).values({
    userId,
    action: 'DELETE',
    resourceType: 'Staff',
    resourceId: id,
    details: `Deleted staff member: ${staff[0]?.name}`,
    timestamp: new Date(),
  })

  revalidatePath('/staff')
}

export async function searchStaff(query: string) {
  const userId = await getUserId()
  return db
    .select()
    .from(staffUsers)
    .where(
      and(
        eq(staffUsers.userId, userId),
        ilike(staffUsers.name, `%${query}%`)
      )
    )
    .orderBy(desc(staffUsers.createdAt))
}

export async function getStaffByRole(role: string) {
  const userId = await getUserId()
  return db
    .select()
    .from(staffUsers)
    .where(
      and(
        eq(staffUsers.userId, userId),
        eq(staffUsers.role, role)
      )
    )
    .orderBy(desc(staffUsers.createdAt))
}

export async function getStaffByDepartment(department: string) {
  const userId = await getUserId()
  return db
    .select()
    .from(staffUsers)
    .where(
      and(
        eq(staffUsers.userId, userId),
        eq(staffUsers.department, department)
      )
    )
    .orderBy(desc(staffUsers.createdAt))
}
