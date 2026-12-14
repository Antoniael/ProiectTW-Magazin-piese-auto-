import Modal from "./Modal.jsx";

// Fereastră de confirmare pentru acțiuni ireversibile (ex: ștergerea unei piese)
export default function ConfirmDialog({
  open,
  title = "Confirmare",
  message,
  confirmLabel = "Șterge",
  onConfirm,
  onCancel,
  busy = false,
}) {
  return (
    <Modal open={open} onClose={onCancel} title={title} size="sm">
      <p style={{ color: "var(--ink-2)" }}>{message}</p>
      <div style={{ display: "flex", gap: "12px", justifyContent: "flex-end", flexWrap: "wrap" }}>
        <button type="button" className="btn btn-ghost" onClick={onCancel}>
          Anulează
        </button>
        <button type="button" className="btn btn-danger-solid" onClick={onConfirm} disabled={busy}>
          {busy ? "Se șterge..." : confirmLabel}
        </button>
      </div>
    </Modal>
  );
}
