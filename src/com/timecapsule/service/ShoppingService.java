package com.timecapsule.service;

import com.timecapsule.exception.InvalidEntryException;
import com.timecapsule.model.ShoppingItem;
import com.timecapsule.storage.FileManager;
import java.util.ArrayList;
import java.util.Iterator;

/**
 * Service managing vintage shopping checklist items.
 */
public class ShoppingService {

    private final ArrayList<ShoppingItem> items;
    private final FileManager fileManager;

    public ShoppingService(FileManager fileManager) {
        this.fileManager = fileManager;
        this.items = fileManager.loadShoppingItems();
    }

    public synchronized void addItem(ShoppingItem item) throws InvalidEntryException {
        if (item == null) {
            throw new InvalidEntryException("Shopping item cannot be null.");
        }
        if (item.getName() == null || item.getName().trim().isEmpty()) {
            throw new InvalidEntryException("Name", "Item name cannot be empty.");
        }
        if (item.getQuantity() < 1) {
            throw new InvalidEntryException("Quantity", "Quantity must be at least 1.");
        }

        items.add(0, item);
        fileManager.saveShoppingItems(items);
        fileManager.logActivity("Added shopping item: " + item.getName());
    }

    public synchronized void togglePurchased(String id) {
        for (ShoppingItem it : items) {
            if (it.getId().equals(id)) {
                it.setPurchased(!it.isPurchased());
                fileManager.saveShoppingItems(items);
                break;
            }
        }
    }

    public synchronized void updateItem(String id, String name, int quantity, String category, double price) throws InvalidEntryException {
        if (name == null || name.trim().isEmpty()) {
            throw new InvalidEntryException("Name", "Item name cannot be empty.");
        }
        for (ShoppingItem it : items) {
            if (it.getId().equals(id)) {
                it.setName(name.trim());
                it.setQuantity(Math.max(1, quantity));
                it.setCategory(category);
                it.setEstimatedPrice(Math.max(0.0, price));
                fileManager.saveShoppingItems(items);
                return;
            }
        }
        throw new InvalidEntryException("Item not found with ID: " + id);
    }

    public synchronized boolean deleteItem(String id) {
        if (id == null) return false;
        Iterator<ShoppingItem> it = items.iterator();
        while (it.hasNext()) {
            ShoppingItem item = it.next();
            if (item.getId().equals(id)) {
                it.remove();
                fileManager.saveShoppingItems(items);
                fileManager.logActivity("Deleted shopping item: " + item.getName());
                return true;
            }
        }
        return false;
    }

    public synchronized ArrayList<ShoppingItem> getAllItems() {
        return new ArrayList<>(items);
    }

    public synchronized ArrayList<ShoppingItem> getPendingItems() {
        ArrayList<ShoppingItem> list = new ArrayList<>();
        for (ShoppingItem it : items) {
            if (!it.isPurchased()) {
                list.add(it);
            }
        }
        return list;
    }

    public synchronized ArrayList<ShoppingItem> getPurchasedItems() {
        ArrayList<ShoppingItem> list = new ArrayList<>();
        for (ShoppingItem it : items) {
            if (it.isPurchased()) {
                list.add(it);
            }
        }
        return list;
    }

    public synchronized int getPendingItemsCount() {
        int count = 0;
        for (ShoppingItem it : items) {
            if (!it.isPurchased()) {
                count++;
            }
        }
        return count;
    }

    public synchronized int getPurchasedItemsCount() {
        int count = 0;
        for (ShoppingItem it : items) {
            if (it.isPurchased()) {
                count++;
            }
        }
        return count;
    }

    public synchronized int getTotalItemsCount() {
        return items.size();
    }
}
