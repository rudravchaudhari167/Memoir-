package com.timecapsule.storage;

import com.timecapsule.model.*;
import java.io.*;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;

/**
 * Manages local file persistence and logging.
 * Demonstrates:
 * - Module III: File, FileReader, FileWriter, BufferedReader, BufferedWriter,
 *               Serialization, Deserialization, try-catch-finally, throws, custom exception handling.
 */
public final class FileManager {

    // Directory path in user's Library/Application Support/TimeCapsule/
    private static final String APP_DIR_NAME = "TimeCapsule";
    private static final String DATA_DIR_PATH;

    static {
        String userHome = System.getProperty("user.home");
        String osName = System.getProperty("os.name", "").toLowerCase();
        if (osName.contains("mac")) {
            DATA_DIR_PATH = userHome + File.separator + "Library" + File.separator + "Application Support" + File.separator + APP_DIR_NAME;
        } else {
            DATA_DIR_PATH = userHome + File.separator + ".timecapsule";
        }
    }

    private final File dataDirectory;
    private final File memoriesFile;
    private final File lettersFile;
    private final File goalsFile;
    private final File shoppingFile;
    private final File tasksFile;
    private final File remindersFile;
    private final File notificationsFile;
    private final File activityLogFile;
    private final File profileFile;

    public FileManager() {
        File targetDir = new File(DATA_DIR_PATH);
        boolean ready = targetDir.exists();
        if (!ready) {
            try {
                ready = targetDir.mkdirs();
            } catch (Exception e) {
                ready = false;
            }
        }

        // Test writability
        if (ready) {
            try {
                File testFile = new File(targetDir, ".write_test");
                if (testFile.createNewFile()) {
                    testFile.delete();
                } else {
                    ready = false;
                }
            } catch (Exception e) {
                ready = false;
            }
        }

        // If system app support directory is not writable (e.g. sandbox or permissions), fallback to workspace
        if (!ready) {
            targetDir = new File(System.getProperty("user.dir") + File.separator + "timecapsule_data");
            if (!targetDir.exists()) {
                targetDir.mkdirs();
            }
            System.out.println("[FileManager] Using local data directory at: " + targetDir.getAbsolutePath());
        } else {
            System.out.println("[FileManager] Application data directory ready at: " + targetDir.getAbsolutePath());
        }

        this.dataDirectory = targetDir;
        this.memoriesFile = new File(dataDirectory, "memories.dat");
        this.lettersFile = new File(dataDirectory, "letters.dat");
        this.goalsFile = new File(dataDirectory, "goals.dat");
        this.shoppingFile = new File(dataDirectory, "shopping.dat");
        this.tasksFile = new File(dataDirectory, "tasks.dat");
        this.remindersFile = new File(dataDirectory, "reminders.dat");
        this.notificationsFile = new File(dataDirectory, "notifications.dat");
        this.activityLogFile = new File(dataDirectory, "activity.log");
        this.profileFile = new File(dataDirectory, "profile.dat");

        // Initialize activity log file if absent
        if (!activityLogFile.exists()) {
            try {
                activityLogFile.createNewFile();
                logActivity("TimeCapsule system initialized data files.");
            } catch (IOException e) {
                System.err.println("[FileManager] Failed to initialize activity log: " + e.getMessage());
            }
        }
    }

    public String getDataDirPath() {
        return (dataDirectory != null) ? dataDirectory.getAbsolutePath() : DATA_DIR_PATH;
    }

    // ==========================================
    // MODULE III: ACTIVITY LOG (BufferedReader / BufferedWriter / FileReader / FileWriter)
    // ==========================================

