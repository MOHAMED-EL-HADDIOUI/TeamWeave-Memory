import { describe, it, expect, vi } from 'vitest';
import { createClient } from '@supabase/supabase-js';

vi.mock('@supabase/supabase-js', () => ({
  createClient: vi.fn(() => ({
    auth: {
      signUp: vi.fn().mockResolvedValue({ data: { user: { id: 'user-1' } }, error: null }),
      signInWithPassword: vi.fn().mockResolvedValue({ data: { user: { id: 'user-1' }, session: { access_token: 'token' } }, error: null }),
      signOut: vi.fn().mockResolvedValue({ error: null }),
      getSession: vi.fn().mockResolvedValue({ data: { session: null } }),
      getUser: vi.fn().mockResolvedValue({ data: { user: null } }),
      resetPasswordForEmail: vi.fn().mockResolvedValue({ error: null }),
      updateUser: vi.fn().mockResolvedValue({ error: null }),
      admin: {
        inviteUserByEmail: vi.fn().mockResolvedValue({ data: { user: { id: 'user-2' } }, error: null }),
      },
    },
  })),
}));

vi.mock('@teamweave/db', () => ({
  prisma: {
    team: {
      create: vi.fn().mockResolvedValue({ id: 'team-1' }),
      findUnique: vi.fn().mockResolvedValue({ id: 'team-1', name: 'Test', slug: 'test', ownerId: 'user-1' }),
    },
    teamMember: {
      create: vi.fn().mockResolvedValue({ teamId: 'team-1', userId: 'user-1', role: 'OWNER' }),
      findUnique: vi.fn().mockResolvedValue({ teamId: 'team-1', userId: 'user-1', role: 'OWNER' }),
      upsert: vi.fn().mockResolvedValue({ teamId: 'team-1', userId: 'user-1', role: 'MEMBER' }),
    },
    knowledgeGraph: {
      create: vi.fn().mockResolvedValue({ id: 'kg-1', teamId: 'team-1' }),
    },
    invitation: {
      create: vi.fn().mockResolvedValue({ id: 'inv-1', email: 'test@test.com', teamId: 'team-1', token: 'token-123' }),
      findUnique: vi.fn().mockResolvedValue({ id: 'inv-1', email: 'test@test.com', teamId: 'team-1', expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), acceptedAt: null }),
      update: vi.fn().mockResolvedValue({ id: 'inv-1', acceptedAt: new Date() }),
    },
    user: {
      findUnique: vi.fn().mockResolvedValue({ id: 'user-1', email: 'test@test.com' }),
      findFirst: vi.fn().mockResolvedValue(null),
      create: vi.fn().mockResolvedValue({ id: 'user-1', email: 'test@test.com' }),
    },
  },
}));

describe('Auth Package', () => {
  it('should export auth functions', async () => {
    const auth = await import('../src/index');
    expect(auth.signUp).toBeDefined();
    expect(auth.signIn).toBeDefined();
    expect(auth.signOut).toBeDefined();
    expect(auth.getSession).toBeDefined();
    expect(auth.getUser).toBeDefined();
    expect(auth.resetPassword).toBeDefined();
    expect(auth.updatePassword).toBeDefined();
    expect(auth.createTeam).toBeDefined();
    expect(auth.inviteUser).toBeDefined();
    expect(auth.acceptInvitation).toBeDefined();
    expect(auth.getUserTeams).toBeDefined();
    expect(auth.getTeamMembers).toBeDefined();
    expect(auth.updateMemberRole).toBeDefined();
    expect(auth.removeMember).toBeDefined();
    expect(auth.getTeamBySlug).toBeDefined();
    expect(auth.updateTeamSettings).toBeDefined();
  });

  it('should validate auth schemas', async () => {
    const { AuthSchema, LoginSchema, InviteSchema } = await import('../src/index');

    expect(() => AuthSchema.parse({
      email: 'test@example.com',
      password: 'password123',
      name: 'Test User',
    })).not.toThrow();

    expect(() => AuthSchema.parse({
      email: 'invalid-email',
      password: 'short',
    })).toThrow();

    expect(() => LoginSchema.parse({
      email: 'test@example.com',
      password: 'password123',
    })).not.toThrow();

    expect(() => InviteSchema.parse({
      email: 'invite@example.com',
      role: 'MEMBER',
      teamId: 'team-1',
    })).not.toThrow();
  });
});