'use client'

import { useState, useEffect } from 'react'
import { Plus, Edit2, Trash2, AlertCircle, Search } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { FormInput as Input } from '@/components/form-input'
import {
  getEquipmentList,
  addEquipment,
  deleteEquipment,
  updateEquipment,
} from '@/app/actions/equipment'

const EMPTY_FORM = {
  name: '',
  assetTag: '',
  category: '',
  serialNumber: '',
  manufacturer: '',
  model: '',
  dateAcquired: '',
  purchaseCost: '',
  location: '',
  warrantyExpiryDate: '',
  description: '',
}

function statusClass(status: string) {
  switch (status) {
    case 'functional':
      return 'bg-green-500/15 text-green-700 dark:text-green-400'
    case 'faulty':
      return 'bg-red-500/15 text-red-700 dark:text-red-400'
    case 'under_repair':
      return 'bg-amber-500/15 text-amber-700 dark:text-amber-400'
    case 'decommissioned':
      return 'bg-muted text-muted-foreground'
    default:
      return 'bg-muted text-muted-foreground'
  }
}

const STATUS_LABELS: Record<string, string> = {
  functional: 'Functional',
  faulty: 'Faulty',
  under_repair: 'Under Repair',
  decommissioned: 'Decommissioned',
}

function toDateInput(value: unknown): string {
  if (!value) return ''
  const d = new Date(value as string)
  return isNaN(d.getTime()) ? '' : d.toISOString().slice(0, 10)
}

