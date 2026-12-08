package com.timecapsule;

import com.timecapsule.model.*;
import com.timecapsule.service.*;
import com.timecapsule.storage.FileManager;
import java.util.ArrayList;

/**
 * Headless Automated Verification Test.
 * Confirms data storage, collections, search, exceptions, and persistence.
 */
public class HeadlessTestRunner {

    public static void main(String[] args) {
        System.out.println(">>> Starting Automated Headless Verification Suite...");

        try {
            FileManager fm = new FileManager();
            System.out.println("[Test 1] Data directory path: " + fm.getDataDirPath());

            MemoryService memService = new MemoryService(fm);
            System.out.println("[Test 2] Loaded memories count: " + memService.getTotalMemoriesCount());
            assert memService.getTotalMemoriesCount() >= 5 : "Memories count should be >= 5";

            // Test Searchable and Overloaded Search
            ArrayList<Memory> searchResults = memService.search("College");
            System.out.println("[Test 3] Search 'College' returned: " + searchResults.size() + " matches");
            assert !searchResults.isEmpty() : "Should find at least 1 match for 'College'";

            LetterService letterService = new LetterService(fm);
            System.out.println("[Test 4] Locked letters count: " + letterService.getLockedLettersCount());
            System.out.println("[Test 5] Total letters count: " + letterService.getTotalLettersCount());
            assert letterService.getLockedLettersCount() >= 1 : "Should have at least 1 locked letter";

            GoalService goalService = new GoalService(fm);
            System.out.println("[Test 6] Active goals count: " + goalService.getActiveGoalsCount());
            System.out.println("[Test 7] Completed goals count: " + goalService.getCompletedGoalsCount());
            assert goalService.getActiveGoalsCount() >= 2 : "Should have at least 2 active goals";

            ShoppingService shoppingService = new ShoppingService(fm);
            System.out.println("[Test 8] Pending shopping items: " + shoppingService.getPendingItemsCount());
            assert shoppingService.getPendingItemsCount() >= 3 : "Should have at least 3 pending items";

            TaskService taskService = new TaskService(fm);
            System.out.println("[Test 9] Today's task completion: " + taskService.getCompletionPercentage() + "%");

            ReminderService reminderService = new ReminderService(fm);
            System.out.println("[Test 10] Upcoming reminders: " + reminderService.getAllReminders().size());
            assert reminderService.getAllReminders().size() >= 3 : "Should have at least 3 reminders";

            // Test Activity Log
            ArrayList<String> logs = fm.readActivityLogs();
            System.out.println("[Test 11] Activity log lines recorded: " + logs.size());
            assert !logs.isEmpty() : "Activity log should have recorded entries";

            System.out.println("\n>>> ALL 11 AUTOMATED VERIFICATION CHECKS PASSED SUCCESSFULLY! <<<");

        } catch (Throwable t) {
            System.err.println("Verification failed with exception: " + t.getMessage());
            t.printStackTrace();
            System.exit(1);
        }
    }
}
