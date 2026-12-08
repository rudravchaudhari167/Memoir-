import { useState } from 'react';
import { ModalDialog } from '../components/ModalDialog.jsx';

export function SettingsPage({
  data,
  onUpdateProfile,
  onBackupData,
  onRestoreData,
  onClearAllData,
  onRunThreadDemo,
}) {
  const [editProfileOpen, setEditProfileOpen] = useState(false);
  const [nameInput, setNameInput] = useState(data.userName || 'Rudra');
  const [nameError, setNameError] = useState('');

  const [backupDir, setBackupDir] = useState('timecapsule_backup');
  const [clearConfirmOpen, setClearConfirmOpen] = useState(false);

  const [demoOpen, setDemoOpen] = useState(false);
  const [demoRunning, setDemoRunning] = useState(false);
  const [demoLogs, setDemoLogs] = useState([]);

  const initial = (data.userName || 'R').trim().charAt(0).toUpperCase() || 'R';

  const handleProfileSave = async (e) => {
    e.preventDefault();
    if (!nameInput.trim()) {
      setNameError('Name cannot be empty.');
      return;
    }
    try {
      await onUpdateProfile(nameInput.trim());
      setNameError('');
      setEditProfileOpen(false);
    } catch (err) {
      setNameError(err.message);
    }
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `timecapsule-export-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleStartThreadDemo = async () => {
    setDemoRunning(true);
    setDemoLogs(['Starting Java Producer-Consumer wait()/notifyAll() simulation...']);
    try {
      const res = await onRunThreadDemo();
      const lines = res?.logs || [];
      setDemoLogs([]);
      lines.forEach((line, index) => {
        setTimeout(() => {
          setDemoLogs((prev) => [...prev, line]);
          if (index === lines.length - 1) {
            setDemoRunning(false);
          }
        }, index * 140);
      });
      if (lines.length === 0) {
        setDemoRunning(false);
      }
    } catch (err) {
      setDemoLogs((prev) => [...prev, `Error: ${err.message}`]);
      setDemoRunning(false);
    }
  };

  return (
    <div className="page-container">
      <header className="page-header">
        <div>
          <h1 className="page-title">Settings &amp; Preferences</h1>
          <p className="page-subtitle">
            Personalize your journal, manage data backups, and explore system features.
          </p>
        </div>
      </header>

      {/* 1. Profile Section */}
      <section
        className="vintage-card"
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '1rem',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <span
            aria-hidden="true"
            style={{
              width: 54,
              height: 54,
              borderRadius: '50%',
              background: 'var(--muted-olive)',
              color: 'var(--warm-ivory)',
              fontSize: '1.35rem',
              fontWeight: 700,
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            {initial}
          </span>
          <div>
            <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.1rem' }}>
              Journal Owner: {data.userName}
            </h2>
            <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
              This name is used in your personalized daily greetings.
            </p>
          </div>
        </div>

        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => {
            setNameInput(data.userName || 'Rudra');
            setNameError('');
            setEditProfileOpen(true);
          }}
        >
          Edit Name
        </button>
      </section>

      {/* 2. Local Data Storage & Backups */}
      <section className="vintage-card" style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
          <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.1rem' }}>
            💾 Local Data Storage &amp; Backups
          </h2>
          <span className={`pill ${data.storageMode === 'java' ? 'pill-olive' : 'pill-tan'}`}>
            {data.storageMode === 'java' ? 'Java Backend (.dat)' : 'Browser Storage (Web Mode)'}
          </span>
        </div>
        <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
          Storage Location: <code>{data.dataDirPath}</code>
        </p>
        <p style={{ fontSize: '0.84rem', fontStyle: 'italic', color: 'var(--text-muted)' }}>
          {data.storageMode === 'java'
            ? 'Data is persisted by the Java backend in serialized .dat files and managed locally without external databases.'
            : 'Running in standalone browser mode — your entries are saved automatically in your browser localStorage.'}
        </p>

        {data.storageMode === 'java' && (
          <div className="field-group" style={{ marginBlockEnd: '0.25rem' }}>
            <label htmlFor="settings-backup-dir" className="field-label">
              Backup / Restore Folder Path (relative to project or absolute)
            </label>
            <input
              id="settings-backup-dir"
              type="text"
              className="vintage-input"
              value={backupDir}
              onChange={(e) => setBackupDir(e.target.value)}
            />
          </div>
        )}

        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'flex-end', gap: '0.6rem' }}>
          <button type="button" className="btn btn-secondary" onClick={handleExportJson}>
            Download JSON Snapshot
          </button>
          {data.storageMode === 'java' && (
            <>
              <button type="button" className="btn btn-secondary" onClick={() => onBackupData(backupDir)}>
                Export .dat Backup
              </button>
              <button type="button" className="btn btn-secondary" onClick={() => onRestoreData(backupDir)}>
                Restore Data
              </button>
            </>
          )}
          <button type="button" className="btn btn-terracotta" onClick={() => setClearConfirmOpen(true)}>
            {data.storageMode === 'java' ? 'Clear All Data' : 'Reset Demo Data'}
          </button>
        </div>
      </section>

      {/* 3. Academic Module IV Thread Demo */}
      <section
        className="vintage-card"
        style={{ background: '#f7efe2', display: 'flex', flexDirection: 'column', gap: '0.7rem' }}
      >
        <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.08rem', color: 'var(--muted-olive-dark)' }}>
          🎓 Academic Module IV: Inter-Thread Communication (wait &amp; notifyAll)
        </h2>
        <p style={{ fontSize: '0.86rem', color: 'var(--text-dark)' }}>
          Demonstrates producer-consumer synchronization in the Java backend between a &ldquo;Journalist Thread&rdquo;
          and an &ldquo;Archivist Thread&rdquo; using synchronized <code>wait()</code> and <code>notifyAll()</code>.
        </p>
        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              setDemoLogs([]);
              setDemoOpen(true);
            }}
          >
            Run Thread Demo Live ▶
          </button>
        </div>
      </section>

      {/* 4. Activity Log Disclosure */}
      <section className="vintage-card">
        <details>
          <summary style={{ cursor: 'pointer', fontFamily: 'var(--font-serif)', fontWeight: 700, fontSize: '1.02rem' }}>
            📜 Backend Activity Log ({(data.activityLogs || []).length} entries)
          </summary>
          <pre
            role="region"
            aria-label="Activity Log"
            tabIndex={0}
            style={{
              marginBlockStart: '0.75rem',
              padding: '0.85rem',
              background: '#fdf9f3',
              border: '1px solid var(--card-border)',
              borderRadius: '10px',
              maxBlockSize: '210px',
              overflow: 'auto',
              fontSize: '0.8rem',
              lineHeight: 1.5,
            }}
          >
            <code>{(data.activityLogs || []).join('\n') || 'No activity logged yet.'}</code>
          </pre>
        </details>
      </section>

      {/* 5. About Card */}
      <section className="vintage-card" style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
        <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.1rem' }}>
          TimeCapsule — Digital Memory Journal
        </h2>
        <p style={{ fontStyle: 'italic', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
          &ldquo;Write Today. Lock It Away. Relive Tomorrow.&rdquo;
        </p>
        <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)' }}>
          Built with a modern React &amp; JavaScript web frontend backed by Core Java OOP services, Collections Framework,
          Object Serialization, and Multithreading.
        </p>
        <p style={{ fontSize: '0.8rem', fontStyle: 'italic', color: 'var(--muted-olive)' }}>
          Version 2.0.0 • React + Core Java REST Architecture
        </p>
      </section>

      {/* Edit Name Modal */}
      <ModalDialog open={editProfileOpen} onClose={() => setEditProfileOpen(false)} title="Edit Journal Owner" maxWidth="420px">
        <form onSubmit={handleProfileSave} noValidate>
          <div className="field-group">
            <label htmlFor="profile-name-input" className="field-label">
              Your Name <span aria-hidden="true">*</span>
            </label>
            <input
              id="profile-name-input"
              type="text"
              className="vintage-input"
              value={nameInput}
              onChange={(e) => {
                setNameInput(e.target.value);
                if (nameError) setNameError('');
              }}
              required
              autoFocus
            />
            {nameError && (
              <p className="field-error" role="alert">
                <span aria-hidden="true">⚠</span> {nameError}
              </p>
            )}
          </div>
          <div className="dialog-footer">
            <button type="button" className="btn btn-secondary" onClick={() => setEditProfileOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-terracotta">
              Save Name
            </button>
          </div>
        </form>
      </ModalDialog>

      {/* Clear All Data Confirmation */}
      <ModalDialog open={clearConfirmOpen} onClose={() => setClearConfirmOpen(false)} title="Confirm Data Reset" maxWidth="440px">
        <p style={{ marginBlockEnd: '1rem', color: 'var(--text-muted)', lineHeight: 1.6 }}>
          Are you sure you want to clear ALL data files? Default starter entries will be re-seeded unless you restore from a backup.
        </p>
        <div className="dialog-footer">
          <button type="button" className="btn btn-secondary" onClick={() => setClearConfirmOpen(false)} autoFocus>
            Cancel
          </button>
          <button
            type="button"
            className="btn btn-terracotta"
            onClick={async () => {
              await onClearAllData();
              setClearConfirmOpen(false);
            }}
          >
            Clear All Data
          </button>
        </div>
      </ModalDialog>

      {/* Thread Communication Demo Modal */}
      <ModalDialog open={demoOpen} onClose={() => setDemoOpen(false)} title="Module IV: Thread Communication Demo" maxWidth="580px">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
          <p style={{ fontSize: '0.86rem', fontWeight: 700 }}>
            Live Producer-Consumer Execution Log (Buffer capacity = 2):
          </p>
          <pre
            role="region"
            aria-label="Thread demo output"
            tabIndex={0}
            style={{
              minBlockSize: '210px',
              maxBlockSize: '280px',
              overflow: 'auto',
              padding: '0.9rem',
              background: '#fdf9f3',
              border: '1px solid var(--card-border)',
              borderRadius: '10px',
              fontSize: '0.8rem',
              lineHeight: 1.55,
            }}
          >
            <code>{demoLogs.length ? demoLogs.join('\n') : 'Click "Start Simulation" below to run the Java threads.'}</code>
          </pre>

          <div className="dialog-footer">
            <button type="button" className="btn btn-secondary" onClick={() => setDemoOpen(false)}>
              Close
            </button>
            <button
              type="button"
              className="btn btn-terracotta"
              disabled={demoRunning}
              onClick={handleStartThreadDemo}
              autoFocus
            >
              {demoRunning ? 'Running Threads...' : 'Start Simulation'}
            </button>
          </div>
        </div>
      </ModalDialog>
    </div>
  );
}
