'use client'

import Button from '@/components/ui/Button'

type Props = {
  open: boolean
  onStay: () => void
  onLeave: () => void
  message?: string
}

export default function ConfirmLeaveModal({ open, onStay, onLeave, message }: Props) {
  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <div className="bg-background border border-border p-10 max-w-sm w-full mx-4 text-center flex flex-col gap-6">
        <div className="flex flex-col gap-2">
          <h2 className="text-base font-medium tracking-tight">Leave checkout?</h2>
          <p className="text-sm text-muted leading-relaxed">
            {message ?? 'Your information will not be saved if you leave now.'}
          </p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" onClick={onStay} className="flex-1">
            Stay
          </Button>
          <Button onClick={onLeave} className="flex-1">
            Leave
          </Button>
        </div>
      </div>
    </div>
  )
}
