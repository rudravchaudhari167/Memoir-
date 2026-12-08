package com.timecapsule.model;

import com.timecapsule.interfaces.Searchable;
import java.io.Serializable;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.UUID;

/**
 * Represents an upcoming reminder shown on the dashboard and reminders panel.
 */
public class Reminder implements Serializable, Searchable {
    private static final long serialVersionUID = 1L;

    private String id;
    private String title;
    private LocalDate date;
    private String time;
    private String tag;
    private boolean completed;

    public Reminder() {
        this("Reminder", LocalDate.now(), "06:00 PM", "Today", false);
    }

    public Reminder(String title, LocalDate date, String time, String tag, boolean completed) {
        this(UUID.randomUUID().toString().substring(0, 8), title, date, time, tag, completed);
    }

    public Reminder(String id, String title, LocalDate date, String time, String tag, boolean completed) {
        this.id = (id == null || id.trim().isEmpty()) ? UUID.randomUUID().toString().substring(0, 8) : id;
        this.title = title;
        this.date = (date != null) ? date : LocalDate.now();
        this.time = (time == null || time.trim().isEmpty()) ? "06:00 PM" : time;
        this.tag = (tag == null || tag.trim().isEmpty()) ? "Today" : tag;
        this.completed = completed;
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

    public LocalDate getDate() {
        return date;
    }

    public void setDate(LocalDate date) {
        this.date = date;
    }

    public String getTime() {
        return time;
    }

    public void setTime(String time) {
        this.time = time;
    }

    public String getTag() {
        return tag;
    }

    public void setTag(String tag) {
        this.tag = tag;
    }

    public boolean isCompleted() {
        return completed;
    }

    public void setCompleted(boolean completed) {
        this.completed = completed;
    }

    public String getFormattedDate() {
        return date.format(DateTimeFormatter.ofPattern("dd MMM yyyy"));
    }

    @Override
    public boolean search(String keyword) {
        if (keyword == null || keyword.trim().isEmpty()) {
            return true;
        }
        String lower = keyword.toLowerCase().trim();
        return (title != null && title.toLowerCase().contains(lower)) ||
               (tag != null && tag.toLowerCase().contains(lower)) ||
               (time != null && time.toLowerCase().contains(lower));
    }
}
