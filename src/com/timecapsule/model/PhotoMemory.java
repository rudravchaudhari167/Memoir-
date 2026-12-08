package com.timecapsule.model;

import java.time.LocalDate;

/**
 * Represents a memory with an attached photograph and location.
 * Demonstrates:
 * - Module II: Multilevel Inheritance (MemoryEntry -> Memory -> PhotoMemory)
 * - Module II: Method Overriding and super keyword calls
 */
public class PhotoMemory extends Memory {
    private static final long serialVersionUID = 1L;

    private String photoCaption;
    private String photoPath;
    private String location;

    public PhotoMemory() {
        super();
        this.photoCaption = "";
        this.photoPath = "";
        this.location = "Somewhere Special";
    }

    public PhotoMemory(String title, String content, String category, String mood, 
                       String photoCaption, String photoPath, String location) {
        super(title, content, category, mood); // Call Memory superconstructor
        this.photoCaption = photoCaption;
        this.photoPath = photoPath;
        this.location = (location == null || location.trim().isEmpty()) ? "Somewhere Special" : location;
    }

    public PhotoMemory(String id, String title, String content, LocalDate dateCreated, 
                       String category, String mood, String tags,
                       String photoCaption, String photoPath, String location) {
        super(id, title, content, dateCreated, category, mood, tags);
        this.photoCaption = photoCaption;
        this.photoPath = photoPath;
        this.location = (location == null || location.trim().isEmpty()) ? "Somewhere Special" : location;
    }

    @Override
    public String displayEntry() {
        // Demonstrates super keyword to invoke parent method
        return super.displayEntry() + String.format("\n[Photo: %s | Location: %s | Caption: %s]",
                photoPath, location, photoCaption);
    }

    @Override
    public boolean search(String keyword) {
        if (super.search(keyword)) {
            return true;
        }
        if (keyword == null || keyword.trim().isEmpty()) {
            return true;
        }
        String lower = keyword.toLowerCase().trim();
        return (photoCaption != null && photoCaption.toLowerCase().contains(lower)) ||
               (location != null && location.toLowerCase().contains(lower));
    }

    public String getPhotoCaption() {
        return photoCaption;
    }

    public void setPhotoCaption(String photoCaption) {
        this.photoCaption = photoCaption;
    }

    public String getPhotoPath() {
        return photoPath;
    }

    public void setPhotoPath(String photoPath) {
        this.photoPath = photoPath;
    }

    public String getLocation() {
        return location;
    }

    public void setLocation(String location) {
        this.location = location;
    }
}
