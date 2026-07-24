'use client'

import { motion } from 'framer-motion'

interface StatusBadgeProps {
  status: string
  type?: 'equipment' | 'maintenance' | 'repair' | 'calibration'
}

export function StatusBadge({ status, type }: StatusBadgeProps) {
  const statusColorMap: Record<string, { bg: string; text: string; icon: string; label: string; gradient: string }> = {
    // Equipment statuses
    Active: { bg: 'bg-green-100', text: 'text-green-800', icon: '✓', label: 'Active', gradient: 'from-green-400 to-emerald-600' },
    Inactive: { bg: 'bg-muted', text: 'text-foreground', icon: '⊘', label: 'Inactive', gradient: 'from-gray-400 to-gray-600' },
    Maintenance: { bg: 'bg-yellow-100', text: 'text-yellow-800', icon: '⚙', label: 'In Maintenance', gradient: 'from-yellow-400 to-amber-600' },
    'Out of Service': { bg: 'bg-red-100', text: 'text-red-800', icon: '✕', label: 'Out of Service', gradient: 'from-red-400 to-rose-600' },
    
    // Maintenance statuses
    Pending: { bg: 'bg-blue-100', text: 'text-blue-800', icon: '⏱', label: 'Pending', gradient: 'from-blue-400 to-blue-600' },
    'In Progress': { bg: 'bg-orange-100', text: 'text-orange-800', icon: '→', label: 'In Progress', gradient: 'from-orange-400 to-red-600' },
    Completed: { bg: 'bg-green-100', text: 'text-green-800', icon: '✓', label: 'Completed', gradient: 'from-green-400 to-emerald-600' },
    Cancelled: { bg: 'bg-red-100', text: 'text-red-800', icon: '✕', label: 'Cancelled', gradient: 'from-red-400 to-rose-600' },
    
    // Repair statuses
    Open: { bg: 'bg-red-100', text: 'text-red-800', icon: '!', label: 'Open', gradient: 'from-red-400 to-rose-600' },
    Reported: { bg: 'bg-orange-100', text: 'text-orange-800', icon: '!', label: 'Reported', gradient: 'from-orange-400 to-red-600' },
    Resolved: { bg: 'bg-green-100', text: 'text-green-800', icon: '✓', label: 'Resolved', gradient: 'from-green-400 to-emerald-600' },
    
    // Calibration statuses
    Overdue: { bg: 'bg-red-100', text: 'text-red-800', icon: '!', label: 'Overdue', gradient: 'from-red-400 to-rose-600' },
    'Due Soon': { bg: 'bg-yellow-100', text: 'text-yellow-800', icon: '⏱', label: 'Due Soon', gradient: 'from-yellow-400 to-amber-600' },
  }

  const config = statusColorMap[status] || { bg: 'bg-muted', text: 'text-foreground', icon: '?', label: status, gradient: 'from-gray-400 to-gray-600' }

  return (
    <motion.span
      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold ${config.bg} ${config.text} cursor-default`}
      whileHover={{ scale: 1.08, boxShadow: '0 4px 12px rgba(0,0,0,0.15)' }}
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
    >
      <motion.span
        animate={{ opacity: [0.6, 1] }}
        transition={{ duration: 1.5, repeat: Infinity }}
      >
        {config.icon}
      </motion.span>
      {config.label}
    </motion.span>
  )
}

export function AlertBadge({ severity }: { severity: 'critical' | 'warning' | 'info' }) {
  const severityMap = {
    critical: { bg: 'from-red-500 to-red-600', text: 'text-white', icon: '🚨', label: 'Critical', shadow: 'shadow-red-200' },
    warning: { bg: 'from-yellow-500 to-yellow-600', text: 'text-white', icon: '⚠️', label: 'Warning', shadow: 'shadow-yellow-200' },
    info: { bg: 'from-blue-500 to-blue-600', text: 'text-white', icon: 'ℹ️', label: 'Info', shadow: 'shadow-blue-200' },
  }

  const config = severityMap[severity]

  return (
    <motion.span
      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-gradient-to-r ${config.bg} ${config.text} shadow-md ${config.shadow} cursor-default`}
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
      whileHover={{ scale: 1.08 }}
    >
      <motion.span
        animate={severity === 'critical' ? { scale: [1, 1.3, 1] } : { opacity: 1 }}
        transition={severity === 'critical' ? { duration: 1, repeat: Infinity } : {}}
      >
        {config.icon}
      </motion.span>
      {config.label}
    </motion.span>
  )
}
