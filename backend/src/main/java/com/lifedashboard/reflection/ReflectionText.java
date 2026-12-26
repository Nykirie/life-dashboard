package com.lifedashboard.reflection;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/** The written part of a month; when all three are blank there is no reflection. */
public record ReflectionText(
        @NotNull @Size(max = 20000) String highlights,
        @NotNull @Size(max = 20000) String challenges,
        @NotNull @Size(max = 20000) String reflection) {

    static final ReflectionText EMPTY = new ReflectionText("", "", "");

    static ReflectionText of(MonthlyReflection month) {
        return new ReflectionText(month.getHighlights(), month.getChallenges(), month.getReflection());
    }

    boolean allBlank() {
        return highlights.isBlank() && challenges.isBlank() && reflection.isBlank();
    }
}
