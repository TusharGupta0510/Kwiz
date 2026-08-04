package com.mxkahoot.analytics;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface GameResultRepository extends JpaRepository<GameResult, UUID> {

    Page<GameResult> findByHostId(UUID hostId, Pageable pageable);

    Optional<GameResult> findBySessionId(String sessionId);

    // All finished games for any of the given quizzes (for org/group aggregate reports).
    List<GameResult> findByQuizIdIn(Collection<UUID> quizIds);

    // Games that used this quiz (for the admin Quiz Details "plays" list).
    Page<GameResult> findByQuizId(UUID quizId, Pageable pageable);

    // Games this user played in (as opposed to hosted) — PlayerResult.playerId is a
    // plain string column (User UUID for account holders, "guest-..." for guests),
    // so this joins by string equality against the user's own id.
    @Query("""
            SELECT DISTINCT g FROM GameResult g JOIN g.playerResults p
            WHERE p.playerId = :playerId
            """)
    Page<GameResult> findByPlayerId(@Param("playerId") String playerId, Pageable pageable);

    // Admin search across ALL completed games (quizId/hostId are plain UUID
    // columns, not JPA relations, so quiz title / host name are matched via
    // subqueries rather than a direct join).
    @Query("""
            SELECT g FROM GameResult g
            WHERE :search IS NULL
               OR g.quizId IN (SELECT q.id FROM Quiz q WHERE LOWER(q.title) LIKE LOWER(CONCAT('%', CAST(:search AS string), '%')))
               OR g.hostId IN (SELECT u.id FROM User u WHERE LOWER(u.displayName) LIKE LOWER(CONCAT('%', CAST(:search AS string), '%')))
            """)
    Page<GameResult> search(@Param("search") String search, Pageable pageable);
}
