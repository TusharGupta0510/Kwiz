package com.mxkahoot.organization;

import com.mxkahoot.common.exception.ResourceNotFoundException;
import com.mxkahoot.common.exception.UnauthorizedException;
import com.mxkahoot.common.service.BaseService;
import com.mxkahoot.common.util.QrCodeUtil;
import com.mxkahoot.organization.dto.InviteInfoDto;
import com.mxkahoot.organization.dto.InviteMemberRequest;
import com.mxkahoot.organization.dto.MemberDto;
import com.mxkahoot.organization.dto.OrgDto;
import com.mxkahoot.user.UserService;
import io.micrometer.observation.annotation.Observed;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Lazy;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.util.List;
import java.util.UUID;

@Service
@Transactional(readOnly = true)
@Observed(name = "org.service")
public class OrganizationService extends BaseService<Organization, OrgRepository> {

    private static final SecureRandom RANDOM = new SecureRandom();
    // Unambiguous alphabet (no 0/O/1/I) for human-typeable codes.
    private static final String CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    private static final int CODE_LENGTH = 8;

    private final OrgMembershipRepository membershipRepository;
    private final UserService userService;
    private final OrgMapper mapper;
    private final QrCodeUtil qrCodeUtil;

    @Value("${app.cors.allowed-origins}")
    private String frontendOrigin;

    public OrganizationService(OrgRepository repository,
                                OrgMembershipRepository membershipRepository,
                                @Lazy UserService userService,
                                OrgMapper mapper,
                                QrCodeUtil qrCodeUtil) {
        super(repository);
        this.membershipRepository = membershipRepository;
        this.userService = userService;
        this.mapper = mapper;
        this.qrCodeUtil = qrCodeUtil;
    }

    // Orgs the user belongs to (owner OR invited member) — not just ones they own.
    public Page<OrgDto> findMyOrganizations(UUID userId, Pageable pageable) {
        return repository.findByMemberUserId(userId, pageable).map(mapper::toDto);
    }

    public OrgDto getDto(UUID orgId, UUID requesterId) {
        var org = findById(orgId);
        assertMember(org, requesterId);
        return mapper.toDto(org);
    }

    @Transactional
    public OrgDto create(OrgDto dto, UUID ownerId) {
        var owner = userService.findById(ownerId);
        var org = new Organization(dto.name(), dto.description(), owner);
        org = repository.save(org);
        // Owner is automatically a member with OWNER role. Add to the managed
        // collection too so memberCount is correct in the create response.
        var membership = membershipRepository.save(new OrgMembership(org, owner, OrgRole.OWNER));
        org.getMemberships().add(membership);
        return mapper.toDto(org);
    }

    @Transactional
    public OrgDto update(UUID orgId, OrgDto dto, UUID requesterId) {
        var org = findById(orgId);
        assertAdmin(org, requesterId);
        org.setName(dto.name());
        org.setDescription(dto.description());
        return mapper.toDto(repository.save(org));
    }

    @Transactional
    public void delete(UUID orgId, UUID requesterId) {
        var org = findById(orgId);
        assertOwner(org, requesterId);
        repository.delete(org);
    }

    public List<MemberDto> getMembers(UUID orgId, UUID requesterId) {
        var org = findById(orgId);
        assertMember(org, requesterId);
        return membershipRepository.findByOrganizationId(orgId)
                .stream().map(mapper::toMemberDto).toList();
    }

    @Transactional
    public MemberDto inviteMember(UUID orgId, InviteMemberRequest request, UUID requesterId) {
        var org = findById(orgId);
        assertAdmin(org, requesterId);

        // OWNER is reserved for the org creator / ownership transfer — not assignable via invite.
        if (request.role() == OrgRole.OWNER) {
            throw new IllegalArgumentException("Cannot invite a member as OWNER");
        }

        var user = userService.findByEmail(request.email());

        if (membershipRepository.existsByOrganizationIdAndUserId(orgId, user.getId())) {
            throw new IllegalStateException("User is already a member of this organization");
        }

        var membership = membershipRepository.save(new OrgMembership(org, user, request.role()));
        return mapper.toMemberDto(membership);
    }

    @Transactional
    public void removeMember(UUID orgId, UUID userId, UUID requesterId) {
        var org = findById(orgId);
        assertAdmin(org, requesterId);

        if (org.getOwner().getId().equals(userId)) {
            throw new IllegalStateException("Cannot remove the organization owner");
        }

        var membership = membershipRepository.findByOrganizationIdAndUserId(orgId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("OrgMembership", "userId", userId));
        membershipRepository.delete(membership);
    }

