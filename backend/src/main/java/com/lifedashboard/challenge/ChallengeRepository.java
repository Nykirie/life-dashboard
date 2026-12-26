package com.lifedashboard.challenge;

import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

interface ChallengeRepository extends JpaRepository<Challenge, UUID> {

    Optional<Challenge> findByIdAndUserId(UUID id, UUID userId);

    List<Challenge> findByUserId(UUID userId);

    Optional<Challenge> findFirstByUserIdOrderByCreatedAtDesc(UUID userId);
}
