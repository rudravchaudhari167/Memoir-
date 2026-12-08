package com.timecapsule.model;

import com.timecapsule.interfaces.Searchable;
import java.io.Serializable;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.UUID;

/**
 * Represents a personal goal with progress tracking.
 * Part of Module I (Classes & Objects, Encapsulation) and Module IV (Collections).
 */
public class Goal implements Serializable, Searchable {
    private static final long serialVersionUID = 1L;

    private String id;
    private String title;
    private String description;
    private String category;
    private LocalDate startDate;
    private LocalDate targetDate;
    private int progress; // 0 to 100
    private boolean completed;

    public Goal() {
        this("New Goal", "", "Personal Development", LocalDate.now(), LocalDate.now().plusMonths(3), 0);
    }

    public Goal(String title, String description, String category, LocalDate startDate, LocalDate targetDate, int progress) {
        this(UUID.randomUUID().toString().substring(0, 8), title, description, category, startDate, targetDate, progress, progress >= 100);
    }

    public Goal(String title, String description, String category, LocalDate targetDate, int progress) {
        this(title, description, category, LocalDate.now(), targetDate, progress);
    }

    public Goal(String title, String description, String category, int targetMonths, int progress) {
        this(title, description, category, LocalDate.now(), LocalDate.now().plusMonths(targetMonths), progress);
    }

    public Goal(String title, String description, String category, int progress) {
        this(title, description, category, LocalDate.now(), LocalDate.now().plusMonths(3), progress);
    }

    public Goal(String id, String title, String description, String category, LocalDate startDate, LocalDate targetDate, int progress, boolean completed) {
        this.id = (id == null || id.trim().isEmpty()) ? UUID.randomUUID().toString().substring(0, 8) : id;
        this.title = title;
        this.description = description;
        this.category = (category == null || category.trim().isEmpty()) ? "Personal Development" : category;
        this.startDate = (startDate != null) ? startDate : LocalDate.now();
        this.targetDate = (targetDate != null) ? targetDate : LocalDate.now().plusMonths(1);
        this.progress = Math.max(0, Math.min(100, progress));
        this.completed = completed || this.progress >= 100;
    }

    public String getId() {
        return id;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getCategory() {
        return category;
    }

    public void setCategory(String category) {
        this.category = category;
    }

    public LocalDate getStartDate() {
        return startDate;
    }

    public void setStartDate(LocalDate startDate) {
        this.startDate = startDate;
    }

    public LocalDate getTargetDate() {
        return targetDate;
    }

    public void setTargetDate(LocalDate targetDate) {
        this.targetDate = targetDate;
    }

    public int getProgress() {
        return progress;
    }

    public void setProgress(int progress) {
        this.progress = Math.max(0, Math.min(100, progress));
        if (this.progress >= 100) {
            this.completed = true;
        }
    }

    public boolean isCompleted() {
        return completed || progress >= 100;
    }

    public void setCompleted(boolean completed) {
        this.completed = completed;
        if (completed && this.progress < 100) {
            this.progress = 100;
        }
    }

    public String getFormattedTargetDate() {
        return targetDate.format(DateTimeFormatter.ofPattern("dd MMM yyyy"));
    }

    @Override
    public boolean search(String keyword) {
        if (keyword == null || keyword.trim().isEmpty()) {
            return true;
        }
        String lower = keyword.toLowerCase().trim();
        return (title != null && title.toLowerCase().contains(lower)) ||
               (description != null && description.toLowerCase().contains(lower)) ||
               (category != null && category.toLowerCase().contains(lower));
    }
}
