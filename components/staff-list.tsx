'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { FormInput as Input } from '@/components/form-input'
import {
  addStaffMember,
  getStaffList,
  updateStaffMember,
  deleteStaffMember,
  searchStaff,
} from '@/app/actions/staff'

export interface StaffMember {
  id: number
  userId: string
  staffId: string
  name: string
  email: string
  department: string
  role: string
  phone?: string
  status: string
  createdAt: Date
  updatedAt: Date
}

const ROLES = ['Admin', 'Manager', 'Technician', 'Operator', 'Viewer']
const DEPARTMENTS = ['Cardiology', 'Radiology', 'Laboratory', 'ICU', 'Surgery', 'Emergency', 'General']

export function StaffList() {
  const [staff, setStaff] = useState<StaffMember[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [formData, setFormData] = useState({
    staffId: '',
    name: '',
    email: '',
    department: 'General',
    role: 'Operator',
    phone: '',
  })

  useEffect(() => {
    fetchStaff()
  }, [])

  async function fetchStaff() {
    try {
      setLoading(true)
      const data = await getStaffList()
      setStaff(data as StaffMember[])
    } catch (error) {
      console.error('Failed to fetch staff:', error)
    } finally {
      setLoading(false)
    }
  }

  async function handleSearch() {
    if (!searchQuery.trim()) {
      fetchStaff()
      return
    }
    try {
      const results = await searchStaff(searchQuery)
      setStaff(results as StaffMember[])
    } catch (error) {
      console.error('Search failed:', error)
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    try {
      if (editingId) {
        await updateStaffMember(editingId, formData)
      } else {
        await addStaffMember(formData)
      }
      setFormData({
        staffId: '',
        name: '',
        email: '',
        department: 'General',
        role: 'Operator',
        phone: '',
      })
      setEditingId(null)
      setShowForm(false)
      fetchStaff()
    } catch (error) {
      console.error('Failed to save staff:', error)
    }
  }

  async function handleDelete(id: number) {
    if (confirm('Are you sure you want to delete this staff member?')) {
      try {
        await deleteStaffMember(id)
        fetchStaff()
      } catch (error) {
        console.error('Failed to delete staff:', error)
      }
    }
  }

  function handleEdit(member: StaffMember) {
    setFormData({
      staffId: member.staffId,
      name: member.name,
      email: member.email,
      department: member.department,
      role: member.role,
      phone: member.phone || '',
    })
    setEditingId(member.id)
    setShowForm(true)
  }

  if (loading) {
    return <div className="p-6 text-center text-muted-foreground">Loading staff...</div>
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-foreground">Staff Management</h2>
        <Button onClick={() => setShowForm(!showForm)} className="bg-blue-600 hover:bg-blue-700">
          {showForm ? 'Cancel' : 'Add Staff Member'}
        </Button>
      </div>

      {/* Search Bar */}
      <div className="flex gap-2 mb-6">
        <Input
          label="Search by name"
          placeholder="Enter staff name..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onKeyPress={(e) => {
            if (e.key === 'Enter') handleSearch()
          }}
        />
        <Button onClick={handleSearch} className="bg-secondary text-secondary-foreground hover:bg-secondary/80 mt-6">
          Search
        </Button>
        {searchQuery && (
          <Button
            onClick={() => {
              setSearchQuery('')
              fetchStaff()
            }}
            className="bg-muted text-foreground hover:bg-muted/80 mt-6"
          >
            Clear
          </Button>
        )}
      </div>

      {/* Add/Edit Form */}
      {showForm && (
        <form onSubmit={handleSubmit} className="bg-card border border-border rounded-lg p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <Input
              label="Staff ID"
              placeholder="E.g., ST001"
              value={formData.staffId}
              onChange={(e) => setFormData({ ...formData, staffId: e.target.value })}
              required
            />
            <Input
              label="Full Name"
              placeholder="Enter full name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />
            <Input
              label="Email"
              type="email"
              placeholder="staff@example.com"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              required
            />
            <Input
              label="Phone"
              placeholder="+1 (555) 123-4567"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Department</label>
              <select
                value={formData.department}
                onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {DEPARTMENTS.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Role</label>
              <select
                value={formData.role}
                onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {ROLES.map((role) => (
                  <option key={role} value={role}>
                    {role}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex gap-2">
            <Button type="submit" className="bg-green-600 hover:bg-green-700">
              {editingId ? 'Update Staff Member' : 'Add Staff Member'}
            </Button>
            <Button
              type="button"
              onClick={() => {
                setShowForm(false)
                setEditingId(null)
                setFormData({
                  staffId: '',
                  name: '',
                  email: '',
                  department: 'General',
                  role: 'Operator',
                  phone: '',
                })
              }}
              className="bg-muted text-foreground hover:bg-muted/80"
            >
              Cancel
            </Button>
          </div>
        </form>
      )}

      {/* Staff Table */}
      <div className="bg-card border border-border rounded-lg overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-muted border-b border-border">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-foreground uppercase">Staff ID</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-foreground uppercase">Name</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-foreground uppercase">Email</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-foreground uppercase">Department</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-foreground uppercase">Role</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-foreground uppercase">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-foreground uppercase">Actions</th>
              </tr>
            </thead>
            <tbody>
              {staff.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-8 text-center text-muted-foreground">
                    No staff members found
                  </td>
                </tr>
              ) : (
                staff.map((member) => (
                  <tr key={member.id} className="border-b border-border hover:bg-muted">
                    <td className="px-6 py-4 text-sm font-medium text-foreground">{member.staffId}</td>
                    <td className="px-6 py-4 text-sm text-foreground">{member.name}</td>
                    <td className="px-6 py-4 text-sm text-foreground">{member.email}</td>
                    <td className="px-6 py-4 text-sm text-foreground">{member.department}</td>
                    <td className="px-6 py-4 text-sm">
                      <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs font-medium">
                        {member.role}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <span
                        className={`px-2 py-1 rounded text-xs font-medium ${
                          member.status === 'Active'
                            ? 'bg-green-100 text-green-800'
                            : 'bg-muted text-foreground'
                        }`}
                      >
                        {member.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm space-x-2">
                      <Button
                        onClick={() => handleEdit(member)}
                        className="bg-yellow-600 hover:bg-yellow-700 px-3 py-1 text-xs"
                      >
                        Edit
                      </Button>
                      <Button
                        onClick={() => handleDelete(member.id)}
                        className="bg-red-600 hover:bg-red-700 px-3 py-1 text-xs"
                      >
                        Delete
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
