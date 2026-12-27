package com.lifedashboard.fitness;

import com.lifedashboard.common.error.ApiException;
import com.lifedashboard.user.UserCalendars;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** The usual week, and the days on which something else was chosen (BR-FIT-4). */
@Service
@Transactional(readOnly = true)
public class TrainingWeekService {

    private static final long MAX_RANGE_DAYS = 400;

    private final TrainingSlotRepository slots;
    private final TrainingDayRepository days;
    private final UserCalendars calendars;

    TrainingWeekService(TrainingSlotRepository slots, TrainingDayRepository days, UserCalendars calendars) {
        this.slots = slots;
        this.days = days;
        this.calendars = calendars;
    }

    List<TrainingSlotResponse> slots(UUID userId) {
        return slots.findByUserIdOrderByCreatedAt(userId).stream().map(TrainingSlotResponse::of).toList();
    }

    @Transactional
    TrainingSlotResponse createSlot(UUID userId, TrainingSlotRequest request) {
        TrainingSlot slot = new TrainingSlot(userId);
        slot.write(request);
        return TrainingSlotResponse.of(slots.save(slot));
    }

    @Transactional
    TrainingSlotResponse saveSlot(UUID userId, UUID id, TrainingSlotRequest request) {
        TrainingSlot slot = findSlot(userId, id);
        slot.write(request);
        return TrainingSlotResponse.of(slot);
    }

    @Transactional
    void deleteSlot(UUID userId, UUID id) {
        slots.delete(findSlot(userId, id));
    }

    /** Adds the slots that are not there yet, with the same item on the same days. Returns how many. */
    @Transactional
    public int importNew(UUID userId, List<TrainingSlotRequest> requests) {
        Set<List<Object>> known = slots.findByUserIdOrderByCreatedAt(userId).stream()
                .map(slot -> List.<Object>of(slot.getItem(), Set.copyOf(slot.getWeekdays())))
                .collect(Collectors.toCollection(HashSet::new));
        int added = 0;
        for (TrainingSlotRequest request : requests) {
            if (known.add(List.of(request.item(), Set.copyOf(request.weekdays())))) {
                createSlot(userId, request);
                added++;
            }
        }
        return added;
    }

    /** Only the days for which something was chosen. */
    List<TrainingDayResponse> days(UUID userId, LocalDate from, LocalDate to) {
        if (to.isBefore(from) || ChronoUnit.DAYS.between(from, to) > MAX_RANGE_DAYS) {
            throw ApiException.badRequest("date.range.invalid", "Invalid date range");
        }
        return days.findByUserIdAndDateBetweenOrderByDate(userId, from, to).stream()
                .map(TrainingDayResponse::of).toList();
    }

    @Transactional
    TrainingDayResponse saveDay(UUID userId, LocalDate date, TrainingDayRequest request) {
        calendars.requireEditable(userId, date);
        TrainingDay day = days.findByUserIdAndDate(userId, date).orElseGet(() -> new TrainingDay(userId, date));
        day.write(request.items());
        return TrainingDayResponse.of(days.save(day));
    }

    private TrainingSlot findSlot(UUID userId, UUID id) {
        return slots.findByIdAndUserId(id, userId).orElseThrow(ApiException::notFound);
    }
}
