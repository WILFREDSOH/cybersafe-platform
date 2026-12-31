import type { ReactNode } from 'react'

interface NoticeProps {
  tone: 'success' | 'info' | 'error'
  children: ReactNode
}

export default function Notice({ tone, children }: NoticeProps) {
  return (
    <div
      className={`notice ${tone}`}
      role={tone === 'error' ? 'alert' : 'status'}
    >
      {children}
    </div>
  )
}
