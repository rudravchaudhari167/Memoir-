import { useEffect, useState } from 'react';
import { ModalDialog } from '../components/ModalDialog.jsx';
import {
  BotanicalSprig,
  EnvelopeIllustration,
  PostageStamp,
  SEAL_OPTIONS,
  STAMP_OPTIONS,
} from '../components/VintageArtwork.jsx';

const PAPER_OPTIONS = [
  { id: 'parchment', label: 'Parchment', bg: '#fdf8ee', dark: false },
  { id: 'ruled', label: 'Lined Diary', bg: 'repeating-linear-gradient(180deg, #fffdf7 0 6px, #e3dacb 6px 7px)', dark: false },
  { id: 'botanical', label: 'Botanical', bg: '#f1f5e7', dark: false },
  { id: 'airmail', label: 'Air Mail', bg: 'linear-gradient(135deg, #bd7861 20%, #fdf8ee 20% 80%, #626d4c 80%)', dark: false },
  { id: 'midnight', label: 'Midnight Ink', bg: '#31392c', dark: true },
];

const LETTER_TEMPLATES = [
  {
    id: 'milestone',
    label: '🎓 Milestone',
    title: 'To Future Me on Graduation Day',
    body: 'Dear Future Self,\n\nI am writing this while working toward a big milestone. Remember all the late nights, small breakthroughs, and friends who cheered you on. I hope you are proud of how far we have come!\n\nWith pride,',
  },
  {
    id: 'gratitude',
    label: '🌿 Gratitude',
    title: 'Things I Am Grateful For Today',
    body: 'Dear Future Me,\n\nBefore time moves too fast, I wanted to pause and capture what brings me joy right now:\n1. \n2. \n3. \n\nNever forget how rich today already felt.',
  },
  {
    id: 'promises',
    label: '✨ 3 Promises',
    title: 'Three Promises for Tomorrow',
    body: 'Hey Future Self,\n\nHere are three promises I am making to us today:\n• Stay curious and keep learning.\n• Make time for the people I love.\n• Be gentle with yourself on hard days.\n\nKeep holding onto what matters.',
  },
  {
    id: 'checkin',
    label: '🕰️ Time Check-in',
    title: 'A Snapshot of Today',
    body: 'Dear Future Me,\n\nRight now, my favorite song is ___, my biggest goal is ___, and my days look like ___. How much has changed since then?\n\nWarmly,',
  },
];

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
  const [stampStyle, setStampStyle] = useState('hourglass');
  const [paperStyle, setPaperStyle] = useState('parchment');
  const [sealColor, setSealColor] = useState('terracotta');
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
    setStampStyle('hourglass');
    setPaperStyle('parchment');
    setSealColor('terracotta');
    setFormError('');
    setWriteOpen(true);
  };

  const handlePresetChange = (val) => {
    setPreset(val);
    if (val !== 'custom') {
      setCustomDate(computePresetDate(val));
    }
  };

  const applyTemplate = (tpl) => {
    if (!title.trim()) {
      setTitle(tpl.title);
    }
    setContent(tpl.body);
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
        stampStyle,
        paperStyle,
        sealColor,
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
    const activePaper = openedLetter.paperStyle || 'parchment';
    const isMidnight = activePaper === 'midnight';
    return (
      <div className="page-container">
        <article className={`letter-paper paper-${activePaper}`}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => setOpenedLetter(null)}>
              ← Back to Letters
            </button>
            <PostageStamp stampStyle={openedLetter.stampStyle || 'hourglass'} />
          </div>

          <div>
            <h1 className="page-title">{openedLetter.title}</h1>
            <p className="page-subtitle">
              Written on {openedLetter.formattedDate} • Unlocked on {openedLetter.formattedUnlockDate}
            </p>
          </div>

          <div className="letter-prose">{openedLetter.content}</div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
            <span
              className="pill pill-tan"
              style={isMidnight ? { background: 'rgba(255,243,229,0.16)', color: '#f5e5d2' } : undefined}
            >
              {PAPER_OPTIONS.find((p) => p.id === activePaper)?.label || 'Parchment'} •{' '}
              {STAMP_OPTIONS.find((s) => s.id === openedLetter.stampStyle)?.label || 'Hourglass'} Stamp
            </span>
            <button type="button" className="btn btn-terracotta" onClick={() => setDeleteTarget(openedLetter)}>
              Delete Letter
            </button>
          </div>

          {activePaper === 'botanical' && (
            <div style={{ position: 'absolute', insetBlockEnd: '1rem', insetInlineEnd: '1.2rem', opacity: 0.25, pointerEvents: 'none' }}>
              <BotanicalSprig size={64} color="#586744" />
            </div>
          )}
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

  const previewPaperClass = `letter-paper paper-${paperStyle}`;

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
            const stampMeta = STAMP_OPTIONS.find((s) => s.id === letter.stampStyle) || STAMP_OPTIONS[0];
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
                  <EnvelopeIllustration
                    locked={isLocked}
                    stampStyle={letter.stampStyle || 'hourglass'}
                    sealColor={letter.sealColor || 'terracotta'}
                  />
                  <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.05rem', color: 'var(--text-dark)' }}>
                    {letter.title}
                  </h2>
                  <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                    {isLocked
                      ? `🔒 Unlocks on ${letter.formattedUnlockDate}`
                      : '✨ Ready to Open & Relive!'}
                  </p>
                  <span className="pill pill-tan" style={{ marginBlockStart: '0.15rem', fontSize: '0.7rem' }}>
                    {stampMeta.label} Stamp
                  </span>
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
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', alignItems: 'center', textAlign: 'center' }}>
          <EnvelopeIllustration
            locked
            stampStyle={lockedNoticeLetter?.stampStyle || 'hourglass'}
            sealColor={lockedNoticeLetter?.sealColor || 'terracotta'}
          />
          <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.1rem' }}>
            &ldquo;{lockedNoticeLetter?.title}&rdquo;
          </h2>
          <p style={{ color: 'var(--text-muted)', lineHeight: 1.6 }}>
            This letter is sealed until <strong>{lockedNoticeLetter?.formattedUnlockDate}</strong>.
            It is still waiting for its moment!
          </p>
          <div className="dialog-footer" style={{ inlineSize: '100%' }}>
            <button type="button" className="btn btn-primary" onClick={() => setLockedNoticeLetter(null)} autoFocus>
              Keep Waiting
            </button>
          </div>
        </div>
      </ModalDialog>

      {/* Write Future Letter Dialog with Varieties & Stamp Picker */}
      <ModalDialog
        open={writeOpen}
        onClose={() => setWriteOpen(false)}
        title="Write a Letter to Future Self"
        maxWidth="660px"
      >
        <form onSubmit={handleWriteSubmit} noValidate>
          {/* Letter Prompt Starters */}
          <div style={{ marginBlockEnd: '0.45rem' }}>
            <span className="field-label" style={{ display: 'block', marginBlockEnd: '0.35rem' }}>
              Quick Letter Prompts (Optional)
            </span>
            <div className="prompt-chip-row">
              {LETTER_TEMPLATES.map((tpl) => (
                <button
                  key={tpl.id}
                  type="button"
                  className="prompt-chip"
                  onClick={() => applyTemplate(tpl)}
                >
                  {tpl.label}
                </button>
              ))}
            </div>
          </div>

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

          {/* Stamp Variety Picker */}
          <fieldset className="picker-fieldset">
            <legend>Choose Postage Stamp</legend>
            <div className="picker-grid">
              {STAMP_OPTIONS.map((opt) => (
                <label key={opt.id} className="picker-tile">
                  <input
                    type="radio"
                    name="stampStyle"
                    value={opt.id}
                    className="visually-hidden"
                    checked={stampStyle === opt.id}
                    onChange={() => setStampStyle(opt.id)}
                  />
                  <PostageStamp stampStyle={opt.id} width={48} height={44} />
                  <span>{opt.label}</span>
                </label>
              ))}
            </div>
          </fieldset>

          {/* Stationery Paper Variety Picker */}
          <fieldset className="picker-fieldset">
            <legend>Stationery Paper Style</legend>
            <div className="picker-grid">
              {PAPER_OPTIONS.map((p) => (
                <label key={p.id} className="picker-tile">
                  <input
                    type="radio"
                    name="paperStyle"
                    value={p.id}
                    className="visually-hidden"
                    checked={paperStyle === p.id}
                    onChange={() => setPaperStyle(p.id)}
                  />
                  <span className="paper-swatch" style={{ background: p.bg }} aria-hidden="true" />
                  <span>{p.label}</span>
                </label>
              ))}
            </div>
          </fieldset>

          {/* Wax Seal Color Variety Picker */}
          <fieldset className="picker-fieldset">
            <legend>Envelope &amp; Wax Seal Color</legend>
            <div className="picker-grid">
              {SEAL_OPTIONS.map((s) => (
                <label key={s.id} className="picker-tile">
                  <input
                    type="radio"
                    name="sealColor"
                    value={s.id}
                    className="visually-hidden"
                    checked={sealColor === s.id}
                    onChange={() => setSealColor(s.id)}
                  />
                  <span className="seal-swatch" style={{ background: s.wax }} aria-hidden="true" />
                  <span>{s.label}</span>
                </label>
              ))}
            </div>
          </fieldset>

          {/* Live Stationery Preview Editor */}
          <div className="field-group">
            <label htmlFor="letter-body" className="field-label">
              Dear Future Self (Live Stationery Preview) <span aria-hidden="true">*</span>
            </label>
            <div
              className={previewPaperClass}
              style={{ padding: '0.85rem 1rem', borderRadius: '12px', boxShadow: 'none', gap: '0.5rem' }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.78rem', fontStyle: 'italic', opacity: 0.78 }}>
                  {PAPER_OPTIONS.find((p) => p.id === paperStyle)?.label} Paper
                </span>
                <PostageStamp stampStyle={stampStyle} width={44} height={40} />
              </div>
              <textarea
                id="letter-body"
                className="vintage-textarea"
                style={{
                  minBlockSize: '135px',
                  fontFamily: 'var(--font-serif)',
                  background: 'transparent',
                  borderColor: paperStyle === 'midnight' ? 'rgba(245,229,210,0.35)' : 'rgba(135,116,94,0.35)',
                  color: paperStyle === 'midnight' ? '#f5e5d2' : 'var(--text-dark)',
                }}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                required
              />
            </div>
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
