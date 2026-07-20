package com.mxkahoot.organization;

import com.mxkahoot.common.exception.ResourceNotFoundException;
import com.mxkahoot.common.service.BaseService;
import com.mxkahoot.organization.dto.GroupDto;
import com.mxkahoot.organization.dto.MemberDto;
import com.mxkahoot.user.UserService;
import io.micrometer.observation.annotation.Observed;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@Transactional(readOnly = true)
@Observed(name = "group.service")
public class GroupService extends BaseService<Group, GroupRepository> {

    private final GroupMembershipRepository groupMembershipRepository;
    private final OrgRepository orgRepository;
    private final OrganizationService orgService;
    private final UserService userService;
    private final OrgMapper mapper;

    public GroupService(GroupRepository repository,
                        GroupMembershipRepository groupMembershipRepository,
                        OrgRepository orgRepository,
                        OrganizationService orgService,
                        UserService userService,
                        OrgMapper mapper) {
        super(repository);
        this.groupMembershipRepository = groupMembershipRepository;
        this.orgRepository = orgRepository;
        this.orgService = orgService;
        this.userService = userService;
        this.mapper = mapper;
    }

    /** Groups in an org — any member may view. */
    public List<GroupDto> listGroups(UUID orgId, UUID requesterId) {
        var org = orgRepository.findById(orgId)
                .orElseThrow(() -> new ResourceNotFoundException("Organization", orgId));
        orgService.assertMember(org, requesterId);
        return repository.findByOrganizationId(orgId).stream().map(mapper::toGroupDto).toList();
    }

    @Transactional
    public GroupDto createGroup(UUID orgId, GroupDto dto, UUID requesterId) {
        var org = orgRepository.findById(orgId)
                .orElseThrow(() -> new ResourceNotFoundException("Organization", orgId));
        orgService.assertAdmin(org, requesterId);

        if (repository.existsByOrganizationIdAndNameIgnoreCase(orgId, dto.name())) {
            throw new IllegalStateException("A group with this name already exists in the organization");
        }
        var group = repository.save(new Group(org, dto.name(), dto.description()));
        return mapper.toGroupDto(group);
    }

    @Transactional
    public GroupDto renameGroup(UUID groupId, GroupDto dto, UUID requesterId) {
        var group = findById(groupId);
        orgService.assertAdmin(group.getOrganization(), requesterId);

        if (!group.getName().equalsIgnoreCase(dto.name())
                && repository.existsByOrganizationIdAndNameIgnoreCase(group.getOrganization().getId(), dto.name())) {
            throw new IllegalStateException("A group with this name already exists in the organization");
        }
        group.setName(dto.name());
        group.setDescription(dto.description());
        return mapper.toGroupDto(repository.save(group));
    }

    @Transactional
    public void deleteGroup(UUID groupId, UUID requesterId) {
        var group = findById(groupId);
        orgService.assertAdmin(group.getOrganization(), requesterId);
        repository.delete(group);
    }

    public List<MemberDto> getGroupMembers(UUID groupId, UUID requesterId) {
        var group = findById(groupId);
        orgService.assertMember(group.getOrganization(), requesterId);
        return groupMembershipRepository.findByGroupId(groupId)
                .stream().map(mapper::toGroupMemberDto).toList();
    }

    @Transactional
    public MemberDto addMember(UUID groupId, UUID userId, UUID requesterId) {
        var group = findById(groupId);
        var org = group.getOrganization();
        orgService.assertAdmin(org, requesterId);

        // The user must already be a member of the parent organization.
        orgService.assertMember(org, userId);

        if (groupMembershipRepository.existsByGroupIdAndUserId(groupId, userId)) {
            throw new IllegalStateException("User is already in this group");
        }
        var user = userService.findById(userId);
        var membership = groupMembershipRepository.save(new GroupMembership(group, user));
        return mapper.toGroupMemberDto(membership);
    }

    @Transactional
    public void removeMember(UUID groupId, UUID userId, UUID requesterId) {
        var group = findById(groupId);
        orgService.assertAdmin(group.getOrganization(), requesterId);
        var membership = groupMembershipRepository.findByGroupIdAndUserId(groupId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("GroupMembership", "userId", userId));
        groupMembershipRepository.delete(membership);
    }

    @Override
    protected String getEntityName() { return "Group"; }
}
