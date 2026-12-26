package com.lifedashboard.reflection;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

interface ReflectionRepository extends JpaRepository<MonthlyReflection, UUID> {

    Optional<MonthlyReflection> findByUserIdAndMonth(UUID userId, LocalDate month);

    List<MonthlyReflection> findByUserIdOrderByMonthDesc(UUID userId);
}
