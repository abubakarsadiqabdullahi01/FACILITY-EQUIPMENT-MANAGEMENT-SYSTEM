'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { authClient } from '@/lib/auth-client'
import { Menu } from 'lucide-react'
import { NAV_ITEMS } from '@/lib/nav'
import { getDashboardStats, type DashboardStats } from '@/app/actions/dashboard'
import Sidebar from '@/components/sidebar'
import { ThemeToggle } from '@/components/theme-toggle'
import EquipmentList from '@/components/equipment-list'
import MaintenanceList from '@/components/maintenance-list'
import CalibrationList from '@/components/calibration-list'
import SparePartsList from '@/components/spareparts-list'
import RepairList from '@/components/repair-list'
import Analytics from '@/components/analytics'
import { KPIDashboard } from '@/components/kpi-dashboard'
import { StaffList } from '@/components/staff-list'
import { Reports } from '@/components/reports'
import { DashboardSummary } from '@/components/dashboard-summary'
import { ActivityFeed } from '@/components/activity-feed'
import { NotificationsPanel } from '@/components/notifications-panel'

export default function DashboardPage() {
  const [activeTab, setActiveTab] = useState('dashboard')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const router = useRouter()
  const { data: session } = authClient.useSession()

  const userName = session?.user?.name || session?.user?.email?.split('@')[0] || 'User'
  const userEmail = session?.user?.email

  const handleLogout = async () => {
    await authClient.signOut()
    router.push('/sign-in')
    router.refresh()
  }

  const current = NAV_ITEMS.find((i) => i.id === activeTab)

  return (
    <div className="flex h-screen overflow-hidden bg-background text-foreground">
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        userName={userName}
        userEmail={userEmail}
        onLogout={handleLogout}
      />

      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Header */}
        <header className="flex items-center justify-between gap-4 border-b border-border bg-card px-4 py-4 md:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg border border-border p-2 text-foreground hover:bg-muted lg:hidden"
              aria-label="Open menu"
            >
              <Menu size={20} />
            </button>
            <div className="min-w-0">
              <h1 className="truncate text-xl font-bold text-foreground md:text-2xl">
                {current?.label ?? 'Dashboard'}
              </h1>
              <p className="hidden truncate text-sm text-muted-foreground sm:block">
                {current?.subtitle ?? ''}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 md:gap-3">
            <NotificationsPanel />
            <ThemeToggle />
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-auto p-4 md:p-8">
          {activeTab === 'dashboard' && <OverviewTab />}
          {activeTab === 'equipment' && <EquipmentList />}
          {activeTab === 'maintenance' && <MaintenanceList />}
          {activeTab === 'calibration' && <CalibrationList />}
          {activeTab === 'spareparts' && <SparePartsList />}
          {activeTab === 'repair' && <RepairList />}
          {activeTab === 'analytics' && <Analytics />}
          {activeTab === 'kpis' && <KPIDashboard />}
          {activeTab === 'staff' && <StaffList />}
          {activeTab === 'reports' && <Reports />}
        </main>
      </div>
    </div>
  )
}

function OverviewTab() {
  const [stats, setStats] = useState<DashboardStats | null>(null)

  useEffect(() => {
    getDashboardStats()
      .then(setStats)
      .catch((err) => console.error('[v0] Error loading overview stats:', err))
  }, [])

  return (
    <div className="space-y-8">
      <DashboardSummary />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <ActivityFeed />
        </div>
        <div className="rounded-xl border border-border bg-card p-6">
          <h3 className="mb-4 font-semibold text-foreground">Quick Stats</h3>
          <div className="space-y-3 text-sm">
            <StatRow label="Total Assets" value={stats ? String(stats.totalEquipment) : '—'} />
            <StatRow
              label="System Health"
              value={stats ? `${stats.systemHealth}%` : '—'}
              valueClass={
                stats && stats.systemHealth >= 80
                  ? 'text-green-600 dark:text-green-400'
                  : 'text-amber-600 dark:text-amber-400'
              }
            />
            <StatRow
              label="Active Alerts"
              value={stats ? String(stats.alerts) : '—'}
              valueClass={
                stats && stats.alerts > 0
                  ? 'text-red-600 dark:text-red-400'
                  : 'text-muted-foreground'
              }
            />
            <StatRow label="Active Equipment" value={stats ? String(stats.activeEquipment) : '—'} />
            <StatRow label="Low Stock Items" value={stats ? String(stats.lowStockItems) : '—'} />
          </div>
        </div>
      </div>
    </div>
  )
}

function StatRow({
  label,
  value,
  valueClass = 'text-foreground',
}: {
  label: string
  value: string
  valueClass?: string
}) {
  return (
    <div className="flex items-center justify-between border-b border-border/60 pb-2 last:border-0 last:pb-0">
      <span className="text-muted-foreground">{label}</span>
      <span className={`font-bold ${valueClass}`}>{value}</span>
    </div>
  )
}
