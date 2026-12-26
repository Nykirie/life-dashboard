package com.lifedashboard.reflection;

import java.util.stream.Stream;

/** A written month with the beginning of its text. */
public record ReflectionListItem(String month, String preview) {

    private static final int PREVIEW_LENGTH = 200;

    static ReflectionListItem of(MonthlyReflection month) {
        String text = Stream.of(month.getHighlights(), month.getReflection(), month.getChallenges())
                .filter(t -> !t.isBlank()).findFirst().orElse("").strip();
        return new ReflectionListItem(month.getMonth().toString(),
                text.length() > PREVIEW_LENGTH ? text.substring(0, PREVIEW_LENGTH) + "…" : text);
    }
}