export default function EquipmentList() {
  const [equipmentList, setEquipmentList] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [search, setSearch] = useState('')
  const [formData, setFormData] = useState({ ...EMPTY_FORM })

  useEffect(() => {
    loadEquipment()
  }, [])

  const loadEquipment = async () => {
    try {
      setLoading(true)
      const data = await getEquipmentList()
      setEquipmentList(data)
    } catch (error) {
      console.error('[v0] Error loading equipment:', error)
    } finally {
      setLoading(false)
    }
  }

  const resetForm = () => {
    setFormData({ ...EMPTY_FORM })
    setEditingId(null)
    setShowForm(false)
  }

  const startEdit = (item: any) => {
    setFormData({
      name: item.name ?? '',
      assetTag: item.assetTag ?? '',
      category: item.category ?? '',
      serialNumber: item.serialNumber ?? '',
      manufacturer: item.manufacturer ?? '',
      model: item.model ?? '',
      dateAcquired: toDateInput(item.dateAcquired),
      purchaseCost: item.purchaseCost != null ? String(item.purchaseCost) : '',
      location: item.location ?? '',
      warrantyExpiryDate: toDateInput(item.warrantyExpiryDate),
      description: item.description ?? '',
    })
    setEditingId(item.id)
    setShowForm(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      setSaving(true)
      if (editingId) {
        await updateEquipment(editingId, {
          ...formData,
          dateAcquired: new Date(formData.dateAcquired),
          purchaseCost: formData.purchaseCost ? formData.purchaseCost : null,
          warrantyExpiryDate: formData.warrantyExpiryDate
            ? new Date(formData.warrantyExpiryDate)
            : null,
        } as any)
      } else {
        await addEquipment(formData)
      }
      resetForm()
      await loadEquipment()
    } catch (error) {
      console.error('[v0] Error saving equipment:', error)
      alert('Could not save equipment. Please check the fields and try again.')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this equipment?')) return
    try {
      await deleteEquipment(id)
      await loadEquipment()
    } catch (error) {
      console.error('[v0] Error deleting equipment:', error)
    }
  }

  const filtered = equipmentList.filter((item) => {
    const q = search.toLowerCase().trim()
    if (!q) return true
    return [item.name, item.assetTag, item.serialNumber, item.category, item.location]
      .filter(Boolean)
      .some((f: string) => f.toLowerCase().includes(q))
  })

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search equipment…"
            className="w-full rounded-lg border border-border bg-background py-2 pl-9 pr-3 text-sm text-foreground outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/40"
          />
        </div>
        <Button
          size="lg"
          onClick={() => (showForm ? resetForm() : setShowForm(true))}
          className="gap-2 self-start sm:self-auto"
        >
          <Plus size={18} />
          {showForm ? 'Close' : 'Add Equipment'}
        </Button>
      </div>

      {/* Form */}
      {showForm && (
        <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
          <h3 className="mb-4 text-lg font-semibold text-foreground">
            {editingId ? 'Edit Equipment' : 'New Equipment'}
          </h3>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Input label="Equipment Name" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} required />
            <Input label="Asset Tag" value={formData.assetTag} onChange={(e) => setFormData({ ...formData, assetTag: e.target.value })} required />
            <Input label="Category" value={formData.category} onChange={(e) => setFormData({ ...formData, category: e.target.value })} required />
            <Input label="Serial Number" value={formData.serialNumber} onChange={(e) => setFormData({ ...formData, serialNumber: e.target.value })} required />
            <Input label="Manufacturer" value={formData.manufacturer} onChange={(e) => setFormData({ ...formData, manufacturer: e.target.value })} required />
            <Input label="Model" value={formData.model} onChange={(e) => setFormData({ ...formData, model: e.target.value })} required />
            <Input label="Date Acquired" type="date" value={formData.dateAcquired} onChange={(e) => setFormData({ ...formData, dateAcquired: e.target.value })} required />
            <Input label="Purchase Cost" type="number" value={formData.purchaseCost} onChange={(e) => setFormData({ ...formData, purchaseCost: e.target.value })} />
            <Input label="Location" value={formData.location} onChange={(e) => setFormData({ ...formData, location: e.target.value })} required />
            <Input label="Warranty Expiry Date" type="date" value={formData.warrantyExpiryDate} onChange={(e) => setFormData({ ...formData, warrantyExpiryDate: e.target.value })} />
            <div className="md:col-span-2">
              <Input label="Description" value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} />
            </div>
            <div className="flex gap-2 md:col-span-2">
              <Button type="submit" size="lg" className="flex-1" disabled={saving}>
                {saving ? 'Saving…' : editingId ? 'Update Equipment' : 'Add Equipment'}
              </Button>
              <Button type="button" size="lg" variant="outline" onClick={resetForm} className="flex-1">
                Cancel
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* List */}
      {loading ? (
        <div className="grid gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-24 animate-pulse rounded-xl border border-border bg-muted/40" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-xl border border-border bg-card p-12 text-center">
          <AlertCircle className="mx-auto mb-4 text-muted-foreground" size={48} />
          <p className="text-lg text-foreground">
            {equipmentList.length === 0 ? 'No equipment registered yet' : 'No equipment matches your search'}
          </p>
          <p className="text-muted-foreground">
            {equipmentList.length === 0 ? 'Add your first equipment to get started' : 'Try a different search term'}
          </p>
        </div>
      ) : (
        <div className="grid gap-4">
          {filtered.map((item) => (
            <div key={item.id} className="rounded-xl border border-border bg-card p-4 transition-shadow hover:shadow-md">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-foreground">{item.name}</h3>
                    <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${statusClass(item.status)}`}>
                      {STATUS_LABELS[item.status] ?? item.status}
                    </span>
                  </div>
                  <div className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1 text-sm text-muted-foreground md:grid-cols-4">
                    <div><span className="font-medium text-foreground/80">Asset Tag:</span> {item.assetTag}</div>
                    <div><span className="font-medium text-foreground/80">Serial:</span> {item.serialNumber}</div>
                    <div><span className="font-medium text-foreground/80">Category:</span> {item.category}</div>
                    <div><span className="font-medium text-foreground/80">Location:</span> {item.location}</div>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button size="icon-sm" variant="outline" onClick={() => startEdit(item)} aria-label="Edit">
                    <Edit2 size={16} />
                  </Button>
                  <Button size="icon-sm" variant="destructive" onClick={() => handleDelete(item.id)} aria-label="Delete">
                    <Trash2 size={16} />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