    /**
     * Appends an entry to activity.log using FileWriter and BufferedWriter.
     */
    public synchronized void logActivity(String activity) {
        BufferedWriter writer = null;
        try {
            // FileWriter with append = true
            FileWriter fw = new FileWriter(activityLogFile, true);
            writer = new BufferedWriter(fw);
            String timestamp = LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss"));
            writer.write("[" + timestamp + "] " + activity);
            writer.newLine();
        } catch (IOException e) {
            System.err.println("[FileManager] Failed to write to activity log: " + e.getMessage());
        } finally {
            // Demonstrate try-catch-finally cleanup
            if (writer != null) {
                try {
                    writer.close();
                } catch (IOException e) {
                    System.err.println("[FileManager] Error closing log writer: " + e.getMessage());
                }
            }
        }
    }

    /**
     * Reads recent activity logs using FileReader and BufferedReader.
     */
    public synchronized ArrayList<String> readActivityLogs() {
        ArrayList<String> logs = new ArrayList<>();
        if (!activityLogFile.exists()) {
            return logs;
        }

        BufferedReader reader = null;
        try {
            FileReader fr = new FileReader(activityLogFile);
            reader = new BufferedReader(fr);
            String line;
            while ((line = reader.readLine()) != null) {
                logs.add(line);
            }
        } catch (IOException e) {
            System.err.println("[FileManager] Error reading activity log: " + e.getMessage());
        } finally {
            if (reader != null) {
                try {
                    reader.close();
                } catch (IOException e) {
                    System.err.println("[FileManager] Error closing log reader: " + e.getMessage());
                }
            }
        }
        return logs;
    }

    // ==========================================
    // MODULE III: OBJECT SERIALIZATION & DESERIALIZATION
    // ==========================================

    /**
     * Generic helper to serialize a list of serializable objects into a file.
     */
    private synchronized <T extends Serializable> void saveObjectList(File file, ArrayList<T> list) {
        ObjectOutputStream oos = null;
        try {
            FileOutputStream fos = new FileOutputStream(file);
            oos = new ObjectOutputStream(fos);
            oos.writeObject(list);
            oos.flush();
        } catch (IOException e) {
            System.err.println("[FileManager] Serialization error for " + file.getName() + ": " + e.getMessage());
        } finally {
            if (oos != null) {
                try {
                    oos.close();
                } catch (IOException e) {
                    System.err.println("[FileManager] Error closing ObjectOutputStream: " + e.getMessage());
                }
            }
        }
    }

    /**
     * Generic helper to deserialize a list of objects from a file.
     */
    @SuppressWarnings("unchecked")
    private synchronized <T extends Serializable> ArrayList<T> loadObjectList(File file) {
        if (!file.exists() || file.length() == 0) {
            return new ArrayList<>();
        }
        ObjectInputStream ois = null;
        try {
            FileInputStream fis = new FileInputStream(file);
            ois = new ObjectInputStream(fis);
            Object obj = ois.readObject();
            if (obj instanceof ArrayList<?>) {
                return (ArrayList<T>) obj;
            }
        } catch (IOException | ClassNotFoundException e) {
            System.err.println("[FileManager] Deserialization warning for " + file.getName() + " (corrupted or incompatible): " + e.getMessage());
        } finally {
            if (ois != null) {
                try {
                    ois.close();
                } catch (IOException e) {
                    System.err.println("[FileManager] Error closing ObjectInputStream: " + e.getMessage());
                }
            }
        }
        return new ArrayList<>();
    }

    // Specific save and load methods
    public synchronized void saveMemories(ArrayList<Memory> memories) {
        saveObjectList(memoriesFile, memories);
        logActivity("Saved " + memories.size() + " memories.");
    }

    public synchronized ArrayList<Memory> loadMemories() {
        ArrayList<Memory> list = loadObjectList(memoriesFile);
        if (list.isEmpty()) {
            list = createDefaultMemories();
            saveMemories(list);
        }
        return list;
    }

    public synchronized void saveLetters(ArrayList<FutureLetter> letters) {
        saveObjectList(lettersFile, letters);
        logActivity("Saved " + letters.size() + " future letters.");
    }

    public synchronized ArrayList<FutureLetter> loadLetters() {
        ArrayList<FutureLetter> list = loadObjectList(lettersFile);
        if (list.isEmpty()) {
            list = createDefaultLetters();
            saveLetters(list);
        }
        return list;
    }

