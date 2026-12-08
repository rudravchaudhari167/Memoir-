import { useCallback, useEffect, useState } from 'react';
import { api } from './api/client.js';
import { NotificationsModal } from './components/NotificationsModal.jsx';
import { Sidebar } from './components/Sidebar.jsx';
import { DashboardPage } from './pages/DashboardPage.jsx';
import { GoalsPage } from './pages/GoalsPage.jsx';
import { JournalPage } from './pages/JournalPage.jsx';
import { JourneyPage } from './pages/JourneyPage.jsx';
import { LettersPage } from './pages/LettersPage.jsx';
import { SettingsPage } from './pages/SettingsPage.jsx';
import { ShoppingPage } from './pages/ShoppingPage.jsx';

export function App() {
  const [activePage, setActivePage] = useState('Dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [selectedMemoryId, setSelectedMemoryId] = useState(null);
  const [quickCreateTarget, setQuickCreateTarget] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, isError = false) => {
    setToast({ id: Date.now(), message, isError });
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  const refreshAll = useCallback(async () => {
    try {
      const payload = await api.getBootstrap();
      setData(payload);
      setLoadError('');
    } catch (err) {
      setLoadError(err.message || 'Unable to connect to TimeCapsule Java backend.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshAll();
    const interval = setInterval(refreshAll, 20000);
    return () => clearInterval(interval);
  }, [refreshAll]);

  useEffect(() => {
    document.title = `${activePage} | TimeCapsule`;
  }, [activePage]);

  const runMutation = useCallback(
    async (fn, successMsg) => {
      try {
        const result = await fn();
        await refreshAll();
        if (successMsg) showToast(successMsg);
        return result;
      } catch (err) {
        showToast(err.message || 'Action failed', true);
        throw err;
      }
    },
    [refreshAll, showToast]
  );

  const handleOpenQuickCreate = (target) => {
    setQuickCreateTarget(target);
    switch (target) {
      case 'memory':
        setActivePage('My Journal');
        break;
      case 'letter':
        setActivePage('Future Letters');
        break;
      case 'goal':
        setActivePage('My Goals');
        break;
      case 'shopping':
        setActivePage('Shopping List');
        break;
      default:
        break;
    }
  };

  if (loading) {
    return (
      <main className="main-stage" style={{ display: 'grid', placeItems: 'center', minBlockSize: '100dvh' }}>
        <p style={{ fontFamily: 'var(--font-serif)', fontSize: '1.15rem', color: 'var(--text-muted)' }}>
          Opening your TimeCapsule...
        </p>
      </main>
    );
  }

  if (loadError && !data) {
    return (
      <main className="main-stage" style={{ display: 'grid', placeItems: 'center', minBlockSize: '100dvh' }}>
        <div className="vintage-card" style={{ maxInlineSize: '460px', textAlign: 'center' }}>
          <h1 className="page-title" style={{ marginBlockEnd: '0.5rem' }}>
            Backend Offline
          </h1>
          <p style={{ color: 'var(--text-muted)', marginBlockEnd: '1rem' }}>{loadError}</p>
          <button type="button" className="btn btn-primary" onClick={refreshAll}>
            Retry Connection
          </button>
        </div>
      </main>
    );
  }

  return (
    <>
      <a href="#main-content" className="skip-link visually-hidden">
        Skip to main content
      </a>

      <div className="mobile-topbar">
        <strong style={{ fontFamily: 'var(--font-script)', fontSize: '1.35rem' }}>TimeCapsule</strong>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={() => setMobileMenuOpen((v) => !v)}
          aria-expanded={mobileMenuOpen}
        >
          ☰ Menu
        </button>
      </div>

      <div className="app-shell">
        <Sidebar
          activePage={activePage}
          onSelectPage={(page) => setActivePage(page)}
          lockedLettersCount={data.letters?.lockedCount ?? 0}
          isOpen={mobileMenuOpen}
          onClose={() => setMobileMenuOpen(false)}
        />

        <main id="main-content" className="main-stage vintage-scroll" tabIndex={-1}>
          {activePage === 'Dashboard' && (
            <DashboardPage
              data={data}
              onNavigate={setActivePage}
              onOpenNotifications={() => setNotificationsOpen(true)}
              onOpenQuickCreate={handleOpenQuickCreate}
              onOpenMemoryDetail={(memory) => {
                setSelectedMemoryId(memory.id);
                setActivePage('My Journal');
              }}
              onToggleTask={(id) => runMutation(() => api.toggleTask(id))}
              onCreateTask={(title) => runMutation(() => api.createTask(title), 'Task added')}
              onDeleteTask={(id) => runMutation(() => api.deleteTask(id), 'Task deleted')}
              onCreateReminder={(payload) => runMutation(() => api.createReminder(payload), 'Reminder added')}
              onToggleReminder={(id) => runMutation(() => api.toggleReminder(id))}
              onDeleteReminder={(id) => runMutation(() => api.deleteReminder(id), 'Reminder deleted')}
            />
          )}

          {activePage === 'My Journal' && (
            <JournalPage
              memories={data.memories || []}
              selectedMemoryId={selectedMemoryId}
              onClearSelectedMemory={() => setSelectedMemoryId(null)}
              autoOpenNew={quickCreateTarget === 'memory'}
              onClearAutoOpen={() => setQuickCreateTarget(null)}
              onCreateMemory={(payload) => runMutation(() => api.createMemory(payload), 'Memory saved!')}
              onUpdateMemory={(id, payload) => runMutation(() => api.updateMemory(id, payload), 'Memory updated!')}
              onDeleteMemory={(id) => runMutation(() => api.deleteMemory(id), 'Memory deleted')}
            />
          )}

          {activePage === 'Future Letters' && (
            <LettersPage
              lettersData={data.letters}
              autoOpenWrite={quickCreateTarget === 'letter'}
              onClearAutoOpen={() => setQuickCreateTarget(null)}
              onWriteLetter={(payload) =>
                runMutation(() => api.writeLetter(payload), 'Future letter sealed with a wax stamp!')
              }
              onDeleteLetter={(id) => runMutation(() => api.deleteLetter(id), 'Letter deleted')}
            />
          )}

          {activePage === 'My Goals' && (
            <GoalsPage
              goals={data.goals || []}
              autoOpenAdd={quickCreateTarget === 'goal'}
              onClearAutoOpen={() => setQuickCreateTarget(null)}
              onCreateGoal={(payload) => runMutation(() => api.createGoal(payload), 'Goal created!')}
              onUpdateGoal={(id, payload) => runMutation(() => api.updateGoal(id, payload))}
              onDeleteGoal={(id) => runMutation(() => api.deleteGoal(id), 'Goal deleted')}
            />
          )}

          {activePage === 'Shopping List' && (
            <ShoppingPage
              items={data.shoppingItems || []}
              autoOpenAdd={quickCreateTarget === 'shopping'}
              onClearAutoOpen={() => setQuickCreateTarget(null)}
              onCreateItem={(payload) => runMutation(() => api.createShoppingItem(payload), 'Item added!')}
              onToggleItem={(id) => runMutation(() => api.toggleShoppingItem(id))}
              onDeleteItem={(id) => runMutation(() => api.deleteShoppingItem(id), 'Item removed')}
            />
          )}

          {activePage === 'My Journey' && <JourneyPage data={data} />}

          {activePage === 'Settings' && (
            <SettingsPage
              data={data}
              onUpdateProfile={(userName) =>
                runMutation(() => api.updateProfile(userName), `Profile updated to ${userName}`)
              }
              onBackupData={(dir) =>
                runMutation(() => api.backupData(dir), `Backup saved to ${dir || 'timecapsule_backup'}`)
              }
              onRestoreData={(dir) =>
                runMutation(() => api.restoreData(dir), 'Data restored from backup!')
              }
              onClearAllData={() =>
                runMutation(() => api.clearAllData(), 'All data cleared and re-initialized')
              }
              onRunThreadDemo={() => api.runThreadDemo()}
            />
          )}
        </main>
      </div>

      <NotificationsModal
        open={notificationsOpen}
        onClose={() => setNotificationsOpen(false)}
        notifications={data.notifications || []}
        onMarkAllRead={() => runMutation(() => api.markAllNotificationsRead(), 'All notifications marked read')}
        onClearAll={() => runMutation(() => api.clearNotifications(), 'Notifications cleared')}
      />

      <div className="toast-region" aria-live="polite" aria-atomic="true">
        {toast && (
          <div className={`toast-pill ${toast.isError ? 'is-error' : ''}`} role={toast.isError ? 'alert' : 'status'}>
            <span aria-hidden="true">{toast.isError ? '⚠' : '✨'}</span>
            <span>{toast.message}</span>
          </div>
        )}
      </div>
    </>
  );
}
