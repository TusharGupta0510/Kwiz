package com.mxkahoot.sharing;

import com.mxkahoot.quiz.Quiz;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.UUID;

public interface QuizShareRepository extends JpaRepository<QuizShare, UUID> {

    List<QuizShare> findByQuizId(UUID quizId);

    List<QuizShare> findByOrganizationId(UUID orgId);

    boolean existsByQuizIdAndOrganizationIdAndGroupId(UUID quizId, UUID orgId, UUID groupId);

    // Quizzes shared org-wide (group is null) in orgs the user belongs to.
    @Query("""
            SELECT DISTINCT s.quiz FROM QuizShare s
            WHERE s.group IS NULL
              AND s.organization.id IN (
                SELECT m.organization.id FROM OrgMembership m WHERE m.user.id = :userId)
            """)
    List<Quiz> findOrgWideSharedQuizzes(@Param("userId") UUID userId);

    // Quizzes shared to a specific group that the user is a member of.
    @Query("""
            SELECT DISTINCT s.quiz FROM QuizShare s
            WHERE s.group.id IN (
                SELECT gm.group.id FROM GroupMembership gm WHERE gm.user.id = :userId)
            """)
    List<Quiz> findGroupSharedQuizzes(@Param("userId") UUID userId);

    // Does the user have EDIT access to this quiz via any share (org-wide or a group
    // they belong to)? Used to let collaborators edit a shared quiz.
    @Query("""
            SELECT COUNT(s) > 0 FROM QuizShare s
            WHERE s.quiz.id = :quizId AND s.permission = com.mxkahoot.sharing.SharePermission.EDIT
              AND (
                (s.group IS NULL AND s.organization.id IN (
                    SELECT m.organization.id FROM OrgMembership m WHERE m.user.id = :userId))
                OR
                (s.group.id IN (
                    SELECT gm.group.id FROM GroupMembership gm WHERE gm.user.id = :userId))
              )
            """)
    boolean hasEditAccess(@Param("quizId") UUID quizId, @Param("userId") UUID userId);
}
