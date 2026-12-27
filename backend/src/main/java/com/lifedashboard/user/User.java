package com.lifedashboard.user;

import com.lifedashboard.common.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Table;
import java.math.BigDecimal;
import java.time.ZoneId;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

@Entity
@Table(name = "users")
public class User extends BaseEntity {

    @Column(nullable = false, unique = true)
    private String email;

    @Column(name = "password_hash", nullable = false)
    private String passwordHash;

    @Column(name = "display_name", nullable = false)
    private String displayName;

    @Column(nullable = false)
    private String locale = "en";

    @Column(name = "time_zone", nullable = false)
    private String timeZone = "Europe/Sofia";

    @Enumerated(EnumType.STRING)
    @Column(name = "week_start", nullable = false)
    private WeekStart weekStart = WeekStart.MONDAY;

    @JdbcTypeCode(SqlTypes.CHAR)
    @Column(nullable = false, length = 3)
    private String currency = "EUR";

    @Column(name = "show_challenges", nullable = false)
    private boolean showChallenges;

    @Column(name = "show_vision_board", nullable = false)
    private boolean showVisionBoard;

    @Column(name = "edit_past_days", nullable = false)
    private boolean editPastDays = true;

    /** For the body mass index; null until it is entered. */
    @Column(name = "height_cm")
    private BigDecimal heightCm;

    protected User() {
    }

    public User(String email, String passwordHash, String displayName) {
        this.email = email.strip().toLowerCase();
        this.passwordHash = passwordHash;
        this.displayName = displayName.strip();
    }

    public void updatePreferences(String displayName, String locale, String timeZone, WeekStart weekStart,
            String currency, Boolean showChallenges, Boolean showVisionBoard, Boolean editPastDays,
            BigDecimal heightCm) {
        if (displayName != null) {
            this.displayName = displayName.strip();
        }
        if (locale != null) {
            this.locale = locale;
        }
        if (timeZone != null) {
            this.timeZone = ZoneId.of(timeZone).getId();
        }
        if (weekStart != null) {
            this.weekStart = weekStart;
        }
        if (currency != null) {
            this.currency = currency.toUpperCase();
        }
        if (showChallenges != null) {
            this.showChallenges = showChallenges;
        }
        if (showVisionBoard != null) {
            this.showVisionBoard = showVisionBoard;
        }
        if (editPastDays != null) {
            this.editPastDays = editPastDays;
        }
        if (heightCm != null) {
            this.heightCm = heightCm;
        }
    }

    public void changePasswordHash(String newHash) {
        this.passwordHash = newHash;
    }

    public String getEmail() {
        return email;
    }

    public String getPasswordHash() {
        return passwordHash;
    }

    public String getDisplayName() {
        return displayName;
    }

    public String getLocale() {
        return locale;
    }

    public String getTimeZone() {
        return timeZone;
    }

    public WeekStart getWeekStart() {
        return weekStart;
    }

    public String getCurrency() {
        return currency;
    }

    public boolean isShowChallenges() {
        return showChallenges;
    }

    public boolean isShowVisionBoard() {
        return showVisionBoard;
    }

    public boolean isEditPastDays() {
        return editPastDays;
    }

    public BigDecimal getHeightCm() {
        return heightCm;
    }
}
