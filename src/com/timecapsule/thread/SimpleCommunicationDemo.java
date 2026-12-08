package com.timecapsule.thread;

import java.util.LinkedList;
import java.util.Queue;

/**
 * Meaningful demonstration of Inter-Thread Communication using wait() and notify().
 * Demonstrates:
 * - Module IV: Inter-thread communication, thread synchronization, producer-consumer pattern.
 *
 * Storyline:
 * - Producer ("Journalist Thread"): Creates memory thought fragments and places them into a buffer.
 * - Consumer ("Archivist Thread"): Takes fragments from the buffer and archives them into the capsule.
 */
public class SimpleCommunicationDemo {

    public interface DemoListener {
        void onEvent(String message);
    }

    /**
     * Shared bounded memory buffer demonstrating synchronized wait() and notifyAll().
     */
    public static class MemoryBuffer {
        private final Queue<String> queue = new LinkedList<>();
        private final int capacity;
        private final DemoListener listener;

        public MemoryBuffer(int capacity, DemoListener listener) {
            this.capacity = capacity;
            this.listener = listener;
        }

        private void log(String msg) {
            System.out.println(msg);
            if (listener != null) {
                listener.onEvent(msg);
            }
        }

        /**
         * Producer method: waits while buffer is full, adds item, then notifies consumers.
         */
        public synchronized void produce(String fragment) throws InterruptedException {
            while (queue.size() >= capacity) {
                log("[Journalist] Buffer is full (" + queue.size() + "/" + capacity + "). Waiting for Archivist to consume...");
                wait(); // Releases lock and waits
            }
            queue.add(fragment);
            log("[Journalist] Produced memory fragment: '" + fragment + "' (Buffer size: " + queue.size() + ")");
            notifyAll(); // Wakes up waiting consumer threads
        }

        /**
         * Consumer method: waits while buffer is empty, removes item, then notifies producers.
         */
        public synchronized String consume() throws InterruptedException {
            while (queue.isEmpty()) {
                log("[Archivist] Buffer is empty. Waiting for Journalist to write...");
                wait(); // Releases lock and waits
            }
            String fragment = queue.poll();
            log("[Archivist] Archived memory fragment: '" + fragment + "' (Remaining: " + queue.size() + ")");
            notifyAll(); // Wakes up waiting producer threads
            return fragment;
        }
    }

    /**
     * Executes a sample 5-item simulation demonstrating wait() and notify().
     */
    public static void runDemo(DemoListener listener) {
        final MemoryBuffer buffer = new MemoryBuffer(2, listener); // Small capacity 2 forces waiting!

        final String[] thoughts = {
            "First Day on College Campus",
            "Midnight Coffee with Friends",
            "Solving the Recursion Bug",
            "Watching the Golden Sunset",
            "Letter Written to Future Self"
        };

        // Producer Thread
        Thread producer = new Thread(() -> {
            try {
                for (String thought : thoughts) {
                    buffer.produce(thought);
                    Thread.sleep(300); // Simulate writing time
                }
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
            }
        }, "JournalistThread");

        // Consumer Thread
        Thread consumer = new Thread(() -> {
            try {
                for (int i = 0; i < thoughts.length; i++) {
                    Thread.sleep(600); // Slower consumer forces producer to wait!
                    buffer.consume();
                }
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
            }
        }, "ArchivistThread");

        producer.start();
        consumer.start();
    }

    // Standalone test entry point for viva / examiner demonstration
    public static void main(String[] args) {
        System.out.println("=== TimeCapsule: Inter-Thread Communication Demo (wait / notify) ===");
        runDemo(null);
    }
}
