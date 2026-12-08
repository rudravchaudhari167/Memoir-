package com.timecapsule.model;

import com.timecapsule.interfaces.Searchable;
import com.timecapsule.interfaces.Unlockable;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;

/**
 * Represents a sealed letter addressed to the user's future self.
 * Demonstrates:
 * - Module I & II: Inheritance extending MemoryEntry
 * - Module II: Implementing multiple interfaces (Unlockable, Searchable)
 * - Date handling and application-level lock mechanism
 */
public class FutureLetter extends MemoryEntry implements Unlockable, Searchable {
    private static final long serialVersionUID = 1L;

    private LocalDate unlockDate;
    private boolean sealed;
    private String stampStyle;
    private String paperStyle;
    private String sealColor;

    public FutureLetter() {
        super();
        this.unlockDate = LocalDate.now().plusMonths(1);
        this.sealed = true;
        this.stampStyle = "hourglass";
        this.paperStyle = "parchment";
        this.sealColor = "terracotta";
    }

    public FutureLetter(String title, String content, LocalDate unlockDate) {
        this(title, content, unlockDate, "hourglass", "parchment", "terracotta");
    }

    public FutureLetter(String title, String content, LocalDate unlockDate,
                        String stampStyle, String paperStyle, String sealColor) {
        super(title, content);
        this.unlockDate = (unlockDate != null) ? unlockDate : LocalDate.now().plusMonths(1);
        this.sealed = true;
        this.stampStyle = (stampStyle == null || stampStyle.trim().isEmpty()) ? "hourglass" : stampStyle.trim();
        this.paperStyle = (paperStyle == null || paperStyle.trim().isEmpty()) ? "parchment" : paperStyle.trim();
        this.sealColor = (sealColor == null || sealColor.trim().isEmpty()) ? "terracotta" : sealColor.trim();
    }

    public FutureLetter(String id, String title, String content, LocalDate dateCreated, LocalDate unlockDate, boolean sealed) {
        super(id, title, content, dateCreated);
        this.unlockDate = (unlockDate != null) ? unlockDate : LocalDate.now().plusMonths(1);
        this.sealed = sealed;
        this.stampStyle = "hourglass";
        this.paperStyle = "parchment";
        this.sealColor = "terracotta";
    }

    @Override
    public boolean isUnlocked() {
        // Core Unlocking Logic as requested:
        // LocalDate today = LocalDate.now();
        // if (today.isBefore(unlockDate)) return false; else return true;
        LocalDate today = LocalDate.now();
        return !today.isBefore(unlockDate);
    }

    @Override
    public LocalDate getUnlockDate() {
        return unlockDate;
    }

    public void setUnlockDate(LocalDate unlockDate) {
        this.unlockDate = unlockDate;
    }

    public boolean isSealed() {
        return sealed;
    }

    public void setSealed(boolean sealed) {
        this.sealed = sealed;
    }

    public String getStampStyle() {
        return (stampStyle == null || stampStyle.trim().isEmpty()) ? "hourglass" : stampStyle;
    }

    public void setStampStyle(String stampStyle) {
        this.stampStyle = stampStyle;
    }

    public String getPaperStyle() {
        return (paperStyle == null || paperStyle.trim().isEmpty()) ? "parchment" : paperStyle;
    }

    public void setPaperStyle(String paperStyle) {
        this.paperStyle = paperStyle;
    }

    public String getSealColor() {
        return (sealColor == null || sealColor.trim().isEmpty()) ? "terracotta" : sealColor;
    }

    public void setSealColor(String sealColor) {
        this.sealColor = sealColor;
    }

    public String getFormattedUnlockDate() {
        return unlockDate.format(DateTimeFormatter.ofPattern("dd MMM yyyy"));
    }

    @Override
    public String getCategory() {
        return "Future Letters";
    }

    @Override
    public String displayEntry() {
        if (!isUnlocked()) {
            return String.format("[SEALED FUTURE LETTER] '%s'\nLocked until: %s\n(This letter is still waiting for its moment. \uD83D\uDD12)",
                    title, getFormattedUnlockDate());
        }
        return String.format("[UNLOCKED FUTURE LETTER] '%s'\nWritten on: %s | Unlocked on: %s\n\n%s",
                title, getFormattedDate(), getFormattedUnlockDate(), content);
    }

    @Override
    public boolean search(String keyword) {
        if (keyword == null || keyword.trim().isEmpty()) {
            return true;
        }
        String lower = keyword.toLowerCase().trim();
        // If locked, do not reveal content in search matches
        if (!isUnlocked()) {
            return (title != null && title.toLowerCase().contains(lower));
        }
        return (title != null && title.toLowerCase().contains(lower)) ||
               (content != null && content.toLowerCase().contains(lower));
    }
}
