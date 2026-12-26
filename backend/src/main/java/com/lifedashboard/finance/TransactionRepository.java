package com.lifedashboard.finance;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

interface TransactionRepository extends JpaRepository<Transaction, UUID> {

    Optional<Transaction> findByIdAndUserId(UUID id, UUID userId);

    List<Transaction> findByUserIdAndDateBetweenOrderByDateDescCreatedAtDesc(UUID userId, LocalDate from, LocalDate to);

    boolean existsByBillIdAndDateBetween(UUID billId, LocalDate from, LocalDate to);

    /** The day the user began to write money down, or null. */
    @Query("SELECT min(t.date) FROM Transaction t WHERE t.userId = :userId")
    LocalDate firstDate(UUID userId);
}
