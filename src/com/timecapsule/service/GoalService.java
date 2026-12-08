package com.timecapsule.service;

import com.timecapsule.exception.InvalidEntryException;
import com.timecapsule.model.AppNotification;
import com.timecapsule.model.Goal;
import com.timecapsule.storage.FileManager;
import java.util.ArrayList;
import java.util.Iterator;

/**
 * Service managing goals and milestone tracking.
 */
public class GoalService {

    private final ArrayList<Goal> goals;
    private final FileManager fileManager;
    private NotificationService notificationService;

    public GoalService(FileManager fileManager) {
        this.fileManager = fileManager;
        this.goals = fileManager.loadGoals();
    }

    public void setNotificationService(NotificationService notificationService) {
        this.notificationService = notificationService;
    }

    public synchronized void addGoal(Goal goal) throws InvalidEntryException {
        if (goal == null) {
            throw new InvalidEntryException("Goal cannot be null.");
        }
        if (goal.getTitle() == null || goal.getTitle().trim().isEmpty()) {
            throw new InvalidEntryException("Title", "Goal title cannot be empty.");
        }
        if (goal.getTargetDate() != null && goal.getStartDate() != null && goal.getTargetDate().isBefore(goal.getStartDate())) {
            throw new InvalidEntryException("Target Date", "Target date cannot precede start date.");
        }

        goals.add(0, goal);
        fileManager.saveGoals(goals);
        fileManager.logActivity("Created new goal: " + goal.getTitle());
    }

    public synchronized void updateProgress(String id, int progress) {
        for (Goal g : goals) {
            if (g.getId().equals(id)) {
                boolean wasCompleted = g.isCompleted();
                g.setProgress(progress);
                if (!wasCompleted && g.isCompleted()) {
                    fileManager.logActivity("Celebration! Goal achieved 100%: " + g.getTitle());
                    if (notificationService != null) {
                        notificationService.addNotification(new AppNotification(
                            "Goal Accomplished! \uD83C\uDFC6",
                            "Congratulations! You completed: '" + g.getTitle() + "'",
                            "GOAL"
                        ));
                    }
                }
                fileManager.saveGoals(goals);
                break;
            }
        }
    }

    public synchronized void editGoal(String id, String title, String desc, String category, int progress) throws InvalidEntryException {
        if (title == null || title.trim().isEmpty()) {
            throw new InvalidEntryException("Title", "Goal title cannot be empty.");
        }
        for (Goal g : goals) {
            if (g.getId().equals(id)) {
                g.setTitle(title.trim());
                g.setDescription(desc != null ? desc.trim() : "");
                g.setCategory(category);
                updateProgress(id, progress);
                fileManager.saveGoals(goals);
                return;
            }
        }
        throw new InvalidEntryException("Goal not found with ID: " + id);
    }

    public synchronized boolean deleteGoal(String id) {
        if (id == null) return false;
        Iterator<Goal> it = goals.iterator();
        while (it.hasNext()) {
            Goal g = it.next();
            if (g.getId().equals(id)) {
                it.remove();
                fileManager.saveGoals(goals);
                fileManager.logActivity("Deleted goal: " + g.getTitle());
                return true;
            }
        }
        return false;
    }

    public synchronized ArrayList<Goal> getAllGoals() {
        return new ArrayList<>(goals);
    }

    public synchronized ArrayList<Goal> getActiveGoals() {
        ArrayList<Goal> list = new ArrayList<>();
        for (Goal g : goals) {
            if (!g.isCompleted()) {
                list.add(g);
            }
        }
        return list;
    }

    public synchronized ArrayList<Goal> getCompletedGoals() {
        ArrayList<Goal> list = new ArrayList<>();
        for (Goal g : goals) {
            if (g.isCompleted()) {
                list.add(g);
            }
        }
        return list;
    }

    public synchronized int getActiveGoalsCount() {
        int count = 0;
        for (Goal g : goals) {
            if (!g.isCompleted()) {
                count++;
            }
        }
        return count;
    }

    public synchronized int getCompletedGoalsCount() {
        int count = 0;
        for (Goal g : goals) {
            if (g.isCompleted()) {
                count++;
            }
        }
        return count;
    }
}
