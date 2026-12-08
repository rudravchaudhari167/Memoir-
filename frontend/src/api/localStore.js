const STORAGE_KEY = 'timecapsule_web_data_v1';

function todayIso(offsetDays = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().slice(0, 10);
}

function addMonthsIso(months) {
  const d = new Date();
  d.setMonth(d.getMonth() + months);
  return d.toISOString().slice(0, 10);
}

function formatDisplayDate(isoDate) {
  if (!isoDate) return '';
  const [y, m, day] = isoDate.split('-').map(Number);
  const d = new Date(y, (m || 1) - 1, day || 1);
  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(d);
}

function formatTimestampNow() {
  return new Intl.DateTimeFormat('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    day: '2-digit',
    month: 'short',
  }).format(new Date());
}

function makeId() {
  return Math.random().toString(36).slice(2, 10);
}

function seedDefaultState() {
  const today = todayIso(0);
  const logTime = new Date().toISOString().replace('T', ' ').slice(0, 19);

  return {
    userName: 'Rudra',
    memories: [
      {
        id: 'mem1',
        title: 'College Life Begins ✨',
        content:
          'A new chapter, new dreams. Walked through the college gates feeling nervous yet hopeful. Met wonderful batchmates and attended our first Computer Science orientation lecture.',
        category: 'College Life',
        mood: 'Happy',
        tags: '',
        dateCreated: today,
        isPhotoMemory: true,
        photoCaption: 'First day outside the CS block',
        photoPath: 'campus_morning.jpg',
        location: 'College Quadrangle',
      },
      {
        id: 'mem2',
        title: 'Sunset at the Lake 🌅',
        content:
          'Spent the late evening listening to the gentle ripples of water and enjoying the golden horizon. A quiet moment to reflect and breathe amidst a busy week.',
        category: 'Personal Moments',
        mood: 'Peaceful',
        tags: '',
        dateCreated: todayIso(-2),
        isPhotoMemory: false,
      },
      {
        id: 'mem3',
        title: 'First Hackathon Victory 🏆',
        content:
          'Our team stayed awake the entire night debugging code and polishing the user interface. Winning 1st place in the freshman category was unforgettable!',
        category: 'Achievements',
        mood: 'Excited',
        tags: '',
        dateCreated: todayIso(-5),
        isPhotoMemory: false,
      },
      {
        id: 'mem4',
        title: 'Weekend Family Dinner 🍽️',
        content:
          'Mom made her signature home recipes. We shared old childhood stories and laughed until our stomachs hurt. Incredibly grateful for these warm moments.',
        category: 'Family',
        mood: 'Grateful',
        tags: '',
        dateCreated: todayIso(-8),
        isPhotoMemory: false,
      },
      {
        id: 'mem5',
        title: 'Late Night Tea with Roommates ☕',
        content:
          'Sitting by the hostel balcony sipping warm chai and discussing life, dreams, technology, and what the future holds for each of us.',
        category: 'Friends',
        mood: 'Nostalgic',
        tags: '',
        dateCreated: todayIso(-12),
        isPhotoMemory: false,
      },
    ],
    letters: [
      {
        id: 'let1',
        title: 'A Letter to Graduate Me 🎓',
        content:
          'Dear Future Self,\n\nIf you are reading this, you have completed your degree! Remember the late nights studying algorithms and the doubts you overcame? I hope you stayed kind, humble, and curious. Never stop building what you love.\n\nWith love,\nPast Rudra',
        dateCreated: today,
        unlockDate: addMonthsIso(6),
        sealed: true,
        stampStyle: 'star',
        paperStyle: 'parchment',
        sealColor: 'terracotta',
      },
      {
        id: 'let2',
        title: 'Reflections of Freshman Year 📜',
        content:
          'Dear Future Self,\n\nYou survived your first semester examinations! Remember how nervous you were before the Object Oriented Technology lab viva? It all turned out fine. Keep believing in your abilities and celebrate small victories.\n\nWarmly,\nYour younger self',
        dateCreated: todayIso(-30),
        unlockDate: todayIso(-3),
        sealed: false,
        stampStyle: 'botanical',
        paperStyle: 'ruled',
        sealColor: 'olive',
      },
    ],
    goals: [
      {
        id: 'goal1',
        title: 'Master Java & React Concepts',
        description:
          'Deep dive into OOP architecture, Multithreading, Collections, and modern React web UI development.',
        category: 'Academic',
        startDate: todayIso(-15),
        targetDate: todayIso(45),
        progress: 75,
        completed: false,
      },
      {
        id: 'goal2',
        title: 'Build TimeCapsule Web App',
        description:
          'Create a full-fledged vintage scrapbook journal with clean persistence and responsive UI.',
        category: 'Personal Development',
        startDate: todayIso(-7),
        targetDate: todayIso(10),
        progress: 65,
        completed: false,
      },
      {
        id: 'goal3',
        title: 'Set Up Development Workspace',
        description: 'Configure JDK, Node.js, GitHub repository, and project architecture.',
        category: 'Academic',
        startDate: todayIso(-20),
        targetDate: todayIso(-5),
        progress: 100,
        completed: true,
      },
    ],
    shoppingItems: [
      { id: 'shop1', name: 'Classic Fountain Pen & Ink', quantity: 1, category: 'Personal', estimatedPrice: 450, purchased: false },
      { id: 'shop2', name: 'Hardcover Journal Notebook', quantity: 2, category: 'Books', estimatedPrice: 600, purchased: false },
      { id: 'shop3', name: 'Noise Cancelling Headphones', quantity: 1, category: 'Electronics', estimatedPrice: 3500, purchased: false },
      { id: 'shop4', name: 'Sticky Notes & Highlighter Set', quantity: 3, category: 'College', estimatedPrice: 180, purchased: true },
    ],
    tasks: [
      { id: 'task1', title: 'Complete Java Assignment', completed: true, date: today },
      { id: 'task2', title: 'Practice DSA for 1 hour', completed: true, date: today },
      { id: 'task3', title: 'Read a Book', completed: false, date: today },
      { id: 'task4', title: 'Go for a Walk', completed: false, date: today },
    ],
    reminders: [
      { id: 'rem1', title: 'Gym Workout', date: today, time: '06:00 PM', tag: 'Today', completed: false },
      { id: 'rem2', title: 'Read a Book', date: today, time: '08:00 PM', tag: 'Today', completed: false },
      { id: 'rem3', title: 'Plan for Next Week', date: todayIso(1), time: '10:00 PM', tag: 'Tomorrow', completed: false },
    ],
    notifications: [
      {
        id: 'notif1',
        title: 'Welcome to TimeCapsule!',
        message: 'Your digital memory journal is ready. Start by writing today’s memory.',
        timestamp: formatTimestampNow(),
        read: false,
        type: 'GENERAL',
      },
      {
        id: 'notif2',
        title: 'Letter Ready',
        message: "A future letter 'Reflections of Freshman Year' has unlocked today!",
        timestamp: formatTimestampNow(),
        read: false,
        type: 'LETTER',
      },
      {
        id: 'notif3',
        title: 'Upcoming Reminder',
        message: 'Gym Workout scheduled for 06:00 PM today.',
        timestamp: formatTimestampNow(),
        read: false,
        type: 'REMINDER',
      },
    ],
    activityLogs: [`[${logTime}] TimeCapsule browser storage initialized.`],
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch {
    // ignore corrupted cache and re-seed
  }
  const seeded = seedDefaultState();
  saveState(seeded);
  return seeded;
}

function saveState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function addLog(state, message) {
  const ts = new Date().toISOString().replace('T', ' ').slice(0, 19);
  state.activityLogs = [...(state.activityLogs || []), `[${ts}] ${message}`].slice(-100);
}

function unlockDueLetters(state) {
  const today = todayIso(0);
  let changed = false;
  for (const letter of state.letters) {
    const isUnlocked = letter.unlockDate <= today;
    if (letter.sealed && isUnlocked) {
      letter.sealed = false;
      changed = true;
      addLog(state, `Future letter unlocked today: '${letter.title}'`);
      state.notifications.unshift({
        id: makeId(),
        title: 'Future Letter Unlocked! 📩',
        message: `Your sealed letter '${letter.title}' is now ready to open and relive.`,
        timestamp: formatTimestampNow(),
        read: false,
        type: 'LETTER',
      });
    }
  }
  if (changed) {
    saveState(state);
  }
}

function computeTopMood(memories) {
  if (!memories.length) return 'Peaceful';
  const counts = {};
  for (const m of memories) {
    const mood = m.mood || 'Peaceful';
    counts[mood] = (counts[mood] || 0) + 1;
  }
  return Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0];
}

