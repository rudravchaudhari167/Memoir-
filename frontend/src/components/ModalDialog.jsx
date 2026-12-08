import { useEffect, useId, useRef } from 'react';

/**
 * Accessible native <dialog> modal wrapper.
 * Implements top-layer showModal(), Esc & backdrop light-dismiss (with Safari fallback),
 * returnValue reset, and visible close button.
 */
export function ModalDialog({ open, title, onClose, children, maxWidth = '520px' }) {
  const dialogRef = useRef(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.returnValue = '';
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return undefined;

    const handleClose = () => {
      dialog.returnValue = '';
      onClose?.();
    };

    dialog.addEventListener('close', handleClose);

    // Fallback light-dismiss when closedBy is unsupported
    let pressedOutside = false;
    const isOutside = (e) => {
      const rect = dialog.getBoundingClientRect();
      return (
        e.clientX < rect.left ||
        e.clientX > rect.right ||
        e.clientY < rect.top ||
        e.clientY > rect.bottom
      );
    };

    const handlePointerDown = (e) => {
      if (!('closedBy' in HTMLDialogElement.prototype)) {
        pressedOutside = isOutside(e);
      }
    };

    const handlePointerUp = (e) => {
      if (!('closedBy' in HTMLDialogElement.prototype) && pressedOutside && isOutside(e)) {
        dialog.close();
      }
      pressedOutside = false;
    };

    dialog.addEventListener('pointerdown', handlePointerDown);
    dialog.addEventListener('pointerup', handlePointerUp);

    return () => {
      dialog.removeEventListener('close', handleClose);
      dialog.removeEventListener('pointerdown', handlePointerDown);
      dialog.removeEventListener('pointerup', handlePointerUp);
    };
  }, [onClose]);

  if (!open) {
    return null;
  }

  return (
    <dialog
      ref={dialogRef}
      className="vintage-dialog vintage-scroll"
      aria-labelledby={titleId}
      style={{ inlineSize: `min(92vw, ${maxWidth})` }}
      closedby="any"
    >
      <div className="dialog-header">
        <h1 id={titleId} className="dialog-title">
          {title}
        </h1>
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={() => dialogRef.current?.close()}
          aria-label="Close dialog"
        >
          ✕
        </button>
      </div>
      <div className="dialog-body vintage-scroll">{children}</div>
    </dialog>
  );
}
