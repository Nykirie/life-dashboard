package com.lifedashboard.category;

import com.lifedashboard.common.error.ApiException;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class CategoryService {

    private final CategoryRepository repository;
    private final CategoryUsage usage;

    CategoryService(CategoryRepository repository, CategoryUsage usage) {
        this.repository = repository;
        this.usage = usage;
    }

    public List<CategoryResponse> list(UUID userId, CategoryKind kind) {
        List<Category> categories = kind == null
                ? repository.findByUserIdOrderByKindAscSortOrderAscCreatedAtAsc(userId)
                : repository.findByUserIdAndKindOrderBySortOrderAscCreatedAtAsc(userId, kind);
        Map<UUID, Long> counts = usage.countsFor(userId);
        return categories.stream().map(c -> CategoryResponse.of(c, counts.getOrDefault(c.getId(), 0L))).toList();
    }

    @Transactional
    public CategoryResponse create(UUID userId, CreateCategoryRequest request) {
        String name = request.name().strip();
        assertNameFree(userId, request.kind(), name, null);
        int nextOrder = repository.findByUserIdAndKindOrderBySortOrderAscCreatedAtAsc(userId, request.kind()).stream()
                .mapToInt(Category::getSortOrder).max().orElse(-1) + 1;
        Category category = repository.save(new Category(userId, request.kind(), name, request.color(),
                Boolean.TRUE.equals(request.event()), nextOrder));
        return CategoryResponse.of(category, 0);
    }

    @Transactional
    public CategoryResponse update(UUID userId, UUID id, UpdateCategoryRequest request) {
        Category category = find(userId, id);
        String name = request.name() == null ? null : request.name().strip();
        if (name != null) {
            assertNameFree(userId, category.getKind(), name, category.getId());
        }
        category.update(name, request.color(), request.event());
        return CategoryResponse.of(category, usage.countsFor(userId).getOrDefault(id, 0L));
    }

    /** Deleting detaches the category from its records (ON DELETE SET NULL, BR-CAT-1). */
    @Transactional
    public void delete(UUID userId, UUID id) {
        repository.delete(find(userId, id));
    }

    @Transactional
    public void reorder(UUID userId, ReorderCategoriesRequest request) {
        List<UUID> ids = request.ids();
        List<Category> owned = repository.findByIdInAndUserIdAndKind(ids, userId, request.kind());
        if (new HashSet<>(ids).size() != ids.size() || owned.size() != ids.size()) {
            throw ApiException.notFound();
        }
        if (ids.size() != repository.countByUserIdAndKind(userId, request.kind())) {
            throw ApiException.badRequest("category.order.incomplete", "The order must list every category of the kind");
        }
        Map<UUID, Category> byId = new java.util.HashMap<>();
        owned.forEach(c -> byId.put(c.getId(), c));
        for (int i = 0; i < ids.size(); i++) {
            byId.get(ids.get(i)).setSortOrder(i);
        }
    }

    /** True if the category exists, belongs to the user and has the given kind. */
    public boolean existsFor(UUID userId, UUID id, CategoryKind kind) {
        return repository.existsByIdAndUserIdAndKind(id, userId, kind);
    }

    private Category find(UUID userId, UUID id) {
        return repository.findByIdAndUserId(id, userId).orElseThrow(ApiException::notFound);
    }

    /** BR-CAT-2: unique per user and kind, case-insensitive, also against the readable form of system keys. */
    private void assertNameFree(UUID userId, CategoryKind kind, String name, UUID excludeId) {
        String wanted = name.toLowerCase(Locale.ROOT);
        boolean taken = repository.findByUserIdAndKindOrderBySortOrderAscCreatedAtAsc(userId, kind).stream()
                .filter(c -> !c.getId().equals(excludeId))
                .anyMatch(c -> wanted.equals(displayName(c)));
        if (taken) {
            throw new ApiException(HttpStatus.CONFLICT, "category.name.taken", "Category name already in use");
        }
    }

    private static String displayName(Category category) {
        String shown = category.getName() != null ? category.getName() : category.getSystemKey().replace('_', ' ');
        return shown.toLowerCase(Locale.ROOT);
    }
}
