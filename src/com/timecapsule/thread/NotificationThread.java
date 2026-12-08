package com.timecapsule.thread;

import com.timecapsule.model.FutureLetter;
import com.timecapsule.service.LetterService;
import com.timecapsule.service.ReminderService;
import java.util.ArrayList;

/**
 * Background daemon thread periodically checking for unlocked future letters and approaching reminders.
 * Demonstrates:
 * - Module IV: Thread lifecycle, creating threads, Thread methods (start, sleep, interrupt),
 *              and thread synchronization across background checks.
 */
public class NotificationThread extends Thread {

    private static final long CHECK_INTERVAL_MS = 20000L; // 20 seconds

    public interface NotificationCallback {
        void onCheckCompleted(ArrayList<FutureLetter> newlyUnlocked);
    }

    private final LetterService letterService;
    private final ReminderService reminderService;
    private final NotificationCallback callback;
    private volatile boolean running = true;

    public NotificationThread(LetterService letterService, NotificationCallback callback) {
        this(letterService, null, callback);
    }

    @SuppressWarnings("this-escape")
    public NotificationThread(LetterService letterService, ReminderService reminderService, NotificationCallback callback) {
        super("TimeCapsule-NotificationDaemon");
        this.letterService = letterService;
        this.reminderService = reminderService;
        this.callback = callback;
        setDaemon(true); // Background daemon thread does not prevent JVM shutdown
    }

    @Override
    public void run() {
        System.out.println("[NotificationThread] Background daemon thread started.");
        while (running && !isInterrupted()) {
            try {
                // Thread synchronization on shared service objects (Module IV requirement)
                ArrayList<FutureLetter> unlocked;
                synchronized (letterService) {
                    unlocked = letterService.checkAndUnlockLetters();
                }

                // Verify active reminders under synchronization
                if (reminderService != null) {
                    synchronized (reminderService) {
                        reminderService.getActiveReminders();
                    }
                }

                if (callback != null && unlocked != null && !unlocked.isEmpty()) {
                    callback.onCheckCompleted(unlocked);
                }

                // Sleep for the defined interval
                Thread.sleep(CHECK_INTERVAL_MS);
            } catch (InterruptedException e) {
                System.out.println("[NotificationThread] Thread interrupted. Exiting gracefully.");
                running = false;
                Thread.currentThread().interrupt(); // Restore interrupted status
                break;
            } catch (Exception e) {
                System.err.println("[NotificationThread] Error during check: " + e.getMessage());
            }
        }
        System.out.println("[NotificationThread] Thread terminated.");
    }

    public void stopThread() {
        running = false;
        interrupt();
    }

    public LetterService getLetterService() {
        return letterService;
    }

    public ReminderService getReminderService() {
        return reminderService;
    }
}
