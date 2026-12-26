package com.lifedashboard.meal;

import com.lifedashboard.common.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Embedded;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import java.util.UUID;

@Entity
@Table(name = "nutrition_targets")
class NutritionTargets extends BaseEntity {

    @Column(name = "user_id", nullable = false, updatable = false)
    private UUID userId;

    @Embedded
    private Macros macros;

    protected NutritionTargets() {
    }

    NutritionTargets(UUID userId) {
        this.userId = userId;
    }

    void setMacros(Macros macros) {
        this.macros = macros;
    }

    Macros getMacros() {
        return macros;
    }
}
