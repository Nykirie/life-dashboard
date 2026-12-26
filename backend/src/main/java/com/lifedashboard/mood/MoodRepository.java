package com.lifedashboard.mood;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

interface MoodRepository extends JpaRepository<MoodEntry, UUID> {

    Optional<MoodEntry> findByUserIdAndDate(UUID userId, LocalDate date);

    List<MoodEntry> findByUserIdAndDateBetweenOrderByDate(UUID userId, LocalDate from, LocalDate to);
}