export const localStore = {
  getBootstrap() {
    const state = loadState();
    unlockDueLetters(state);

    const today = todayIso(0);
    const memories = [...state.memories]
      .sort((a, b) => (b.dateCreated || '').localeCompare(a.dateCreated || ''))
      .map((m) => ({ ...m, formattedDate: formatDisplayDate(m.dateCreated) }));

    const locked = [];
    const unlocked = [];
    for (const l of state.letters) {
      const isUnlocked = l.unlockDate <= today;
      const dto = {
        ...l,
        content: isUnlocked ? l.content : '',
        formattedDate: formatDisplayDate(l.dateCreated),
        formattedUnlockDate: formatDisplayDate(l.unlockDate),
        unlocked: isUnlocked,
        sealed: !isUnlocked,
        stampStyle: l.stampStyle || 'hourglass',
        paperStyle: l.paperStyle || 'parchment',
        sealColor: l.sealColor || 'terracotta',
      };
      if (isUnlocked) unlocked.push(dto);
      else locked.push(dto);
    }

    const goals = state.goals.map((g) => ({
      ...g,
      completed: g.completed || g.progress >= 100,
      formattedTargetDate: formatDisplayDate(g.targetDate),
    }));

    const tasks = state.tasks;
    const completedTasks = tasks.filter((t) => t.completed).length;
    const taskCompletion = tasks.length ? Math.round((completedTasks / tasks.length) * 100) : 100;

    return {
      storageMode: 'browser',
      userName: state.userName || 'Rudra',
      dataDirPath: 'Browser localStorage (Standalone Web Mode)',
      memories,
      uniqueCategories: [...new Set(memories.map((m) => m.category))],
      topMood: computeTopMood(memories),
      letters: {
        locked,
        unlocked,
        lockedCount: locked.length,
        unlockedCount: unlocked.length,
        totalCount: locked.length + unlocked.length,
      },
      goals,
      activeGoalsCount: goals.filter((g) => !g.completed).length,
      completedGoalsCount: goals.filter((g) => g.completed).length,
      shoppingItems: state.shoppingItems,
      pendingShoppingCount: state.shoppingItems.filter((i) => !i.purchased).length,
      purchasedShoppingCount: state.shoppingItems.filter((i) => i.purchased).length,
      totalShoppingCount: state.shoppingItems.length,
      tasks,
      taskCompletion,
      reminders: state.reminders.map((r) => ({ ...r, formattedDate: formatDisplayDate(r.date) })),
      notifications: state.notifications,
      unreadNotifications: state.notifications.filter((n) => !n.read).length,
      activityLogs: state.activityLogs || [],
    };
  },

  createMemory(payload) {
    const title = (payload.title || '').trim();
    const content = (payload.content || '').trim();
    if (!title) throw new Error('Memory title cannot be empty.');
    if (!content) throw new Error('Memory description cannot be empty.');

    const state = loadState();
    const location = (payload.location || '').trim();
    const memory = {
      id: makeId(),
      title,
      content,
      category: payload.category || 'Personal Moments',
      mood: payload.mood || 'Peaceful',
      tags: '',
      dateCreated: todayIso(0),
      isPhotoMemory: Boolean(location),
      photoCaption: location ? payload.photoCaption || 'Cherished Moment' : undefined,
      photoPath: location ? 'photo.jpg' : undefined,
      location: location || undefined,
    };
    state.memories.unshift(memory);
    addLog(state, `Saved new memory: '${title}'`);
    saveState(state);
    return memory;
  },

  updateMemory(id, payload) {
    const title = (payload.title || '').trim();
    const content = (payload.content || '').trim();
    if (!title) throw new Error('Memory title cannot be empty.');
    if (!content) throw new Error('Memory description cannot be empty.');

    const state = loadState();
    const target = state.memories.find((m) => m.id === id);
    if (!target) throw new Error('Memory not found.');
    target.title = title;
    target.content = content;
    target.category = payload.category || target.category;
    target.mood = payload.mood || target.mood;
    addLog(state, `Updated memory: '${title}'`);
    saveState(state);
    return { ok: true };
  },

  deleteMemory(id) {
    const state = loadState();
    state.memories = state.memories.filter((m) => m.id !== id);
    saveState(state);
    return { ok: true };
  },

  writeLetter(payload) {
    const title = (payload.title || '').trim();
    const content = (payload.content || '').trim();
    const unlockDate = (payload.unlockDate || '').trim();
    if (!title) throw new Error('Letter title cannot be empty.');
    if (!content) throw new Error('Letter content cannot be empty.');
    if (!unlockDate || unlockDate <= todayIso(0)) {
      throw new Error('Unlock date must be in the future!');
    }

    const state = loadState();
    const letter = {
      id: makeId(),
      title,
      content,
      dateCreated: todayIso(0),
      unlockDate,
      sealed: true,
      stampStyle: payload.stampStyle || 'hourglass',
      paperStyle: payload.paperStyle || 'parchment',
      sealColor: payload.sealColor || 'terracotta',
    };
    state.letters.unshift(letter);
    addLog(state, `Sealed future letter: '${title}' to unlock on ${formatDisplayDate(unlockDate)}`);
    saveState(state);
    return letter;
  },

  deleteLetter(id) {
    const state = loadState();
    state.letters = state.letters.filter((l) => l.id !== id);
    saveState(state);
    return { ok: true };
  },

  createGoal(payload) {
    const title = (payload.title || '').trim();
    if (!title) throw new Error('Goal title cannot be empty.');

    const months = Math.max(1, Number.parseInt(payload.targetMonths, 10) || 3);
    const progress = Math.max(0, Math.min(100, Number.parseInt(payload.progress, 10) || 0));
    const state = loadState();
    const goal = {
      id: makeId(),
      title,
      description: (payload.description || '').trim(),
      category: payload.category || 'Personal Development',
      startDate: todayIso(0),
      targetDate: payload.targetDate || addMonthsIso(months),
      progress,
      completed: progress >= 100,
    };
    state.goals.unshift(goal);
    addLog(state, `Created new goal: ${title}`);
    saveState(state);
    return goal;
  },

  updateGoal(id, payload) {
    const state = loadState();
    const goal = state.goals.find((g) => g.id === id);
    if (!goal) throw new Error('Goal not found.');
    const wasCompleted = goal.completed || goal.progress >= 100;
    const nextProgress = Math.max(0, Math.min(100, Number(payload.progress ?? goal.progress)));
    goal.progress = nextProgress;
    goal.completed = nextProgress >= 100;
    const newlyCompleted = !wasCompleted && goal.completed;
    if (newlyCompleted) {
      addLog(state, `Celebration! Goal achieved 100%: ${goal.title}`);
      state.notifications.unshift({
        id: makeId(),
        title: 'Goal Accomplished! 🏆',
        message: `Congratulations! You completed: '${goal.title}'`,
        timestamp: formatTimestampNow(),
        read: false,
        type: 'GOAL',
      });
    }
    saveState(state);
    return { goal, newlyCompleted };
  },

  deleteGoal(id) {
    const state = loadState();
    state.goals = state.goals.filter((g) => g.id !== id);
    saveState(state);
    return { ok: true };
  },

  createShoppingItem(payload) {
    const name = (payload.name || '').trim();
    if (!name) throw new Error('Item name cannot be empty.');
    const state = loadState();
    const item = {
      id: makeId(),
      name,
      quantity: Math.max(1, Number.parseInt(payload.quantity, 10) || 1),
      category: payload.category || 'Personal',
      estimatedPrice: Math.max(0, Number(payload.estimatedPrice) || 0),
      purchased: false,
    };
    state.shoppingItems.unshift(item);
    addLog(state, `Added shopping item: ${name}`);
    saveState(state);
    return item;
  },

  toggleShoppingItem(id) {
    const state = loadState();
    const item = state.shoppingItems.find((i) => i.id === id);
    if (item) {
      item.purchased = !item.purchased;
      saveState(state);
    }
    return { ok: true };
  },

  deleteShoppingItem(id) {
    const state = loadState();
    state.shoppingItems = state.shoppingItems.filter((i) => i.id !== id);
    saveState(state);
    return { ok: true };
  },

  createTask(title) {
    const clean = (title || '').trim();
    if (!clean) throw new Error('Task title cannot be empty.');
    const state = loadState();
    state.tasks.push({ id: makeId(), title: clean, completed: false, date: todayIso(0) });
    saveState(state);
    return { ok: true };
  },

  toggleTask(id) {
    const state = loadState();
    const task = state.tasks.find((t) => t.id === id);
    if (task) {
      task.completed = !task.completed;
      saveState(state);
    }
    return { ok: true };
  },

  deleteTask(id) {
    const state = loadState();
    state.tasks = state.tasks.filter((t) => t.id !== id);
    saveState(state);
    return { ok: true };
  },

  createReminder(payload) {
    const title = (payload.title || '').trim();
    if (!title) throw new Error('Reminder title cannot be empty.');
    const state = loadState();
    const tag = payload.tag || 'Today';
    const rem = {
      id: makeId(),
      title,
      date: tag.toLowerCase() === 'tomorrow' ? todayIso(1) : todayIso(0),
      time: payload.time || '06:00 PM',
      tag,
      completed: false,
    };
    state.reminders.push(rem);
    addLog(state, `Added reminder: ${title}`);
    saveState(state);
    return rem;
  },

  toggleReminder(id) {
    const state = loadState();
    const rem = state.reminders.find((r) => r.id === id);
    if (rem) {
      rem.completed = !rem.completed;
      saveState(state);
    }
    return { ok: true };
  },

  deleteReminder(id) {
    const state = loadState();
    state.reminders = state.reminders.filter((r) => r.id !== id);
    saveState(state);
    return { ok: true };
  },

  markAllNotificationsRead() {
    const state = loadState();
    state.notifications.forEach((n) => {
      n.read = true;
    });
    saveState(state);
    return { ok: true };
  },

  clearNotifications() {
    const state = loadState();
    state.notifications = [];
    saveState(state);
    return { ok: true };
  },

  updateProfile(userName) {
    const clean = (userName || '').trim();
    if (!clean) throw new Error('Profile name cannot be empty.');
    const state = loadState();
    state.userName = clean;
    addLog(state, `Updated profile name to ${clean}`);
    saveState(state);
    return { userName: clean };
  },

  clearAllData() {
    localStorage.removeItem(STORAGE_KEY);
    seedDefaultState();
    return { ok: true };
  },

  runThreadDemo() {
    return {
      logs: [
        "[Journalist] Produced memory fragment: 'First Day on College Campus' (Buffer size: 1)",
        "[Journalist] Produced memory fragment: 'Midnight Coffee with Friends' (Buffer size: 2)",
        "[Archivist] Archived memory fragment: 'First Day on College Campus' (Remaining: 1)",
        "[Journalist] Produced memory fragment: 'Solving the Recursion Bug' (Buffer size: 2)",
        '[Journalist] Buffer is full (2/2). Waiting for Archivist to consume...',
        "[Archivist] Archived memory fragment: 'Midnight Coffee with Friends' (Remaining: 1)",
        "[Journalist] Produced memory fragment: 'Watching the Golden Sunset' (Buffer size: 2)",
        '[Journalist] Buffer is full (2/2). Waiting for Archivist to consume...',
        "[Archivist] Archived memory fragment: 'Solving the Recursion Bug' (Remaining: 1)",
        "[Journalist] Produced memory fragment: 'Letter Written to Future Self' (Buffer size: 2)",
        "[Archivist] Archived memory fragment: 'Watching the Golden Sunset' (Remaining: 1)",
        "[Archivist] Archived memory fragment: 'Letter Written to Future Self' (Remaining: 0)",
      ],
    };
  },
};