    @Transactional
    public MemberDto updateMemberRole(UUID orgId, UUID userId, OrgRole role, UUID requesterId) {
        var org = findById(orgId);
        assertAdmin(org, requesterId);

        // OWNER is not assignable via role change; ownership transfer is a separate concern.
        if (role == OrgRole.OWNER) {
            throw new IllegalArgumentException("Cannot assign OWNER via role change");
        }
        // Never let the org owner's role be demoted (would strip their admin rights).
        if (org.getOwner().getId().equals(userId)) {
            throw new IllegalStateException("Cannot change the organization owner's role");
        }

        var membership = membershipRepository.findByOrganizationIdAndUserId(orgId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("OrgMembership", "userId", userId));
        membership.setRole(role);
        return mapper.toMemberDto(membershipRepository.save(membership));
    }

    // ── Invite code (shareable link / code / QR) ──

    /** Current invite info for an org — admins only. Empty fields if invites are off. */
    public InviteInfoDto getInviteInfo(UUID orgId, UUID requesterId) {
        var org = findById(orgId);
        assertAdmin(org, requesterId);
        return buildInviteInfo(org);
    }

    /** Generate (or regenerate, revoking the old) the org's invite code. Admins only. */
    @Transactional
    public InviteInfoDto generateInviteCode(UUID orgId, UUID requesterId) {
        var org = findById(orgId);
        assertAdmin(org, requesterId);
        org.setInviteCode(generateUniqueCode());
        repository.save(org);
        return buildInviteInfo(org);
    }

    /** Turn invites off (clears the code). Admins only. */
    @Transactional
    public void disableInviteCode(UUID orgId, UUID requesterId) {
        var org = findById(orgId);
        assertAdmin(org, requesterId);
        org.setInviteCode(null);
        repository.save(org);
    }

    /** Join an org via its invite code. Any authenticated user; idempotent. Returns the org. */
    @Transactional
    public OrgDto joinByCode(String code, UUID userId) {
        var org = repository.findByInviteCode(code)
                .orElseThrow(() -> new ResourceNotFoundException("Organization", "inviteCode", code));

        if (!membershipRepository.existsByOrganizationIdAndUserId(org.getId(), userId)) {
            var user = userService.findById(userId);
            var membership = membershipRepository.save(new OrgMembership(org, user, OrgRole.MEMBER));
            org.getMemberships().add(membership);
        }
        return mapper.toDto(org);
    }

    private InviteInfoDto buildInviteInfo(Organization org) {
        if (org.getInviteCode() == null) {
            return new InviteInfoDto(null, null, null);
        }
        String baseUrl = frontendOrigin.split(",")[0];
        String joinUrl = baseUrl + "/join-org?code=" + org.getInviteCode();
        return new InviteInfoDto(org.getInviteCode(), joinUrl, qrCodeUtil.generateBase64Png(joinUrl));
    }

    private String generateUniqueCode() {
        String code;
        do {
            var sb = new StringBuilder(CODE_LENGTH);
            for (int i = 0; i < CODE_LENGTH; i++) {
                sb.append(CODE_ALPHABET.charAt(RANDOM.nextInt(CODE_ALPHABET.length())));
            }
            code = sb.toString();
        } while (repository.existsByInviteCode(code));
        return code;
    }

    // ── Authorization helpers (also reused by GroupService / sharing) ──

    /** Any member (owner, admin, or plain member) of the org. */
    public void assertMember(Organization org, UUID requesterId) {
        boolean isMember = membershipRepository
                .existsByOrganizationIdAndUserId(org.getId(), requesterId);
        if (!isMember) throw new UnauthorizedException("Organization membership required");
    }

    /** OWNER or ADMIN of the org. */
    public void assertAdmin(Organization org, UUID requesterId) {
        boolean isAdmin = membershipRepository
                .findByOrganizationIdAndUserId(org.getId(), requesterId)
                .map(m -> m.getRole().canAdminister())
                .orElse(false);
        if (!isAdmin) throw new UnauthorizedException("Organization admin access required");
    }

    private void assertOwner(Organization org, UUID requesterId) {
        if (!org.getOwner().getId().equals(requesterId)) {
            throw new UnauthorizedException("Only the organization owner can perform this action");
        }
    }

    @Override
    protected String getEntityName() { return "Organization"; }
}
