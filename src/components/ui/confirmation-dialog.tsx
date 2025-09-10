import React from 'react'

interface ConfirmationDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title?: string
  description?: string
  confirmText?: string
  cancelText?: string
  onConfirm?: () => void | Promise<void>
}

export function ConfirmationDialog({
  open,
  onOpenChange,
  title = 'Confirm',
  description,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  onConfirm,
}: ConfirmationDialogProps) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white dark:bg-gray-900 rounded-lg shadow-lg p-6 w-full max-w-sm">
        {title && <h3 className="text-lg font-semibold mb-2">{title}</h3>}
        {description && <p className="text-sm text-gray-600 dark:text-gray-300 mb-4">{description}</p>}
        <div className="flex justify-end gap-2">
          <button
            onClick={() => onOpenChange(false)}
            className="px-3 py-2 rounded border border-gray-300 dark:border-gray-700"
          >
            {cancelText}
          </button>
          <button
            onClick={async () => {
              try { await onConfirm?.() } finally { onOpenChange(false) }
            }}
            className="px-3 py-2 rounded bg-black text-white dark:bg-gray-100 dark:text-black"
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  )
}

