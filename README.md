# TimeCapsule — Digital Memory Journal

> *"Write Today. Lock It Away. Relive Tomorrow."*

A complete, build-from-scratch desktop application built entirely with **Core Java (Java 17 / JDK 26)** and **Java Swing / Java2D**. Designed with an antique newspaper, vintage handwritten diary, and scrapbook aesthetic faithfully recreating the provided visual reference.

Developed for academic presentation and practical examination, covering all **Five College Syllabus Modules** using only pure Core Java without external frameworks or third-party libraries.

---

## 📸 Visual Identity & Design Palette

The interface is styled using custom Java2D vector painting and anti-aliased Swing components:

| Color Token | Hex Code | UI Application |
|---|---|---|
| **Antique Cream** | `#F5E5D2` | Active navigation pill, card borders, card highlight |
| **Warm Ivory** | `#FFF3E5` | Primary background, dialog surfaces |
| **Soft Peach** | `#F2D4B9` | Card hover states, accent badges |
| **Muted Olive** | `#73745B` | Section banners, buttons, progress fills, tags |
| **Deep Forest Green** | `#3D4432` | Left navigation sidebar background |
| **Warm Brown** | `#55402F` | Headings, serif typography, borders |
| **Dusty Rose** | `#DCA99A` | Reminder tags, highlight badges |
| **Terracotta** | `#BD7861` | Primary action buttons, wax seals, notification badges |

All visual elements — including the **Hourglass logo**, **Sunrise Mountain Mist banner**, **Botanical laurel branches**, **Sealed Envelopes with Terracotta Wax Seals**, **Scotch Taped Notes**, and **Postage Stamps** — are procedurally rendered in pure Java (`ArtisticDrawings.java`). The application works **100% offline** with zero external image dependencies.

---

## 🏛️ Project Structure

```
TimeCapsule/
│
├── src/
│   └── com/
│       └── timecapsule/
│           │
│           ├── Main.java                          # Application entry point & Swing launcher
│           ├── HeadlessTestRunner.java            # Automated verification test suite
│           │
│           ├── model/
│           │   ├── MemoryEntry.java               # Module I/II: Abstract base class with static block & counter
│           │   ├── Memory.java                    # Single inheritance & Searchable implementation
│           │   ├── PhotoMemory.java               # Multilevel inheritance (MemoryEntry -> Memory -> PhotoMemory)
│           │   ├── FutureLetter.java              # Single inheritance, Unlockable & Searchable implementation
│           │   ├── Goal.java                      # Goal tracking entity (0-100% progress, target date)
│           │   ├── ShoppingItem.java              # Vintage shopping checklist item
│           │   ├── Task.java                      # Daily task for 'Your Today's Progress'
│           │   ├── Reminder.java                  # Upcoming reminder entity
│           │   └── AppNotification.java           # In-app notification entity
│           │
│           ├── interfaces/
│           │   ├── Searchable.java                # Interface: boolean search(String keyword)
│           │   └── Unlockable.java                # Interface: boolean isUnlocked(), LocalDate getUnlockDate()
│           │
│           ├── service/
│           │   ├── MemoryService.java             # Collections (List, Set, Map), method overloading, iterators
│           │   ├── LetterService.java             # Future letter sealing and unlocking logic
│           │   ├── GoalService.java               # Milestone progress and completion alerts
│           │   ├── ShoppingService.java           # Shopping list and pricing management
│           │   ├── TaskService.java               # Daily task completion calculations
│           │   ├── ReminderService.java           # Reminder scheduling and active filtering
│           │   └── NotificationService.java       # In-app alert management
│           │
│           ├── storage/
│           │   └── FileManager.java               # Module III: Object Serialization & BufferedReader/BufferedWriter
│           │
│           ├── exception/
│           │   └── InvalidEntryException.java     # Module III: Custom checked exception
│           │
│           ├── thread/
│           │   ├── NotificationThread.java        # Module IV: Background daemon thread
│           │   └── SimpleCommunicationDemo.java   # Module IV: Inter-thread wait() and notify() demo
│           │
│           └── gui/
│               ├── MainFrame.java                 # 1450x900 JFrame with CardLayout & BorderLayout
│               ├── SidebarPanel.java              # Deep olive sidebar, hourglass logo, badge, taped note
│               ├── DashboardPanel.java            # Faithfully matches reference image
│               ├── JournalPanel.java              # Search, category/mood filters, sorting, detail view
│               ├── LettersPanel.java              # Vintage envelopes (locked/unlocked) with wax seal opening
│               ├── GoalsPanel.java                # Progress bars, milestones, 100% celebration
│               ├── ShoppingPanel.java             # Checklist, price calculator, counters
│               ├── JourneyPanel.java              # Chronological milestone timeline & stats
│               ├── SettingsPanel.java             # Profile edit, backups, live thread demo, about
│               ├── NotificationDialog.java        # Bell notification list with mark-read/clear
│               ├── VintageTheme.java              # Color tokens, typography, drawing utilities
│               └── components/
│                   ├── ArtisticDrawings.java      # Java2D procedural vector graphics
│                   ├── VintageButton.java         # Anti-aliased rounded buttons with hover feedback
│                   ├── VintageCard.java           # Rounded paper cards with soft drop shadows
│                   ├── VintageProgressBar.java    # Rounded olive green progress indicator
│                   └── VintageTextField.java      # Paper-textured input fields
│
├── build.sh                                       # One-click build script (produces TimeCapsule.jar)
├── run.sh                                         # One-click launch script
├── TimeCapsule.iml                                # IntelliJ IDEA module configuration
├── .idea/                                         # IntelliJ IDEA workspace & run configurations
└── README.md                                      # Documentation & Viva guide
```

