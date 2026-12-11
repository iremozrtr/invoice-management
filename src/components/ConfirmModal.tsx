import Modal from './Modal';

interface Props {
  title?: string;
  message: string;
  confirmText?: string;
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export default function ConfirmModal({
  title = 'Confirm', message, confirmText = 'Delete', busy, onConfirm, onCancel,
}: Props) {
  return (
    <Modal title={title} onClose={onCancel} width={460}>
      <p style={{ margin: '0 0 24px', fontSize: 17 }}>{message}</p>
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12 }}>
        <button type="button" className="btn" onClick={onCancel} disabled={busy}>Cancel</button>
        <button type="button" className="btn btn--primary" onClick={onConfirm} disabled={busy}
          style={{ background: '#dc2626', borderColor: '#dc2626' }}>
          {busy ? 'Deleting…' : confirmText}
        </button>
      </div>
    </Modal>
  );
}
