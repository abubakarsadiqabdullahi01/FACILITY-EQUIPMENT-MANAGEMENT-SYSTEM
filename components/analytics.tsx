'use client'

import { useEffect, useState } from 'react'
import { AlertCircle, TrendingUp, TrendingDown, DollarSign, Clock } from 'lucide-react'
import { getEquipmentList } from '@/app/actions/equipment'
import { getMaintenanceList } from '@/app/actions/maintenance'
import { getRepairHistory } from '@/app/actions/repair'
import { getSparePartsList, getLowStockParts } from '@/app/actions/spareparts'

export default function Analytics() {
  const [stats, setStats] = useState({
    totalEquipment: 0,
    activeEquipment: 0,
    maintenanceScheduled: 0,
    completedMaintenance: 0,
    pendingRepairs: 0,
    resolvedRepairs: 0,
    lowStockParts: 0,
    totalSpareparts: 0,
    maintenanceCost: 0,
    repairCost: 0,
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadAnalytics()
  }, [])

  const loadAnalytics = async () => {
    try {
      setLoading(true)
      const [equipment, maintenance, repairs, spareParts, lowStock] = await Promise.all([
        getEquipmentList(),
        getMaintenanceList(),
        getRepairHistory(),
        getSparePartsList(),
        getLowStockParts(),
      ])

      const maintenanceCost = maintenance.reduce((sum, m) => sum + (parseFloat(m.cost) || 0), 0)
      const repairCost = repairs.reduce((sum, r) => sum + (parseFloat(r.repairCost) || 0), 0)

      setStats({
        totalEquipment: equipment.length,
        activeEquipment: equipment.filter((e) => e.status === 'functional').length,
        maintenanceScheduled: maintenance.filter((m) => m.status === 'Pending').length,
        completedMaintenance: maintenance.filter((m) => m.status === 'Completed').length,
        pendingRepairs: repairs.filter((r) => r.repairStatus === 'Reported').length,
        resolvedRepairs: repairs.filter((r) => r.repairStatus === 'Resolved').length,
        lowStockParts: lowStock.length,
        totalSpareparts: spareParts.length,
        maintenanceCost,
        repairCost,
      })
    } catch (error) {
      console.error('[v0] Error loading analytics:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return <div className="text-center py-12">Loading analytics...</div>
  }

  const cards = [
    {
      title: 'Total Equipment',
      value: stats.totalEquipment,
      icon: AlertCircle,
      color: 'bg-blue-50 text-blue-600',
      change: `${stats.activeEquipment} active`,
    },
    {
      title: 'Scheduled Maintenance',
      value: stats.maintenanceScheduled,
      icon: Clock,
      color: 'bg-yellow-50 text-yellow-600',
      change: `${stats.completedMaintenance} completed`,
    },
    {
      title: 'Pending Repairs',
      value: stats.pendingRepairs,
      icon: TrendingDown,
      color: 'bg-red-50 text-red-600',
      change: `${stats.resolvedRepairs} resolved`,
    },
    {
      title: 'Low Stock Parts',
      value: stats.lowStockParts,
      icon: AlertCircle,
      color: 'bg-orange-50 text-orange-600',
      change: `out of ${stats.totalSpareparts} total`,
    },
    {
      title: 'Total Maintenance Cost',
      value: `$${stats.maintenanceCost.toFixed(2)}`,
      icon: DollarSign,
      color: 'bg-green-50 text-green-600',
      change: 'year to date',
    },
    {
      title: 'Total Repair Cost',
      value: `$${stats.repairCost.toFixed(2)}`,
      icon: TrendingUp,
      color: 'bg-purple-50 text-purple-600',
      change: 'year to date',
    },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-foreground">Analytics & Reports</h2>
        <p className="text-muted-foreground mt-1">System overview and key performance indicators</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {cards.map((card) => {
          const Icon = card.icon
          return (
            <div key={card.title} className="bg-card rounded-lg shadow border border-border p-6">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-muted-foreground text-sm font-medium">{card.title}</p>
                  <p className="text-3xl font-bold text-foreground mt-2">{card.value}</p>
                  <p className="text-muted-foreground text-xs mt-2">{card.change}</p>
                </div>
                <div className={`${card.color} p-3 rounded-lg`}>
                  <Icon size={24} />
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Reports Section */}
      <div className="bg-card rounded-lg shadow border border-border p-6">
        <h3 className="text-lg font-semibold mb-4">System Summary</h3>
        <div className="space-y-3">
          <div className="flex justify-between items-center pb-3 border-b border-border">
            <span className="text-muted-foreground">Equipment Management</span>
            <span className="font-semibold">
              {stats.activeEquipment}/{stats.totalEquipment} Active
            </span>
          </div>
          <div className="flex justify-between items-center pb-3 border-b border-border">
            <span className="text-muted-foreground">Maintenance Tasks</span>
            <span className="font-semibold">
              {stats.maintenanceScheduled} Pending, {stats.completedMaintenance} Completed
            </span>
          </div>
          <div className="flex justify-between items-center pb-3 border-b border-border">
            <span className="text-muted-foreground">Repair Status</span>
            <span className="font-semibold">
              {stats.pendingRepairs} Pending, {stats.resolvedRepairs} Resolved
            </span>
          </div>
          <div className="flex justify-between items-center pb-3 border-b border-border">
            <span className="text-muted-foreground">Inventory Management</span>
            <span className="font-semibold text-orange-600">
              ⚠️ {stats.lowStockParts} Parts Low on Stock
            </span>
          </div>
          <div className="flex justify-between items-center pb-3 border-b border-border">
            <span className="text-muted-foreground">Total Investment</span>
            <span className="font-semibold">
              ${(stats.maintenanceCost + stats.repairCost).toFixed(2)}
            </span>
          </div>
        </div>
      </div>

      {/* Compliance & Alerts */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-blue-900 mb-3">Alerts & Recommendations</h3>
        <ul className="space-y-2 text-sm text-blue-800">
          {stats.pendingRepairs > 0 && (
            <li>• {stats.pendingRepairs} repair(s) awaiting attention</li>
          )}
          {stats.maintenanceScheduled > 0 && (
            <li>• {stats.maintenanceScheduled} maintenance task(s) scheduled</li>
          )}
          {stats.lowStockParts > 0 && (
            <li>• {stats.lowStockParts} spare part(s) need reordering</li>
          )}
          {stats.totalEquipment === 0 && (
            <li>• Start by registering equipment in the system</li>
          )}
        </ul>
      </div>
    </div>
  )
}
