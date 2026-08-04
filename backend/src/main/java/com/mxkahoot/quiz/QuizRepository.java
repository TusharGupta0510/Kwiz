package com.mxkahoot.quiz;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;
import java.util.UUID;

public interface QuizRepository extends JpaRepository<Quiz, UUID> {

    Page<Quiz> findByOwnerId(UUID ownerId, Pageable pageable);

    Page<Quiz> findByIsPublicTrue(Pageable pageable);

    Page<Quiz> findByOwnerIdOrIsPublicTrue(UUID ownerId, Pageable pageable);

    @Query("SELECT DISTINCT q FROM Quiz q LEFT JOIN FETCH q.questions WHERE q.id = :id")
    Optional<Quiz> findByIdWithQuestions(@Param("id") UUID id);

    // Admin search across ALL quizzes regardless of owner/public flag (unlike
    // findByOwnerId/findByIsPublicTrue, which are scoped) — optional title match.
    @Query("SELECT q FROM Quiz q WHERE :search IS NULL OR LOWER(q.title) LIKE LOWER(CONCAT('%', CAST(:search AS string), '%'))")
    Page<Quiz> search(@Param("search") String search, Pageable pageable);
}