    public synchronized void saveGoals(ArrayList<Goal> goals) {
        saveObjectList(goalsFile, goals);
        logActivity("Saved " + goals.size() + " goals.");
    }

    public synchronized ArrayList<Goal> loadGoals() {
        ArrayList<Goal> list = loadObjectList(goalsFile);
        if (list.isEmpty()) {
            list = createDefaultGoals();
            saveGoals(list);
        }
        return list;
    }

    public synchronized void saveShoppingItems(ArrayList<ShoppingItem> items) {
        saveObjectList(shoppingFile, items);
        logActivity("Saved " + items.size() + " shopping items.");
    }

    public synchronized ArrayList<ShoppingItem> loadShoppingItems() {
        ArrayList<ShoppingItem> list = loadObjectList(shoppingFile);
        if (list.isEmpty()) {
            list = createDefaultShoppingItems();
            saveShoppingItems(list);
        }
        return list;
    }

    public synchronized void saveTasks(ArrayList<Task> tasks) {
        saveObjectList(tasksFile, tasks);
    }

    public synchronized ArrayList<Task> loadTasks() {
        ArrayList<Task> list = loadObjectList(tasksFile);
        if (list.isEmpty()) {
            list = createDefaultTasks();
            saveTasks(list);
        }
        return list;
    }

    public synchronized void saveReminders(ArrayList<Reminder> reminders) {
        saveObjectList(remindersFile, reminders);
        logActivity("Saved " + reminders.size() + " reminders.");
    }

    public synchronized ArrayList<Reminder> loadReminders() {
        ArrayList<Reminder> list = loadObjectList(remindersFile);
        if (list.isEmpty()) {
            list = createDefaultReminders();
            saveReminders(list);
        }
        return list;
    }

    public synchronized void saveNotifications(ArrayList<AppNotification> notifications) {
        saveObjectList(notificationsFile, notifications);
    }

    public synchronized ArrayList<AppNotification> loadNotifications() {
        ArrayList<AppNotification> list = loadObjectList(notificationsFile);
        if (list.isEmpty()) {
            list = createDefaultNotifications();
            saveNotifications(list);
        }
        return list;
    }

    public synchronized void saveUserProfile(String userName) {
        try (PrintWriter pw = new PrintWriter(new FileWriter(profileFile))) {
            pw.println(userName);
        } catch (IOException e) {
            System.err.println("[FileManager] Error saving profile: " + e.getMessage());
        }
    }

    public synchronized String loadUserProfile() {
        if (!profileFile.exists()) {
            return "Rudra";
        }
        try (BufferedReader br = new BufferedReader(new FileReader(profileFile))) {
            String name = br.readLine();
            if (name != null && !name.trim().isEmpty()) {
                return name.trim();
            }
        } catch (IOException e) {
            System.err.println("[FileManager] Error loading profile: " + e.getMessage());
        }
        return "Rudra";
    }

    // ==========================================
    // BACKUP AND RESTORE
    // ==========================================

    public synchronized boolean backupData(File backupDir) {
        if (!backupDir.exists()) {
            backupDir.mkdirs();
        }
        File[] filesToBackup = {
            memoriesFile, lettersFile, goalsFile, shoppingFile, tasksFile, remindersFile, notificationsFile, activityLogFile, profileFile
        };
        boolean allSuccess = true;
        for (File src : filesToBackup) {
            if (src.exists()) {
                File dest = new File(backupDir, src.getName());
                try (InputStream in = new FileInputStream(src);
                     OutputStream out = new FileOutputStream(dest)) {
                    byte[] buffer = new byte[4096];
                    int bytesRead;
                    while ((bytesRead = in.read(buffer)) != -1) {
                        out.write(buffer, 0, bytesRead);
                    }
                } catch (IOException e) {
                    System.err.println("[FileManager] Backup failed for " + src.getName() + ": " + e.getMessage());
                    allSuccess = false;
                }
            }
        }
        logActivity("Backup executed to directory: " + backupDir.getAbsolutePath());
        return allSuccess;
    }