---

## 🎯 Academic Syllabus Mapping (Modules I to V)

### **MODULE I — OOP & Java Basics**
- **Classes & Objects**: Structured domain models (`Memory`, `FutureLetter`, `Goal`, `ShoppingItem`, `Task`, `Reminder`).
- **Encapsulation**: Private instance variables protected with accessor (getter) and mutator (setter) methods with strict boundary validation.
- **Abstraction**: Abstract class `MemoryEntry` defining contract methods `displayEntry()` and `getCategory()`.
- **Polymorphism**:
  - *Dynamic / Runtime*: Method overriding in subclasses (`Memory.displayEntry()`, `PhotoMemory.displayEntry()`, `FutureLetter.displayEntry()`).
  - *Static / Compile-time*: Method overloading in `MemoryService` (`search(keyword)`, `search(keyword, category)`, `search(keyword, category, mood)`), and overloaded class constructors across all model entities.
- **Static Members & Static Block**:
  - `MemoryEntry.entryCounter` static tracker and `MemoryEntry.getEntryCounter()` static method.
  - `static { ... }` static initialization block in `MemoryEntry` and `FileManager`.
- **Control Structures**: `if-else` branching, `switch` statement for icon rendering and button styling, `for-each` loops, and `while` loops for collection iteration.

### **MODULE II — Inheritance, Interfaces & Packages**
- **Single Inheritance**:
  - `FutureLetter extends MemoryEntry`
  - `Memory extends MemoryEntry`
- **Multilevel Inheritance**:
  - `MemoryEntry` (Grandparent abstract class)
    └── `Memory` (Parent class)
        └── `PhotoMemory` (Child class adding photo caption, file path, and location)
- **Method Overriding & `super` Keyword**:
  - `PhotoMemory.displayEntry()` calls `super.displayEntry()` and augments with location and caption details.
  - Subclass constructors explicitly invoke parent constructors via `super(...)`.
- **`final` Keyword**:
  - Final methods in `MemoryEntry`: `public final String getId()` and `public final LocalDate getDateCreated()`.
  - Immutable application constants in `VintageTheme`.
