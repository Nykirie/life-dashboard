package com.lifedashboard.review;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/** The written part of a week; when all three are blank there is no review. */
public record ReviewText(
        @NotNull @Size(max = 20000) String wentWell,
        @NotNull @Size(max = 20000) String toImprove,
        @NotNull @Size(max = 20000) String focus) {

    static final ReviewText EMPTY = new ReviewText("", "", "");

    static ReviewText of(WeeklyReview review) {
        return new ReviewText(review.getWentWell(), review.getToImprove(), review.getFocus());
    }

    boolean allBlank() {
        return wentWell.isBlank() && toImprove.isBlank() && focus.isBlank();
    }
}
