import { useState } from 'react';
import {
  BotanicalSprig,
  NavIcon,
  PolaroidThumbnail,
  PostcardEtching,
  SunriseLandscape,
} from '../components/VintageArtwork.jsx';
import { ModalDialog } from '../components/ModalDialog.jsx';

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good Morning';
  if (hour < 17) return 'Good Afternoon';
  return 'Good Evening';
}

function getFormattedToday() {
  return new Intl.DateTimeFormat('en-GB', {
    weekday: 'long',
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  }).format(new Date());
}

export function DashboardPage({
  data,
  onNavigate,
  onOpenNotifications,
  onOpenQuickCreate,
  onOpenMemoryDetail,
  onToggleTask,
  onCreateTask,
  onDeleteTask,
  onCreateReminder,
  onToggleReminder,
  onDeleteReminder,
}) {
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [taskTitle, setTaskTitle] = useState('');
  const [taskError, setTaskError] = useState('');

  const [remModalOpen, setRemModalOpen] = useState(false);
  const [remTitle, setRemTitle] = useState('');
  const [remTime, setRemTime] = useState('06:00 PM');
  const [remTag, setRemTag] = useState('Today');
  const [remError, setRemError] = useState('');

  const memories = data.memories || [];
  const latestMemory = memories[0] || null;
  const tasks = data.tasks || [];
  const reminders = data.reminders || [];
  const initial = (data.userName || 'R').trim().charAt(0).toUpperCase() || 'R';

  const handleTaskSubmit = async (e) => {
    e.preventDefault();
    if (!taskTitle.trim()) {
      setTaskError('Task title cannot be empty.');
      return;
    }
    try {
      await onCreateTask(taskTitle.trim());
      setTaskTitle('');
      setTaskError('');
      setTaskModalOpen(false);
    } catch (err) {
      setTaskError(err.message);
    }
  };

  const handleReminderSubmit = async (e) => {
    e.preventDefault();
    if (!remTitle.trim()) {
      setRemError('Reminder title cannot be empty.');
      return;
    }
    try {
      await onCreateReminder({
        title: remTitle.trim(),
        time: remTime.trim() || '06:00 PM',
        tag: remTag,
      });
      setRemTitle('');
      setRemTime('06:00 PM');
      setRemTag('Today');
      setRemError('');
      setRemModalOpen(false);
    } catch (err) {
      setRemError(err.message);
    }
  };

  return (
    <div className="page-container">
      {/* 1. Hero Header Banner */}
      <header className="hero-banner">
        <div className="hero-landscape-bg">
          <SunriseLandscape />
        </div>

        <div className="hero-left">
          <h1 className="page-title">
            {getGreeting()}, {data.userName}!
          </h1>
          <p className="page-subtitle">Let&apos;s make today productive and memorable ✨</p>
          <div className="date-pill">
            <span aria-hidden="true">📅</span>
            <span>{getFormattedToday()}</span>
          </div>
        </div>

        <div className="hero-right">
          <div className="hero-taped-note">
            <span className="tape-strip" aria-hidden="true" />
            Dream Big,
            <br />
            Achieve More ♡
          </div>

          <button
            type="button"
            className="icon-circle-btn"
            onClick={onOpenNotifications}
            aria-label={`Notifications (${data.unreadNotifications} unread)`}
          >
            <span aria-hidden="true">🔔</span>
            {data.unreadNotifications > 0 && (
              <span className="bell-count">{data.unreadNotifications}</span>
            )}
          </button>

          <button
            type="button"
            className="avatar-btn"
            onClick={() => onNavigate('Settings')}
            aria-label={`Profile settings for ${data.userName}`}
          >
            {initial}
          </button>
        </div>
      </header>

      {/* 2. Stats Cards */}
      <section aria-label="Overview statistics" className="stats-grid">
        <button
          type="button"
          className="stat-card"
          onClick={() => onNavigate('My Journal')}
        >
          <span className="stat-icon-box">
            <NavIcon type="JOURNAL" size={22} />
          </span>
          <span>
            <span className="stat-value" style={{ display: 'block' }}>
              {memories.length}
            </span>
            <span className="stat-label" style={{ display: 'block' }}>
              Total Memories
            </span>
          </span>
        </button>

        <button
          type="button"
          className="stat-card"
          onClick={() => onNavigate('Future Letters')}
        >
          <span className="stat-icon-box">
            <NavIcon type="LETTERS" size={22} />
          </span>
          <span>
            <span className="stat-value" style={{ display: 'block' }}>
              {data.letters?.lockedCount ?? 0}
            </span>
            <span className="stat-label" style={{ display: 'block' }}>
              Locked Letters
            </span>
          </span>
        </button>

        <button
          type="button"
          className="stat-card"
          onClick={() => onNavigate('My Goals')}
        >
          <span className="stat-icon-box">
            <NavIcon type="GOALS" size={22} />
          </span>
          <span>
            <span className="stat-value" style={{ display: 'block' }}>
              {data.activeGoalsCount ?? 0}
            </span>
            <span className="stat-label" style={{ display: 'block' }}>
              Goals Active
            </span>
          </span>
        </button>

        <button
          type="button"
          className="stat-card"
          onClick={() => onNavigate('Shopping List')}
        >
          <span className="stat-icon-box">
            <NavIcon type="SHOPPING" size={22} />
          </span>
          <span>
            <span className="stat-value" style={{ display: 'block' }}>
              {data.pendingShoppingCount ?? 0}
            </span>
            <span className="stat-label" style={{ display: 'block' }}>
              Shopping Items
            </span>
          </span>
        </button>
      </section>

      {/* 3. Middle Row: Today's Progress + Upcoming Reminders */}
      <div className="dashboard-middle">
        <section className="vintage-card" style={{ position: 'relative', overflow: 'hidden' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBlockEnd: '0.65rem' }}>
            <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.1rem' }}>
              Your Today&apos;s Progress
            </h2>
            <span style={{ fontSize: '0.86rem', fontWeight: 700, color: 'var(--muted-olive)' }}>
              {data.taskCompletion ?? 0}% Complete
            </span>
          </div>

          <div
            className="progress-track"
            role="progressbar"
            aria-valuenow={data.taskCompletion ?? 0}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Daily task completion"
          >
            <div
              className={`progress-fill ${data.taskCompletion >= 100 ? 'is-complete' : ''}`}
              style={{ inlineSize: `${data.taskCompletion ?? 0}%` }}
            />
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-end',
              gap: '1rem',
              marginBlockStart: '0.85rem',
            }}
          >
            <div style={{ flex: 1, minInlineSize: 0 }}>
              {tasks.length === 0 ? (
                <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', paddingBlock: '0.75rem' }}>
                  All clear for today! Add a daily focus task below.
                </p>
              ) : (
                <div>
                  {tasks.slice(0, 5).map((task) => (
                    <div key={task.id} className="check-row">
                      <label className="check-label">
                        <input
                          type="checkbox"
                          checked={task.completed}
                          onChange={() => onToggleTask(task.id)}
                        />
                        <span className={task.completed ? 'is-struck' : ''}>{task.title}</span>
                      </label>
                      <button
                        type="button"
                        className="btn btn-danger-ghost btn-sm"
                        onClick={() => onDeleteTask(task.id)}
                        aria-label={`Delete task ${task.title}`}
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <button
                type="button"
                className="btn btn-secondary btn-sm"
                style={{ marginBlockStart: '0.65rem' }}
                onClick={() => {
                  setTaskError('');
                  setTaskModalOpen(true);
                }}
              >
                + Add Task
              </button>
            </div>

            <div
              aria-hidden="true"
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '0.2rem',
                flexShrink: 0,
              }}
            >
              <BotanicalSprig size={58} color="rgba(106, 118, 88, 0.72)" />
              <span style={{ fontFamily: 'var(--font-script)', fontSize: '1rem', color: 'var(--text-dark)' }}>
                You&apos;re doing great! ☺
              </span>
            </div>
          </div>
        </section>

        <section className="vintage-card reminders-card">
          <div className="reminders-banner">
            <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.05rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
              <span aria-hidden="true">🔔</span> Upcoming Reminders
            </h2>
            <button
              type="button"
              className="btn btn-sm"
              style={{ background: 'rgba(255,243,229,0.18)', color: 'var(--warm-ivory)', minBlockSize: 30 }}
              onClick={() => {
                setRemError('');
                setRemModalOpen(true);
              }}
            >
              + Add
            </button>
          </div>

          <div className="reminders-body">
            {reminders.length === 0 ? (
              <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', paddingBlock: '1rem' }}>
                No upcoming reminders scheduled.
              </p>
            ) : (
              reminders.slice(0, 4).map((r) => (
                <div key={r.id} className="check-row">
                  <label className="check-label" style={{ gap: '0.55rem' }}>
                    <input
                      type="checkbox"
                      checked={r.completed}
                      onChange={() => onToggleReminder(r.id)}
                    />
                    <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                      🕒 {r.time}
                    </span>
                    <span className={r.completed ? 'is-struck' : ''} style={{ fontSize: '0.88rem' }}>
                      {r.title}
                    </span>
                  </label>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                    <span className={`pill ${r.tag?.toLowerCase() === 'today' ? 'pill-rose' : 'pill-olive'}`}>
                      {r.tag}
                    </span>
                    <button
                      type="button"
                      className="btn btn-danger-ghost btn-sm"
                      onClick={() => onDeleteReminder(r.id)}
                      aria-label={`Delete reminder ${r.title}`}
                    >
                      ✕
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </div>

      {/* 4. Bottom Row: Recent Memories, Quick Actions, Postcard */}
      <div className="dashboard-bottom">
        <section className="vintage-card" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.05rem' }}>
              📖 Recent Memories
            </h2>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => onNavigate('My Journal')}
            >
              View All →
            </button>
          </div>

          {latestMemory ? (
            <button
              type="button"
              onClick={() => onOpenMemoryDetail(latestMemory)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.95rem',
                background: 'transparent',
                border: 'none',
                padding: '0.25rem',
                borderRadius: 12,
                textAlign: 'start',
                cursor: 'pointer',
              }}
            >
              <PolaroidThumbnail />
              <div style={{ minInlineSize: 0, display: 'flex', flexDirection: 'column', gap: '0.28rem' }}>
                <strong style={{ fontFamily: 'var(--font-serif)', fontSize: '0.98rem', color: 'var(--text-dark)' }}>
                  {latestMemory.title}
                </strong>
                <p
                  style={{
                    fontSize: '0.82rem',
                    color: 'var(--text-muted)',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical',
                  }}
                >
                  {latestMemory.content}
                </p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', alignItems: 'center', marginBlockStart: '0.15rem' }}>
                  <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                    📅 {latestMemory.formattedDate}
                  </span>
                  <span className="pill pill-tan">😊 {latestMemory.mood}</span>
                </div>
              </div>
            </button>
          ) : (
            <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>No memories recorded yet.</p>
          )}
        </section>

        <section className="vintage-card">
          <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.05rem' }}>
            ⚡ Quick Actions
          </h2>
          <div className="quick-actions-grid">
            <button type="button" className="action-tile" onClick={() => onOpenQuickCreate('memory')}>
              <NavIcon type="JOURNAL" size={20} />
              <span>Write Memory</span>
            </button>
            <button type="button" className="action-tile" onClick={() => onOpenQuickCreate('letter')}>
              <NavIcon type="LETTERS" size={20} />
              <span>Write Letter</span>
            </button>
            <button type="button" className="action-tile" onClick={() => onOpenQuickCreate('goal')}>
              <NavIcon type="GOALS" size={20} />
              <span>Add Goal</span>
            </button>
            <button type="button" className="action-tile" onClick={() => onOpenQuickCreate('shopping')}>
              <NavIcon type="SHOPPING" size={20} />
              <span>Add Item</span>
            </button>
          </div>
        </section>

        <PostcardEtching />
      </div>

      {/* Add Task Dialog */}
      <ModalDialog open={taskModalOpen} onClose={() => setTaskModalOpen(false)} title="Add Daily Task" maxWidth="420px">
        <form onSubmit={handleTaskSubmit} noValidate>
          <div className="field-group">
            <label htmlFor="dash-task-title" className="field-label">
              Task Title <span aria-hidden="true">*</span>
            </label>
            <input
              id="dash-task-title"
              name="title"
              type="text"
              className="vintage-input"
              placeholder="e.g., Revise algorithms for 45 mins"
              value={taskTitle}
              onChange={(e) => {
                setTaskTitle(e.target.value);
                if (taskError) setTaskError('');
              }}
              aria-invalid={taskError ? 'true' : undefined}
              aria-describedby={taskError ? 'dash-task-err' : undefined}
              required
              autoFocus
            />
            {taskError && (
              <p id="dash-task-err" className="field-error" role="alert">
                <span aria-hidden="true">⚠</span> {taskError}
              </p>
            )}
          </div>
          <div className="dialog-footer">
            <button type="button" className="btn btn-secondary" onClick={() => setTaskModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-terracotta">
              Add Task
            </button>
          </div>
        </form>
      </ModalDialog>

      {/* Add Reminder Dialog */}
      <ModalDialog open={remModalOpen} onClose={() => setRemModalOpen(false)} title="Add Upcoming Reminder" maxWidth="440px">
        <form onSubmit={handleReminderSubmit} noValidate>
          <div className="field-group">
            <label htmlFor="dash-rem-title" className="field-label">
              Reminder Title <span aria-hidden="true">*</span>
            </label>
            <input
              id="dash-rem-title"
              name="title"
              type="text"
              className="vintage-input"
              placeholder="e.g., Evening Walk"
              value={remTitle}
              onChange={(e) => {
                setRemTitle(e.target.value);
                if (remError) setRemError('');
              }}
              aria-invalid={remError ? 'true' : undefined}
              aria-describedby={remError ? 'dash-rem-err' : undefined}
              required
              autoFocus
            />
            {remError && (
              <p id="dash-rem-err" className="field-error" role="alert">
                <span aria-hidden="true">⚠</span> {remError}
              </p>
            )}
          </div>

          <div className="field-group">
            <label htmlFor="dash-rem-time" className="field-label">
              Time
            </label>
            <input
              id="dash-rem-time"
              name="time"
              type="text"
              className="vintage-input"
              value={remTime}
              onChange={(e) => setRemTime(e.target.value)}
            />
          </div>

          <div className="field-group">
            <label htmlFor="dash-rem-tag" className="field-label">
              When
            </label>
            <select
              id="dash-rem-tag"
              name="tag"
              className="vintage-select"
              value={remTag}
              onChange={(e) => setRemTag(e.target.value)}
            >
              <option value="Today">Today</option>
              <option value="Tomorrow">Tomorrow</option>
              <option value="Upcoming">Upcoming</option>
            </select>
          </div>

          <div className="dialog-footer">
            <button type="button" className="btn btn-secondary" onClick={() => setRemModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-terracotta">
              Save Reminder
            </button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
}
