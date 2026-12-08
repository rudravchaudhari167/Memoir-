package com.timecapsule.web;

import com.sun.net.httpserver.Headers;
import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;
import com.timecapsule.exception.InvalidEntryException;
import com.timecapsule.model.*;
import com.timecapsule.service.*;
import com.timecapsule.storage.FileManager;
import com.timecapsule.thread.NotificationThread;
import com.timecapsule.thread.SimpleCommunicationDemo;
import java.io.*;
import java.net.InetSocketAddress;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDate;
import java.util.*;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;

/**
 * Pure Core Java HTTP REST API and Static Web Server.
 * Connects the OOP Java backend (Services, FileManager, Threads) to the React frontend.
 */
public final class TimeCapsuleServer {

    private final int port;
    private final Path staticRoot;
    private final FileManager fileManager;

    private MemoryService memoryService;
    private LetterService letterService;
    private GoalService goalService;
    private ShoppingService shoppingService;
    private TaskService taskService;
    private ReminderService reminderService;
    private NotificationService notificationService;
    private NotificationThread notificationThread;
    private HttpServer server;

    public TimeCapsuleServer(int port, Path staticRoot) {
        this.port = port;
        this.staticRoot = staticRoot.toAbsolutePath().normalize();
        this.fileManager = new FileManager();
        reloadServices();
    }

    public synchronized void reloadServices() {
        if (notificationThread != null) {
            notificationThread.stopThread();
        }
        this.notificationService = new NotificationService(fileManager);
        this.memoryService = new MemoryService(fileManager);
        this.letterService = new LetterService(fileManager);
        this.goalService = new GoalService(fileManager);
        this.shoppingService = new ShoppingService(fileManager);
        this.taskService = new TaskService(fileManager);
        this.reminderService = new ReminderService(fileManager);

        this.letterService.setNotificationService(notificationService);
        this.goalService.setNotificationService(notificationService);
        this.letterService.checkAndUnlockLetters();

        this.notificationThread = new NotificationThread(letterService, reminderService, newlyUnlocked -> {
            if (newlyUnlocked != null && !newlyUnlocked.isEmpty()) {
                System.out.println("[TimeCapsuleServer] Background thread unlocked " + newlyUnlocked.size() + " letter(s).");
            }
        });
        this.notificationThread.start();
    }

    public void start() throws IOException {
        server = HttpServer.create(new InetSocketAddress("127.0.0.1", port), 0);
        server.createContext("/api/", this::handleApi);
        server.createContext("/", this::handleStatic);
        server.setExecutor(Executors.newFixedThreadPool(8));
        server.start();
        System.out.println("[TimeCapsuleServer] Server running at http://localhost:" + port);
        System.out.println("[TimeCapsuleServer] Data directory: " + fileManager.getDataDirPath());
    }

    public void stop() {
        if (notificationThread != null) {
            notificationThread.stopThread();
        }
        if (server != null) {
            server.stop(0);
        }
    }

