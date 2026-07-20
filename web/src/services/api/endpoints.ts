export const ENDPOINTS = {
  auth: {
    register: '/auth/register',
    login: '/auth/login',
  },
  user: {
    me: '/users/me',
    displayName: '/users/me/display-name',
  },
  quiz: {
    public: '/quiz/public',
    my: '/quiz/my',
    byId: (id: string) => `/quiz/${id}`,
    create: '/quiz',
    update: (id: string) => `/quiz/${id}`,
    delete: (id: string) => `/quiz/${id}`,
    // sharing / assignment
    sharedOrg: '/quiz/shared/org',
    sharedGroup: '/quiz/shared/group',
    assigned: '/quiz/assigned',
    shares: (id: string) => `/quiz/${id}/shares`,
    share: (id: string) => `/quiz/${id}/share`,
    unshare: (shareId: string) => `/quiz/shares/${shareId}`,
    assign: (id: string) => `/quiz/${id}/assign`,
  },
  media: {
    upload: '/media/upload',
  },
  game: {
    create: '/game/create',
    join: '/game/join',
    start: '/game/start',
    next: '/game/next',
    leaderboard: (sessionId: string) => `/game/${sessionId}/leaderboard`,
  },
  organization: {
    my: '/organizations/my',
    byId: (id: string) => `/organizations/${id}`,
    create: '/organizations',
    members: (id: string) => `/organizations/${id}/members`,
    removeMember: (orgId: string, userId: string) => `/organizations/${orgId}/members/${userId}`,
    memberRole: (orgId: string, userId: string) => `/organizations/${orgId}/members/${userId}/role`,
    // groups
    groups: (orgId: string) => `/organizations/${orgId}/groups`,
    group: (groupId: string) => `/groups/${groupId}`,
    groupMembers: (groupId: string) => `/groups/${groupId}/members`,
    groupMember: (groupId: string, userId: string) => `/groups/${groupId}/members/${userId}`,
    // invite code (link / code / QR)
    invite: (orgId: string) => `/organizations/${orgId}/invite`,
    joinByCode: '/organizations/join',
  },
  analytics: {
    my: '/analytics/my',
    byId: (id: string) => `/analytics/${id}`,
    export: (id: string) => `/analytics/${id}/export`,
    org: (orgId: string) => `/analytics/org/${orgId}`,
    group: (groupId: string) => `/analytics/group/${groupId}`,
  },
  admin: {
    users: '/admin/users',
    enableUser: (id: string) => `/admin/users/${id}/enable`,
    disableUser: (id: string) => `/admin/users/${id}/disable`,
    deleteQuiz: (id: string) => `/admin/quiz/${id}`,
    metrics: '/admin/metrics',
  },
} as const
