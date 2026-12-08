package com.timecapsule.model;

import java.io.Serializable;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.UUID;

/**
 * Abstract base class for all memory-related entries.
 * Demonstrates:
 * - Module I: Abstraction, Encapsulation, Static members, Static initialization block, Overloaded constructors
 * - Module II: Single & Multilevel inheritance, super keyword, final keyword
 * - Module III: Serializable for object persistence
 */
public abstract class MemoryEntry implements Serializable {
    private static final long serialVersionUID = 1L;

    // Static member tracking total instantiated entries in memory
    protected static int entryCounter = 0;

    // Static initialization block (Module I requirement)
    static {
        entryCounter = 0;
    }

    // Protected fields for inheritance (Module II)
    protected String id;
    protected String title;
    protected String content;
    protected LocalDate dateCreated;

    /**
     * Default constructor generating a unique ID and current date.
     */
    public MemoryEntry() {
        this("Untitled Entry", "");
    }

    /**
     * Overloaded constructor with title and content.
     */
    public MemoryEntry(String title, String content) {
        this(UUID.randomUUID().toString().substring(0, 8), title, content, LocalDate.now());
    }

    /**
     * Overloaded full constructor.
     */
    public MemoryEntry(String id, String title, String content, LocalDate dateCreated) {
        this.id = (id == null || id.trim().isEmpty()) ? UUID.randomUUID().toString().substring(0, 8) : id;
        this.title = title;
        this.content = content;
        this.dateCreated = (dateCreated != null) ? dateCreated : LocalDate.now();
        entryCounter++;
    }

    // Static method (Module I requirement)
    public static int getEntryCounter() {
        return entryCounter;
    }

    // Abstract methods to be overridden by subclasses (Module I & II Polymorphism)
    public abstract String displayEntry();
    public abstract String getCategory();

    // Final method that subclasses cannot override (Module II: final keyword)
    public final String getId() {
        return id;
    }

    public final LocalDate getDateCreated() {
        return dateCreated;
    }

    public final String getFormattedDate() {
        return dateCreated.format(DateTimeFormatter.ofPattern("dd MMM yyyy"));
    }

    // Encapsulated getters and setters
    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getContent() {
        return content;
    }

    public void setContent(String content) {
        this.content = content;
    }

    public void setDateCreated(LocalDate dateCreated) {
        this.dateCreated = dateCreated;
    }
}
