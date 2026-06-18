'use client'

import { useEffect } from 'react'

export type ToastData = {
  id: string
  message: string
  type: 'success' | 'error'
}

type Props = {
  toast: ToastData
  onDismiss: (id: string) => void
}

export default function Toast({ toast, onDismiss }: Props) {
  useEffect(() => {
    const timer = setTimeout(() => onDismiss(toast.id), 3000)
    return () => clearTimeout(timer)
  }, [toast.id, onDismiss])

  const isSuccess = toast.type === 'success'

  return (
    <div style={{
      background: 'var(--color-bg-card)',
      border: `1px solid ${isSuccess ? '#97C459' : '#F09595'}`,
      borderLeft: `3px solid ${isSuccess ? '#639922' : '#E24B4A'}`,
      borderRadius: 'var(--radius-md)',
      padding: '12px 16px',
      fontSize: '13px',
      color: 'var(--color-text-heading)',
      boxShadow: '0 4px 16px rgba(38, 43, 64, 0.12)',
      minWidth: '260px',
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
    }}>
      <span>{isSuccess ? '✓' : '✕'}</span>
      <span>{toast.message}</span>
    </div>
  )
}