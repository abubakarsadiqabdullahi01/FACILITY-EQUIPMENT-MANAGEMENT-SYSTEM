'use client'

import { useState, useEffect } from 'react'
import { Plus, AlertCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { FormInput as Input } from '@/components/form-input'
import { getMaintenanceList, scheduleMaintenance, completeMaintenance } from '@/app/actions/maintenance'
import { getEquipmentList } from '@/app/actions/equipment'

export default function MaintenanceList() {
  const [maintenanceList, setMaintenanceList] = useState<any[]>([])
  const [equipmentList, setEquipmentList] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({
    equipmentId: '',
    maintenanceType: 'Preventive',
    scheduledDate: '',
    description: '',
    nextMaintenanceDate: '',
  })

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      setLoading(true)
      const [maintenance, equipment] = await Promise.all([
        getMaintenanceList(),
        getEquipmentList(),
      ])
      setMaintenanceList(maintenance)
      setEquipmentList(equipment)
    } catch (error) {
      console.error('[v0] Error loading maintenance data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await scheduleMaintenance({
        equipmentId: parseInt(formData.equipmentId),
        maintenanceType: formData.maintenanceType,
        scheduledDate: formData.scheduledDate,
        description: formData.description,
        nextMaintenanceDate: formData.nextMaintenanceDate,
      })
      setFormData({
        equipmentId: '',
        maintenanceType: 'Preventive',
        scheduledDate: '',
        description: '',
        nextMaintenanceDate: '',
      })
      setShowForm(false)
      await loadData()
    } catch (error) {
      console.error('[v0] Error scheduling maintenance:', error)
    }
  }

  if (loading) {
    return <div className="text-center py-12">Loading maintenance records...</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Maintenance Schedules</h2>
          <p className="text-muted-foreground mt-1">Track and manage equipment maintenance</p>
        </div>
        <Button onClick={() => setShowForm(true)} className="gap-2">
          <Plus size={20} />
          Schedule Maintenance
        </Button>
      </div>

      {showForm && (
        <div className="bg-card rounded-lg shadow p-6 border border-border">
          <h3 className="text-lg font-semibold mb-4">Schedule Maintenance</h3>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium block mb-1">Equipment</label>
              <select
                value={formData.equipmentId}
                onChange={(e) => setFormData({ ...formData, equipmentId: e.target.value })}
                required
                className="w-full px-3 py-2 border border-border rounded-lg"
              >
                <option value="">Select Equipment</option>
                {equipmentList.map((eq) => (
                  <option key={eq.id} value={eq.id}>
                    {eq.name} - {eq.assetTag}
                  </option>
                ))}
              </select>
            </div>
            <Input
              label="Maintenance Type"
              value={formData.maintenanceType}
              onChange={(e) => setFormData({ ...formData, maintenanceType: e.target.value })}
              required
            />
            <Input
              label="Scheduled Date"
              type="date"
              value={formData.scheduledDate}
              onChange={(e) => setFormData({ ...formData, scheduledDate: e.target.value })}
              required
            />
            <Input
              label="Next Maintenance Date"
              type="date"
              value={formData.nextMaintenanceDate}
              onChange={(e) => setFormData({ ...formData, nextMaintenanceDate: e.target.value })}
            />
            <div className="md:col-span-2">
              <Input
                label="Description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              />
            </div>
            <div className="md:col-span-2 flex gap-2">
              <Button type="submit" className="flex-1">
                Schedule
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowForm(false)}
                className="flex-1"
              >
                Cancel
              </Button>
            </div>
          </form>
        </div>
      )}

      {maintenanceList.length === 0 ? (
        <div className="bg-card rounded-lg shadow p-12 text-center border border-border">
          <AlertCircle className="mx-auto mb-4 text-muted-foreground" size={48} />
          <p className="text-muted-foreground text-lg">No maintenance records yet</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {maintenanceList.map((item) => (
            <div key={item.id} className="bg-card rounded-lg shadow p-4 border border-border">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <h3 className="font-semibold text-foreground">{item.maintenanceType}</h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-2 text-sm text-muted-foreground">
                    <div>
                      <span className="font-medium">Status:</span>{' '}
                      <span
                        className={`px-2 py-1 rounded text-xs ${
                          item.status === 'Completed'
                            ? 'bg-green-100 text-green-800'
                            : 'bg-yellow-100 text-yellow-800'
                        }`}
                      >
                        {item.status}
                      </span>
                    </div>
                    <div>
                      <span className="font-medium">Scheduled:</span>{' '}
                      {new Date(item.scheduledDate).toLocaleDateString()}
                    </div>
                    <div>
                      <span className="font-medium">Completed:</span>{' '}
                      {item.completedDate ? new Date(item.completedDate).toLocaleDateString() : 'Pending'}
                    </div>
                    {item.cost && (
                      <div>
                        <span className="font-medium">Cost:</span> ${item.cost}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
