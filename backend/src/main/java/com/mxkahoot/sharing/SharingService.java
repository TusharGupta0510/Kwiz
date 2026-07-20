package com.mxkahoot.sharing;

import com.mxkahoot.common.exception.ResourceNotFoundException;
import com.mxkahoot.common.exception.UnauthorizedException;
import com.mxkahoot.organization.Group;
import com.mxkahoot.organization.GroupRepository;
import com.mxkahoot.organization.Organization;
import com.mxkahoot.organization.OrgRepository;
import com.mxkahoot.organization.OrganizationService;
import com.mxkahoot.quiz.Quiz;
import com.mxkahoot.quiz.QuizService;
import com.mxkahoot.quiz.dto.QuizDto;
import com.mxkahoot.sharing.dto.AssignQuizRequest;
import com.mxkahoot.sharing.dto.QuizShareDto;
import com.mxkahoot.sharing.dto.ShareQuizRequest;
import com.mxkahoot.user.User;
import com.mxkahoot.user.UserService;
import io.micrometer.observation.annotation.Observed;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@Transactional(readOnly = true)
@Observed(name = "sharing.service")
public class SharingService {

    private final QuizShareRepository shareRepository;
    private final QuizAssignmentRepository assignmentRepository;
    private final OrgRepository orgRepository;
    private final GroupRepository groupRepository;
    private final OrganizationService orgService;
    private final QuizService quizService;
    private final UserService userService;

    public SharingService(QuizShareRepository shareRepository,
                          QuizAssignmentRepository assignmentRepository,
                          OrgRepository orgRepository,
                          GroupRepository groupRepository,
                          OrganizationService orgService,
                          QuizService quizService,
                          UserService userService) {
        this.shareRepository = shareRepository;
        this.assignmentRepository = assignmentRepository;
        this.orgRepository = orgRepository;
        this.groupRepository = groupRepository;
        this.orgService = orgService;
        this.quizService = quizService;
        this.userService = userService;
    }

    // ── Sharing ──

    @Transactional
    public QuizShareDto shareQuiz(UUID quizId, ShareQuizRequest req, UUID requesterId) {
        Quiz quiz = quizService.findById(quizId);
        Organization org = requireOrg(req.orgId());

        // Must own the quiz and belong to the target org.
        assertQuizOwner(quiz, requesterId);
        orgService.assertMember(org, requesterId);

        Group group = null;
        if (req.groupId() != null) {
            group = requireGroupInOrg(req.groupId(), org.getId());
        }

        UUID groupId = group != null ? group.getId() : null;
        if (shareRepository.existsByQuizIdAndOrganizationIdAndGroupId(quizId, org.getId(), groupId)) {
            throw new IllegalStateException("This quiz is already shared with that target");
        }

        var share = shareRepository.save(new QuizShare(quiz, org, group, req.permission()));
        return toShareDto(share);
    }

    @Transactional
    public void unshare(UUID shareId, UUID requesterId) {
        var share = shareRepository.findById(shareId)
                .orElseThrow(() -> new ResourceNotFoundException("QuizShare", shareId));
        // The quiz owner or an org admin may revoke a share.
        boolean owner = share.getQuiz().getOwner().getId().equals(requesterId);
        if (!owner) orgService.assertAdmin(share.getOrganization(), requesterId);
        shareRepository.delete(share);
    }

    /** Shares that exist for a quiz — visible to the quiz owner. */
    public List<QuizShareDto> getSharesForQuiz(UUID quizId, UUID requesterId) {
        Quiz quiz = quizService.findById(quizId);
        assertQuizOwner(quiz, requesterId);
        return shareRepository.findByQuizId(quizId).stream().map(this::toShareDto).toList();
    }

    // ── Assignment ──

    @Transactional
    public void assignQuiz(UUID quizId, AssignQuizRequest req, UUID requesterId) {
        Quiz quiz = quizService.findById(quizId);
        Organization org = requireOrg(req.orgId());

        // Assigning is an admin action; assigner must also own the quiz.
        assertQuizOwner(quiz, requesterId);
        orgService.assertAdmin(org, requesterId);

        boolean hasGroup = req.groupId() != null;
        boolean hasAssignee = req.assigneeId() != null;
        if (hasGroup == hasAssignee) {
            throw new IllegalArgumentException("Provide exactly one of groupId or assigneeId");
        }

        Group group = null;
        User assignee = null;
        if (hasGroup) {
            group = requireGroupInOrg(req.groupId(), org.getId());
        } else {
            assignee = userService.findById(req.assigneeId());
            orgService.assertMember(org, assignee.getId()); // assignee must be an org member
        }

        User assignedBy = userService.findById(requesterId);
        assignmentRepository.save(new QuizAssignment(quiz, org, group, assignee, assignedBy));
    }

    @Transactional
    public void unassign(UUID assignmentId, UUID requesterId) {
        var a = assignmentRepository.findById(assignmentId)
                .orElseThrow(() -> new ResourceNotFoundException("QuizAssignment", assignmentId));
        boolean owner = a.getQuiz().getOwner().getId().equals(requesterId);
        if (!owner) orgService.assertAdmin(a.getOrganization(), requesterId);
        assignmentRepository.delete(a);
    }

    // ── Access buckets for a user (distinguish personal / org-shared / group-shared / assigned) ──

    public List<QuizDto> orgSharedWithMe(UUID userId) {
        return quizService.toDtos(shareRepository.findOrgWideSharedQuizzes(userId));
    }

    public List<QuizDto> groupSharedWithMe(UUID userId) {
        return quizService.toDtos(shareRepository.findGroupSharedQuizzes(userId));
    }

    public List<QuizDto> assignedToMe(UUID userId) {
        return quizService.toDtos(assignmentRepository.findAssignedQuizzes(userId));
    }

    // ── helpers ──

    private Organization requireOrg(UUID orgId) {
        return orgRepository.findById(orgId)
                .orElseThrow(() -> new ResourceNotFoundException("Organization", orgId));
    }

    private Group requireGroupInOrg(UUID groupId, UUID orgId) {
        Group group = groupRepository.findById(groupId)
                .orElseThrow(() -> new ResourceNotFoundException("Group", groupId));
        if (!group.getOrganization().getId().equals(orgId)) {
            throw new IllegalArgumentException("Group does not belong to the specified organization");
        }
        return group;
    }

    private void assertQuizOwner(Quiz quiz, UUID requesterId) {
        if (!quiz.getOwner().getId().equals(requesterId)) {
            throw new UnauthorizedException("Only the quiz owner can share or assign this quiz");
        }
    }

    private QuizShareDto toShareDto(QuizShare s) {
        return new QuizShareDto(
                s.getId(),
                s.getQuiz().getId(),
                s.getQuiz().getTitle(),
                s.getOrganization().getId(),
                s.getOrganization().getName(),
                s.getGroup() != null ? s.getGroup().getId() : null,
                s.getGroup() != null ? s.getGroup().getName() : null,
                s.getPermission()
        );
    }
}
