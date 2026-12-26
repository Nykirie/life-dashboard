package com.lifedashboard.category;

import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.List;
import java.util.UUID;

public record ReorderCategoriesRequest(@NotNull CategoryKind kind, @NotEmpty @Size(max = 200) List<UUID> ids) {
}
