import type { ReactNode } from 'react'
import { X } from 'lucide-react'
import Button from './Button'

type ModalProps = { title: string, close: () => void, children: ReactNode, busy?: boolean }

function openDialog(dialog: HTMLDialogElement) {
  dialog.showModal()
  document.body.style.overflow = 'hidden'
  return () => {
    dialog.close()
    document.body.style.overflow = ''
  }
}

const Modal = ({ title, close, children, busy = false }: ModalProps) => (
  <dialog ref={openDialog} aria-label={title}
    className="m-auto w-[min(32rem,94vw)] max-h-[90dvh] rounded-4xl bg-white text-gray-900 dark:bg-gray-800 dark:text-gray-100 backdrop:bg-black/60"
    onCancel={e => { e.preventDefault(); if (!busy) close() }}
    onClick={e => { if (e.target === e.currentTarget && !busy) close() }}>
    <div className="p-6 flex flex-col gap-4">
      <div className="flex items-center justify-between gap-4">
        <h2 className="font-bold text-2xl wrap-anywhere">{title}</h2>
        <Button variant="secondary" onlyIcon aria-label="Chiudi" disabled={busy} onClick={close}><X /></Button>
      </div>
      {children}
    </div>
  </dialog>
)

export default Modal
