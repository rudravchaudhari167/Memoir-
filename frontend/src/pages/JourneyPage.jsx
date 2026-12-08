export function JourneyPage({ data }) {
  const memories = [...(data.memories || [])].sort((a, b) =>
    (a.dateCreated || '').localeCompare(b.dateCreated || '')
  );

  const stats = [
    { label: 'Memories', value: memories.length },
    { label: 'Total Letters', value: data.letters?.totalCount ?? 0 },
    { label: 'Unlocked', value: data.letters?.unlockedCount ?? 0 },
    { label: 'Completed Goals', value: data.completedGoalsCount ?? 0 },
    { label: 'Frequent Mood', value: `${data.topMood || 'Peaceful'} 😊` },
  ];

  return (
    <div className="page-container">
      <header className="page-header">
        <div>
          <h1 className="page-title">My Journey</h1>
          <p className="page-subtitle">Every chapter made you who you are.</p>
        </div>
      </header>

      <section
        aria-label="Lifetime milestones"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
          gap: '0.8rem',
        }}
      >
        {stats.map((st) => (
          <div key={st.label} className="vintage-card" style={{ padding: '0.85rem 1rem' }}>
            <div style={{ fontFamily: 'var(--font-serif)', fontSize: '1.35rem', fontWeight: 700 }}>
              {st.value}
            </div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBlockStart: '0.15rem' }}>
              {st.label}
            </div>
          </div>
        ))}
      </section>

      {memories.length === 0 ? (
        <div className="empty-state">
          Your journey is just beginning. Save your first memory in My Journal!
        </div>
      ) : (
        <ol className="timeline-list">
          {memories.map((m, idx) => (
            <li key={m.id} className="timeline-item">
              <span className="timeline-node" aria-hidden="true">
                {idx + 1}
              </span>
              <article className="vintage-card" style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'baseline', gap: '0.5rem' }}>
                  <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.08rem', color: 'var(--text-dark)' }}>
                    {m.title}
                  </h2>
                  <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--muted-olive)' }}>
                    📅 {m.formattedDate} • {m.category}
                  </span>
                </div>
                <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', lineHeight: 1.6 }}>
                  {m.content}
                </p>
              </article>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