- **Interfaces**:
  - `Searchable`: Declares `boolean search(String keyword)`. Implemented by `Memory`, `FutureLetter`, `Goal`, `ShoppingItem`, `Reminder`.
  - `Unlockable`: Declares `boolean isUnlocked()` and `LocalDate getUnlockDate()`. Implemented by `FutureLetter`.
- **Packages & Access Specifiers**:
  - Modular package hierarchy: `com.timecapsule.model`, `com.timecapsule.interfaces`, `com.timecapsule.service`, `com.timecapsule.storage`, `com.timecapsule.exception`, `com.timecapsule.thread`, `com.timecapsule.gui`, `com.timecapsule.gui.components`.
  - Rigorous use of `private`, `protected`, `public`, and default package-private visibility.

### **MODULE III — Exception Handling & File I/O**
- **Custom Checked Exception**:
  - `InvalidEntryException.java`: Enforces validation rules (empty title, empty content, invalid dates, negative prices).
- **`throw` and `throws`**:
  - Service methods declare `throws InvalidEntryException` and validate fields using `throw new InvalidEntryException("Title", "...");`.
- **`try-catch-finally`**:
  - All file streams and background operations guarantee resource cleanup in `finally` blocks (or try-with-resources).
- **Character Streams & Logging**:
  - Uses `FileWriter` and `BufferedWriter` to append human-readable log entries to `activity.log`.
  - Uses `FileReader` and `BufferedReader` to read and parse log history line-by-line.
- **Object Serialization & Deserialization**:
  - Models implement `java.io.Serializable`.
  - Uses `ObjectOutputStream` and `ObjectInputStream` for persistence across `memories.dat`, `letters.dat`, `goals.dat`, `shopping.dat`, `tasks.dat`, `reminders.dat`, and `notifications.dat`.
- **Fault-Tolerant Storage**:
  - Default realistic sample data matching the reference image is automatically seeded on first launch.
  - Automatically targets `~/Library/Application Support/TimeCapsule/` with fallback to local `./timecapsule_data/`.

### **MODULE IV — Multithreading & Collections Framework**
- **Java Collections Framework**:
  - **`List` / `ArrayList`**: Dynamic list storage for all memory, letter, goal, and shopping entries.
  - **`Set` / `HashSet`**: Extracted unique categories and mood tags in `MemoryService.getUniqueCategories()`.
  - **`Map` / `HashMap`**: Categorized grouping in `MemoryService.getMemoriesByCategoryMap()` and frequency counting in `getMostFrequentMood()`.
  - **`Iterator`**: Safe element traversal and conditional deletion across collections (e.g. `Iterator<Memory> it = memories.iterator();`).
  - **Generics**: Type-safe collections: `ArrayList<Memory>`, `HashSet<String>`, `Map<String, ArrayList<Memory>>`.
- **Multithreading**:
  - `NotificationThread` extends `Thread`: Runs as a background daemon thread checking letter unlock dates and approaching reminders every 20 seconds.
  - Uses thread methods: `start()`, `run()`, `sleep()`, `interrupt()`, `isInterrupted()`.
- **Thread Synchronization**:
  - Critical sections in `FileManager`, `MemoryService`, and `LetterService` use `synchronized` methods/blocks to prevent race conditions.
- **Inter-Thread Communication (`wait` & `notify`)**:
  - `SimpleCommunicationDemo.java`: Implements a bounded producer-consumer queue.
  - Producer (`JournalistThread`) places memory fragments into the buffer and invokes `wait()` when full.
  - Consumer (`ArchivistThread`) archives fragments and invokes `notifyAll()`.
  - **Live interactive execution** can be launched directly from **Settings -> Run Thread Demo Live ▶**!
- **Event Dispatch Thread Safety**:
  - Background thread UI updates are dispatched safely using `SwingUtilities.invokeLater()`.

