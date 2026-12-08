package com.timecapsule.model;

import com.timecapsule.interfaces.Searchable;
import java.io.Serializable;
import java.util.UUID;

/**
 * Represents an item in the vintage shopping list.
 * Demonstrates encapsulation, validation, and serialization.
 */
public class ShoppingItem implements Serializable, Searchable {
    private static final long serialVersionUID = 1L;

    private String id;
    private String name;
    private int quantity;
    private String category;
    private double estimatedPrice;
    private boolean purchased;

    public ShoppingItem() {
        this("New Item", 1, "Personal", 0.0, false);
    }

    public ShoppingItem(String name, int quantity, String category, double estimatedPrice, boolean purchased) {
        this(UUID.randomUUID().toString().substring(0, 8), name, quantity, category, estimatedPrice, purchased);
    }

    public ShoppingItem(String id, String name, int quantity, String category, double estimatedPrice, boolean purchased) {
        this.id = (id == null || id.trim().isEmpty()) ? UUID.randomUUID().toString().substring(0, 8) : id;
        this.name = name;
        this.quantity = Math.max(1, quantity);
        this.category = (category == null || category.trim().isEmpty()) ? "Personal" : category;
        this.estimatedPrice = Math.max(0.0, estimatedPrice);
        this.purchased = purchased;
    }

    public String getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public int getQuantity() {
        return quantity;
    }

    public void setQuantity(int quantity) {
        this.quantity = Math.max(1, quantity);
    }

    public String getCategory() {
        return category;
    }

    public void setCategory(String category) {
        this.category = category;
    }

    public double getEstimatedPrice() {
        return estimatedPrice;
    }

    public void setEstimatedPrice(double estimatedPrice) {
        this.estimatedPrice = Math.max(0.0, estimatedPrice);
    }

    public boolean isPurchased() {
        return purchased;
    }

    public void setPurchased(boolean purchased) {
        this.purchased = purchased;
    }

    @Override
    public boolean search(String keyword) {
        if (keyword == null || keyword.trim().isEmpty()) {
            return true;
        }
        String lower = keyword.toLowerCase().trim();
        return (name != null && name.toLowerCase().contains(lower)) ||
               (category != null && category.toLowerCase().contains(lower));
    }
}
