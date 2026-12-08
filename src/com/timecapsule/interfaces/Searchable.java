package com.timecapsule.interfaces;

/**
 * Interface representing searchable entities in the TimeCapsule application.
 * Part of Module II: Interfaces and Inheritance.
 */
public interface Searchable {
    /**
     * Checks if the entity contains the given search keyword (case-insensitive).
     * @param keyword The keyword to search for
     * @return true if the entity matches the keyword, false otherwise
     */
    boolean search(String keyword);
}
