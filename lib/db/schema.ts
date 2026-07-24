import { pgTable, text, timestamp, boolean, varchar, serial, numeric, integer, check } from 'drizzle-orm/pg-core'
import { sql } from 'drizzle-orm'

// Controlled vocabulary for equipment functionality status (assessment FEMS domain).
export const EQUIPMENT_STATUSES = ['functional', 'faulty', 'under_repair', 'decommissioned'] as const

// Better Auth Tables
export const user = pgTable('user', {
  id: text('id').primaryKey(),
  email: text('email').unique().notNull(),
  emailVerified: boolean('emailVerified').notNull(),
  name: text('name'),
  image: text('image'),
  createdAt: timestamp('createdAt').notNull(),
  updatedAt: timestamp('updatedAt').notNull(),
})

export const session = pgTable('session', {
  id: text('id').primaryKey(),
  expiresAt: timestamp('expiresAt').notNull(),
  token: text('token').unique().notNull(),
  createdAt: timestamp('createdAt').notNull(),
  updatedAt: timestamp('updatedAt').notNull(),
  ipAddress: text('ipAddress'),
  userAgent: text('userAgent'),
  userId: text('userId').notNull(),
})

export const account = pgTable('account', {
  id: text('id').primaryKey(),
  accountId: text('accountId').notNull(),
  providerId: text('providerId').notNull(),
  userId: text('userId').notNull(),
  accessToken: text('accessToken'),
  refreshToken: text('refreshToken'),
  idToken: text('idToken'),
  accessTokenExpiresAt: timestamp('accessTokenExpiresAt'),
  refreshTokenExpiresAt: timestamp('refreshTokenExpiresAt'),
  scope: text('scope'),
  password: text('password'),
  createdAt: timestamp('createdAt').notNull(),
  updatedAt: timestamp('updatedAt').notNull(),
})

export const verification = pgTable('verification', {
  id: text('id').primaryKey(),
  identifier: text('identifier').notNull(),
  value: text('value').notNull(),
  expiresAt: timestamp('expiresAt').notNull(),
  createdAt: timestamp('createdAt'),
  updatedAt: timestamp('updatedAt'),
})

// FEMS App Tables
// ── Location hierarchy (3NF): State → Cluster → LGA → Facility ──
export const state = pgTable('state', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 100 }).unique().notNull(),
})

export const cluster = pgTable('cluster', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 100 }).notNull(),
  stateId: integer('stateId')
    .notNull()
    .references(() => state.id),
})

export const lga = pgTable('lga', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 100 }).notNull(),
  stateId: integer('stateId')
    .notNull()
    .references(() => state.id),
  clusterId: integer('clusterId').references(() => cluster.id),
})

export const facility = pgTable('facility', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 255 }).notNull(),
  facilityType: varchar('facilityType', { length: 100 }),
  datimCode: varchar('datimCode', { length: 50 }),
  lgaId: integer('lgaId')
    .notNull()
    .references(() => lga.id),
})

export const equipmentType = pgTable('equipmentType', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 120 }).unique().notNull(),
  category: varchar('category', { length: 100 }),
})

export const equipment = pgTable(
  'equipment',
  {
    id: serial('id').primaryKey(),
    userId: text('userId').notNull(),
    name: varchar('name', { length: 255 }).notNull(),
    assetTag: varchar('assetTag', { length: 50 }).unique().notNull(),
    category: varchar('category', { length: 100 }).notNull(),
    // Normalized foreign keys (assessment domain). Nullable so legacy rows survive the additive migration.
    typeId: integer('typeId').references(() => equipmentType.id),
    facilityId: integer('facilityId').references(() => facility.id),
    serialNumber: varchar('serialNumber', { length: 100 }).unique().notNull(),
    manufacturer: varchar('manufacturer', { length: 100 }).notNull(),
    model: varchar('model', { length: 100 }).notNull(),
    dateAcquired: timestamp('dateAcquired').notNull(),
    purchaseCost: numeric('purchaseCost', { precision: 12, scale: 2 }),
    // Legacy free-text location kept for backward compatibility; facilityId is authoritative.
    location: varchar('location', { length: 255 }).notNull(),
    status: varchar('status', { length: 50 }).notNull().default('functional'),
    faultReportedDate: timestamp('faultReportedDate'),
    warrantyExpiryDate: timestamp('warrantyExpiryDate'),
    description: text('description'),
    createdAt: timestamp('createdAt').defaultNow(),
    updatedAt: timestamp('updatedAt').defaultNow(),
  },
  (t) => [
    check(
      'equipment_status_check',
      sql`${t.status} in ('functional','faulty','under_repair','decommissioned')`,
    ),
  ],
)

export const alertLog = pgTable('alertLog', {
  id: serial('id').primaryKey(),
  userId: text('userId').notNull(),
  equipmentId: integer('equipmentId')
    .notNull()
    .references(() => equipment.id),
  triggeredAt: timestamp('triggeredAt').notNull().defaultNow(),
  daysFaulty: integer('daysFaulty'),
  alertStatus: varchar('alertStatus', { length: 20 }).notNull().default('open'),
  resolvedAt: timestamp('resolvedAt'),
  resolvedBy: text('resolvedBy'),
})

