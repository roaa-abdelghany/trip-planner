import { useEffect, useRef } from 'react';

// showModal() traps focus, closes on Esc and restores focus
export function Modal({ label, onClose, children }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el.open) el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label={label}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
    >
      {children}
    </dialog>
  );
}

export default function ConfirmDialog({ message, onConfirm, onClose }) {
  return (
    <Modal label="Please confirm" onClose={onClose}>
      <p className="mb-4">{message}</p>
      <div className="flex justify-end gap-2">
        <button type="button" onClick={onClose}>
          Cancel
        </button>
        <button
          type="button"
          onClick={() => {
            onConfirm();
            onClose();
          }}
        >
          Confirm
        </button>
      </div>
    </Modal>
  );
}
