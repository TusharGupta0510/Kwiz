package com.mxkahoot.sharing;

import com.mxkahoot.quiz.Quiz;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.UUID;

public interface QuizAssignmentRepository extends JpaRepository<QuizAssignment, UUID> {

    List<QuizAssignment> findByOrganizationId(UUID orgId);

    List<QuizAssignment> findByGroupId(UUID groupId);

    // Who this quiz is assigned to (for the admin Quiz Details page).
    List<QuizAssignment> findByQuizId(UUID quizId);

    // Quizzes assigned to the user directly, or to any group they belong to.
    @Query("""
            SELECT DISTINCT a.quiz FROM QuizAssignment a
            WHERE a.assignee.id = :userId
               OR a.group.id IN (
                   SELECT gm.group.id FROM GroupMembership gm WHERE gm.user.id = :userId)
            """)
    List<Quiz> findAssignedQuizzes(@Param("userId") UUID userId);

    // All quizzes assigned to a group (for group reports).
    @Query("SELECT DISTINCT a.quiz FROM QuizAssignment a WHERE a.group.id = :groupId")
    List<Quiz> findQuizzesAssignedToGroup(@Param("groupId") UUID groupId);
}
