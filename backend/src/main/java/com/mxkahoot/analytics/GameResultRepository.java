package com.mxkahoot.analytics;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface GameResultRepository extends JpaRepository<GameResult, UUID> {

    Page<GameResult> findByHostId(UUID hostId, Pageable pageable);

    Optional<GameResult> findBySessionId(String sessionId);

    // All finished games for any of the given quizzes (for org/group aggregate reports).
    List<GameResult> findByQuizIdIn(Collection<UUID> quizIds);
}