    private void handleApi(HttpExchange exchange) throws IOException {
        addCorsHeaders(exchange.getResponseHeaders());
        if ("OPTIONS".equalsIgnoreCase(exchange.getRequestMethod())) {
            exchange.sendResponseHeaders(204, -1);
            exchange.close();
            return;
        }

        String rawPath = exchange.getRequestURI().getPath();
        String method = exchange.getRequestMethod().toUpperCase(Locale.ROOT);
        Map<String, String> query = parseQuery(exchange.getRequestURI().getRawQuery());

        try {
            if ("/api/health".equals(rawPath) && "GET".equals(method)) {
                sendJson(exchange, 200, Map.of("ok", true, "timestamp", System.currentTimeMillis()));
                return;
            }

            if ("/api/bootstrap".equals(rawPath) && "GET".equals(method)) {
                sendJson(exchange, 200, buildBootstrapPayload());
                return;
            }

            // Memories
            if ("/api/memories".equals(rawPath)) {
                if ("GET".equals(method)) {
                    String kw = query.getOrDefault("keyword", "");
                    String cat = query.getOrDefault("category", "All");
                    String mood = query.getOrDefault("mood", "All");
                    boolean newestFirst = !"oldest".equalsIgnoreCase(query.getOrDefault("sort", "newest"));
                    ArrayList<Memory> list = memoryService.sortByDate(memoryService.search(kw, cat, mood), newestFirst);
                    sendJson(exchange, 200, mapMemories(list));
                    return;
                }
                if ("POST".equals(method)) {
                    Map<String, Object> body = readJsonBody(exchange);
                    String title = JsonUtil.getString(body, "title", "").trim();
                    String content = JsonUtil.getString(body, "content", "").trim();
                    String category = JsonUtil.getString(body, "category", "Personal Moments");
                    String mood = JsonUtil.getString(body, "mood", "Peaceful");
                    String location = JsonUtil.getString(body, "location", "").trim();
                    String photoCaption = JsonUtil.getString(body, "photoCaption", "Cherished Moment").trim();
                    String photoPath = JsonUtil.getString(body, "photoPath", "photo.jpg").trim();

                    Memory memory = location.isEmpty()
                        ? new Memory(title, content, category, mood)
                        : new PhotoMemory(title, content, category, mood, photoCaption, photoPath, location);
                    memoryService.addMemory(memory);
                    sendJson(exchange, 201, memoryToMap(memory));
                    return;
                }
            }

            if (rawPath.startsWith("/api/memories/")) {
                String id = extractId(rawPath, "/api/memories/");
                if ("PUT".equals(method)) {
                    Map<String, Object> body = readJsonBody(exchange);
                    memoryService.updateMemory(
                        id,
                        JsonUtil.getString(body, "title", ""),
                        JsonUtil.getString(body, "content", ""),
                        JsonUtil.getString(body, "category", "Personal Moments"),
                        JsonUtil.getString(body, "mood", "Peaceful")
                    );
                    sendJson(exchange, 200, Map.of("ok", true));
                    return;
                }
                if ("DELETE".equals(method)) {
                    boolean removed = memoryService.deleteMemory(id);
                    sendJson(exchange, removed ? 200 : 404, Map.of("ok", removed));
                    return;
                }
            }

            // Future Letters
            if ("/api/letters".equals(rawPath)) {
                if ("GET".equals(method)) {
                    letterService.checkAndUnlockLetters();
                    sendJson(exchange, 200, buildLettersPayload());
                    return;
                }
                if ("POST".equals(method)) {
                    Map<String, Object> body = readJsonBody(exchange);
                    String title = JsonUtil.getString(body, "title", "").trim();
                    String content = JsonUtil.getString(body, "content", "").trim();
                    String unlockStr = JsonUtil.getString(body, "unlockDate", "").trim();
                    String stampStyle = JsonUtil.getString(body, "stampStyle", "hourglass").trim();
                    String paperStyle = JsonUtil.getString(body, "paperStyle", "parchment").trim();
                    String sealColor = JsonUtil.getString(body, "sealColor", "terracotta").trim();
                    if (unlockStr.isEmpty()) {
                        throw new InvalidEntryException("Unlock Date", "Please select an unlock date.");
                    }
                    LocalDate unlockDate = LocalDate.parse(unlockStr);
                    FutureLetter letter = new FutureLetter(title, content, unlockDate, stampStyle, paperStyle, sealColor);
                    letterService.writeLetter(letter);
                    sendJson(exchange, 201, letterToMap(letter));
                    return;
                }
            }

            if (rawPath.startsWith("/api/letters/")) {
                String id = extractId(rawPath, "/api/letters/");
                if ("DELETE".equals(method)) {
                    boolean removed = letterService.deleteLetter(id);
                    sendJson(exchange, removed ? 200 : 404, Map.of("ok", removed));
                    return;
                }
            }

            // Goals
            if ("/api/goals".equals(rawPath)) {
                if ("GET".equals(method)) {
                    String filter = query.getOrDefault("filter", "all");
                    ArrayList<Goal> list = switch (filter.toLowerCase(Locale.ROOT)) {
                        case "active" -> goalService.getActiveGoals();
                        case "completed" -> goalService.getCompletedGoals();
                        default -> goalService.getAllGoals();
                    };
                    sendJson(exchange, 200, mapGoals(list));
                    return;
                }
                if ("POST".equals(method)) {
                    Map<String, Object> body = readJsonBody(exchange);
                    String title = JsonUtil.getString(body, "title", "").trim();
                    String description = JsonUtil.getString(body, "description", "").trim();
                    String category = JsonUtil.getString(body, "category", "Personal Development");
                    int months = Math.max(1, JsonUtil.getInt(body, "targetMonths", 3));
                    int progress = JsonUtil.getInt(body, "progress", 0);
                    String targetDateStr = JsonUtil.getString(body, "targetDate", "").trim();
                    LocalDate targetDate = targetDateStr.isEmpty()
                        ? LocalDate.now().plusMonths(months)
                        : LocalDate.parse(targetDateStr);
                    Goal goal = new Goal(title, description, category, LocalDate.now(), targetDate, progress);
                    goalService.addGoal(goal);
                    sendJson(exchange, 201, goalToMap(goal));
                    return;
                }
            }

            if (rawPath.startsWith("/api/goals/")) {
                String id = extractId(rawPath, "/api/goals/");
                if ("PUT".equals(method)) {
                    Map<String, Object> body = readJsonBody(exchange);
                    Goal before = findGoal(id);
                    if (before == null) {
                        sendJson(exchange, 404, Map.of("error", "Goal not found."));
                        return;
                    }
                    boolean wasCompleted = before.isCompleted();
                    int progress = JsonUtil.getInt(body, "progress", before.getProgress());
                    if (body.containsKey("title")) {
                        goalService.editGoal(
                            id,
                            JsonUtil.getString(body, "title", before.getTitle()),
                            JsonUtil.getString(body, "description", before.getDescription()),
                            JsonUtil.getString(body, "category", before.getCategory()),
                            progress
                        );
                    } else {
                        goalService.updateProgress(id, progress);
                    }
                    Goal after = findGoal(id);
                    boolean newlyCompleted = !wasCompleted && after != null && after.isCompleted();
                    Map<String, Object> resp = new LinkedHashMap<>();
                    resp.put("goal", after != null ? goalToMap(after) : null);
                    resp.put("newlyCompleted", newlyCompleted);
                    sendJson(exchange, 200, resp);
                    return;
                }
                if ("DELETE".equals(method)) {
                    boolean removed = goalService.deleteGoal(id);
                    sendJson(exchange, removed ? 200 : 404, Map.of("ok", removed));
                    return;
                }
            }

            // Shopping List
            if ("/api/shopping".equals(rawPath)) {
                if ("GET".equals(method)) {
                    sendJson(exchange, 200, mapShopping(shoppingService.getAllItems()));
                    return;
                }
                if ("POST".equals(method)) {
                    Map<String, Object> body = readJsonBody(exchange);
                    String name = JsonUtil.getString(body, "name", "").trim();
                    int quantity = Math.max(1, JsonUtil.getInt(body, "quantity", 1));
                    String category = JsonUtil.getString(body, "category", "Personal");
                    double price = Math.max(0.0, JsonUtil.getDouble(body, "estimatedPrice", 0.0));
                    ShoppingItem item = new ShoppingItem(name, quantity, category, price, false);
                    shoppingService.addItem(item);
                    sendJson(exchange, 201, shoppingToMap(item));
                    return;
                }
            }

            if (rawPath.startsWith("/api/shopping/") && rawPath.endsWith("/toggle") && "PATCH".equals(method)) {
                String id = rawPath.substring("/api/shopping/".length(), rawPath.length() - "/toggle".length());
                shoppingService.togglePurchased(id);
                sendJson(exchange, 200, Map.of("ok", true));
                return;
            }

            if (rawPath.startsWith("/api/shopping/") && "DELETE".equals(method)) {
                String id = extractId(rawPath, "/api/shopping/");
                boolean removed = shoppingService.deleteItem(id);
                sendJson(exchange, removed ? 200 : 404, Map.of("ok", removed));
                return;
            }

            // Tasks
            if ("/api/tasks".equals(rawPath) && "POST".equals(method)) {
                Map<String, Object> body = readJsonBody(exchange);
                taskService.addTask(JsonUtil.getString(body, "title", "").trim());
                sendJson(exchange, 201, Map.of("ok", true));
                return;
            }

            if (rawPath.startsWith("/api/tasks/") && rawPath.endsWith("/toggle") && "PATCH".equals(method)) {
                String id = rawPath.substring("/api/tasks/".length(), rawPath.length() - "/toggle".length());
                taskService.toggleTask(id);
                sendJson(exchange, 200, Map.of("ok", true));
                return;
            }

            if (rawPath.startsWith("/api/tasks/") && "DELETE".equals(method)) {
                String id = extractId(rawPath, "/api/tasks/");
                boolean removed = taskService.deleteTask(id);
                sendJson(exchange, removed ? 200 : 404, Map.of("ok", removed));
                return;
            }

            // Reminders
            if ("/api/reminders".equals(rawPath) && "POST".equals(method)) {
                Map<String, Object> body = readJsonBody(exchange);
                String title = JsonUtil.getString(body, "title", "").trim();
                String time = JsonUtil.getString(body, "time", "06:00 PM").trim();
                String tag = JsonUtil.getString(body, "tag", "Today").trim();
                String dateStr = JsonUtil.getString(body, "date", "").trim();
                LocalDate date = dateStr.isEmpty()
                    ? ("Tomorrow".equalsIgnoreCase(tag) ? LocalDate.now().plusDays(1) : LocalDate.now())
                    : LocalDate.parse(dateStr);
                Reminder reminder = new Reminder(title, date, time, tag, false);
                reminderService.addReminder(reminder);
                sendJson(exchange, 201, reminderToMap(reminder));
                return;
            }

            if (rawPath.startsWith("/api/reminders/") && rawPath.endsWith("/toggle") && "PATCH".equals(method)) {
                String id = rawPath.substring("/api/reminders/".length(), rawPath.length() - "/toggle".length());
                reminderService.toggleCompleted(id);
                sendJson(exchange, 200, Map.of("ok", true));
                return;
            }

            if (rawPath.startsWith("/api/reminders/") && "DELETE".equals(method)) {
                String id = extractId(rawPath, "/api/reminders/");
                boolean removed = reminderService.deleteReminder(id);
                sendJson(exchange, removed ? 200 : 404, Map.of("ok", removed));
                return;
            }

            // Notifications
            if ("/api/notifications".equals(rawPath)) {
                if ("GET".equals(method)) {
                    sendJson(exchange, 200, mapNotifications(notificationService.getAllNotifications()));
                    return;
                }
                if ("DELETE".equals(method)) {
                    notificationService.clearAll();
                    sendJson(exchange, 200, Map.of("ok", true));
                    return;
                }
            }

            if ("/api/notifications/read-all".equals(rawPath) && "POST".equals(method)) {
                notificationService.markAllAsRead();
                sendJson(exchange, 200, Map.of("ok", true));
                return;
            }

            // Profile & Data Management
            if ("/api/profile".equals(rawPath) && "PUT".equals(method)) {
                Map<String, Object> body = readJsonBody(exchange);
                String userName = JsonUtil.getString(body, "userName", "").trim();
                if (userName.isEmpty()) {
                    throw new InvalidEntryException("Name", "Profile name cannot be empty.");
                }
                fileManager.saveUserProfile(userName);
                sendJson(exchange, 200, Map.of("userName", userName));
                return;
            }

            if ("/api/backup".equals(rawPath) && "POST".equals(method)) {
                Map<String, Object> body = readJsonBody(exchange);
                String targetDir = JsonUtil.getString(body, "targetDir", "").trim();
                File dir = targetDir.isEmpty() ? new File("timecapsule_backup") : new File(targetDir);
                boolean ok = fileManager.backupData(dir);
                sendJson(exchange, ok ? 200 : 500, Map.of("ok", ok, "backupDir", dir.getAbsolutePath()));
                return;
            }

            if ("/api/restore".equals(rawPath) && "POST".equals(method)) {
                Map<String, Object> body = readJsonBody(exchange);
                String sourceDir = JsonUtil.getString(body, "sourceDir", "").trim();
                File dir = sourceDir.isEmpty() ? new File("timecapsule_backup") : new File(sourceDir);
                boolean ok = fileManager.restoreData(dir);
                if (ok) {
                    reloadServices();
                }
                sendJson(exchange, ok ? 200 : 400, Map.of("ok", ok, "sourceDir", dir.getAbsolutePath()));
                return;
            }

            if ("/api/data/clear".equals(rawPath) && "POST".equals(method)) {
                fileManager.clearAllData();
                reloadServices();
                sendJson(exchange, 200, Map.of("ok", true));
                return;
            }

            if ("/api/thread-demo".equals(rawPath) && "POST".equals(method)) {
                List<String> logs = Collections.synchronizedList(new ArrayList<>());
                CountDownLatch latch = new CountDownLatch(1);
                SimpleCommunicationDemo.runDemo(msg -> {
                    logs.add(msg);
                    if (msg.contains("Archived memory fragment: 'Letter Written to Future Self'")) {
                        latch.countDown();
                    }
                });
                latch.await(6, TimeUnit.SECONDS);
                sendJson(exchange, 200, Map.of("logs", logs));
                return;
            }

            sendJson(exchange, 404, Map.of("error", "Endpoint not found: " + rawPath));
        } catch (InvalidEntryException ex) {
            sendJson(exchange, 400, Map.of("error", ex.getMessage()));
        } catch (Exception ex) {
            sendJson(exchange, 400, Map.of("error", ex.getMessage() != null ? ex.getMessage() : "Bad Request"));
        }
    }

