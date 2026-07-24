'use client'

import { useState, useEffect } from 'react'
import { Plus, AlertCircle, AlertTriangle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { FormInput as Input } from '@/components/form-input'
import { addSparePart, getSparePartsList, getLowStockParts, updateSparePartQuantity } from '@/app/actions/spareparts'

export default function SparePartsList() {
  const [sparePartsList, setSparePartsList] = useState<any[]>([])
  const [lowStockParts, setLowStockParts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({
    partName: '',
    partCode: '',
    supplier: '',
    quantity: '0',
    reorderLevel: '5',
    unitCost: '',
    location: '',
    description: '',
  })

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      setLoading(true)
      const [parts, lowStock] = await Promise.all([getSparePartsList(), getLowStockParts()])
      setSparePartsList(parts)
      setLowStockParts(lowStock)
    } catch (error) {
      console.error('[v0] Error loading spare parts:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await addSparePart({
        partName: formData.partName,
        partCode: formData.partCode,
        supplier: formData.supplier,
        quantity: parseInt(formData.quantity),
        reorderLevel: parseInt(formData.reorderLevel),
        unitCost: formData.unitCost,
        location: formData.location,
        description: formData.description,
      })
      setFormData({
        partName: '',
        partCode: '',
        supplier: '',
        quantity: '0',
        reorderLevel: '5',
        unitCost: '',
        location: '',
        description: '',
      })
      setShowForm(false)
      await loadData()
    } catch (error) {
      console.error('[v0] Error adding spare part:', error)
    }
  }

  if (loading) {
    return <div className="text-center py-12">Loading spare parts...</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Spare Parts Inventory</h2>
          <p className="text-muted-foreground mt-1">Manage spare parts and inventory levels</p>
        </div>
        <Button onClick={() => setShowForm(true)} className="gap-2">
          <Plus size={20} />
          Add Spare Part
        </Button>
      </div>

      {/* Low Stock Alert */}
      {lowStockParts.length > 0 && (
        <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 rounded">
          <div className="flex gap-3">
            <AlertTriangle className="text-yellow-600" size={24} />
            <div>
              <h3 className="font-semibold text-yellow-800">Low Stock Alert</h3>
              <p className="text-yellow-700 text-sm">
                {lowStockParts.length} part(s) need reordering
              </p>
            </div>
          </div>
        </div>
      )}

      {showForm && (
        <div className="bg-card rounded-lg shadow p-6 border border-border">
          <h3 className="text-lg font-semibold mb-4">New Spare Part</h3>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Part Name"
              value={formData.partName}
              onChange={(e) => setFormData({ ...formData, partName: e.target.value })}
              required
            />
            <Input
              label="Part Code"
              value={formData.partCode}
              onChange={(e) => setFormData({ ...formData, partCode: e.target.value })}
              required
            />
            <Input
              label="Supplier"
              value={formData.supplier}
              onChange={(e) => setFormData({ ...formData, supplier: e.target.value })}
            />
            <Input
              label="Quantity"
              type="number"
              value={formData.quantity}
              onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
              required
            />
            <Input
              label="Reorder Level"
              type="number"
              value={formData.reorderLevel}
              onChange={(e) => setFormData({ ...formData, reorderLevel: e.target.value })}
              required
            />
            <Input
              label="Unit Cost"
              type="number"
              value={formData.unitCost}
              onChange={(e) => setFormData({ ...formData, unitCost: e.target.value })}
            />
            <Input
              label="Location"
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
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
                Add Part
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

      {sparePartsList.length === 0 ? (
        <div className="bg-card rounded-lg shadow p-12 text-center border border-border">
          <AlertCircle className="mx-auto mb-4 text-muted-foreground" size={48} />
          <p className="text-muted-foreground text-lg">No spare parts registered yet</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {sparePartsList.map((item) => (
            <div key={item.id} className="bg-card rounded-lg shadow p-4 border border-border">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <h3 className="font-semibold text-foreground">{item.partName}</h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-2 text-sm text-muted-foreground">
                    <div>
                      <span className="font-medium">Code:</span> {item.partCode}
                    </div>
                    <div>
                      <span className="font-medium">Quantity:</span> {item.quantity}
                    </div>
                    <div>
                      <span className="font-medium">Reorder Level:</span> {item.reorderLevel}
                    </div>
                    <div>
                      <span className="font-medium">Unit Cost:</span> ${item.unitCost || 'N/A'}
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
