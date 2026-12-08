package com.timecapsule.service;

import com.timecapsule.exception.InvalidEntryException;
import com.timecapsule.model.Task;
import com.timecapsule.storage.FileManager;
import java.util.ArrayList;
import java.util.Iterator;

/**
 * Service managing daily tasks shown in 'Your Today's Progress'.
 */
public class TaskService {

    private final ArrayList<Task> tasks;
    private final FileManager fileManager;

    public TaskService(FileManager fileManager) {
        this.fileManager = fileManager;
        this.tasks = fileManager.loadTasks();
    }

    public synchronized void addTask(String title) throws InvalidEntryException {
        if (title == null || title.trim().isEmpty()) {
            throw new InvalidEntryException("Title", "Task title cannot be empty.");
        }
        tasks.add(new Task(title.trim(), false));
        fileManager.saveTasks(tasks);
    }

    public synchronized void toggleTask(String id) {
        for (Task t : tasks) {
            if (t.getId().equals(id)) {
                t.setCompleted(!t.isCompleted());
                fileManager.saveTasks(tasks);
                break;
            }
        }
    }

    public synchronized boolean deleteTask(String id) {
        if (id == null) return false;
        Iterator<Task> it = tasks.iterator();
        while (it.hasNext()) {
            Task t = it.next();
            if (t.getId().equals(id)) {
                it.remove();
                fileManager.saveTasks(tasks);
                return true;
            }
        }
        return false;
    }

    public synchronized int getCompletionPercentage() {
        if (tasks.isEmpty()) {
            return 100;
        }
        int completed = 0;
        for (Task t : tasks) {
            if (t.isCompleted()) {
                completed++;
            }
        }
        return (int) Math.round(((double) completed / tasks.size()) * 100.0);
    }

    public synchronized ArrayList<Task> getAllTasks() {
        return new ArrayList<>(tasks);
    }
}