    private void handleStatic(HttpExchange exchange) throws IOException {
        if (!"GET".equalsIgnoreCase(exchange.getRequestMethod()) && !"HEAD".equalsIgnoreCase(exchange.getRequestMethod())) {
            exchange.sendResponseHeaders(405, -1);
            exchange.close();
            return;
        }

        if (!Files.exists(staticRoot)) {
            String msg = "Frontend build not found at " + staticRoot + ". Run ./build.sh or npm run dev inside frontend/.";
            byte[] bytes = msg.getBytes(StandardCharsets.UTF_8);
            exchange.getResponseHeaders().set("Content-Type", "text/plain; charset=utf-8");
            exchange.sendResponseHeaders(404, bytes.length);
            try (OutputStream os = exchange.getResponseBody()) {
                os.write(bytes);
            }
            return;
        }

        String reqPath = exchange.getRequestURI().getPath();
        if (reqPath == null || reqPath.equals("/")) {
            reqPath = "/index.html";
        }

        Path target = staticRoot.resolve(reqPath.substring(1)).normalize();
        if (!target.startsWith(staticRoot) || Files.isDirectory(target) || !Files.exists(target)) {
            // SPA fallback to index.html
            target = staticRoot.resolve("index.html");
        }

        if (!Files.exists(target)) {
            exchange.sendResponseHeaders(404, -1);
            exchange.close();
            return;
        }

        byte[] content = Files.readAllBytes(target);
        exchange.getResponseHeaders().set("Content-Type", guessContentType(target.getFileName().toString()));
        exchange.sendResponseHeaders(200, content.length);
        try (OutputStream os = exchange.getResponseBody()) {
            os.write(content);
        }
    }

