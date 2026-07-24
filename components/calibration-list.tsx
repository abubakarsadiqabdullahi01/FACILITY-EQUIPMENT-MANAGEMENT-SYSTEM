'use client'

import { useState, useEffect } from 'react'
import { Plus, AlertCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { FormInput as Input } from '@/components/form-input'
import { addCalibration, getCalibrationHistory } from '@/app/actions/calibration'
import { getEquipmentList } from '@/app/actions/equipment'

export default function CalibrationList() {
  const [calibrationList, setCalibrationList] = useState<any[]>([])
  const [equipmentList, setEquipmentList] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({
    equipmentId: '',
    calibrationDate: '',
    nextDueDate: '',
    calibrationCertificate: '',
    certifyingAuthority: '',
    notes: '',
  })

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      setLoading(true)
      const equipment = await getEquipmentList()
      setEquipmentList(equipment)
      if (equipment.length > 0) {
        const calibration = await getCalibrationHistory(equipment[0].id)
        setCalibrationList(calibration)
      }
    } catch (error) {
      console.error('[v0] Error loading calibration data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await addCalibration({
        equipmentId: parseInt(formData.equipmentId),
        calibrationDate: formData.calibrationDate,
        nextDueDate: formData.nextDueDate,
        calibrationCertificate: formData.calibrationCertificate,
        certifyingAuthority: formData.certifyingAuthority,
        notes: formData.notes,
      })
      setFormData({
        equipmentId: '',
        calibrationDate: '',
        nextDueDate: '',
        calibrationCertificate: '',
        certifyingAuthority: '',
        notes: '',
      })
      setShowForm(false)
      await loadData()
    } catch (error) {
      console.error('[v0] Error adding calibration:', error)
    }
  }

  if (loading) {
    return <div className="text-center py-12">Loading calibration records...</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Calibration Management</h2>
          <p className="text-muted-foreground mt-1">Track equipment calibration and compliance</p>
        </div>
        <Button onClick={() => setShowForm(true)} className="gap-2">
          <Plus size={20} />
          Add Calibration
        </Button>
      </div>

      {showForm && (
        <div className="bg-card rounded-lg shadow p-6 border border-border">
          <h3 className="text-lg font-semibold mb-4">New Calibration Record</h3>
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
                    {eq.name}
                  </option>
                ))}
              </select>
            </div>
            <Input
              label="Calibration Date"
              type="date"
              value={formData.calibrationDate}
              onChange={(e) => setFormData({ ...formData, calibrationDate: e.target.value })}
              required
            />
            <Input
              label="Next Due Date"
              type="date"
              value={formData.nextDueDate}
              onChange={(e) => setFormData({ ...formData, nextDueDate: e.target.value })}
              required
            />
            <Input
              label="Certifying Authority"
              value={formData.certifyingAuthority}
              onChange={(e) => setFormData({ ...formData, certifyingAuthority: e.target.value })}
            />
            <Input
              label="Certificate Number"
              value={formData.calibrationCertificate}
              onChange={(e) => setFormData({ ...formData, calibrationCertificate: e.target.value })}
            />
            <div className="md:col-span-2">
              <Input
                label="Notes"
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              />
            </div>
            <div className="md:col-span-2 flex gap-2">
              <Button type="submit" className="flex-1">
                Add Calibration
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

      {calibrationList.length === 0 ? (
        <div className="bg-card rounded-lg shadow p-12 text-center border border-border">
          <AlertCircle className="mx-auto mb-4 text-muted-foreground" size={48} />
          <p className="text-muted-foreground text-lg">No calibration records yet</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {calibrationList.map((item) => (
            <div key={item.id} className="bg-card rounded-lg shadow p-4 border border-border">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <h3 className="font-semibold text-foreground">Calibration Record</h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-2 text-sm text-muted-foreground">
                    <div>
                      <span className="font-medium">Date:</span>{' '}
                      {new Date(item.calibrationDate).toLocaleDateString()}
                    </div>
                    <div>
                      <span className="font-medium">Due:</span>{' '}
                      {new Date(item.nextDueDate).toLocaleDateString()}
                    </div>
                    <div>
                      <span className="font-medium">Authority:</span> {item.certifyingAuthority || 'N/A'}
                    </div>
                    <div>
                      <span className="font-medium">Status:</span>{' '}
                      <span className="px-2 py-1 rounded text-xs bg-blue-100 text-blue-800">
                        {item.status}
                      </span>
                    </div>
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
