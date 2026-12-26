package com.lifedashboard.vision;

import com.lifedashboard.common.error.ApiException;
import com.lifedashboard.file.FileService;
import java.time.Clock;
import java.time.Instant;
import java.sql.Timestamp;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class VisionService {

    private final VisionSectionRepository sections;
    private final VisionItemRepository items;
    private final FileService files;
    private final JdbcClient jdbc;
    private final Clock clock;

    VisionService(VisionSectionRepository sections, VisionItemRepository items, FileService files, JdbcClient jdbc,
            Clock clock) {
        this.sections = sections;
        this.items = items;
        this.files = files;
        this.jdbc = jdbc;
        this.clock = clock;
    }

    VisionResponse get(UUID userId) {
        List<VisionSection> all = sections.findByUserIdOrderBySortOrderAscCreatedAtAsc(userId);
        Map<UUID, List<VisionItem>> bySection = itemsOf(all.stream().map(VisionSection::getId).toList()).stream()
                .collect(Collectors.groupingBy(VisionItem::getSectionId));
        return new VisionResponse(boardImage(userId), all.stream()
                .map(s -> VisionResponse.Section.of(s, bySection.getOrDefault(s.getId(), List.of())))
                .toList());
    }

    @Transactional
    void setBoardImage(UUID userId, UUID fileId) {
        files.requireOwned(userId, fileId);
        UUID old = boardImage(userId);
        jdbc.sql("UPDATE user_settings SET vision_board_image_file_id = :file, updated_at = :now WHERE user_id = :user")
                .param("file", fileId, java.sql.Types.OTHER)
                .param("now", Timestamp.from(Instant.now(clock)))
                .param("user", userId)
                .update();
        files.release(old, fileId);
    }

    @Transactional
    VisionResponse.Section createSection(UUID userId, VisionSectionRequest request) {
        files.requireOwned(userId, request.imageFileId());
        VisionSection section = new VisionSection(userId, request.title().strip(), request.imageFileId(),
                nextSectionOrder(userId));
        return VisionResponse.Section.of(sections.save(section), List.of());
    }

    @Transactional
    VisionResponse.Section saveSection(UUID userId, UUID id, VisionSectionRequest request) {
        VisionSection section = findSection(userId, id);
        files.requireOwned(userId, request.imageFileId());
        UUID oldImage = section.getImageFileId();
        section.update(request.title().strip(), request.imageFileId());
        files.release(oldImage, request.imageFileId());
        return VisionResponse.Section.of(section, itemsOf(List.of(id)));
    }

    /** The items go with the section (ON DELETE CASCADE). */
    @Transactional
    void deleteSection(UUID userId, UUID id) {
        VisionSection section = findSection(userId, id);
        sections.delete(section);
        files.release(section.getImageFileId(), null);
    }

    @Transactional
    void reorderSections(UUID userId, List<UUID> ids) {
        Map<UUID, VisionSection> all = new HashMap<>();
        sections.findByUserIdOrderBySortOrderAscCreatedAtAsc(userId).forEach(s -> all.put(s.getId(), s));
        if (new HashSet<>(ids).size() != ids.size() || !all.keySet().containsAll(ids)) {
            throw ApiException.notFound();
        }
        if (ids.size() != all.size()) {
            throw ApiException.badRequest("vision.order.incomplete", "The order must list every section");
        }
        for (int i = 0; i < ids.size(); i++) {
            all.get(ids.get(i)).setSortOrder(i);
        }
    }

    @Transactional
    VisionResponse.Item createItem(UUID userId, UUID sectionId, VisionItemRequest request) {
        findSection(userId, sectionId);
        int order = itemsOf(List.of(sectionId)).stream().mapToInt(VisionItem::getSortOrder).max().orElse(-1) + 1;
        return VisionResponse.Item.of(addItem(sectionId, order, request));
    }

    @Transactional
    VisionResponse.Item saveItem(UUID userId, UUID id, VisionItemRequest request) {
        VisionItem item = findItem(userId, id);
        apply(item, request);
        return VisionResponse.Item.of(item);
    }

    @Transactional
    void deleteItem(UUID userId, UUID id) {
        items.delete(findItem(userId, id));
    }

    /** Adds the sections whose title is not there yet, with their items. Returns how many. */
    @Transactional
    public int importNew(UUID userId, List<VisionSectionImport> sources) {
        Set<String> titles = new HashSet<>();
        sections.findByUserIdOrderBySortOrderAscCreatedAtAsc(userId)
                .forEach(s -> titles.add(s.getTitle().toLowerCase()));
        int first = nextSectionOrder(userId);
        int added = 0;
        for (VisionSectionImport source : sources) {
            String title = source.title().strip();
            if (titles.add(title.toLowerCase())) {
                VisionSection section = sections.save(new VisionSection(userId, title, null, first + added++));
                List<VisionItemRequest> lines = source.items() == null ? List.of() : source.items();
                for (int i = 0; i < lines.size(); i++) {
                    addItem(section.getId(), i, lines.get(i));
                }
            }
        }
        return added;
    }

    private VisionItem addItem(UUID sectionId, int order, VisionItemRequest request) {
        VisionItem item = new VisionItem(sectionId, order);
        apply(item, request);
        return items.save(item);
    }

    private static void apply(VisionItem item, VisionItemRequest request) {
        String group = request.groupTitle();
        item.update(request.text().strip(), group == null || group.isBlank() ? null : group.strip(), request.done());
    }

    private UUID boardImage(UUID userId) {
        return jdbc.sql("""
                SELECT vision_board_image_file_id FROM user_settings
                WHERE user_id = :user AND vision_board_image_file_id IS NOT NULL
                """).param("user", userId).query(UUID.class).optional().orElse(null);
    }

    private List<VisionItem> itemsOf(List<UUID> sectionIds) {
        return items.findBySectionIdInOrderBySortOrderAscCreatedAtAsc(sectionIds);
    }

    private int nextSectionOrder(UUID userId) {
        return sections.findByUserIdOrderBySortOrderAscCreatedAtAsc(userId).stream()
                .mapToInt(VisionSection::getSortOrder).max().orElse(-1) + 1;
    }

    private VisionSection findSection(UUID userId, UUID id) {
        return sections.findByIdAndUserId(id, userId).orElseThrow(ApiException::notFound);
    }

    private VisionItem findItem(UUID userId, UUID id) {
        return items.findOwned(id, userId).orElseThrow(ApiException::notFound);
    }
}