    private Map<String, Object> buildBootstrapPayload() {
        letterService.checkAndUnlockLetters();

        Map<String, Object> payload = new LinkedHashMap<>();
        payload.put("userName", fileManager.loadUserProfile());
        payload.put("dataDirPath", fileManager.getDataDirPath());
        payload.put("memories", mapMemories(memoryService.sortByDate(memoryService.getAllMemories(), true)));
        payload.put("uniqueCategories", memoryService.getUniqueCategories());
        payload.put("topMood", memoryService.getMostFrequentMood());
        payload.put("letters", buildLettersPayload());
        payload.put("goals", mapGoals(goalService.getAllGoals()));
        payload.put("activeGoalsCount", goalService.getActiveGoalsCount());
        payload.put("completedGoalsCount", goalService.getCompletedGoalsCount());
        payload.put("shoppingItems", mapShopping(shoppingService.getAllItems()));
        payload.put("pendingShoppingCount", shoppingService.getPendingItemsCount());
        payload.put("purchasedShoppingCount", shoppingService.getPurchasedItemsCount());
        payload.put("totalShoppingCount", shoppingService.getTotalItemsCount());
        payload.put("tasks", mapTasks(taskService.getAllTasks()));
        payload.put("taskCompletion", taskService.getCompletionPercentage());
        payload.put("reminders", mapReminders(reminderService.getAllReminders()));
        payload.put("notifications", mapNotifications(notificationService.getAllNotifications()));
        payload.put("unreadNotifications", notificationService.getUnreadCount());
        payload.put("activityLogs", fileManager.readActivityLogs());
        return payload;
    }

