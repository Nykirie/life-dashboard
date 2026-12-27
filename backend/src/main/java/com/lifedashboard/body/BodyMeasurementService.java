package com.lifedashboard.body;

import com.lifedashboard.user.UserCalendars;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
class BodyMeasurementService {

    private final BodyMeasurementRepository repository;
    private final UserCalendars calendars;

    BodyMeasurementService(BodyMeasurementRepository repository, UserCalendars calendars) {
        this.repository = repository;
        this.calendars = calendars;
    }

    /** From the oldest to the newest. */
    List<BodyMeasurementResponse> all(UUID userId) {
        return repository.findByUserIdOrderByDate(userId).stream().map(BodyMeasurementResponse::of).toList();
    }

    /** Nothing measured removes the day. */
    @Transactional
    void save(UUID userId, LocalDate date, Measurements values) {
        calendars.requireEditable(userId, date);
        Optional<BodyMeasurement> existing = repository.findByUserIdAndDate(userId, date);
        if (values.equals(Measurements.NONE)) {
            existing.ifPresent(repository::delete);
            return;
        }
        BodyMeasurement measurement = existing.orElseGet(() -> new BodyMeasurement(userId, date));
        measurement.setValues(values);
        repository.save(measurement);
    }
}
