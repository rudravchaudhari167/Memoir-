import { useEffect, useState } from 'react';
import { ModalDialog } from '../components/ModalDialog.jsx';
import { EnvelopeIllustration, PostageStamp } from '../components/VintageArtwork.jsx';

function computePresetDate(preset) {
  const d = new Date();
  switch (preset) {
    case '1m':
      d.setMonth(d.getMonth() + 1);
      break;
    case '3m':
      d.setMonth(d.getMonth() + 3);
      break;
    case '6m':
      d.setMonth(d.getMonth() + 6);
      break;
    case '1y':
      d.setFullYear(d.getFullYear() + 1);
      break;
    case '1d':
    default:
      d.setDate(d.getDate() + 1);
      break;
  }
  return d.toISOString().slice(0, 10);
}

export function LettersPage({
  lettersData,
  autoOpenWrite,
  onClearAutoOpen,
  onWriteLetter,
  onDeleteLetter,
}) {
  const [activeTab, setActiveTab] = useState('LOCKED');
  const [openedLetter, setOpenedLetter] = useState(null);
  const [lockedNoticeLetter, setLockedNoticeLetter] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const [writeOpen, setWriteOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [preset, setPreset] = useState('1m');
  const [customDate, setCustomDate] = useState(computePresetDate('1m'));
  const [content, setContent] = useState('');
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (autoOpenWrite) {
      openWriteModal();
      onClearAutoOpen?.();
    }
  }, [autoOpenWrite, onClearAutoOpen]);

  const openWriteModal = () => {
    setTitle('');
    setPreset('1m');
    setCustomDate(computePresetDate('1m'));
    setContent('');
    setFormError('');
    setWriteOpen(true);
  };

  const handlePresetChange = (val) => {
    setPreset(val);
    if (val !== 'custom') {
      setCustomDate(computePresetDate(val));
    }
  };

  const handleWriteSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      setFormError('Letter title cannot be empty.');
      return;
    }
    if (!content.trim()) {
      setFormError('Letter content cannot be empty.');
      return;
    }
    try {
      await onWriteLetter({
        title: title.trim(),
        content: content.trim(),
        unlockDate: customDate,
      });
      setWriteOpen(false);
      setActiveTab('LOCKED');
    } catch (err) {
      setFormError(err.message);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    await onDeleteLetter(deleteTarget.id);
    if (openedLetter?.id === deleteTarget.id) {
      setOpenedLetter(null);
    }
    setDeleteTarget(null);
  };

  const lockedList = lettersData?.locked || [];
  const unlockedList = lettersData?.unlocked || [];
  const activeList = activeTab === 'LOCKED' ? lockedList : unlockedList;

  if (openedLetter) {
    return (
      <div className="page-container">
        <article className="letter-paper">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => setOpenedLetter(null)}>
              ← Back to Letters
            </button>
            <PostageStamp />
          </div>

          <div>
            <h1 className="page-title">{openedLetter.title}</h1>
            <p className="page-subtitle">
              Written on {openedLetter.formattedDate} • Unlocked on {openedLetter.formattedUnlockDate}
            </p>
          </div>

          <div className="letter-prose">{openedLetter.content}</div>

          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button type="button" className="btn btn-terracotta" onClick={() => setDeleteTarget(openedLetter)}>
              Delete Letter
            </button>
          </div>
        </article>

        <ModalDialog
          open={Boolean(deleteTarget)}
          onClose={() => setDeleteTarget(null)}
          title="Delete Letter?"
          maxWidth="420px"
        >
          <p style={{ marginBlockEnd: '1rem', color: 'var(--text-muted)' }}>
            Are you sure you want to delete &ldquo;{deleteTarget?.title}&rdquo;?
          </p>
          <div className="dialog-footer">
            <button type="button" className="btn btn-secondary" onClick={() => setDeleteTarget(null)} autoFocus>
              Cancel
            </button>
            <button type="button" className="btn btn-terracotta" onClick={confirmDelete}>
              Delete Letter
            </button>
          </div>
        </ModalDialog>
      </div>
    );
  }

  return (
    <div className="page-container">
      <header className="page-header">
        <div>
          <h1 className="page-title">Letters to My Future Self</h1>
          <p className="page-subtitle">Some words are meant for another time.</p>
        </div>
        <button type="button" className="btn btn-terracotta" onClick={openWriteModal}>
          ✉ Write a Future Letter
        </button>
      </header>

      <div className="tab-row" role="tablist" aria-label="Future letters status">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'LOCKED'}
          className="tab-btn"
          onClick={() => setActiveTab('LOCKED')}
        >
          🔒 Locked Letters ({lockedList.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'UNLOCKED'}
          className="tab-btn"
          onClick={() => setActiveTab('UNLOCKED')}
        >
          ✨ Unlocked Letters ({unlockedList.length})
        </button>
      </div>

      {activeList.length === 0 ? (
        <div className="empty-state">
          {activeTab === 'LOCKED'
            ? 'No sealed future letters. Write one to lock away your thoughts!'
            : 'No unlocked letters yet. Locked letters will open when their target date arrives!'}
        </div>
      ) : (
        <ul role="list" className="envelopes-grid">
          {activeList.map((letter) => {
            const isLocked = !letter.unlocked;
            return (
              <li key={letter.id}>
                <button
                  type="button"
                  className="envelope-card"
                  style={{ inlineSize: '100%' }}
                  onClick={() => {
                    if (isLocked) {
                      setLockedNoticeLetter(letter);
                    } else {
                      setOpenedLetter(letter);
                    }
                  }}
                >
                  <EnvelopeIllustration locked={isLocked} />
                  <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.05rem', color: 'var(--text-dark)' }}>
                    {letter.title}
                  </h2>
                  <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                    {isLocked
                      ? `🔒 Unlocks on ${letter.formattedUnlockDate}`
                      : '✨ Ready to Open & Relive!'}
                  </p>
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {/* Sealed Envelope Alert Dialog */}
      <ModalDialog
        open={Boolean(lockedNoticeLetter)}
        onClose={() => setLockedNoticeLetter(null)}
        title="Letter Sealed 🔒"
        maxWidth="430px"
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.1rem' }}>
            &ldquo;{lockedNoticeLetter?.title}&rdquo;
          </h2>
          <p style={{ color: 'var(--text-muted)', lineHeight: 1.6 }}>
            This letter is sealed until <strong>{lockedNoticeLetter?.formattedUnlockDate}</strong>.
            It is still waiting for its moment!
          </p>
          <div className="dialog-footer">
            <button type="button" className="btn btn-primary" onClick={() => setLockedNoticeLetter(null)} autoFocus>
              Keep Waiting
            </button>
          </div>
        </div>
      </ModalDialog>

      {/* Write Future Letter Dialog */}
      <ModalDialog
        open={writeOpen}
        onClose={() => setWriteOpen(false)}
        title="Write a Letter to Future Self"
        maxWidth="540px"
      >
        <form onSubmit={handleWriteSubmit} noValidate>
          <div className="field-group">
            <label htmlFor="letter-title" className="field-label">
              Letter Title <span aria-hidden="true">*</span>
            </label>
            <input
              id="letter-title"
              type="text"
              className="vintage-input"
              placeholder="e.g., Dear Me in 2027"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              autoFocus
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '0.75rem' }}>
            <div className="field-group">
              <label htmlFor="letter-preset" className="field-label">
                Unlock Timing
              </label>
              <select
                id="letter-preset"
                className="vintage-select"
                value={preset}
                onChange={(e) => handlePresetChange(e.target.value)}
              >
                <option value="1m">1 Month from Today</option>
                <option value="3m">3 Months from Today</option>
                <option value="6m">6 Months from Today</option>
                <option value="1y">1 Year from Today</option>
                <option value="1d">Tomorrow (Quick Test)</option>
                <option value="custom">Custom Future Date</option>
              </select>
            </div>

            <div className="field-group">
              <label htmlFor="letter-date" className="field-label">
                Unlock Date
              </label>
              <input
                id="letter-date"
                type="date"
                className="vintage-input"
                value={customDate}
                onChange={(e) => {
                  setPreset('custom');
                  setCustomDate(e.target.value);
                }}
                required
              />
            </div>
          </div>

          <div className="field-group">
            <label htmlFor="letter-body" className="field-label">
              Dear Future Self <span aria-hidden="true">*</span>
            </label>
            <textarea
              id="letter-body"
              className="vintage-textarea"
              style={{ minBlockSize: '150px', fontFamily: 'var(--font-serif)' }}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              required
            />
          </div>

          {formError && (
            <p className="field-error" role="alert" style={{ marginBlockEnd: '0.75rem' }}>
              <span aria-hidden="true">⚠</span> {formError}
            </p>
          )}

          <div className="dialog-footer">
            <button type="button" className="btn btn-secondary" onClick={() => setWriteOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-terracotta">
              Seal My Letter 🔒
            </button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
}
