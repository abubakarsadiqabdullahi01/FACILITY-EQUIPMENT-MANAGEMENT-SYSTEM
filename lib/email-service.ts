import nodemailer from 'nodemailer'

// In production, use actual SMTP credentials
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'localhost',
  port: parseInt(process.env.SMTP_PORT || '1025'),
  secure: process.env.SMTP_SECURE === 'true',
  auth: process.env.SMTP_USER ? {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASSWORD,
  } : undefined,
})

export interface NotificationEmail {
  to: string
  subject: string
  equipmentName?: string
  details?: string
  dueDate?: string
  actionRequired?: string
  type: 'calibration' | 'maintenance' | 'repair' | 'inventory' | 'alert'
}

export async function sendNotificationEmail(email: NotificationEmail) {
  try {
    const htmlContent = generateEmailHTML(email)
    
    await transporter.sendMail({
      from: process.env.SMTP_FROM || 'noreply@fems.healthcare',
      to: email.to,
      subject: email.subject,
      html: htmlContent,
    })
    
    return { success: true }
  } catch (error) {
    console.error('Email send error:', error)
    return { success: false, error }
  }
}

function generateEmailHTML(email: NotificationEmail): string {
  const typeColors: Record<string, string> = {
    calibration: '#0ea5e9',
    maintenance: '#f59e0b',
    repair: '#ef4444',
    inventory: '#8b5cf6',
    alert: '#ec4899',
  }

  const color = typeColors[email.type] || '#0ea5e9'

  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #1f2937; }
          .container { max-width: 600px; margin: 0 auto; background: #f9fafb; padding: 20px; }
          .header { background: ${color}; color: white; padding: 20px; border-radius: 8px 8px 0 0; text-align: center; }
          .header h1 { margin: 0; font-size: 24px; }
          .body { background: white; padding: 30px; border-radius: 0 0 8px 8px; }
          .field { margin: 15px 0; }
          .label { font-weight: 600; color: #374151; font-size: 12px; text-transform: uppercase; letter-spacing: 0.5px; }
          .value { color: #1f2937; font-size: 16px; margin-top: 5px; }
          .action-button { display: inline-block; background: ${color}; color: white; padding: 12px 24px; border-radius: 6px; text-decoration: none; margin-top: 20px; font-weight: 600; }
          .footer { text-align: center; color: #6b7280; font-size: 12px; margin-top: 30px; padding-top: 20px; border-top: 1px solid #e5e7eb; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>${getTypeEmoji(email.type)} ${email.subject}</h1>
          </div>
          <div class="body">
            ${email.equipmentName ? `
              <div class="field">
                <div class="label">Equipment</div>
                <div class="value">${email.equipmentName}</div>
              </div>
            ` : ''}
            
            ${email.details ? `
              <div class="field">
                <div class="label">Details</div>
                <div class="value">${email.details}</div>
              </div>
            ` : ''}
            
            ${email.dueDate ? `
              <div class="field">
                <div class="label">Due Date</div>
                <div class="value">${new Date(email.dueDate).toLocaleDateString()}</div>
              </div>
            ` : ''}
            
            ${email.actionRequired ? `
              <div class="field">
                <div class="label">Action Required</div>
                <div class="value">${email.actionRequired}</div>
              </div>
            ` : ''}
          </div>
          <div class="footer">
            <p>FEMS - Facility Equipment Management System</p>
            <p>This is an automated notification. Please do not reply to this email.</p>
          </div>
        </div>
      </body>
    </html>
  `
}

function getTypeEmoji(type: string): string {
  const emojis: Record<string, string> = {
    calibration: '⚙️',
    maintenance: '🔧',
    repair: '🚨',
    inventory: '📦',
    alert: '⚠️',
  }
  return emojis[type] || '📧'
}

export async function sendNotificationBatch(emails: NotificationEmail[]) {
  const results = await Promise.all(emails.map(email => sendNotificationEmail(email)))
  return results
}
