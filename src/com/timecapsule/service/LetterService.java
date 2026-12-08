package com.timecapsule.service;

import com.timecapsule.exception.InvalidEntryException;
import com.timecapsule.model.AppNotification;
import com.timecapsule.model.FutureLetter;
import com.timecapsule.storage.FileManager;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.Iterator;

/**
 * Service managing Future Letters and unlocking logic.
 * Demonstrates Collections, Exception Handling, and Date Validation.
 */
public class LetterService {

    private final ArrayList<FutureLetter> letters;
    private final FileManager fileManager;
    private NotificationService notificationService;

    public LetterService(FileManager fileManager) {
        this.fileManager = fileManager;
        this.letters = fileManager.loadLetters();
    }

    public void setNotificationService(NotificationService notificationService) {
        this.notificationService = notificationService;
    }

    /**
     * Validates and seals a new letter to future self.
     * Throws InvalidEntryException if input violates rules.
     */
    public synchronized void writeLetter(FutureLetter letter) throws InvalidEntryException {
        if (letter == null) {
            throw new InvalidEntryException("Letter cannot be null.");
        }
        if (letter.getTitle() == null || letter.getTitle().trim().isEmpty()) {
            throw new InvalidEntryException("Title", "Letter title cannot be empty.");
        }
        if (letter.getContent() == null || letter.getContent().trim().isEmpty()) {
            throw new InvalidEntryException("Content", "Letter content cannot be empty.");
        }
        if (letter.getUnlockDate() == null) {
            throw new InvalidEntryException("Unlock Date", "Unlock date must be specified.");
        }
        if (!letter.getUnlockDate().isAfter(LocalDate.now())) {
            throw new InvalidEntryException("Unlock Date", "Unlock date must be in the future!");
        }

        letter.setSealed(true);
        letters.add(0, letter);
        fileManager.saveLetters(letters);
        fileManager.logActivity("Sealed future letter: '" + letter.getTitle() + "' to unlock on " + letter.getFormattedUnlockDate());
    }

    /**
     * Checks all letters and updates their unlock status if current date has reached unlock date.
     * Returns list of letters newly unlocked during this check.
     */
    public synchronized ArrayList<FutureLetter> checkAndUnlockLetters() {
        ArrayList<FutureLetter> newlyUnlocked = new ArrayList<>();
        boolean modified = false;

        for (FutureLetter letter : letters) {
            if (letter.isSealed() && letter.isUnlocked()) {
                letter.setSealed(false);
                newlyUnlocked.add(letter);
                modified = true;
                fileManager.logActivity("Future letter unlocked today: '" + letter.getTitle() + "'");
                if (notificationService != null) {
                    notificationService.addNotification(new AppNotification(
                        "Future Letter Unlocked! \uD83D\uDCE9",
                        "Your sealed letter '" + letter.getTitle() + "' is now ready to open and relive.",
                        "LETTER"
                    ));
                }
            }
        }

        if (modified) {
            fileManager.saveLetters(letters);
        }
        return newlyUnlocked;
    }

    public synchronized ArrayList<FutureLetter> getLockedLetters() {
        ArrayList<FutureLetter> list = new ArrayList<>();
        for (FutureLetter l : letters) {
            if (!l.isUnlocked()) {
                list.add(l);
            }
        }
        return list;
    }

    public synchronized ArrayList<FutureLetter> getUnlockedLetters() {
        ArrayList<FutureLetter> list = new ArrayList<>();
        for (FutureLetter l : letters) {
            if (l.isUnlocked()) {
                list.add(l);
            }
        }
        return list;
    }

    public synchronized int getLockedLettersCount() {
        int count = 0;
        for (FutureLetter l : letters) {
            if (!l.isUnlocked()) {
                count++;
            }
        }
        return count;
    }

    public synchronized int getTotalLettersCount() {
        return letters.size();
    }

    public synchronized boolean deleteLetter(String id) {
        if (id == null) return false;
        Iterator<FutureLetter> it = letters.iterator();
        while (it.hasNext()) {
            FutureLetter l = it.next();
            if (l.getId().equals(id)) {
                it.remove();
                fileManager.saveLetters(letters);
                fileManager.logActivity("Deleted letter: " + l.getTitle());
                return true;
            }
        }
        return false;
    }

    public synchronized ArrayList<FutureLetter> getAllLetters() {
        return new ArrayList<>(letters);
    }
}
