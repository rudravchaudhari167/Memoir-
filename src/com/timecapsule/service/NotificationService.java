package com.timecapsule.service;

import com.timecapsule.model.AppNotification;
import com.timecapsule.storage.FileManager;
import java.util.ArrayList;

/**
 * Service managing user notifications.
 */
public class NotificationService {

    private final ArrayList<AppNotification> notifications;
    private final FileManager fileManager;

    public NotificationService(FileManager fileManager) {
        this.fileManager = fileManager;
        this.notifications = fileManager.loadNotifications();
    }

    public synchronized void addNotification(AppNotification notification) {
        if (notification == null) return;
        notifications.add(0, notification);
        fileManager.saveNotifications(notifications);
    }

    public synchronized int getUnreadCount() {
        int count = 0;
        for (AppNotification n : notifications) {
            if (!n.isRead()) {
                count++;
            }
        }
        return count;
    }

    public synchronized void markAllAsRead() {
        for (AppNotification n : notifications) {
            n.setRead(true);
        }
        fileManager.saveNotifications(notifications);
    }

    public synchronized void clearAll() {
        notifications.clear();
        fileManager.saveNotifications(notifications);
    }

    public synchronized ArrayList<AppNotification> getAllNotifications() {
        return new ArrayList<>(notifications);
    }
}
