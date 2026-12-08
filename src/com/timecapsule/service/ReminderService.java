package com.timecapsule.service;

import com.timecapsule.exception.InvalidEntryException;
import com.timecapsule.model.Reminder;
import com.timecapsule.storage.FileManager;
import java.util.ArrayList;
import java.util.Iterator;

/**
 * Service managing upcoming reminders.
 */
public class ReminderService {

    private final ArrayList<Reminder> reminders;
    private final FileManager fileManager;

    public ReminderService(FileManager fileManager) {
        this.fileManager = fileManager;
        this.reminders = fileManager.loadReminders();
    }

    public synchronized void addReminder(Reminder reminder) throws InvalidEntryException {
        if (reminder == null) {
            throw new InvalidEntryException("Reminder cannot be null.");
        }
        if (reminder.getTitle() == null || reminder.getTitle().trim().isEmpty()) {
            throw new InvalidEntryException("Title", "Reminder title cannot be empty.");
        }
        reminders.add(reminder);
        fileManager.saveReminders(reminders);
        fileManager.logActivity("Added reminder: " + reminder.getTitle());
    }

    public synchronized void toggleCompleted(String id) {
        for (Reminder r : reminders) {
            if (r.getId().equals(id)) {
                r.setCompleted(!r.isCompleted());
                fileManager.saveReminders(reminders);
                break;
            }
        }
    }

    public synchronized boolean deleteReminder(String id) {
        if (id == null) return false;
        Iterator<Reminder> it = reminders.iterator();
        while (it.hasNext()) {
            Reminder r = it.next();
            if (r.getId().equals(id)) {
                it.remove();
                fileManager.saveReminders(reminders);
                fileManager.logActivity("Deleted reminder: " + r.getTitle());
                return true;
            }
        }
        return false;
    }

    public synchronized ArrayList<Reminder> getAllReminders() {
        return new ArrayList<>(reminders);
    }

    public synchronized ArrayList<Reminder> getActiveReminders() {
        ArrayList<Reminder> list = new ArrayList<>();
        for (Reminder r : reminders) {
            if (!r.isCompleted()) {
                list.add(r);
            }
        }
        return list;
    }
}
