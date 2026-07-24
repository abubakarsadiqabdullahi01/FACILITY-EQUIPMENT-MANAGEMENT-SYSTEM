'use client'

import { useState } from 'react'
import { dummyNotifications } from '@/lib/dummy-data'
import { AlertBadge } from '@/components/status-badge'
import { X, Bell, AlertCircle } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { notificationPulse, alertVariants, fadeInUp } from '@/lib/animations'

export function NotificationsPanel() {
  const [isOpen, setIsOpen] = useState(false)
  const [notifications, setNotifications] = useState(dummyNotifications)

  const unreadCount = notifications.length
  const criticalCount = notifications.filter(n => n.type === 'critical').length

  const dismissNotification = (id: number) => {
    setNotifications(notifications.filter(n => n.id !== id))
  }

  return (
    <div className="relative">
      {/* Notification Bell Button */}
      <motion.button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 text-muted-foreground hover:text-foreground rounded-lg transition-all duration-300"
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        title="Notifications"
      >
        <motion.div animate={unreadCount > 0 ? { rotate: [0, 15, -15, 0] } : {}} transition={{ duration: 0.5, repeat: Infinity, repeatDelay: 3 }}>
          <Bell className={`w-6 h-6 ${unreadCount > 0 ? 'text-blue-600' : 'text-muted-foreground'}`} />
        </motion.div>
        {unreadCount > 0 && (
          <motion.span
            {...notificationPulse}
            className="absolute top-0 right-0 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-white bg-gradient-to-br from-red-500 to-red-600 rounded-full shadow-lg"
          >
            {unreadCount}
          </motion.span>
        )}
      </motion.button>

      {/* Notification Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -10 }}
            transition={{ duration: 0.2 }}
            className="absolute right-0 mt-3 w-96 bg-card rounded-2xl shadow-2xl border border-border z-50 max-h-96 overflow-y-auto backdrop-blur-sm"
          >
            {/* Header */}
            <motion.div className="p-4 border-b bg-gradient-to-r from-blue-50 to-blue-100 rounded-t-2xl sticky top-0 z-10">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-foreground text-lg flex items-center gap-2">
                  <Bell className="w-5 h-5 text-blue-600" />
                  Notifications
                  {criticalCount > 0 && (
                    <motion.span
                      animate={{ scale: [1, 1.2, 1] }}
                      transition={{ duration: 1, repeat: Infinity }}
                      className="ml-2 px-2 py-0.5 text-xs font-bold bg-red-500 text-white rounded-full"
                    >
                      {criticalCount}
                    </motion.span>
                  )}
                </h3>
              </div>
            </motion.div>

            {/* Content */}
            {notifications.length === 0 ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="p-8 text-center"
              >
                <motion.div
                  animate={{ y: [0, -5, 0] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="mb-3"
                >
                  <AlertCircle className="w-12 h-12 mx-auto text-green-400" />
                </motion.div>
                <p className="text-muted-foreground font-medium">All caught up!</p>
                <p className="text-xs text-muted-foreground mt-1">No new notifications</p>
              </motion.div>
            ) : (
              <motion.div className="divide-y divide-border">
                {notifications.map((notification, index) => (
                  <motion.div
                    key={notification.id}
                    custom={index}
                    variants={fadeInUp}
                    initial="hidden"
                    animate="visible"
                    exit="hidden"
                    whileHover={{ x: 4 }}
                    className={`p-4 cursor-pointer transition-all duration-200 ${
                      notification.type === 'critical' ? 'bg-red-50 hover:bg-red-100' : 'hover:bg-muted'
                    }`}
                  >
                    <div className="flex justify-between items-start gap-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <motion.div
                            whileHover={{ rotate: 360 }}
                            transition={{ duration: 0.5 }}
                          >
                            <AlertBadge severity={notification.type as any} />
                          </motion.div>
                          <h4 className="font-semibold text-sm text-foreground">{notification.title}</h4>
                        </div>
                        <p className="text-sm text-muted-foreground leading-relaxed">{notification.message}</p>
                      </div>
                      <motion.button
                        onClick={() => dismissNotification(notification.id)}
                        className="text-muted-foreground hover:text-red-500 flex-shrink-0 p-1 hover:bg-muted rounded-full transition-colors"
                        whileHover={{ scale: 1.2, rotate: 90 }}
                        whileTap={{ scale: 0.9 }}
                      >
                        <X className="w-5 h-5" />
                      </motion.button>
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            )}

            {/* Footer */}
            {notifications.length > 0 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="p-3 border-t bg-muted rounded-b-2xl text-center sticky bottom-0 z-10"
              >
                <motion.button
                  onClick={() => setNotifications([])}
                  className="text-xs font-semibold text-blue-600 hover:text-blue-700 px-3 py-1.5 rounded-lg hover:bg-blue-50 transition-colors"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  Clear All
                </motion.button>
              </motion.div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
