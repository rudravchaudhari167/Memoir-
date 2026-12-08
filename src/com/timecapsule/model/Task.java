package com.timecapsule.model;

import java.io.Serializable;
import java.time.LocalDate;
import java.util.UUID;

/**
 * Represents a daily checklist task shown in 'Your Today's Progress'.
 */
public class Task implements Serializable {
    private static final long serialVersionUID = 1L;

    private String id;
    private String title;
    private boolean completed;
    private LocalDate date;

    public Task() {
        this("Daily Task", false);
    }

    public Task(String title, boolean completed) {
        this(UUID.randomUUID().toString().substring(0, 8), title, completed, LocalDate.now());
    }

    public Task(String id, String title, boolean completed, LocalDate date) {
        this.id = (id == null || id.trim().isEmpty()) ? UUID.randomUUID().toString().substring(0, 8) : id;
        this.title = title;
        this.completed = completed;
        this.date = (date != null) ? date : LocalDate.now();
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

    public boolean isCompleted() {
        return completed;
    }

    public void setCompleted(boolean completed) {
        this.completed = completed;
    }

    public LocalDate getDate() {
        return date;
    }

    public void setDate(LocalDate date) {
        this.date = date;
    }
}
