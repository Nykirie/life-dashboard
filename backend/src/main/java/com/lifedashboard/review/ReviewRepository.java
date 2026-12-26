package com.lifedashboard.review;

import java.time.LocalDate;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

interface ReviewRepository extends JpaRepository<WeeklyReview, UUID> {

    Optional<WeeklyReview> findByUserIdAndWeekStart(UUID userId, LocalDate weekStart);
}
