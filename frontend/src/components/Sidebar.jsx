import { BotanicalSprig, HourglassLogo, NavIcon } from './VintageArtwork.jsx';

export const NAV_ITEMS = [
  { id: 'Dashboard', label: 'Dashboard', icon: 'DASHBOARD' },
  { id: 'My Journal', label: 'My Journal', icon: 'JOURNAL' },
  { id: 'Future Letters', label: 'Future Letters', icon: 'LETTERS' },
  { id: 'My Goals', label: 'My Goals', icon: 'GOALS' },
  { id: 'Shopping List', label: 'Shopping List', icon: 'SHOPPING' },
  { id: 'My Journey', label: 'My Journey', icon: 'JOURNEY' },
  { id: 'Settings', label: 'Settings', icon: 'SETTINGS' },
];

export function Sidebar({ activePage, onSelectPage, lockedLettersCount, isOpen, onClose }) {
  return (
    <>
      {isOpen && (
        <div
          className="sidebar-backdrop"
          onClick={onClose}
          aria-hidden="true"
        />
      )}
      <aside className={`sidebar vintage-scroll ${isOpen ? 'is-open' : ''}`} aria-label="Sidebar">
        <div>
          <div className="sidebar-brand">
            <HourglassLogo size={32} color="#F5E5D2" />
            <div className="sidebar-logo">TimeCapsule</div>
            <p className="sidebar-tagline">
              Write Today,
              <br />
              Relive Tomorrow.
            </p>
          </div>

          <nav aria-label="Primary">
            <ul className="nav-list" role="list">
              {NAV_ITEMS.map((item) => {
                const isSelected = activePage === item.id;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      className="nav-item-btn"
                      aria-current={isSelected ? 'page' : undefined}
                      onClick={() => {
                        onSelectPage(item.id);
                        onClose?.();
                      }}
                    >
                      <NavIcon type={item.icon} />
                      <span>{item.label}</span>
                      {item.id === 'Future Letters' && lockedLettersCount > 0 && (
                        <span className="nav-badge" aria-label={`${lockedLettersCount} locked letters`}>
                          {lockedLettersCount}
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>

        <div className="sidebar-note">
          <span className="tape-strip" aria-hidden="true" />
          <span>
            A small journal
            <br />
            for a big future... ♡
          </span>
          <BotanicalSprig size={34} color="#73745B" />
        </div>
      </aside>
    </>
  );
}
