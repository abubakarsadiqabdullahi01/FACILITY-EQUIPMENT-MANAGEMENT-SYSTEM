'use client'

import { useState } from 'react'
import { dummyEquipment } from '@/lib/dummy-data'
import { StatusBadge } from '@/components/status-badge'
import { SearchFilter } from '@/components/search-filter'
import { Button } from '@/components/ui/button'
import { Trash2, Eye, Edit2, Database } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { containerVariants, fadeInUp, slideInFromLeft } from '@/lib/animations'

export function DemoEquipmentList() {
  const [equipment, setEquipment] = useState(dummyEquipment)
  const [filteredEquipment, setFilteredEquipment] = useState(dummyEquipment)
  const [selectedItems, setSelectedItems] = useState<number[]>([])

  const handleSearch = (query: string) => {
    if (!query) {
      setFilteredEquipment(equipment)
      return
    }

    const lowercaseQuery = query.toLowerCase()
    const filtered = equipment.filter(
      (item) =>
        item.name.toLowerCase().includes(lowercaseQuery) ||
        item.assetTag.toLowerCase().includes(lowercaseQuery) ||
        item.serialNumber.toLowerCase().includes(lowercaseQuery) ||
        item.manufacturer.toLowerCase().includes(lowercaseQuery)
    )
    setFilteredEquipment(filtered)
  }

  const toggleSelectAll = () => {
    if (selectedItems.length === filteredEquipment.length) {
      setSelectedItems([])
    } else {
      setSelectedItems(filteredEquipment.map((e) => e.id))
    }
  }

  const toggleSelectItem = (id: number) => {
    setSelectedItems((prev) => (prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]))
  }

  const deleteSelected = () => {
    const newEquipment = equipment.filter((e) => !selectedItems.includes(e.id))
    setEquipment(newEquipment)
    setFilteredEquipment(newEquipment)
    setSelectedItems([])
  }

  const filterOptions = [
    {
      label: 'Status',
      key: 'status',
      options: [
        { label: 'Active', value: 'Active' },
        { label: 'Maintenance', value: 'Maintenance' },
        { label: 'Inactive', value: 'Inactive' },
      ],
    },
    {
      label: 'Category',
      key: 'category',
      options: [
        { label: 'Respiratory', value: 'Respiratory' },
        { label: 'Cardiac', value: 'Cardiac' },
        { label: 'Monitoring', value: 'Monitoring' },
        { label: 'Diagnostic', value: 'Diagnostic' },
        { label: 'Laboratory', value: 'Laboratory' },
      ],
    },
  ]

  return (
    <motion.div
      className="space-y-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      <SearchFilter onSearch={handleSearch} filterOptions={filterOptions} />

      {/* Selection Action Bar */}
      <AnimatePresence>
        {selectedItems.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -10, height: 0 }}
            animate={{ opacity: 1, y: 0, height: 'auto' }}
            exit={{ opacity: 0, y: -10, height: 0 }}
            className="bg-gradient-to-r from-blue-50 to-blue-100 border-2 border-blue-300 rounded-xl p-4 flex justify-between items-center shadow-md"
          >
            <motion.p
              animate={{ scale: [1, 1.05, 1] }}
              transition={{ duration: 0.5 }}
              className="text-sm font-bold text-blue-900"
            >
              {selectedItems.length} item{selectedItems.length !== 1 ? 's' : ''} selected
            </motion.p>
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Button
                onClick={deleteSelected}
                variant="destructive"
                size="sm"
                className="flex items-center gap-2 font-semibold"
              >
                <Trash2 className="w-4 h-4" />
                Delete Selected
              </Button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Table Container */}
      <motion.div
        className="bg-white rounded-2xl border-2 border-gray-200 overflow-hidden shadow-sm hover:shadow-lg transition-shadow duration-300"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <table className="w-full">
          <thead className="bg-gradient-to-r from-gray-50 to-blue-50 border-b-2 border-gray-200">
            <tr>
              <th className="px-6 py-4 text-left">
                <motion.input
                  type="checkbox"
                  checked={selectedItems.length === filteredEquipment.length && filteredEquipment.length > 0}
                  onChange={toggleSelectAll}
                  className="w-5 h-5 rounded border-2 border-gray-300 cursor-pointer accent-blue-600"
                  whileHover={{ scale: 1.2 }}
                />
              </th>
              <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-widest">Asset Tag</th>
              <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-widest">Equipment Name</th>
              <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-widest">Category</th>
              <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-widest">Status</th>
              <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-widest">Location</th>
              <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-widest">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {filteredEquipment.map((item, idx) => (
              <motion.tr
                key={item.id}
                custom={idx}
                variants={fadeInUp}
                initial="hidden"
                animate="visible"
                whileHover={{ backgroundColor: 'rgba(59, 130, 246, 0.05)' }}
                className="transition-colors duration-200"
              >
                <td className="px-6 py-4">
                  <motion.input
                    type="checkbox"
                    checked={selectedItems.includes(item.id)}
                    onChange={() => toggleSelectItem(item.id)}
                    className="w-5 h-5 rounded border-2 border-gray-300 cursor-pointer accent-blue-600"
                    whileHover={{ scale: 1.2 }}
                  />
                </td>
                <td className="px-6 py-4 text-sm font-mono font-bold text-blue-600 bg-blue-50 px-3 py-1 rounded-lg inline-block">{item.assetTag}</td>
                <td className="px-6 py-4 text-sm text-gray-900 font-semibold">{item.name}</td>
                <td className="px-6 py-4 text-sm text-gray-600 font-medium">{item.category}</td>
                <td className="px-6 py-4">
                  <StatusBadge status={item.status} type="equipment" />
                </td>
                <td className="px-6 py-4 text-sm text-gray-600">{item.location}</td>
                <td className="px-6 py-4 flex gap-2">
                  <motion.button
                    className="p-2.5 hover:bg-blue-100 text-blue-600 rounded-lg transition-all duration-200 hover:shadow-md"
                    title="View"
                    whileHover={{ scale: 1.15, rotate: 10 }}
                    whileTap={{ scale: 0.9 }}
                  >
                    <Eye className="w-4 h-4" />
                  </motion.button>
                  <motion.button
                    className="p-2.5 hover:bg-gray-200 text-gray-600 rounded-lg transition-all duration-200 hover:shadow-md"
                    title="Edit"
                    whileHover={{ scale: 1.15, rotate: -10 }}
                    whileTap={{ scale: 0.9 }}
                  >
                    <Edit2 className="w-4 h-4" />
                  </motion.button>
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>

        {/* Empty State */}
        <AnimatePresence>
          {filteredEquipment.length === 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="px-6 py-16 text-center"
            >
              <motion.div
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="mb-4"
              >
                <Database className="w-16 h-16 mx-auto text-gray-300" />
              </motion.div>
              <p className="text-gray-500 font-semibold text-lg">No equipment found</p>
              <p className="text-gray-400 text-sm mt-1">Try adjusting your search or filters</p>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Footer Stats */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="text-sm font-semibold text-gray-600 flex items-center gap-2"
      >
        <Database className="w-4 h-4 text-blue-600" />
        Showing {filteredEquipment.length} of {equipment.length} equipment items
      </motion.div>
    </motion.div>
  )
}
