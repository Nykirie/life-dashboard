package com.lifedashboard.thought;


import java.time.LocalDate;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

interface ThoughtRepository extends JpaRepository<DailyThought, UUID> {

    Optional<DailyThought> findByUserIdAndDate(UUID userId, LocalDate date);

    Page<DailyThought> findByUserIdAndTextContainingIgnoreCaseOrderByDateDesc(UUID userId, String text,
            Pageable pageable);
}
