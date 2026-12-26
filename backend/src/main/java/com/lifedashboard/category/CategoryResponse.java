package com.lifedashboard.category;

import java.util.UUID;

/** {@code usageCount} is the number of records that lose their category if this one is deleted (BR-CAT-1). */
public record CategoryResponse(UUID id, CategoryKind kind, String systemKey, String name, String color,
        boolean event, int sortOrder, long usageCount) {

    static CategoryResponse of(Category category, long usageCount) {
        return new CategoryResponse(category.getId(), category.getKind(), category.getSystemKey(),
                category.getName(), category.getColor(), category.isEvent(), category.getSortOrder(), usageCount);
    }
}
