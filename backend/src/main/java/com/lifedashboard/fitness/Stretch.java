package com.lifedashboard.fitness;

import com.lifedashboard.common.BaseEntity;
import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.Table;
import java.util.HashSet;
import java.util.Set;
import java.util.UUID;

@Entity
@Table(name = "stretches")
class Stretch extends BaseEntity {

    @Column(name = "user_id", nullable = false, updatable = false)
    private UUID userId;

    @Column(nullable = false)
    private String name;

    private String description;

    private String benefits;

    @ElementCollection
    @CollectionTable(name = "stretch_areas", joinColumns = @JoinColumn(name = "stretch_id"))
    @Column(name = "area", nullable = false)
    @Enumerated(EnumType.STRING)
    private Set<BodyArea> areas = new HashSet<>();

    protected Stretch() {
    }

    Stretch(UUID userId) {
        this.userId = userId;
    }

    void write(StretchRequest request) {
        this.name = request.name().strip();
        this.description = blankToNull(request.description());
        this.benefits = blankToNull(request.benefits());
        this.areas.retainAll(request.areas());
        this.areas.addAll(request.areas());
    }

    private static String blankToNull(String text) {
        return text == null || text.isBlank() ? null : text.strip();
    }

    String getName() {
        return name;
    }

    String getDescription() {
        return description;
    }

    String getBenefits() {
        return benefits;
    }

    Set<BodyArea> getAreas() {
        return areas;
    }
}
