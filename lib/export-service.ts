import { jsPDF } from 'jspdf'
import * as XLSX from 'xlsx'
import html2canvas from 'html2canvas'

export interface ExportData {
  title: string
  headers: string[]
  rows: (string | number)[][]
  generatedDate?: Date
}

export async function exportToExcel(data: ExportData, filename: string): Promise<Blob> {
  const workbook = XLSX.utils.book_new()
  const worksheet = XLSX.utils.aoa_to_sheet([data.headers, ...data.rows])

  // Set column widths
  const colWidths = data.headers.map((header) => ({
    wch: Math.max(header.length, 12),
  }))
  worksheet['!cols'] = colWidths

  XLSX.utils.book_append_sheet(workbook, worksheet, 'Data')

  const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' })
  return new Blob([excelBuffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  })
}

export async function exportToPDF(data: ExportData, filename: string): Promise<Blob> {
  const doc = new jsPDF()
  const pageWidth = doc.internal.pageSize.getWidth()
  const pageHeight = doc.internal.pageSize.getHeight()
  const margin = 10

  // Header
  doc.setFontSize(18)
  doc.text(data.title, margin, margin + 10)

  // Generated date
  doc.setFontSize(10)
  doc.setTextColor(120)
  const dateStr = data.generatedDate ? new Date(data.generatedDate).toLocaleString() : new Date().toLocaleString()
  doc.text(`Generated: ${dateStr}`, margin, margin + 20)

  doc.setTextColor(0)

  // Table
  const startY = margin + 30
  const tableHeight = 7
  const rowHeight = 6

  // Headers
  doc.setFontSize(11)
  doc.setFont(undefined, 'bold')
  let currentY = startY

  const colWidth = (pageWidth - margin * 2) / data.headers.length

  data.headers.forEach((header, idx) => {
    doc.text(header, margin + idx * colWidth + 2, currentY)
  })

  // Rows
  doc.setFont(undefined, 'normal')
  doc.setFontSize(9)
  currentY += rowHeight

  data.rows.forEach((row, rowIdx) => {
    // Page break if needed
    if (currentY + rowHeight > pageHeight - margin) {
      doc.addPage()
      currentY = margin + 10

      // Repeat headers on new page
      doc.setFont(undefined, 'bold')
      doc.setFontSize(10)
      data.headers.forEach((header, idx) => {
        doc.text(header, margin + idx * colWidth + 2, currentY)
      })
      doc.setFont(undefined, 'normal')
      doc.setFontSize(9)
      currentY += rowHeight
    }

    row.forEach((cell, cellIdx) => {
      doc.text(String(cell).substring(0, 30), margin + cellIdx * colWidth + 2, currentY)
    })

    currentY += rowHeight
  })

  return doc.output('blob')
}

export async function exportDashboardPDF(
  title: string,
  htmlContent: string,
  filename: string
): Promise<Blob> {
  // Create a temporary container for the HTML
  const container = document.createElement('div')
  container.innerHTML = htmlContent
  container.style.position = 'absolute'
  container.style.left = '-9999px'
  container.style.backgroundColor = 'white'
  container.style.padding = '20px'
  document.body.appendChild(container)

  try {
    const canvas = await html2canvas(container, {
      backgroundColor: '#ffffff',
      scale: 2,
    })

    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
    })

    const imgData = canvas.toDataURL('image/png')
    const pageWidth = doc.internal.pageSize.getWidth()
    const pageHeight = doc.internal.pageSize.getHeight()

    const imgWidth = pageWidth - 20
    const imgHeight = (canvas.height * imgWidth) / canvas.width

    let heightLeft = imgHeight
    let position = 10

    doc.text(title, 10, 10)
    position = 20

    while (heightLeft >= 0) {
      if (position + heightLeft > pageHeight - 10) {
        doc.addPage()
        position = 10
      }

      doc.addImage(imgData, 'PNG', 10, position, imgWidth, imgHeight)
      heightLeft -= pageHeight - 30
      position = 10
    }

    return doc.output('blob')
  } finally {
    document.body.removeChild(container)
  }
}

export async function generateComplianceReport(
  complianceData: {
    equipmentCount: number
    calibratedCount: number
    calibrationRate: number
    maintenanceCompliance: number
    repairsResolved: number
    averageDowntime: number
  },
  filename: string
): Promise<Blob> {
  const doc = new jsPDF()
  const pageWidth = doc.internal.pageSize.getWidth()
  const margin = 15

  // Title
  doc.setFontSize(20)
  doc.setFont(undefined, 'bold')
  doc.text('Equipment Compliance Report', margin, 20)

  // Report info
  doc.setFontSize(10)
  doc.setFont(undefined, 'normal')
  doc.setTextColor(100)
  doc.text(`Generated: ${new Date().toLocaleString()}`, margin, 30)
  doc.setTextColor(0)

  // Summary section
  let y = 40
  doc.setFontSize(14)
  doc.setFont(undefined, 'bold')
  doc.text('Compliance Summary', margin, y)
  y += 10

  doc.setFontSize(11)
  doc.setFont(undefined, 'normal')

  const metrics = [
    [`Total Equipment:`, `${complianceData.equipmentCount}`],
    [`Calibrated Equipment:`, `${complianceData.calibratedCount}`],
    [`Calibration Rate:`, `${complianceData.calibrationRate}%`],
    [`Maintenance Compliance:`, `${complianceData.maintenanceCompliance}%`],
    [`Repairs Resolved:`, `${complianceData.repairsResolved}`],
    [`Average Downtime Hours:`, `${complianceData.averageDowntime.toFixed(2)}`],
  ]

  metrics.forEach(([label, value]) => {
    doc.text(`${label}`, margin, y)
    doc.text(`${value}`, pageWidth - margin - 40)
    y += 8
  })

  // Status summary
  y += 10
  doc.setFontSize(12)
  doc.setFont(undefined, 'bold')
  doc.text('Compliance Status', margin, y)
  y += 8

  doc.setFontSize(10)
  doc.setFont(undefined, 'normal')

  const overallCompliance = (complianceData.calibrationRate + complianceData.maintenanceCompliance) / 2
  const status = overallCompliance >= 90 ? 'COMPLIANT' : overallCompliance >= 70 ? 'AT RISK' : 'NON-COMPLIANT'
  const statusColor = overallCompliance >= 90 ? [34, 197, 94] : overallCompliance >= 70 ? [249, 115, 22] : [239, 68, 68]

  doc.setTextColor(...statusColor)
  doc.setFont(undefined, 'bold')
  doc.text(`Overall Status: ${status} (${overallCompliance.toFixed(1)}%)`, margin, y)

  return doc.output('blob')
}

export function triggerDownload(blob: Blob, filename: string) {
  if (typeof window === 'undefined') return

  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

export async function exportToCSV(data: ExportData, filename: string): Promise<Blob> {
  const csvContent = [
    data.headers.map(h => `"${h}"`).join(','),
    ...data.rows.map(row =>
      row.map(cell => {
        const cellStr = String(cell ?? '')
        return cellStr.includes(',') || cellStr.includes('"') ? `"${cellStr.replace(/"/g, '""')}"` : `"${cellStr}"`
      }).join(',')
    ),
  ].join('\n')

  return new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
}

export function triggerCSVDownload(blob: Blob, filename: string) {
  const link = document.createElement('a')
  const url = URL.createObjectURL(blob)
  link.setAttribute('href', url)
  link.setAttribute('download', filename)
  link.style.visibility = 'hidden'
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}
