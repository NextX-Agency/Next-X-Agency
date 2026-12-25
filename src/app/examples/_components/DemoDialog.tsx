'use client'

import { useEffect, useRef } from 'react'

/**
 * The platform's own modal: focus stays inside, Escape closes it and focus
 * returns to the button that opened it. Each demo styles it with its own class.
 */
export function DemoDialog({ label, className, onClose, children }: {
  label: string
  className: string
  onClose: () => void
  children: React.ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current
    dialog?.showModal()
    return () => dialog?.close()
  }, [])
  return (
    <dialog
      ref={ref}
      aria-label={label}
      className={className}
      onCancel={(event) => { event.preventDefault(); onClose() }}
      onClick={(event) => { if (event.target === ref.current) onClose() }}
    >
      {children}
    </dialog>
  )
}
