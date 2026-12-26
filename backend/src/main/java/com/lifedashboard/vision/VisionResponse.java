package com.lifedashboard.vision;

import java.util.List;
import java.util.UUID;

public record VisionResponse(UUID boardImageFileId, List<Section> sections) {

    public record Section(UUID id, String title, UUID imageFileId, List<Item> items) {

        static Section of(VisionSection section, List<VisionItem> items) {
            return new Section(section.getId(), section.getTitle(), section.getImageFileId(),
                    items.stream().map(Item::of).toList());
        }
    }

    public record Item(UUID id, String groupTitle, String text, boolean done) {

        static Item of(VisionItem item) {
            return new Item(item.getId(), item.getGroupTitle(), item.getText(), item.isDone());
        }
    }
}
