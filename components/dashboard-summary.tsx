'use client'

import { useEffect, useState } from 'react'
import { getDashboardStats, type DashboardStats } from '@/app/actions/dashboard'
import { AlertTriangle, CheckCircle, AlertCircle, Wrench, Zap, Package } from 'lucide-react'
import { motion } from 'framer-motion'
import { containerVariants, slideInFromLeft } from '@/lib/animations'

export function DashboardSummary() {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getDashboardStats()
      .then(setStats)
      .catch((err) => console.error('[v0] Error loading dashboard stats:', err))
      .finally(() => setLoading(false))
  }, [])

  if (loading || !stats) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className="h-32 rounded-xl border border-border bg-muted/40 animate-pulse"
          />
        ))}
      </div>
    )
  }

  const cards = [
    {
      title: 'Total Equipment',
      value: stats.totalEquipment,
      icon: CheckCircle,
      gradient: 'from-blue-500 to-cyan-500',
      accent: 'text-blue-600 dark:text-blue-400',
      iconBg: 'bg-blue-500/10',
      subtext: `${stats.activeEquipment} active`,
    },
    {
      title: 'Faulty Equipment',
      value: stats.faultyEquipment,
      icon: Wrench,
      gradient: 'from-yellow-500 to-amber-500',
      accent: 'text-amber-600 dark:text-amber-400',
      iconBg: 'bg-amber-500/10',
      subtext: 'currently faulty',
    },
    {
      title: 'Faulty > 24 hrs',
      value: stats.faultyOver24h,
      icon: AlertTriangle,
      gradient: 'from-red-500 to-pink-500',
      accent: 'text-red-600 dark:text-red-400',
      iconBg: 'bg-red-500/10',
      subtext: 'alert threshold breached',
    },
    {
      title: 'Open Repairs',
      value: stats.repairsOpen,
      icon: AlertCircle,
      gradient: 'from-orange-500 to-red-500',
      accent: 'text-orange-600 dark:text-orange-400',
      iconBg: 'bg-orange-500/10',
      subtext: 'in progress',
    },
    {
      title: 'Low Stock Items',
      value: stats.lowStockItems,
      icon: Package,
      gradient: 'from-purple-500 to-pink-500',
      accent: 'text-purple-600 dark:text-purple-400',
      iconBg: 'bg-purple-500/10',
      subtext: 'reorder needed',
    },
    {
      title: 'System Health',
      value: `${stats.systemHealth}%`,
      icon: Zap,
      gradient: stats.systemHealth > 80 ? 'from-green-500 to-emerald-500' : 'from-orange-500 to-red-500',
      accent: stats.systemHealth > 80 ? 'text-green-600 dark:text-green-400' : 'text-orange-600 dark:text-orange-400',
      iconBg: stats.systemHealth > 80 ? 'bg-green-500/10' : 'bg-orange-500/10',
      subtext: 'operational',
    },
  ]

  return (
    <motion.div
      className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {cards.map((card, index) => {
        const IconComponent = card.icon
        return (
          <motion.div
            key={card.title}
            custom={index}
            variants={slideInFromLeft}
            whileHover={{ y: -6, transition: { duration: 0.2 } }}
            className="bg-card text-card-foreground rounded-xl p-6 border border-border cursor-pointer relative overflow-hidden group transition-shadow duration-300 hover:shadow-lg"
          >
            {/* Gradient wash on hover */}
            <div className={`absolute inset-0 bg-gradient-to-br ${card.gradient} opacity-0 group-hover:opacity-[0.06] transition-opacity duration-300`} />

            <div className="relative z-10 flex items-start justify-between">
              <div className="flex-1">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">{card.title}</p>
                <motion.p
                  className={`text-4xl font-bold mt-3 ${card.accent}`}
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.2, duration: 0.4 }}
                >
                  {card.value}
                </motion.p>
                <p className="text-xs mt-2 text-muted-foreground font-medium">{card.subtext}</p>
              </div>

              <motion.div
                className={`${card.iconBg} rounded-full p-3 ml-4 flex-shrink-0`}
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ delay: 0.3, duration: 0.5, type: 'spring' }}
                whileHover={{ rotate: 12, scale: 1.1 }}
              >
                <IconComponent className={`w-6 h-6 ${card.accent}`} />
              </motion.div>
            </div>
          </motion.div>
        )
      })}
    </motion.div>
  )
}