    private Map<String, Object> buildLettersPayload() {
        List<Map<String, Object>> locked = new ArrayList<>();
        List<Map<String, Object>> unlocked = new ArrayList<>();
        for (FutureLetter l : letterService.getAllLetters()) {
            Map<String, Object> dto = letterToMap(l);
            if (l.isUnlocked()) {
                unlocked.add(dto);
            } else {
                locked.add(dto);
            }
        }
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("locked", locked);
        map.put("unlocked", unlocked);
        map.put("lockedCount", locked.size());
        map.put("unlockedCount", unlocked.size());
        map.put("totalCount", locked.size() + unlocked.size());
        return map;
    }

    private Goal findGoal(String id) {
        for (Goal g : goalService.getAllGoals()) {
            if (g.getId().equals(id)) {
                return g;
            }
        }
        return null;
    }

    private List<Map<String, Object>> mapMemories(List<Memory> list) {
        List<Map<String, Object>> out = new ArrayList<>();
        for (Memory m : list) {
            out.add(memoryToMap(m));
        }
        return out;
    }

    private Map<String, Object> memoryToMap(Memory m) {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("id", m.getId());
        map.put("title", m.getTitle());
        map.put("content", m.getContent());
        map.put("category", m.getCategory());
        map.put("mood", m.getMood());
        map.put("tags", m.getTags());
        map.put("dateCreated", m.getDateCreated().toString());
        map.put("formattedDate", m.getFormattedDate());
        if (m instanceof PhotoMemory pm) {
            map.put("isPhotoMemory", true);
            map.put("photoCaption", pm.getPhotoCaption());
            map.put("photoPath", pm.getPhotoPath());
            map.put("location", pm.getLocation());
        } else {
            map.put("isPhotoMemory", false);
        }
        return map;
    }

