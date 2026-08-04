package com.mxkahoot.user;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;
import java.util.UUID;

public interface UserRepository extends JpaRepository<User, UUID> {

    Optional<User> findByEmail(String email);

    boolean existsByEmail(String email);

    // Admin search: case-insensitive match on name/email, optional role/enabled
    // filters. Null params are treated as "don't filter on this" — JPQL's
    // ":param IS NULL OR ..." short-circuits the comparison instead of matching
    // literal SQL NULLs, so a single query serves both "search" and "browse all".
    @Query("""
            SELECT u FROM User u
            WHERE (:search IS NULL OR LOWER(u.displayName) LIKE LOWER(CONCAT('%', CAST(:search AS string), '%'))
                                    OR LOWER(u.email) LIKE LOWER(CONCAT('%', CAST(:search AS string), '%')))
              AND (:role IS NULL OR u.role = :role)
              AND (:enabled IS NULL OR u.enabled = :enabled)
            """)
    Page<User> search(@Param("search") String search, @Param("role") Role role,
                      @Param("enabled") Boolean enabled, Pageable pageable);
}
