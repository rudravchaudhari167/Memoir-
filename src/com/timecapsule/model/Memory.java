package com.timecapsule.model;

import com.timecapsule.interfaces.Searchable;
import java.time.LocalDate;

/**
 * Represents a personal journal memory.
 * Demonstrates:
 * - Module I: Inheritance, Encapsulation, Polymorphism, Method Overloading
 * - Module II: Extending abstract class MemoryEntry, super keyword, Implementing Searchable interface
 */
public class Memory extends MemoryEntry implements Searchable {
    private static final long serialVersionUID = 1L;

    private String category;
    private String mood;
    private String tags;

    /**
     * Default constructor.
     */
    public Memory() {
        super();
        this.category = "Personal Moments";
        this.mood = "Peaceful";
        this.tags = "";
    }

    /**
     * Overloaded constructor with basic memory details.
     */
    public Memory(String title, String content, String category, String mood) {
        super(title, content); // Call parent constructor with super keyword (Module II)
        this.category = category;
        this.mood = mood;
        this.tags = "";
    }

    /**
     * Overloaded full constructor.
     */
    public Memory(String id, String title, String content, LocalDate dateCreated, String category, String mood, String tags) {
        super(id, title, content, dateCreated); // super keyword
        this.category = (category == null || category.trim().isEmpty()) ? "Personal Moments" : category;
        this.mood = (mood == null || mood.trim().isEmpty()) ? "Peaceful" : mood;
        this.tags = (tags == null) ? "" : tags;
    }

    @Override
    public String displayEntry() {
        return String.format("[%s] %s | Mood: %s | Date: %s\n%s", 
                category, title, mood, getFormattedDate(), content);
    }

    @Override
    public String getCategory() {
        return category;
    }

    public void setCategory(String category) {
        this.category = category;
    }

    public String getMood() {
        return mood;
    }

    public void setMood(String mood) {
        this.mood = mood;
    }

    public String getTags() {
        return tags;
    }

    public void setTags(String tags) {
        this.tags = tags;
    }

    @Override
    public boolean search(String keyword) {
        if (keyword == null || keyword.trim().isEmpty()) {
            return true;
        }
        String lower = keyword.toLowerCase().trim();
        return (title != null && title.toLowerCase().contains(lower)) ||
               (content != null && content.toLowerCase().contains(lower)) ||
               (category != null && category.toLowerCase().contains(lower)) ||
               (mood != null && mood.toLowerCase().contains(lower)) ||
               (tags != null && tags.toLowerCase().contains(lower));
    }
}
