package com.lifedashboard.body;

import com.fasterxml.jackson.annotation.JsonUnwrapped;
import java.time.LocalDate;

public record BodyMeasurementResponse(LocalDate date, @JsonUnwrapped Measurements values) {

    static BodyMeasurementResponse of(BodyMeasurement measurement) {
        return new BodyMeasurementResponse(measurement.getDate(), measurement.getValues());
    }
}
