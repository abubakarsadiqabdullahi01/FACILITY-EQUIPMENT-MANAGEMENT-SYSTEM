'use client'

import { dummyActivityFeed } from '@/lib/dummy-data'
import { AlertCircle, CheckCircle, Wrench, FileText, Package, Activity } from 'lucide-react'
import { motion } from 'framer-motion'
import { containerVariants, fadeInUp, pulseVariants } from '@/lib/animations'

export function ActivityFeed() {
  const getIconForAction = (action: string) => {
    const iconClass = 'w-5 h-5'
    if (action.includes('Equipment')) return <CheckCircle className={`${iconClass} text-blue-600`} />
    if (action.includes('Maintenance')) return <Wrench className={`${iconClass} text-yellow-600`} />
    if (action.includes('Repair')) return <AlertCircle className={`${iconClass} text-red-600`} />
    if (action.includes('Calibration')) return <FileText className={`${iconClass} text-purple-600`} />
    if (action.includes('Inventory')) return <Package className={`${iconClass} text-green-600`} />
    return <AlertCircle className={`${iconClass} text-muted-foreground`} />
  }

  const getIconBgColor = (action: string) => {
    if (action.includes('Equipment')) return 'bg-blue-100'
    if (action.includes('Maintenance')) return 'bg-yellow-100'
    if (action.includes('Repair')) return 'bg-red-100'
    if (action.includes('Calibration')) return 'bg-purple-100'
    if (action.includes('Inventory')) return 'bg-green-100'
    return 'bg-muted'
  }

  const formatTime = (date: Date) => {
    const now = new Date()
    const diff = now.getTime() - date.getTime()
    const minutes = Math.floor(diff / 60000)
    const hours = Math.floor(diff / 3600000)
    const days = Math.floor(diff / 86400000)

    if (minutes < 1) return 'Just now'
    if (minutes < 60) return `${minutes}m ago`
    if (hours < 24) return `${hours}h ago`
    return `${days}d ago`
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="bg-gradient-to-br from-white to-gray-50 rounded-2xl border border-border p-6 shadow-sm hover:shadow-md transition-shadow duration-300"
    >
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center gap-2 mb-6"
      >
        <Activity className="w-6 h-6 text-blue-600" />
        <h3 className="text-xl font-bold text-foreground">Recent Activity</h3>
        <motion.span
          animate={pulseVariants.pulse}
          className="ml-auto px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-semibold"
        >
          {dummyActivityFeed.length} Events
        </motion.span>
      </motion.div>

      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="space-y-3 max-h-96 overflow-y-auto pr-2"
      >
        {dummyActivityFeed.map((activity, index) => (
          <motion.div
            key={activity.id}
            custom={index}
            variants={fadeInUp}
            whileHover={{ x: 4, backgroundColor: 'rgba(59, 130, 246, 0.05)' }}
            className="flex gap-4 pb-3 border-b border-border last:border-b-0 cursor-pointer rounded-lg px-3 py-2 transition-all duration-200"
          >
            {/* Animated Icon */}
            <motion.div
              className={`flex-shrink-0 ${getIconBgColor(activity.action)} rounded-lg p-2 flex items-center justify-center`}
              whileHover={{ scale: 1.15, rotate: 12 }}
              animate={{ y: [0, -2, 0] }}
              transition={{ duration: 3, repeat: Infinity, delay: index * 0.2 }}
            >
              {getIconForAction(activity.action)}
            </motion.div>

            {/* Content */}
            <div className="flex-1 min-w-0">
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.1 + index * 0.05 }}
                className="font-semibold text-sm text-foreground"
              >
                {activity.action}
              </motion.p>
              <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{activity.details}</p>
              <div className="flex justify-between items-center mt-2 gap-2">
                <p className="text-xs font-medium text-muted-foreground">{activity.userName}</p>
                <motion.p
                  animate={{ opacity: [0.6, 1, 0.6] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="text-xs text-muted-foreground"
                >
                  {formatTime(activity.timestamp)}
                </motion.p>
              </div>
            </div>
          </motion.div>
        ))}
      </motion.div>
    </motion.div>
  )
}