    public synchronized boolean restoreData(File backupDir) {
        if (!backupDir.exists() || !backupDir.isDirectory()) {
            return false;
        }
        File[] backedFiles = backupDir.listFiles();
        if (backedFiles == null) {
            return false;
        }
        boolean allSuccess = true;
        for (File src : backedFiles) {
            if (src.isFile() && (src.getName().endsWith(".dat") || src.getName().endsWith(".log"))) {
                File dest = new File(dataDirectory, src.getName());
                try (InputStream in = new FileInputStream(src);
                     OutputStream out = new FileOutputStream(dest)) {
                    byte[] buffer = new byte[4096];
                    int bytesRead;
                    while ((bytesRead = in.read(buffer)) != -1) {
                        out.write(buffer, 0, bytesRead);
                    }
                } catch (IOException e) {
                    System.err.println("[FileManager] Restore failed for " + src.getName() + ": " + e.getMessage());
                    allSuccess = false;
                }
            }
        }
        logActivity("Restored application data from: " + backupDir.getAbsolutePath());
        return allSuccess;
    }

    public synchronized void clearAllData() {
        File[] files = dataDirectory.listFiles();
        if (files != null) {
            for (File f : files) {
                if (f.isFile()) {
                    f.delete();
                }
            }
        }
        logActivity("All application data cleared by user.");
    }

    // ==========================================
    // DEFAULT SEEDED DATA (Matches user reference UI perfectly!)
    // ==========================================

    private ArrayList<Memory> createDefaultMemories() {
        ArrayList<Memory> list = new ArrayList<>();
        list.add(new PhotoMemory(
            "College Life Begins ✨",
            "A new chapter, new dreams. Walked through the college gates feeling nervous yet hopeful. Met wonderful batchmates and attended our first Computer Science orientation lecture.",
            "College Life",
            "Happy",
            "First day outside the CS block",
            "campus_morning.jpg",
            "College Quadrangle"
        ));
        list.add(new Memory(
            "Sunset at the Lake 🌅",
            "Spent the late evening listening to the gentle ripples of water and enjoying the golden horizon. A quiet moment to reflect and breathe amidst a busy week.",
            "Personal Moments",
            "Peaceful"
        ));
        list.add(new Memory(
            "First Hackathon Victory \uD83C\uDFC6",
            "Our team stayed awake the entire night debugging Java code and polishing the user interface. Winning 1st place in the freshman category was unforgettable!",
            "Achievements",
            "Excited"
        ));
        list.add(new Memory(
            "Weekend Family Dinner \uD83C\uDF7D\uFE0F",
            "Mom made her signature home recipes. We shared old childhood stories and laughed until our stomachs hurt. Incredibly grateful for these warm moments.",
            "Family",
            "Grateful"
        ));
        list.add(new Memory(
            "Late Night Tea with Roommates ☕",
            "Sitting by the hostel balcony sipping warm chai and discussing life, dreams, technology, and what the future holds for each of us.",
            "Friends",
            "Nostalgic"
        ));
        return list;
    }

    private ArrayList<FutureLetter> createDefaultLetters() {
        ArrayList<FutureLetter> list = new ArrayList<>();
        // 1 Locked Letter (Matching Reference UI: "1 Locked Letters")
        list.add(new FutureLetter(
            "A Letter to Graduate Me \uD83C\uDF93",
            "Dear Future Self,\n\nIf you are reading this, you have completed your degree! Remember the late nights studying algorithms and the doubts you overcame? I hope you stayed kind, humble, and curious. Never stop building what you love.\n\nWith love,\nPast Rudra",
            LocalDate.now().plusMonths(6)
        ));
        // 1 Unlocked Letter (for instant demonstration!)
        FutureLetter unlockedLetter = new FutureLetter(
            "Reflections of Freshman Year \uD83D\uDCDC",
            "Dear Future Self,\n\nYou survived your first semester examinations! Remember how nervous you were before the Object Oriented Technology lab viva? It all turned out fine. Keep believing in your abilities and celebrate small victories.\n\nWarmly,\nYour younger self",
            LocalDate.now().minusDays(3)
        );
        unlockedLetter.setSealed(false);
        list.add(unlockedLetter);
        return list;
    }

