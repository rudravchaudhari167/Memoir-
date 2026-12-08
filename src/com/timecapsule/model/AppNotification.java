package com.timecapsule.model;

import java.io.Serializable;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.UUID;

/**
 * Represents an in-app notification for unlocked letters, completed goals, reminders, etc.
 */
public class AppNotification implements Serializable {
    private static final long serialVersionUID = 1L;

    private String id;
    private String title;
    private String message;
    private String timestamp;
    private boolean read;
    private String type; // "LETTER", "GOAL", "REMINDER", "MEMORY", "GENERAL"

    public AppNotification() {
        this("Notification", "", "GENERAL");
    }

    public AppNotification(String title, String message, String type) {
        this.id = UUID.randomUUID().toString().substring(0, 8);
        this.title = title;
        this.message = message;
        this.timestamp = LocalDateTime.now().format(DateTimeFormatter.ofPattern("hh:mm a, dd MMM"));
        this.read = false;
        this.type = (type != null) ? type : "GENERAL";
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

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }

    public String getTimestamp() {
        return timestamp;
    }

    public void setTimestamp(String timestamp) {
        this.timestamp = timestamp;
    }

    public boolean isRead() {
        return read;
    }

    public void setRead(boolean read) {
        this.read = read;
    }

    public String getType() {
        return type;
    }

    public void setType(String type) {
        this.type = type;
    }
}
