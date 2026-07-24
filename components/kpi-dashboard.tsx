'use client'

import { useEffect, useState } from 'react'

export interface EquipmentKPIs {
  totalEquipment: number
  activeEquipment: number
  equipmentInMaintenance: number
  equipmentOutOfService: number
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

export function KPIDashboard() {
  const [equipmentKPIs, setEquipmentKPIs] = useState<EquipmentKPIs | null>(null)
  const [maintenanceKPIs, setMaintenanceKPIs] = useState<MaintenanceKPIs | null>(null)
  const [calibrationKPIs, setCalibrationKPIs] = useState<CalibrationKPIs | null>(null)
  const [repairKPIs, setRepairKPIs] = useState<RepairKPIs | null>(null)
  const [costAnalytics, setCostAnalytics] = useState<CostAnalytics | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchKPIs = async () => {
      try {
        // Fetch mock KPI data for demo
        setTimeout(() => {
          setEquipmentKPIs({
            totalEquipment: 24,
            activeEquipment: 22,
            equipmentInMaintenance: 1,
            equipmentOutOfService: 1,
            utilizationRate: 92,
            healthScore: 88,
          })
          setMaintenanceKPIs({
            totalMaintenanceEvents: 45,
            pendingMaintenance: 3,
            completedThisMonth: 12,
            complianceRate: 94,
            averageTurnaroundDays: 3,
            upcomingMaintenance: 8,
          })
          setCalibrationKPIs({
            totalCalibrations: 18,
            calibratedEquipment: 17,
            overdueCalibrations: 1,
            upcomingCalibrations: 4,
            complianceRate: 94,
          })
          setRepairKPIs({
            totalRepairs: 32,
            activeRepairs: 2,
            resolvedThisMonth: 7,
            averageTurnaroundHours: 18,
            totalRepairCost: 8500,
            costPerRepair: 266,
          })
          setCostAnalytics({
            maintenanceCosts: 12500,
            repairCosts: 8500,
            calibrationCosts: 2000,
            totalOperatingCost: 23000,
            costTrend: 'down',
            costPerEquipment: 958,
          })
          setLoading(false)
        }, 500)
      } catch (error) {
        console.error('Failed to fetch KPIs:', error)
        setLoading(false)
      }
    }

    fetchKPIs()
  }, [])

  if (loading) {
    return <div className="p-6 text-center">Loading analytics...</div>
  }

  return (
    <div className="space-y-6 p-6">
      {/* Equipment KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <KPICard
          title="Total Equipment"
          value={equipmentKPIs?.totalEquipment || 0}
          icon="📦"
          bgColor="bg-blue-50"
          textColor="text-blue-700"
        />
        <KPICard
          title="Active"
          value={equipmentKPIs?.activeEquipment || 0}
          icon="✅"
          bgColor="bg-green-50"
          textColor="text-green-700"
        />
        <KPICard
          title="In Maintenance"
          value={equipmentKPIs?.equipmentInMaintenance || 0}
          icon="🔧"
          bgColor="bg-yellow-50"
          textColor="text-yellow-700"
        />
        <KPICard
          title="Out of Service"
          value={equipmentKPIs?.equipmentOutOfService || 0}
          icon="⚠️"
          bgColor="bg-red-50"
          textColor="text-red-700"
        />
        <KPICard
          title="Health Score"
          value={`${equipmentKPIs?.healthScore || 0}%`}
          icon="❤️"
          bgColor="bg-purple-50"
          textColor="text-purple-700"
        />
      </div>

      {/* Maintenance & Calibration */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <AnalyticsCard title="Maintenance Compliance">
          <div className="space-y-3">
            <MetricRow
              label="Compliance Rate"
              value={`${maintenanceKPIs?.complianceRate || 0}%`}
              color="text-blue-600"
            />
            <MetricRow label="Pending" value={maintenanceKPIs?.pendingMaintenance || 0} />
            <MetricRow label="Completed This Month" value={maintenanceKPIs?.completedThisMonth || 0} />
            <MetricRow label="Avg Turnaround" value={`${maintenanceKPIs?.averageTurnaroundDays || 0} days`} />
          </div>
        </AnalyticsCard>

        <AnalyticsCard title="Calibration Status">
          <div className="space-y-3">
            <MetricRow
              label="Compliance Rate"
              value={`${calibrationKPIs?.complianceRate || 0}%`}
              color="text-blue-600"
            />
            <MetricRow label="Overdue" value={calibrationKPIs?.overdueCalibrations || 0} danger />
            <MetricRow label="Upcoming (30 days)" value={calibrationKPIs?.upcomingCalibrations || 0} />
            <MetricRow label="Calibrated Equipment" value={calibrationKPIs?.calibratedEquipment || 0} />
          </div>
        </AnalyticsCard>
      </div>

      {/* Repair & Cost Analytics */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <AnalyticsCard title="Repair Analytics">
          <div className="space-y-3">
            <MetricRow label="Total Repairs" value={repairKPIs?.totalRepairs || 0} />
            <MetricRow label="Active Repairs" value={repairKPIs?.activeRepairs || 0} danger />
            <MetricRow label="Resolved This Month" value={repairKPIs?.resolvedThisMonth || 0} />
            <MetricRow label="Avg Turnaround" value={`${repairKPIs?.averageTurnaroundHours || 0}h`} />
            <MetricRow
              label="Total Cost"
              value={`$${(repairKPIs?.totalRepairCost || 0).toLocaleString()}`}
              color="text-red-600"
            />
          </div>
        </AnalyticsCard>

        <AnalyticsCard title="Cost Analysis">
          <div className="space-y-3">
            <MetricRow
              label="Total Operating Cost"
              value={`$${(costAnalytics?.totalOperatingCost || 0).toLocaleString()}`}
              color="text-red-600"
            />
            <MetricRow label="Cost per Equipment" value={`$${costAnalytics?.costPerEquipment || 0}`} />
            <MetricRow
              label="Cost Trend"
              value={`${costAnalytics?.costTrend?.toUpperCase()}`}
              color={
                costAnalytics?.costTrend === 'up'
                  ? 'text-red-600'
                  : costAnalytics?.costTrend === 'down'
                    ? 'text-green-600'
                    : 'text-muted-foreground'
              }
            />
            <MetricRow
              label="Maintenance Costs"
              value={`$${(costAnalytics?.maintenanceCosts || 0).toLocaleString()}`}
            />
          </div>
        </AnalyticsCard>
      </div>
    </div>
  )
}

function KPICard({
  title,
  value,
  icon,
  bgColor,
  textColor,
}: {
  title: string
  value: string | number
  icon: string
  bgColor: string
  textColor: string
}) {
  return (
    <div className={`${bgColor} rounded-lg p-4 border border-border`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          <p className={`text-2xl font-bold mt-1 ${textColor}`}>{value}</p>
        </div>
        <span className="text-3xl">{icon}</span>
      </div>
    </div>
  )
}

function AnalyticsCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="bg-card rounded-lg border border-border p-6 shadow-sm">
      <h3 className="text-lg font-semibold text-foreground mb-4">{title}</h3>
      {children}
    </div>
  )
}

function MetricRow({
  label,
  value,
  color = 'text-foreground',
  danger = false,
}: {
  label: string
  value: string | number
  color?: string
  danger?: boolean
}) {
  return (
    <div className="flex justify-between items-center">
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className={`font-semibold ${danger ? 'text-red-600' : color}`}>{value}</span>
    </div>
  )
}