    private ArrayList<Goal> createDefaultGoals() {
        ArrayList<Goal> list = new ArrayList<>();
        // 2 Active Goals (Matching Reference UI: "2 Goals Active")
        list.add(new Goal(
            "Master Java & OOP Concepts",
            "Deep dive into Java syllabus: Multithreading, Generics, Collections, and Swing GUI development.",
            "Academic",
            LocalDate.now().minusDays(15),
            LocalDate.now().plusDays(45),
            75
        ));
        list.add(new Goal(
            "Build TimeCapsule Desktop App",
            "Create a full-fledged vintage scrapbook journal with robust local persistence and threading.",
            "Personal Development",
            LocalDate.now().minusDays(7),
            LocalDate.now().plusDays(10),
            65
        ));
        // 1 Completed Goal
        list.add(new Goal(
            "Set Up Development Workspace",
            "Configure JDK, IDE workspace, and project architecture.",
            "Academic",
            LocalDate.now().minusDays(20),
            LocalDate.now().minusDays(5),
            100
        ));
        return list;
    }

    private ArrayList<ShoppingItem> createDefaultShoppingItems() {
        ArrayList<ShoppingItem> list = new ArrayList<>();
        // 3 Pending Shopping Items (Matching Reference UI: "3 Shopping Items")
        list.add(new ShoppingItem("Classic Fountain Pen & Ink", 1, "Personal", 450.0, false));
        list.add(new ShoppingItem("Hardcover Journal Notebook", 2, "Books", 600.0, false));
        list.add(new ShoppingItem("Noise Cancelling Headphones", 1, "Electronics", 3500.0, false));
        // 1 Purchased item
        list.add(new ShoppingItem("Sticky Notes & Highlighter Set", 3, "College", 180.0, true));
        return list;
    }

    private ArrayList<Task> createDefaultTasks() {
        ArrayList<Task> list = new ArrayList<>();
        // 4 tasks matching reference image:
        // Complete Java Assignment (checked)
        // Practice DSA for 1 hour (checked)
        // Read a Book (unchecked)
        // Go for a Walk (unchecked)
        list.add(new Task("Complete Java Assignment", true));
        list.add(new Task("Practice DSA for 1 hour", true));
        list.add(new Task("Read a Book", false));
        list.add(new Task("Go for a Walk", false));
        return list;
    }

    private ArrayList<Reminder> createDefaultReminders() {
        ArrayList<Reminder> list = new ArrayList<>();
        // 3 reminders matching reference image:
        // 6:00 PM | Gym Workout | Today
        // 8:00 PM | Read a Book | Today
        // 10:00 PM | Plan for Next Week | Tomorrow
        list.add(new Reminder("Gym Workout", LocalDate.now(), "06:00 PM", "Today", false));
        list.add(new Reminder("Read a Book", LocalDate.now(), "08:00 PM", "Today", false));
        list.add(new Reminder("Plan for Next Week", LocalDate.now().plusDays(1), "10:00 PM", "Tomorrow", false));
        return list;
    }

    private ArrayList<AppNotification> createDefaultNotifications() {
        ArrayList<AppNotification> list = new ArrayList<>();
        list.add(new AppNotification("Welcome to TimeCapsule!", "Your digital memory journal is ready. Start by writing today's memory.", "GENERAL"));
        list.add(new AppNotification("Letter Ready", "A future letter 'Reflections of Freshman Year' has unlocked today!", "LETTER"));
        list.add(new AppNotification("Upcoming Reminder", "Gym Workout scheduled for 06:00 PM today.", "REMINDER"));
        return list;
    }
}
