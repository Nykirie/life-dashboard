package com.lifedashboard.thought;


import java.time.LocalDate;

public record ThoughtResponse(LocalDate date, String text) {

    static ThoughtResponse of(DailyThought thought) {
        return new ThoughtResponse(thought.getDate(), thought.getText());
    }
}
