'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { exportToExcel, exportToPDF, generateComplianceReport, triggerDownload } from '@/lib/export-service'

export function Reports() {
  const [loading, setLoading] = useState<string | null>(null)

  async function handleExport(type: 'equipment' | 'maintenance' | 'repair' | 'calibration' | 'spareparts', format: 'excel' | 'pdf') {
    try {
      setLoading(`${type}-${format}`)

      // Simulate demo data for export
      const mockData = {
        title: `${type.charAt(0).toUpperCase() + type.slice(1)} Report`,
        headers: ['ID', 'Name', 'Status', 'Date', 'Details'],
        rows: [
          ['1', 'Equipment A', 'Active', '2024-01-15', 'Operational'],
          ['2', 'Equipment B', 'Maintenance', '2024-01-16', 'In Progress'],
          ['3', 'Equipment C', 'Active', '2024-01-17', 'Operational'],
        ],
        generatedDate: new Date(),
      }

      const filename = `${type}_${new Date().toISOString().split('T')[0]}.${format === 'excel' ? 'xlsx' : 'pdf'}`

      if (format === 'excel') {
        const blob = await exportToExcel(mockData, filename)
        triggerDownload(blob, filename)
      } else {
        const blob = await exportToPDF(mockData, filename)
        triggerDownload(blob, filename)
      }
    } catch (error) {
      console.error('Export failed:', error)
      alert('Failed to export. Please try again.')
    } finally {
      setLoading(null)
    }
  }

  async function handleComplianceReport() {
    try {
      setLoading('compliance')
      const mockData = {
        equipmentCount: 24,
        calibratedCount: 22,
        calibrationRate: 92,
        maintenanceCompliance: 94,
        repairsResolved: 30,
        averageDowntime: 4.5,
      }
      const blob = await generateComplianceReport(mockData, 'compliance_report.pdf')
      triggerDownload(blob, `compliance_report_${new Date().toISOString().split('T')[0]}.pdf`)
    } catch (error) {
      console.error('Compliance report failed:', error)
      alert('Failed to generate compliance report. Please try again.')
    } finally {
      setLoading(null)
    }
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-foreground mb-6">Reports & Exports</h2>
      </div>

      {/* Compliance Report */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg border border-blue-200 p-6">
        <h3 className="text-lg font-semibold text-foreground mb-2">Compliance Report</h3>
        <p className="text-muted-foreground mb-4">Generate a comprehensive compliance and audit report for regulatory purposes.</p>
        <Button
          onClick={handleComplianceReport}
          disabled={loading === 'compliance'}
          className="bg-blue-600 hover:bg-blue-700"
        >
          {loading === 'compliance' ? 'Generating...' : 'Generate Compliance Report (PDF)'}
        </Button>
      </div>

      {/* Equipment Registry */}
      <div className="bg-card rounded-lg border border-border p-6">
        <h3 className="text-lg font-semibold text-foreground mb-4">Equipment Registry</h3>
        <div className="flex gap-3 flex-wrap">
          <Button
            onClick={() => handleExport('equipment', 'excel')}
            disabled={loading === 'equipment-excel'}
            className="bg-green-600 hover:bg-green-700"
          >
            {loading === 'equipment-excel' ? 'Exporting...' : 'Export to Excel'}
          </Button>
          <Button
            onClick={() => handleExport('equipment', 'pdf')}
            disabled={loading === 'equipment-pdf'}
            className="bg-red-600 hover:bg-red-700"
          >
            {loading === 'equipment-pdf' ? 'Exporting...' : 'Export to PDF'}
          </Button>
        </div>
      </div>

      {/* Maintenance Schedule */}
      <div className="bg-card rounded-lg border border-border p-6">
        <h3 className="text-lg font-semibold text-foreground mb-4">Maintenance Schedule</h3>
        <div className="flex gap-3 flex-wrap">
          <Button
            onClick={() => handleExport('maintenance', 'excel')}
            disabled={loading === 'maintenance-excel'}
            className="bg-green-600 hover:bg-green-700"
          >
            {loading === 'maintenance-excel' ? 'Exporting...' : 'Export to Excel'}
          </Button>
          <Button
            onClick={() => handleExport('maintenance', 'pdf')}
            disabled={loading === 'maintenance-pdf'}
            className="bg-red-600 hover:bg-red-700"
          >
            {loading === 'maintenance-pdf' ? 'Exporting...' : 'Export to PDF'}
          </Button>
        </div>
      </div>

      {/* Repair History */}
      <div className="bg-card rounded-lg border border-border p-6">
        <h3 className="text-lg font-semibold text-foreground mb-4">Repair History</h3>
        <div className="flex gap-3 flex-wrap">
          <Button
            onClick={() => handleExport('repair', 'excel')}
            disabled={loading === 'repair-excel'}
            className="bg-green-600 hover:bg-green-700"
          >
            {loading === 'repair-excel' ? 'Exporting...' : 'Export to Excel'}
          </Button>
          <Button
            onClick={() => handleExport('repair', 'pdf')}
            disabled={loading === 'repair-pdf'}
            className="bg-red-600 hover:bg-red-700"
          >
            {loading === 'repair-pdf' ? 'Exporting...' : 'Export to PDF'}
          </Button>
        </div>
      </div>

      {/* Calibration Records */}
      <div className="bg-card rounded-lg border border-border p-6">
        <h3 className="text-lg font-semibold text-foreground mb-4">Calibration Records</h3>
        <div className="flex gap-3 flex-wrap">
          <Button
            onClick={() => handleExport('calibration', 'excel')}
            disabled={loading === 'calibration-excel'}
            className="bg-green-600 hover:bg-green-700"
          >
            {loading === 'calibration-excel' ? 'Exporting...' : 'Export to Excel'}
          </Button>
          <Button
            onClick={() => handleExport('calibration', 'pdf')}
            disabled={loading === 'calibration-pdf'}
            className="bg-red-600 hover:bg-red-700"
          >
            {loading === 'calibration-pdf' ? 'Exporting...' : 'Export to PDF'}
          </Button>
        </div>
      </div>

      {/* Spare Parts Inventory */}
      <div className="bg-card rounded-lg border border-border p-6">
        <h3 className="text-lg font-semibold text-foreground mb-4">Spare Parts Inventory</h3>
        <div className="flex gap-3 flex-wrap">
          <Button
            onClick={() => handleExport('spareparts', 'excel')}
            disabled={loading === 'spareparts-excel'}
            className="bg-green-600 hover:bg-green-700"
          >
            {loading === 'spareparts-excel' ? 'Exporting...' : 'Export to Excel'}
          </Button>
          <Button
            onClick={() => handleExport('spareparts', 'pdf')}
            disabled={loading === 'spareparts-pdf'}
            className="bg-red-600 hover:bg-red-700"
          >
            {loading === 'spareparts-pdf' ? 'Exporting...' : 'Export to PDF'}
          </Button>
        </div>
      </div>
    </div>
  )
}