    private Map<String, Object> letterToMap(FutureLetter l) {
        boolean unlocked = l.isUnlocked();
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("id", l.getId());
        map.put("title", l.getTitle());
        map.put("content", unlocked ? l.getContent() : "");
        map.put("dateCreated", l.getDateCreated().toString());
        map.put("formattedDate", l.getFormattedDate());
        map.put("unlockDate", l.getUnlockDate().toString());
        map.put("formattedUnlockDate", l.getFormattedUnlockDate());
        map.put("unlocked", unlocked);
        map.put("sealed", !unlocked);
        map.put("stampStyle", l.getStampStyle());
        map.put("paperStyle", l.getPaperStyle());
        map.put("sealColor", l.getSealColor());
        return map;
    }

    private List<Map<String, Object>> mapGoals(List<Goal> list) {
        List<Map<String, Object>> out = new ArrayList<>();
        for (Goal g : list) {
            out.add(goalToMap(g));
        }
        return out;
    }

    private Map<String, Object> goalToMap(Goal g) {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("id", g.getId());
        map.put("title", g.getTitle());
        map.put("description", g.getDescription());
        map.put("category", g.getCategory());
        map.put("startDate", g.getStartDate().toString());
        map.put("targetDate", g.getTargetDate().toString());
        map.put("formattedTargetDate", g.getFormattedTargetDate());
        map.put("progress", g.getProgress());
        map.put("completed", g.isCompleted());
        return map;
    }

    private List<Map<String, Object>> mapShopping(List<ShoppingItem> list) {
        List<Map<String, Object>> out = new ArrayList<>();
        for (ShoppingItem item : list) {
            out.add(shoppingToMap(item));
        }
        return out;
    }

    private Map<String, Object> shoppingToMap(ShoppingItem item) {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("id", item.getId());
        map.put("name", item.getName());
        map.put("quantity", item.getQuantity());
        map.put("category", item.getCategory());
        map.put("estimatedPrice", item.getEstimatedPrice());
        map.put("purchased", item.isPurchased());
        return map;
    }

    private List<Map<String, Object>> mapTasks(List<Task> list) {
        List<Map<String, Object>> out = new ArrayList<>();
        for (Task t : list) {
            Map<String, Object> map = new LinkedHashMap<>();
            map.put("id", t.getId());
            map.put("title", t.getTitle());
            map.put("completed", t.isCompleted());
            map.put("date", t.getDate().toString());
            out.add(map);
        }
        return out;
    }

