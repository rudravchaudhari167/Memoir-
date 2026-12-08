package com.timecapsule.interfaces;

import java.time.LocalDate;

/**
 * Interface representing items that can be locked until a specific future date.
 * Part of Module II: Interfaces and Inheritance.
 */
public interface Unlockable {
    /**
     * Determines whether the item has reached its unlock date.
     * @return true if current date >= unlock date, false otherwise
     */
    boolean isUnlocked();

    /**
     * Retrieves the scheduled unlock date.
     * @return LocalDate of unlock
     */
    LocalDate getUnlockDate();
}
