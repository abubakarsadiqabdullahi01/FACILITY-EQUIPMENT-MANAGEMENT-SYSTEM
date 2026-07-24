import React from 'react'
import { Input } from '@/components/ui/input'

interface FormInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
}

export function FormInput({ label, ...props }: FormInputProps) {
  return (
    <div className="space-y-1">
      {label && <label className="text-sm font-medium text-foreground block">{label}</label>}
      <Input {...props} />
    </div>
  )
}
