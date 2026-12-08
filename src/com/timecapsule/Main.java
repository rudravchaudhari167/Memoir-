package com.timecapsule;

import com.timecapsule.web.TimeCapsuleServer;
import java.io.IOException;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.Arrays;

/**
 * Main application entry point for TimeCapsule — Digital Memory Journal.
 * Starts the Core Java HTTP/REST backend server and launches the React web frontend.
 */
public class Main {

    public static void main(String[] args) {
        int port = 8080;
        String envPort = System.getenv("PORT");
        if (envPort != null && !envPort.isEmpty()) {
            try {
                port = Integer.parseInt(envPort);
            } catch (NumberFormatException ignored) {
                port = 8080;
            }
        }

        boolean openBrowser = Arrays.stream(args).noneMatch("--no-browser"::equals);
        Path staticDir = Paths.get("frontend", "dist");

        try {
            TimeCapsuleServer server = new TimeCapsuleServer(port, staticDir);
            Runtime.getRuntime().addShutdownHook(new Thread(server::stop));
            server.start();

            String url = "http://localhost:" + port;
            System.out.println("==========================================");
            System.out.println("  TimeCapsule Web App Ready: " + url);
            System.out.println("==========================================");

            if (openBrowser && !Boolean.getBoolean("java.awt.headless")) {
                launchBrowser(url);
            }
        } catch (IOException e) {
            System.err.println("[Main] Failed to start server: " + e.getMessage());
            e.printStackTrace();
            System.exit(1);
        }
    }

    private static void launchBrowser(String url) {
        String os = System.getProperty("os.name", "").toLowerCase();
        try {
            if (os.contains("mac")) {
                new ProcessBuilder("open", url).start();
            } else if (os.contains("win")) {
                new ProcessBuilder("cmd", "/c", "start", url).start();
            } else {
                new ProcessBuilder("xdg-open", url).start();
            }
        } catch (IOException ignored) {
            System.out.println("Open this URL in your browser: " + url);
        }
    }
}
