'use client'

import { useState, useEffect } from 'react'
import { Plus, AlertCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { FormInput as Input } from '@/components/form-input'
import { reportRepair, getRepairHistory, resolveRepair } from '@/app/actions/repair'
import { getEquipmentList } from '@/app/actions/equipment'

export default function RepairList() {
  const [repairList, setRepairList] = useState<any[]>([])
  const [equipmentList, setEquipmentList] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [resolvingId, setResolvingId] = useState<number | null>(null)
  const [formData, setFormData] = useState({
    equipmentId: '',
    issueDescription: '',
    reportDate: new Date().toISOString().split('T')[0],
  })
  const [resolveData, setResolveData] = useState({
    resolutionDescription: '',
    resolutionDate: new Date().toISOString().split('T')[0],
    downtime_hours: '',
    repairCost: '',
    approvedBy: '',
  })

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      setLoading(true)
      const [repairs, equipment] = await Promise.all([getRepairHistory(), getEquipmentList()])
      setRepairList(repairs)
      setEquipmentList(equipment)
    } catch (error) {
      console.error('[v0] Error loading repair data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await reportRepair({
        equipmentId: parseInt(formData.equipmentId),
        issueDescription: formData.issueDescription,
        reportDate: formData.reportDate,
      })
      setFormData({
        equipmentId: '',
        issueDescription: '',
        reportDate: new Date().toISOString().split('T')[0],
      })
      setShowForm(false)
      await loadData()
    } catch (error) {
      console.error('[v0] Error reporting repair:', error)
    }
  }

  const handleResolve = async (id: number) => {
    try {
      await resolveRepair(id, resolveData)
      setResolvingId(null)
      setResolveData({
        resolutionDescription: '',
        resolutionDate: new Date().toISOString().split('T')[0],
        downtime_hours: '',
        repairCost: '',
        approvedBy: '',
      })
      await loadData()
    } catch (error) {
      console.error('[v0] Error resolving repair:', error)
    }
  }

  if (loading) {
    return <div className="text-center py-12">Loading repair records...</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Repair Tracking</h2>
          <p className="text-muted-foreground mt-1">Report and manage equipment repairs</p>
        </div>
        <Button onClick={() => setShowForm(true)} className="gap-2">
          <Plus size={20} />
          Report Repair
        </Button>
      </div>

      {showForm && (
        <div className="bg-card rounded-lg shadow p-6 border border-border">
          <h3 className="text-lg font-semibold mb-4">Report New Repair</h3>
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
              label="Report Date"
              type="date"
              value={formData.reportDate}
              onChange={(e) => setFormData({ ...formData, reportDate: e.target.value })}
              required
            />
            <div className="md:col-span-2">
              <Input
                label="Issue Description"
                value={formData.issueDescription}
                onChange={(e) => setFormData({ ...formData, issueDescription: e.target.value })}
                required
              />
            </div>
            <div className="md:col-span-2 flex gap-2">
              <Button type="submit" className="flex-1">
                Report Repair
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

      {repairList.length === 0 ? (
        <div className="bg-card rounded-lg shadow p-12 text-center border border-border">
          <AlertCircle className="mx-auto mb-4 text-muted-foreground" size={48} />
          <p className="text-muted-foreground text-lg">No repair records yet</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {repairList.map((item) => (
            <div key={item.id} className="bg-card rounded-lg shadow p-4 border border-border">
              <div className="flex justify-between items-start mb-3">
                <div className="flex-1">
                  <h3 className="font-semibold text-foreground">Repair Report</h3>
                  <p className="text-muted-foreground text-sm mt-1">{item.issueDescription}</p>
                </div>
                <span
                  className={`px-3 py-1 rounded text-xs font-semibold ${
                    item.repairStatus === 'Resolved'
                      ? 'bg-green-100 text-green-800'
                      : item.repairStatus === 'Reported'
                        ? 'bg-red-100 text-red-800'
                        : 'bg-yellow-100 text-yellow-800'
                  }`}
                >
                  {item.repairStatus}
                </span>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-2 text-sm text-muted-foreground">
                <div>
                  <span className="font-medium">Reported:</span>{' '}
                  {new Date(item.reportDate).toLocaleDateString()}
                </div>
                {item.downtime_hours && (
                  <div>
                    <span className="font-medium">Downtime:</span> {item.downtime_hours}h
                  </div>
                )}
                {item.repairCost && (
                  <div>
                    <span className="font-medium">Cost:</span> ${item.repairCost}
                  </div>
                )}
              </div>
              {item.repairStatus === 'Reported' && (
                <Button
                  size="sm"
                  onClick={() => setResolvingId(item.id)}
                  className="mt-3"
                >
                  Resolve Repair
                </Button>
              )}

              {resolvingId === item.id && (
                <div className="mt-4 p-4 bg-muted rounded border border-border">
                  <h4 className="font-semibold mb-3">Resolve Repair</h4>
                  <div className="space-y-3">
                    <Input
                      label="Resolution Description"
                      value={resolveData.resolutionDescription}
                      onChange={(e) =>
                        setResolveData({ ...resolveData, resolutionDescription: e.target.value })
                      }
                      required
                    />
                    <Input
                      label="Resolution Date"
                      type="date"
                      value={resolveData.resolutionDate}
                      onChange={(e) =>
                        setResolveData({ ...resolveData, resolutionDate: e.target.value })
                      }
                      required
                    />
                    <Input
                      label="Downtime (hours)"
                      type="number"
                      value={resolveData.downtime_hours}
                      onChange={(e) =>
                        setResolveData({ ...resolveData, downtime_hours: e.target.value })
                      }
                    />
                    <Input
                      label="Repair Cost"
                      type="number"
                      value={resolveData.repairCost}
                      onChange={(e) =>
                        setResolveData({ ...resolveData, repairCost: e.target.value })
                      }
                    />
                    <div className="flex gap-2">
                      <Button
                        onClick={() => handleResolve(item.id)}
                        className="flex-1"
                      >
                        Confirm Resolution
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => setResolvingId(null)}
                        className="flex-1"
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
