import {
  Home,
  Wrench,
  Zap,
  Settings,
  Box,
  AlertCircle,
  BarChart3,
  TrendingUp,
  Users,
  FileText,
  type LucideIcon,
} from 'lucide-react'

export interface NavItem {
  id: string
  label: string
  subtitle: string
  icon: LucideIcon
  group: 'Overview' | 'Assets' | 'Insights' | 'Administration'
}

export const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', subtitle: 'System overview and activity', icon: Home, group: 'Overview' },
  { id: 'equipment', label: 'Equipment', subtitle: 'Manage all healthcare facility equipment', icon: Wrench, group: 'Assets' },
  { id: 'maintenance', label: 'Maintenance', subtitle: 'Schedule and track maintenance tasks', icon: Zap, group: 'Assets' },
  { id: 'calibration', label: 'Calibration', subtitle: 'Calibration schedules and compliance', icon: Settings, group: 'Assets' },
  { id: 'spareparts', label: 'Spare Parts', subtitle: 'Inventory and stock management', icon: Box, group: 'Assets' },
  { id: 'repair', label: 'Repairs', subtitle: 'Report and resolve equipment issues', icon: AlertCircle, group: 'Assets' },
  { id: 'analytics', label: 'Analytics', subtitle: 'System overview and performance', icon: BarChart3, group: 'Insights' },
  { id: 'kpis', label: 'KPIs', subtitle: 'Key performance indicators', icon: TrendingUp, group: 'Insights' },
  { id: 'reports', label: 'Reports', subtitle: 'Export and reporting', icon: FileText, group: 'Insights' },
  { id: 'staff', label: 'Staff', subtitle: 'Staff members and roles', icon: Users, group: 'Administration' },
]

export const NAV_GROUPS: NavItem['group'][] = ['Overview', 'Assets', 'Insights', 'Administration']
