package com.timecapsule.service;

import com.timecapsule.exception.InvalidEntryException;
import com.timecapsule.model.Memory;
import com.timecapsule.storage.FileManager;
import java.time.LocalDate;
import java.util.*;

/**
 * Service class managing journal memories.
 * Demonstrates:
 * - Module I: Method Overloading, Static utility methods
 * - Module III: Throwing custom exceptions (InvalidEntryException)
 * - Module IV: Collections Framework (ArrayList, HashSet, HashMap, Iterator, Generics)
 */
public class MemoryService {

    // Module IV: List interface and Generics
    private final ArrayList<Memory> memories;
    private final FileManager fileManager;

    public MemoryService(FileManager fileManager) {
        this.fileManager = fileManager;
        this.memories = fileManager.loadMemories();
    }

    /**
     * Validates and adds a new memory.
     * Demonstrates custom exception throwing (Module III).
     */
    public synchronized void addMemory(Memory memory) throws InvalidEntryException {
        if (memory == null) {
            throw new InvalidEntryException("Memory cannot be null.");
        }
        if (memory.getTitle() == null || memory.getTitle().trim().isEmpty()) {
            throw new InvalidEntryException("Title", "Memory title cannot be empty.");
        }
        if (memory.getContent() == null || memory.getContent().trim().isEmpty()) {
            throw new InvalidEntryException("Description", "Memory description cannot be empty.");
        }
        if (memory.getDateCreated() == null || memory.getDateCreated().isAfter(LocalDate.now())) {
            throw new InvalidEntryException("Date", "Memory date cannot be in the future.");
        }

        memories.add(0, memory); // Add to beginning
        fileManager.saveMemories(memories);
    }

    /**
     * Updates an existing memory.
     */
    public synchronized void updateMemory(String id, String title, String content, String category, String mood) throws InvalidEntryException {
        if (title == null || title.trim().isEmpty()) {
            throw new InvalidEntryException("Title", "Memory title cannot be empty.");
        }
        if (content == null || content.trim().isEmpty()) {
            throw new InvalidEntryException("Description", "Memory description cannot be empty.");
        }

        Memory target = null;
        for (Memory m : memories) {
            if (m.getId().equals(id)) {
                target = m;
                break;
            }
        }
        if (target != null) {
            target.setTitle(title.trim());
            target.setContent(content.trim());
            target.setCategory(category);
            target.setMood(mood);
            fileManager.saveMemories(memories);
        } else {
            throw new InvalidEntryException("Memory ID not found: " + id);
        }
    }

    /**
     * Deletes a memory using an Iterator (Module IV requirement).
     */
    public synchronized boolean deleteMemory(String id) {
        if (id == null) return false;
        // Module IV: Iterator
        Iterator<Memory> it = memories.iterator();
        while (it.hasNext()) {
            Memory m = it.next();
            if (m.getId().equals(id)) {
                it.remove();
                fileManager.saveMemories(memories);
                return true;
            }
        }
        return false;
    }

    public synchronized ArrayList<Memory> getAllMemories() {
        return new ArrayList<>(memories);
    }

    public synchronized int getTotalMemoriesCount() {
        return memories.size();
    }

    // ==========================================
    // MODULE I & IV: METHOD OVERLOADING AND SEARCH
    // ==========================================

    /**
     * Overloaded method: Search by keyword only.
     */
    public synchronized ArrayList<Memory> search(String keyword) {
        ArrayList<Memory> results = new ArrayList<>();
        if (keyword == null || keyword.trim().isEmpty()) {
            return getAllMemories();
        }
        for (Memory m : memories) {
            if (m.search(keyword)) {
                results.add(m);
            }
        }
        return results;
    }

    /**
     * Overloaded method: Search by keyword and category filter.
     */
    public synchronized ArrayList<Memory> search(String keyword, String category) {
        ArrayList<Memory> keywordResults = search(keyword);
        if (category == null || category.equalsIgnoreCase("All") || category.trim().isEmpty()) {
            return keywordResults;
        }
        ArrayList<Memory> filtered = new ArrayList<>();
        for (Memory m : keywordResults) {
            if (m.getCategory().equalsIgnoreCase(category.trim())) {
                filtered.add(m);
            }
        }
        return filtered;
    }

    /**
     * Overloaded method: Search by keyword, category, and mood.
     */
    public synchronized ArrayList<Memory> search(String keyword, String category, String mood) {
        ArrayList<Memory> categoryResults = search(keyword, category);
        if (mood == null || mood.equalsIgnoreCase("All") || mood.trim().isEmpty()) {
            return categoryResults;
        }
        ArrayList<Memory> filtered = new ArrayList<>();
        for (Memory m : categoryResults) {
            if (m.getMood().equalsIgnoreCase(mood.trim())) {
                filtered.add(m);
            }
        }
        return filtered;
    }

    /**
     * Sorts memories by date (ascending or descending).
     */
    public synchronized ArrayList<Memory> sortByDate(ArrayList<Memory> list, boolean newestFirst) {
        ArrayList<Memory> sorted = new ArrayList<>(list);
        sorted.sort((m1, m2) -> {
            if (newestFirst) {
                return m2.getDateCreated().compareTo(m1.getDateCreated());
            } else {
                return m1.getDateCreated().compareTo(m2.getDateCreated());
            }
        });
        return sorted;
    }

    // ==========================================
    // MODULE IV: SET AND MAP INTERFACES
    // ==========================================

    /**
     * Demonstrates Set interface: returns unique set of all categories used.
     */
    public synchronized Set<String> getUniqueCategories() {
        Set<String> categories = new HashSet<>();
        for (Memory m : memories) {
            categories.add(m.getCategory());
        }
        return categories;
    }

    /**
     * Demonstrates Map interface: groups memories by category.
     */
    public synchronized Map<String, ArrayList<Memory>> getMemoriesByCategoryMap() {
        Map<String, ArrayList<Memory>> map = new HashMap<>();
        for (Memory m : memories) {
            String cat = m.getCategory();
            if (!map.containsKey(cat)) {
                map.put(cat, new ArrayList<>());
            }
            map.get(cat).add(m);
        }
        return map;
    }

    /**
     * Calculates most frequent mood for timeline statistics.
     */
    public synchronized String getMostFrequentMood() {
        if (memories.isEmpty()) {
            return "Peaceful";
        }
        Map<String, Integer> moodCounts = new HashMap<>();
        for (Memory m : memories) {
            String mood = m.getMood();
            moodCounts.put(mood, moodCounts.getOrDefault(mood, 0) + 1);
        }
        String topMood = "Happy";
        int max = 0;
        for (Map.Entry<String, Integer> entry : moodCounts.entrySet()) {
            if (entry.getValue() > max) {
                max = entry.getValue();
                topMood = entry.getKey();
            }
        }
        return topMood;
    }
}