    private List<Map<String, Object>> mapReminders(List<Reminder> list) {
        List<Map<String, Object>> out = new ArrayList<>();
        for (Reminder r : list) {
            out.add(reminderToMap(r));
        }
        return out;
    }

    private Map<String, Object> reminderToMap(Reminder r) {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("id", r.getId());
        map.put("title", r.getTitle());
        map.put("date", r.getDate().toString());
        map.put("formattedDate", r.getFormattedDate());
        map.put("time", r.getTime());
        map.put("tag", r.getTag());
        map.put("completed", r.isCompleted());
        return map;
    }

    private List<Map<String, Object>> mapNotifications(List<AppNotification> list) {
        List<Map<String, Object>> out = new ArrayList<>();
        for (AppNotification n : list) {
            Map<String, Object> map = new LinkedHashMap<>();
            map.put("id", n.getId());
            map.put("title", n.getTitle());
            map.put("message", n.getMessage());
            map.put("timestamp", n.getTimestamp());
            map.put("read", n.isRead());
            map.put("type", n.getType());
            out.add(map);
        }
        return out;
    }

    private static String extractId(String rawPath, String prefix) {
        String id = rawPath.substring(prefix.length());
        int slash = id.indexOf('/');
        return slash >= 0 ? id.substring(0, slash) : id;
    }

    private static Map<String, Object> readJsonBody(HttpExchange exchange) throws IOException {
        try (InputStream is = exchange.getRequestBody()) {
            String raw = new String(is.readAllBytes(), StandardCharsets.UTF_8);
            return JsonUtil.parseObject(raw);
        }
    }

    private static Map<String, String> parseQuery(String rawQuery) {
        Map<String, String> map = new HashMap<>();
        if (rawQuery == null || rawQuery.isEmpty()) return map;
        for (String pair : rawQuery.split("&")) {
            int idx = pair.indexOf('=');
            if (idx > 0) {
                String k = URLDecoder.decode(pair.substring(0, idx), StandardCharsets.UTF_8);
                String v = URLDecoder.decode(pair.substring(idx + 1), StandardCharsets.UTF_8);
                map.put(k, v);
            }
        }
        return map;
    }

    private static void addCorsHeaders(Headers headers) {
        headers.set("Access-Control-Allow-Origin", "*");
        headers.set("Access-Control-Allow-Methods", "GET, POST, PUT, PATCH, DELETE, OPTIONS");
        headers.set("Access-Control-Allow-Headers", "Content-Type");
    }

    private static void sendJson(HttpExchange exchange, int status, Object data) throws IOException {
        byte[] bytes = JsonUtil.stringify(data).getBytes(StandardCharsets.UTF_8);
        exchange.getResponseHeaders().set("Content-Type", "application/json; charset=utf-8");
        exchange.getResponseHeaders().set("Cache-Control", "no-store");
        exchange.sendResponseHeaders(status, bytes.length);
        try (OutputStream os = exchange.getResponseBody()) {
            os.write(bytes);
        }
    }

    private static String guessContentType(String filename) {
        String lower = filename.toLowerCase(Locale.ROOT);
        if (lower.endsWith(".html")) return "text/html; charset=utf-8";
        if (lower.endsWith(".js") || lower.endsWith(".mjs")) return "application/javascript; charset=utf-8";
        if (lower.endsWith(".css")) return "text/css; charset=utf-8";
        if (lower.endsWith(".svg")) return "image/svg+xml";
        if (lower.endsWith(".png")) return "image/png";
        if (lower.endsWith(".jpg") || lower.endsWith(".jpeg")) return "image/jpeg";
        if (lower.endsWith(".json")) return "application/json; charset=utf-8";
        if (lower.endsWith(".woff2")) return "font/woff2";
        return "application/octet-stream";
    }

    public static void main(String[] args) throws Exception {
        int port = 8080;
        String envPort = System.getenv("PORT");
        if (envPort != null && !envPort.isEmpty()) {
            port = Integer.parseInt(envPort);
        }
        Path staticDir = Paths.get("frontend", "dist");
        TimeCapsuleServer server = new TimeCapsuleServer(port, staticDir);
        server.start();
    }
}
