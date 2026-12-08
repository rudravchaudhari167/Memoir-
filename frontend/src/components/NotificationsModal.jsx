import { ModalDialog } from './ModalDialog.jsx';

export function NotificationsModal({
  open,
  onClose,
  notifications,
  onMarkAllRead,
  onClearAll,
}) {
  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title={`Notifications (${notifications.length})`}
      maxWidth="470px"
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={onMarkAllRead}
            disabled={notifications.length === 0}
          >
            Mark All Read
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={onClearAll}
            disabled={notifications.length === 0}
          >
            Clear All
          </button>
        </div>

        {notifications.length === 0 ? (
          <div className="empty-state">No new notifications.</div>
        ) : (
          <ul role="list" style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
            {notifications.map((n) => (
              <li
                key={n.id}
                className="vintage-card"
                style={{
                  padding: '0.8rem 1rem',
                  background: n.read ? '#f5eddf' : 'var(--card-bg)',
                  borderRadius: '12px',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'baseline',
                    gap: '0.5rem',
                  }}
                >
                  <strong style={{ fontSize: '0.9rem', color: 'var(--text-dark)' }}>
                    {!n.read && <span style={{ color: 'var(--terracotta)' }}>• </span>}
                    {n.title}
                  </strong>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                    {n.timestamp}
                  </span>
                </div>
                <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginBlockStart: '0.25rem' }}>
                  {n.message}
                </p>
              </li>
            ))}
          </ul>
        )}

        <div className="dialog-footer">
          <button type="button" className="btn btn-secondary" onClick={onClose} autoFocus>
            Close
          </button>
        </div>
      </div>
    </ModalDialog>
  );
}
