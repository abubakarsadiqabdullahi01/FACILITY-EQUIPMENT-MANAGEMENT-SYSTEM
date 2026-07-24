'use client'

import { useState } from 'react'
import { Search, Filter, X, Sparkles } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { FormInput as Input } from '@/components/form-input'

interface SearchFilterProps {
  onSearch?: (query: string) => void
  onFilterChange?: (filters: Record<string, any>) => void
  filterOptions?: Array<{
    label: string
    key: string
    options: Array<{ label: string; value: string }>
  }>
}

export function SearchFilter({ onSearch, onFilterChange, filterOptions }: SearchFilterProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const [showFilters, setShowFilters] = useState(false)
  const [activeFilters, setActiveFilters] = useState<Record<string, string>>({})

  const handleSearch = (value: string) => {
    setSearchQuery(value)
    onSearch?.(value)
  }

  const handleFilterChange = (key: string, value: string) => {
    const newFilters = { ...activeFilters, [key]: value }
    setActiveFilters(newFilters)
    onFilterChange?.(newFilters)
  }

  const clearFilters = () => {
    setActiveFilters({})
    setSearchQuery('')
    onSearch?.('')
    onFilterChange?.({})
  }

  const activeFilterCount = Object.keys(activeFilters).length

  return (
    <div className="space-y-4">
      {/* Search Bar */}
      <motion.div
        className="flex gap-3"
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <motion.div className="flex-1 relative">
          <motion.div
            animate={{ rotate: searchQuery ? 0 : [0, 10, -10, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="absolute left-3 top-3 pointer-events-none"
          >
            <Search className="w-5 h-5 text-blue-500" />
          </motion.div>
          <motion.input
            type="text"
            placeholder="Search by asset tag, name, serial number..."
            value={searchQuery}
            onChange={(e) => handleSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-3 border-2 border-border rounded-xl focus:outline-none focus:ring-0 focus:border-blue-500 transition-colors duration-300 bg-card"
            whileFocus={{ scale: 1.01 }}
          />
        </motion.div>

        <motion.button
          onClick={() => setShowFilters(!showFilters)}
          className={`px-4 py-3 rounded-xl font-semibold transition-all flex items-center gap-2 ${
            showFilters || activeFilterCount > 0
              ? 'bg-gradient-to-r from-blue-600 to-blue-500 text-white shadow-lg'
              : 'bg-muted text-foreground hover:bg-muted/80'
          }`}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <motion.div
            animate={showFilters ? { rotate: 180 } : { rotate: 0 }}
            transition={{ duration: 0.3 }}
          >
            <Filter className="w-5 h-5" />
          </motion.div>
          Filters
          {activeFilterCount > 0 && (
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="ml-1 px-2.5 py-1 bg-card text-blue-600 rounded-full text-xs font-bold"
            >
              {activeFilterCount}
            </motion.span>
          )}
        </motion.button>
      </motion.div>

      {/* Filters Panel */}
      <AnimatePresence>
        {showFilters && filterOptions && filterOptions.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -10, height: 0 }}
            animate={{ opacity: 1, y: 0, height: 'auto' }}
            exit={{ opacity: 0, y: -10, height: 0 }}
            transition={{ duration: 0.3 }}
            className="bg-gradient-to-br from-blue-50 to-indigo-50 border-2 border-blue-200 rounded-xl p-5 space-y-4 overflow-hidden"
          >
            {filterOptions.map((filter, idx) => (
              <motion.div
                key={filter.key}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.1 }}
              >
                <label className="block text-sm font-bold text-foreground mb-2 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-blue-600" />
                  {filter.label}
                </label>
                <motion.select
                  value={activeFilters[filter.key] || ''}
                  onChange={(e) => handleFilterChange(filter.key, e.target.value)}
                  className="w-full px-4 py-2.5 border-2 border-blue-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-card font-medium transition-all duration-200"
                  whileFocus={{ scale: 1.01 }}
                >
                  <option value="">All {filter.label}</option>
                  {filter.options.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </motion.select>
              </motion.div>
            ))}

            <motion.button
              onClick={clearFilters}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 text-sm font-bold text-foreground bg-card border-2 border-border hover:border-red-400 hover:bg-red-50 rounded-lg transition-all duration-200"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <motion.div animate={{ rotate: [0, 360] }} transition={{ duration: 0.5 }}>
                <X className="w-4 h-4" />
              </motion.div>
              Clear All Filters
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Active Filters Display */}
      <AnimatePresence>
        {activeFilterCount > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-wrap gap-2"
          >
            {Object.entries(activeFilters).map(([key, value], idx) => (
              <motion.button
                key={key}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => handleFilterChange(key, '')}
                className="px-4 py-2 bg-gradient-to-r from-blue-100 to-blue-50 text-blue-800 rounded-full text-sm font-semibold flex items-center gap-2 hover:shadow-md transition-all duration-200 border border-blue-200"
              >
                {value}
                <motion.div whileHover={{ rotate: 90 }} transition={{ duration: 0.2 }}>
                  <X className="w-4 h-4" />
                </motion.div>
              </motion.button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