export const calibration = pgTable('calibration', {
  id: serial('id').primaryKey(),
  userId: text('userId').notNull(),
  equipmentId: integer('equipmentId').notNull(),
  calibrationDate: timestamp('calibrationDate').notNull(),
  nextDueDate: timestamp('nextDueDate').notNull(),
  calibrationCertificate: varchar('calibrationCertificate', { length: 255 }),
  certifyingAuthority: varchar('certifyingAuthority', { length: 100 }),
  status: varchar('status', { length: 50 }).notNull().default('Pending'),
  notes: text('notes'),
  createdAt: timestamp('createdAt').defaultNow(),
  updatedAt: timestamp('updatedAt').defaultNow(),
})

export const maintenance = pgTable('maintenance', {
  id: serial('id').primaryKey(),
  userId: text('userId').notNull(),
  equipmentId: integer('equipmentId').notNull(),
  maintenanceType: varchar('maintenanceType', { length: 50 }).notNull(),
  scheduledDate: timestamp('scheduledDate').notNull(),
  completedDate: timestamp('completedDate'),
  technician: varchar('technician', { length: 100 }),
  status: varchar('status', { length: 50 }).notNull().default('Pending'),
  cost: numeric('cost', { precision: 12, scale: 2 }),
  description: text('description'),
  nextMaintenanceDate: timestamp('nextMaintenanceDate'),
  createdAt: timestamp('createdAt').defaultNow(),
  updatedAt: timestamp('updatedAt').defaultNow(),
})

export const repair = pgTable('repair', {
  id: serial('id').primaryKey(),
  userId: text('userId').notNull(),
  equipmentId: integer('equipmentId').notNull(),
  reportDate: timestamp('reportDate').notNull(),
  issueDescription: text('issueDescription').notNull(),
  repairStatus: varchar('repairStatus', { length: 50 }).notNull().default('Reported'),
  resolutionDescription: text('resolutionDescription'),
  resolutionDate: timestamp('resolutionDate'),
  downtime_hours: integer('downtime_hours'),
  repairCost: numeric('repairCost', { precision: 12, scale: 2 }),
  approvedBy: varchar('approvedBy', { length: 100 }),
  createdAt: timestamp('createdAt').defaultNow(),
  updatedAt: timestamp('updatedAt').defaultNow(),
})

export const spareParts = pgTable('spareParts', {
  id: serial('id').primaryKey(),
  userId: text('userId').notNull(),
  equipmentId: integer('equipmentId'),
  partName: varchar('partName', { length: 255 }).notNull(),
  partCode: varchar('partCode', { length: 100 }).unique().notNull(),
  supplier: varchar('supplier', { length: 100 }),
  quantity: integer('quantity').notNull().default(0),
  reorderLevel: integer('reorderLevel').notNull().default(5),
  unitCost: numeric('unitCost', { precision: 12, scale: 2 }),
  lastRestockDate: timestamp('lastRestockDate'),
  nextSupplierDueDate: timestamp('nextSupplierDueDate'),
  location: varchar('location', { length: 255 }),
  description: text('description'),
  createdAt: timestamp('createdAt').defaultNow(),
  updatedAt: timestamp('updatedAt').defaultNow(),
})

export const usageLog = pgTable('usageLog', {
  id: serial('id').primaryKey(),
  userId: text('userId').notNull(),
  equipmentId: integer('equipmentId').notNull(),
  logDate: timestamp('logDate').notNull(),
  usageHours: numeric('usageHours', { precision: 10, scale: 2 }),
  operatorName: varchar('operatorName', { length: 100 }),
  department: varchar('department', { length: 100 }),
  description: text('description'),
  createdAt: timestamp('createdAt').defaultNow(),
})

export const auditLog = pgTable('auditLog', {
  id: serial('id').primaryKey(),
  userId: text('userId').notNull(),
  action: varchar('action', { length: 100 }).notNull(),
  resourceType: varchar('resourceType', { length: 50 }).notNull(),
  resourceId: integer('resourceId'),
  details: text('details'),
  changesBefore: text('changesBefore'),
  changesAfter: text('changesAfter'),
  timestamp: timestamp('timestamp').defaultNow(),
})

export const staffUsers = pgTable('staffUsers', {
  id: serial('id').primaryKey(),
  userId: text('userId').unique().notNull(),
  staffId: varchar('staffId', { length: 50 }).unique().notNull(),
  name: varchar('name', { length: 255 }).notNull(),
  email: varchar('email', { length: 255 }).notNull(),
  department: varchar('department', { length: 100 }),
  role: varchar('role', { length: 50 }).notNull().default('Operator'),
  phone: varchar('phone', { length: 20 }),
  status: varchar('status', { length: 50 }).notNull().default('Active'),
  createdAt: timestamp('createdAt').defaultNow(),
  updatedAt: timestamp('updatedAt').defaultNow(),
})

export const notifications = pgTable('notifications', {
  id: serial('id').primaryKey(),
  userId: text('userId').notNull(),
  title: varchar('title', { length: 255 }).notNull(),
  message: text('message').notNull(),
  type: varchar('type', { length: 50 }).notNull(),
  relatedResourceType: varchar('relatedResourceType', { length: 50 }),
  relatedResourceId: integer('relatedResourceId'),
  isRead: boolean('isRead').default(false),
  createdAt: timestamp('createdAt').defaultNow(),
})
