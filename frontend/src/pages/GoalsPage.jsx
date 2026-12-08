import { useEffect, useState } from 'react';
import { ModalDialog } from '../components/ModalDialog.jsx';

const GOAL_CATEGORIES = [
  'Academic',
  'Fitness',
  'Career',
  'Personal Development',
  'Lifestyle',
  'Other',
];

export function GoalsPage({
  goals,
  autoOpenAdd,
  onClearAutoOpen,
  onCreateGoal,
  onUpdateGoal,
  onDeleteGoal,
}) {
  const [filter, setFilter] = useState('All Goals');
  const [formOpen, setFormOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Academic');
  const [targetMonths, setTargetMonths] = useState('3');
  const [progress, setProgress] = useState('0');
  const [description, setDescription] = useState('');
  const [formError, setFormError] = useState('');

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [celebrationGoal, setCelebrationGoal] = useState(null);

  useEffect(() => {
    if (autoOpenAdd) {
      openCreateModal();
      onClearAutoOpen?.();
    }
  }, [autoOpenAdd, onClearAutoOpen]);

  const openCreateModal = () => {
    setTitle('');
    setCategory('Academic');
    setTargetMonths('3');
    setProgress('0');
    setDescription('');
    setFormError('');
    setFormOpen(true);
  };

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      setFormError('Goal title cannot be empty.');
      return;
    }
    const months = Number.parseInt(targetMonths, 10);
    if (!Number.isFinite(months) || months <= 0) {
      setFormError('Target duration must be at least 1 month.');
      return;
    }
    const prog = Number.parseInt(progress, 10);
    if (!Number.isFinite(prog) || prog < 0 || prog > 100) {
      setFormError('Progress must be between 0 and 100.');
      return;
    }

    try {
      await onCreateGoal({
        title: title.trim(),
        description: description.trim(),
        category,
        targetMonths: months,
        progress: prog,
      });
      setFormOpen(false);
    } catch (err) {
      setFormError(err.message);
    }
  };

  const adjustProgress = async (goal, nextProgress) => {
    const clamped = Math.max(0, Math.min(100, nextProgress));
    const res = await onUpdateGoal(goal.id, { progress: clamped });
    if (res?.newlyCompleted || (goal.progress < 100 && clamped >= 100)) {
      setCelebrationGoal(goal);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    await onDeleteGoal(deleteTarget.id);
    setDeleteTarget(null);
  };

  const visibleGoals = goals.filter((g) => {
    if (filter === 'Active Goals') return !g.completed;
    if (filter === 'Completed Goals') return g.completed;
    return true;
  });

  return (
    <div className="page-container">
      <header className="page-header">
        <div>
          <h1 className="page-title">My Goals</h1>
          <p className="page-subtitle">Small steps create beautiful journeys.</p>
        </div>
        <button type="button" className="btn btn-terracotta" onClick={openCreateModal}>
          + Add Goal
        </button>
      </header>

      <div className="filter-bar">
        <div className="filter-field">
          <label htmlFor="goal-filter">Filter</label>
          <select
            id="goal-filter"
            className="vintage-select"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            <option value="All Goals">All Goals</option>
            <option value="Active Goals">Active Goals</option>
            <option value="Completed Goals">Completed Goals</option>
          </select>
        </div>
      </div>

      {visibleGoals.length === 0 ? (
        <div className="empty-state">
          No goals in this category. Click &ldquo;+ Add Goal&rdquo; to create a new journey!
        </div>
      ) : (
        <ul role="list" style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
          {visibleGoals.map((goal) => (
            <li key={goal.id} className="vintage-card" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.6rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
                  <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.12rem', color: 'var(--text-dark)' }}>
                    {goal.title}
                  </h2>
                  <span className="pill pill-tan">{goal.category}</span>
                </div>
                <span className={`pill ${goal.completed ? 'pill-olive' : 'pill-rose'}`}>
                  {goal.completed ? '🏆 Completed' : '⚡ In Progress'}
                </span>
              </div>

              {goal.description && (
                <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>{goal.description}</p>
              )}

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                <div
                  className="progress-track"
                  role="progressbar"
                  aria-valuenow={goal.progress}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={`Progress for ${goal.title}`}
                >
                  <div
                    className={`progress-fill ${goal.completed ? 'is-complete' : ''}`}
                    style={{ inlineSize: `${goal.progress}%` }}
                  />
                </div>
                <strong style={{ fontSize: '0.86rem', color: 'var(--muted-olive)', minInlineSize: '3ch' }}>
                  {goal.progress}%
                </strong>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.6rem' }}>
                <span style={{ fontSize: '0.8rem', fontStyle: 'italic', color: 'var(--text-muted)' }}>
                  Target Date: {goal.formattedTargetDate}
                </span>

                <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={goal.progress <= 0 || goal.completed}
                    onClick={() => adjustProgress(goal, goal.progress - 10)}
                  >
                    -10%
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={goal.progress >= 100 || goal.completed}
                    onClick={() => adjustProgress(goal, goal.progress + 10)}
                  >
                    +10%
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    disabled={goal.completed}
                    onClick={() => adjustProgress(goal, 100)}
                  >
                    {goal.completed ? 'Completed ✓' : 'Mark Done'}
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => setDeleteTarget(goal)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      {/* Create Goal Modal */}
      <ModalDialog open={formOpen} onClose={() => setFormOpen(false)} title="Create New Goal" maxWidth="480px">
        <form onSubmit={handleCreateSubmit} noValidate>
          <div className="field-group">
            <label htmlFor="goal-title" className="field-label">
              Goal Title <span aria-hidden="true">*</span>
            </label>
            <input
              id="goal-title"
              type="text"
              className="vintage-input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              autoFocus
            />
          </div>

          <div className="field-group">
            <label htmlFor="goal-cat" className="field-label">
              Category
            </label>
            <select id="goal-cat" className="vintage-select" value={category} onChange={(e) => setCategory(e.target.value)}>
              {GOAL_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '0.75rem' }}>
            <div className="field-group">
              <label htmlFor="goal-months" className="field-label">
                Target in (Months)
              </label>
              <input
                id="goal-months"
                type="text"
                inputMode="numeric"
                className="vintage-input"
                value={targetMonths}
                onChange={(e) => setTargetMonths(e.target.value)}
              />
            </div>

            <div className="field-group">
              <label htmlFor="goal-prog" className="field-label">
                Current Progress (%)
              </label>
              <input
                id="goal-prog"
                type="text"
                inputMode="numeric"
                className="vintage-input"
                value={progress}
                onChange={(e) => setProgress(e.target.value)}
              />
            </div>
          </div>

          <div className="field-group">
            <label htmlFor="goal-desc" className="field-label">
              Goal Description / Notes
            </label>
            <textarea
              id="goal-desc"
              className="vintage-textarea"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          {formError && (
            <p className="field-error" role="alert" style={{ marginBlockEnd: '0.75rem' }}>
              <span aria-hidden="true">⚠</span> {formError}
            </p>
          )}

          <div className="dialog-footer">
            <button type="button" className="btn btn-secondary" onClick={() => setFormOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-terracotta">
              Save Goal
            </button>
          </div>
        </form>
      </ModalDialog>

      {/* Delete Goal Confirm */}
      <ModalDialog open={Boolean(deleteTarget)} onClose={() => setDeleteTarget(null)} title="Delete Goal?" maxWidth="420px">
        <p style={{ marginBlockEnd: '1rem', color: 'var(--text-muted)' }}>
          Delete goal &ldquo;{deleteTarget?.title}&rdquo;?
        </p>
        <div className="dialog-footer">
          <button type="button" className="btn btn-secondary" onClick={() => setDeleteTarget(null)} autoFocus>
            Cancel
          </button>
          <button type="button" className="btn btn-terracotta" onClick={confirmDelete}>
            Delete
          </button>
        </div>
      </ModalDialog>

      {/* 100% Goal Celebration */}
      <ModalDialog open={Boolean(celebrationGoal)} onClose={() => setCelebrationGoal(null)} title="Goal Completed! 🎉" maxWidth="420px">
        <p style={{ marginBlockEnd: '1rem', lineHeight: 1.6 }}>
          Congratulations! You achieved <strong>100%</strong> on &ldquo;{celebrationGoal?.title}&rdquo;!
        </p>
        <div className="dialog-footer">
          <button type="button" className="btn btn-primary" onClick={() => setCelebrationGoal(null)} autoFocus>
            Celebrate ✨
          </button>
        </div>
      </ModalDialog>
    </div>
  );
}