### **MODULE V — GUI Programming & Event Handling**
- **Swing Components**: `JFrame`, `JPanel`, `JLabel`, `JButton`, `JTextField`, `JTextArea`, `JComboBox`, `JCheckBox`, `JProgressBar`, `JScrollPane`, `JDialog`, `JOptionPane`, `JPopupMenu`.
- **Layout Managers**:
  - `BorderLayout`: Root layout for `MainFrame`, individual cards, and panels.
  - `CardLayout`: High-performance seamless navigation between the 7 application pages.
  - `GridLayout`: Statistics cards row, Quick Actions grid, and form dialogs.
  - `GridBagLayout`: Responsive proportional split in dashboard (60% Today's Progress, 42% Reminders).
  - `BoxLayout`: Vertical task lists and timeline node flow.
  - `FlowLayout`: Filter bars, action buttons, and tag pill badges.
- **Event Handling Mechanisms**:
  - `ActionListener`: Button clicks, combo box filter updates, dialog submissions.
  - `MouseListener` / `MouseAdapter`: Card clicks, hover lighting effects, navigation selections.
  - `DocumentListener`: Real-time instant search filtering in Journal and Shopping lists.

---

## 🚀 How to Run the Application

### Option 1: Terminal Execution (Recommended)

1. Make sure you are in the project root directory:
   ```bash
   cd ~/Desktop/"OOT Miniproject"
   ```

2. Run the launch script:
   ```bash
   ./run.sh
   ```
   *(This script detects your installed JDK 17 / JDK 26, builds sources if needed, and launches the application.)*

3. Alternatively, compile and run manually:
   ```bash
   ./build.sh
   java -jar TimeCapsule.jar
   ```

### Option 2: IntelliJ IDEA

1. Open **IntelliJ IDEA**.
2. Select **Open** and choose the `OOT Miniproject` folder.
3. IntelliJ IDEA will automatically recognize the `.idea` and `TimeCapsule.iml` project structure.
4. Select the preconfigured **TimeCapsule** run configuration in the top toolbar and press **Run (Shift + F10)**.

### Option 3: Automated Verification Suite (Headless Test)
To verify all serialization, collections, and search logic without opening the GUI:
```bash
java -ea -cp bin com.timecapsule.HeadlessTestRunner
```

---

## 🌟 Application Walkthrough

### 1. Dashboard (Matches Reference Image)
- **Top Greeting**: Dynamic greeting ("Good Morning, Rudra!" / "Good Afternoon" / "Good Evening") with today's date badge.
- **Header Artwork**: Misty sunrise mountain silhouette, flying birds, and taped note *"Dream Big, Achieve More ♡"*.
- **4 Statistics Cards**: Live counts of Total Memories, Locked Letters, Active Goals, and Shopping Items (all clickable).
- **Your Today's Progress**: Interactive checkboxes for daily tasks, real-time completion percentage, rounded progress bar, and "+ Add Task".
- **Upcoming Reminders**: Deep olive header with time badges (6:00 PM Gym, 8:00 PM Book, 10:00 PM Plan) and "+ Add".
- **Recent Memories**: Polaroid preview card with date and mood pill.
- **Quick Actions**: 4 direct shortcut tiles (*Write Memory*, *Write Letter*, *Add Goal*, *Add Item*).
- **Postcard Note**: Etched vintage mountain sketch: *"Your future self is counting on you. ♡"*.

### 2. My Journal
- Real-time search by keyword across title, content, and tags.
- Dropdown filters for Category and Mood.
- Sort by Newest or Oldest first.
- "+ New Memory" opens modal dialog with title, description, category, mood, and photo memory support.
- Clicking any memory card opens a full detailed paper view with Edit and Delete options.

### 3. Future Letters (Signature Feature)
- **Locked Letters Tab**: Sealed vintage envelopes stamped with a terracotta wax seal. Displays title and unlock date. Content is locked and safely concealed.
- **Unlocked Letters Tab**: Letters that have reached their unlock date become unlocked. Clicking opens the letter view with aged parchment paper and a decorative postage stamp.
- **Application-Level Lock**: Uses `LocalDate.now().isBefore(unlockDate)`.
- Background daemon thread automatically detects when a letter reaches its unlock date and notifies the user!

### 4. My Goals
- Goal cards displaying title, category, target date, and progress bar (0–100%).
- Quick progress adjustment buttons (`-10%`, `+10%`, `Mark Done`).
- Reaching 100% triggers a goal completion celebration alert and updates statistics.

### 5. Shopping List
- Checklist with item name, quantity, category, and estimated price.
- Interactive checkboxes to toggle purchased status.
- Live summary counters for Total Items, Pending Items, and Purchased Items.

### 6. My Journey
- Chronological timeline connecting all personal milestones from past to present.
- Displays key lifetime metrics: Total Memories, Total Letters, Unlocked Letters, Completed Goals, and Most Frequent Mood.

### 7. Settings & Preferences
- **User Profile**: Change your display name to personalize greeting messages.
- **Backup & Restore**: Export all application data (`.dat` files) to any directory, or restore from a previous backup.
- **Live Thread Demo**: Run the Module IV `wait()` and `notify()` producer-consumer simulation live with real-time log output.
- **About TimeCapsule**: Academic information and project credits.

---

## 🎓 Oral Viva & Examination Q&A Guide

**Q1: How is Multilevel Inheritance demonstrated in your project?**
> *Answer:* `MemoryEntry` is the abstract base class containing common fields (`id`, `title`, `content`, `dateCreated`). `Memory` extends `MemoryEntry` (Single Inheritance). `PhotoMemory` extends `Memory` (Multilevel Inheritance), adding photo caption, file path, and location, while calling `super.displayEntry()` to reuse and augment base behavior.

**Q2: What is the purpose of the `Unlockable` and `Searchable` interfaces?**
> *Answer:* `Searchable` defines `boolean search(String keyword)`, allowing heterogeneous models (`Memory`, `Goal`, `ShoppingItem`, `Reminder`) to be searched uniformly. `Unlockable` defines `boolean isUnlocked()` and `LocalDate getUnlockDate()`, decoupling date-locking logic from the presentation layer.

**Q3: How do you handle invalid user input?**
> *Answer:* We defined a custom checked exception `InvalidEntryException`. In service classes (`MemoryService`, `LetterService`), methods validate input (e.g. empty titles, negative prices, past unlock dates) and use `throw new InvalidEntryException(...)`. The GUI catches it in a `try-catch` block and displays an informative error dialog without crashing.

**Q4: How does data persistence work without a database?**
> *Answer:* We use **Java Object Serialization**. Model classes implement `Serializable`. `FileManager` writes serialized object graphs via `ObjectOutputStream` into binary files (`memories.dat`, `letters.dat`, etc.) and restores them using `ObjectInputStream`. For audit history, `FileWriter` and `BufferedWriter` manage a readable `activity.log`.

**Q5: How does the application prevent the GUI from freezing during background tasks?**
> *Answer:* A separate daemon thread `NotificationThread` runs in the background to monitor unlock dates and reminders. When a state change occurs, updates to Swing GUI components are dispatched safely to the Event Dispatch Thread (EDT) using `SwingUtilities.invokeLater()`.

**Q6: How is Inter-Thread Communication demonstrated?**
> *Answer:* `SimpleCommunicationDemo.java` implements the classic Producer-Consumer pattern using a bounded memory buffer. When the buffer is full, the producer calls `wait()`. When the consumer consumes an item, it calls `notifyAll()` to wake the producer, and vice-versa. This can be viewed live in **Settings -> Run Thread Demo Live**.

---

*TimeCapsule — Crafted with pride using pure Core Java.*
