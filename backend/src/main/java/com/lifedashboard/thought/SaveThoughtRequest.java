package com.lifedashboard.thought;


import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/** A blank text deletes the thought of that day (BR-THT-1). */
public record SaveThoughtRequest(@NotNull @Size(max = 1000) String text) {
}
