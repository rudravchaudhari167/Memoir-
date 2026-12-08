import { useEffect, useState } from 'react';
import { ModalDialog } from '../components/ModalDialog.jsx';
import { NavIcon } from '../components/VintageArtwork.jsx';

const CATEGORIES = [
  'College Life',
  'Family',
  'Friends',
  'Travel',
  'Achievements',
  'Personal Moments',
  'Other',
];

const MOODS = ['Happy', 'Excited', 'Peaceful', 'Grateful', 'Sad', 'Nostalgic'];

export function JournalPage({
  memories,
  selectedMemoryId,
  onClearSelectedMemory,
  autoOpenNew,
  onClearAutoOpen,
  onCreateMemory,
  onUpdateMemory,
  onDeleteMemory,
}) {
  const [keyword, setKeyword] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [moodFilter, setMoodFilter] = useState('All');
  const [sortOrder, setSortOrder] = useState('newest');
  const [viewingId, setViewingId] = useState(selectedMemoryId || null);

  const [formOpen, setFormOpen] = useState(false);
  const [editingMemory, setEditingMemory] = useState(null);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('College Life');
  const [mood, setMood] = useState('Happy');
  const [location, setLocation] = useState('College Campus');
  const [content, setContent] = useState('');
  const [formError, setFormError] = useState('');

  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    if (selectedMemoryId) {
      setViewingId(selectedMemoryId);
      onClearSelectedMemory?.();
    }
  }, [selectedMemoryId, onClearSelectedMemory]);

  useEffect(() => {
    if (autoOpenNew) {
      openCreateModal();
      onClearAutoOpen?.();
    }
  }, [autoOpenNew, onClearAutoOpen]);

  const openCreateModal = () => {
    setEditingMemory(null);
    setTitle('');
    setCategory('College Life');
    setMood('Happy');
    setLocation('College Campus');
    setContent('');
    setFormError('');
    setFormOpen(true);
  };

  const openEditModal = (memory) => {
    setEditingMemory(memory);
    setTitle(memory.title || '');
    setCategory(memory.category || 'Personal Moments');
    setMood(memory.mood || 'Peaceful');
    setLocation(memory.location || '');
    setContent(memory.content || '');
    setFormError('');
    setFormOpen(true);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      setFormError('Memory title cannot be empty.');
      return;
    }
    if (!content.trim()) {
      setFormError('Memory description cannot be empty.');
      return;
    }

    try {
      if (editingMemory) {
        await onUpdateMemory(editingMemory.id, {
          title: title.trim(),
          content: content.trim(),
          category,
          mood,
        });
      } else {
        await onCreateMemory({
          title: title.trim(),
          content: content.trim(),
          category,
          mood,
          location: location.trim(),
          photoCaption: 'Cherished Moment',
        });
      }
      setFormOpen(false);
    } catch (err) {
      setFormError(err.message);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    await onDeleteMemory(deleteTarget.id);
    if (viewingId === deleteTarget.id) {
      setViewingId(null);
    }
    setDeleteTarget(null);
  };

  const viewingMemory = viewingId ? memories.find((m) => m.id === viewingId) : null;

  const filtered = memories
    .filter((m) => {
      if (categoryFilter !== 'All' && m.category?.toLowerCase() !== categoryFilter.toLowerCase()) {
        return false;
      }
      if (moodFilter !== 'All' && m.mood?.toLowerCase() !== moodFilter.toLowerCase()) {
        return false;
      }
      if (keyword.trim()) {
        const kw = keyword.toLowerCase().trim();
        const hay = `${m.title} ${m.content} ${m.category} ${m.mood} ${m.location || ''}`.toLowerCase();
        if (!hay.includes(kw)) return false;
      }
      return true;
    })
    .sort((a, b) =>
      sortOrder === 'newest'
        ? (b.dateCreated || '').localeCompare(a.dateCreated || '')
        : (a.dateCreated || '').localeCompare(b.dateCreated || '')
    );

  if (viewingMemory) {
    return (
      <div className="page-container">
        <article className="vintage-card" style={{ padding: '1.75rem 2rem', display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem' }}>
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => setViewingId(null)}>
              ← Back to Memories
            </button>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              <span className="pill pill-olive">{viewingMemory.category}</span>
              <span className="pill pill-rose">{viewingMemory.mood}</span>
            </div>
          </div>

          <div>
            <h1 className="page-title" style={{ fontFamily: 'var(--font-serif)' }}>
              {viewingMemory.title}
            </h1>
            <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)', fontStyle: 'italic', marginBlockStart: '0.3rem' }}>
              Recorded on {viewingMemory.formattedDate}
            </p>
          </div>

          <p style={{ fontFamily: 'var(--font-serif)', fontSize: '1.03rem', lineHeight: 1.75, whiteSpace: 'pre-wrap' }}>
            {viewingMemory.content}
          </p>

          {viewingMemory.isPhotoMemory && (
            <div className="pill pill-tan" style={{ alignSelf: 'flex-start', padding: '0.4rem 0.9rem' }}>
              📷 Location: {viewingMemory.location} • {viewingMemory.photoCaption}
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.65rem', paddingBlockStart: '0.5rem' }}>
            <button type="button" className="btn btn-secondary" onClick={() => openEditModal(viewingMemory)}>
              Edit Memory
            </button>
            <button type="button" className="btn btn-terracotta" onClick={() => setDeleteTarget(viewingMemory)}>
              Delete
            </button>
          </div>
        </article>

        <ModalDialog open={formOpen} onClose={() => setFormOpen(false)} title="Edit Memory" maxWidth="520px">
          <MemoryForm
            editing={Boolean(editingMemory)}
            title={title}
            setTitle={setTitle}
            category={category}
            setCategory={setCategory}
            mood={mood}
            setMood={setMood}
            location={location}
            setLocation={setLocation}
            content={content}
            setContent={setContent}
            error={formError}
            onSubmit={handleFormSubmit}
            onCancel={() => setFormOpen(false)}
          />
        </ModalDialog>

        <ModalDialog
          open={Boolean(deleteTarget)}
          onClose={() => setDeleteTarget(null)}
          title="Delete Memory?"
          maxWidth="420px"
        >
          <p style={{ marginBlockEnd: '1rem', color: 'var(--text-muted)' }}>
            Are you sure you want to delete &ldquo;{deleteTarget?.title}&rdquo;? This cannot be undone.
          </p>
          <div className="dialog-footer">
            <button type="button" className="btn btn-secondary" onClick={() => setDeleteTarget(null)} autoFocus>
              Cancel
            </button>
            <button type="button" className="btn btn-terracotta" onClick={confirmDelete}>
              Delete Memory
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
          <h1 className="page-title">My Journal</h1>
          <p className="page-subtitle">Every memory deserves a place in your story.</p>
        </div>
        <button type="button" className="btn btn-terracotta" onClick={openCreateModal}>
          + New Memory
        </button>
      </header>

      <search>
        <form className="filter-bar" onSubmit={(e) => e.preventDefault()}>
          <div className="filter-field" style={{ flex: '1 1 200px' }}>
            <label htmlFor="journal-search">🔍 Search</label>
            <input
              id="journal-search"
              type="search"
              className="vintage-input"
              placeholder="Title, mood, tags..."
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
            />
          </div>

          <div className="filter-field">
            <label htmlFor="journal-cat">Category</label>
            <select
              id="journal-cat"
              className="vintage-select"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              <option value="All">All Categories</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-field">
            <label htmlFor="journal-mood">Mood</label>
            <select
              id="journal-mood"
              className="vintage-select"
              value={moodFilter}
              onChange={(e) => setMoodFilter(e.target.value)}
            >
              <option value="All">All Moods</option>
              {MOODS.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-field">
            <label htmlFor="journal-sort">Sort</label>
            <select
              id="journal-sort"
              className="vintage-select"
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
            </select>
          </div>
        </form>
      </search>

      {filtered.length === 0 ? (
        <div className="empty-state">
          No memories match your query. Click &ldquo;+ New Memory&rdquo; to write one!
        </div>
      ) : (
        <ul role="list" style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
          {filtered.map((m) => (
            <li key={m.id}>
              <button
                type="button"
                className="vintage-card is-interactive"
                onClick={() => setViewingId(m.id)}
                style={{
                  inlineSize: '100%',
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '1rem',
                  textAlign: 'start',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flex: '1 1 320px', minInlineSize: 0 }}>
                  <span
                    style={{
                      width: 50,
                      height: 50,
                      borderRadius: 10,
                      background: '#f4e7d4',
                      border: '1px solid #d8c4aa',
                      color: 'var(--muted-olive)',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <NavIcon type="JOURNAL" size={22} />
                  </span>
                  <div style={{ minInlineSize: 0 }}>
                    <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.08rem', color: 'var(--text-dark)' }}>
                      {m.title}
                    </h2>
                    <p
                      style={{
                        fontSize: '0.86rem',
                        color: 'var(--text-muted)',
                        marginBlockStart: '0.2rem',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {m.content}
                    </p>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', flexWrap: 'wrap' }}>
                  <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>📅 {m.formattedDate}</span>
                  <span className="pill pill-olive">{m.category}</span>
                  <span className="pill pill-rose">{m.mood}</span>
                </div>
              </button>
            </li>
          ))}
        </ul>
      )}

      <ModalDialog
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editingMemory ? 'Edit Memory' : 'New Memory Entry'}
        maxWidth="540px"
      >
        <MemoryForm
          editing={Boolean(editingMemory)}
          title={title}
          setTitle={setTitle}
          category={category}
          setCategory={setCategory}
          mood={mood}
          setMood={setMood}
          location={location}
          setLocation={setLocation}
          content={content}
          setContent={setContent}
          error={formError}
          onSubmit={handleFormSubmit}
          onCancel={() => setFormOpen(false)}
        />
      </ModalDialog>
    </div>
  );
}

function MemoryForm({
  editing,
  title,
  setTitle,
  category,
  setCategory,
  mood,
  setMood,
  location,
  setLocation,
  content,
  setContent,
  error,
  onSubmit,
  onCancel,
}) {
  return (
    <form onSubmit={onSubmit} noValidate>
      <div className="field-group">
        <label htmlFor="mem-title" className="field-label">
          Memory Title <span aria-hidden="true">*</span>
        </label>
        <input
          id="mem-title"
          type="text"
          className="vintage-input"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
          autoFocus
        />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '0.75rem' }}>
        <div className="field-group">
          <label htmlFor="mem-cat" className="field-label">
            Category
          </label>
          <select id="mem-cat" className="vintage-select" value={category} onChange={(e) => setCategory(e.target.value)}>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div className="field-group">
          <label htmlFor="mem-mood" className="field-label">
            Mood
          </label>
          <select id="mem-mood" className="vintage-select" value={mood} onChange={(e) => setMood(e.target.value)}>
            {MOODS.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </div>
      </div>

      {!editing && (
        <div className="field-group">
          <label htmlFor="mem-location" className="field-label">
            Location / Photo Note
          </label>
          <input
            id="mem-location"
            type="text"
            className="vintage-input"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
          />
        </div>
      )}

      <div className="field-group">
        <label htmlFor="mem-content" className="field-label">
          Memory Description / Thoughts <span aria-hidden="true">*</span>
        </label>
        <textarea
          id="mem-content"
          className="vintage-textarea"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          required
        />
      </div>

      {error && (
        <p className="field-error" role="alert" style={{ marginBlockEnd: '0.75rem' }}>
          <span aria-hidden="true">⚠</span> {error}
        </p>
      )}

      <div className="dialog-footer">
        <button type="button" className="btn btn-secondary" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="btn btn-terracotta">
          {editing ? 'Update Memory' : 'Save Memory'}
        </button>
      </div>
    </form>
  );
}
