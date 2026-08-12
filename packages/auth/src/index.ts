import { createClient } from '@supabase/supabase-js';
import { Prisma, prisma, generateEncryptionKey, generateInviteToken } from '@teamweave/db';
import { z } from 'zod';
import type { TeamMemberRole } from '@teamweave/core';

const supabaseUrl = process.env.SUPABASE_URL!;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
export const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey);

export const AuthSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  name: z.string().min(2).optional(),
  teamName: z.string().min(2).optional(),
  teamSlug: z.string().min(2).optional(),
});

export const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

export const InviteSchema = z.object({
  email: z.string().email(),
  role: z.enum(['ADMIN', 'MEMBER', 'VIEWER']).default('MEMBER'),
  teamId: z.string(),
});

export type AuthInput = z.infer<typeof AuthSchema>;
export type LoginInput = z.infer<typeof LoginSchema>;
export type InviteInput = z.infer<typeof InviteSchema>;

export async function signUp(input: AuthInput) {
  const { data, error } = await supabase.auth.signUp({
    email: input.email,
    password: input.password,
    options: {
      data: {
        name: input.name,
      },
    },
  });

  if (error) throw new Error(error.message);

  if (data.user && input.teamName && input.teamSlug) {
    await createTeam(data.user.id, input.teamName, input.teamSlug);
  }

  return data;
}

export async function signIn(input: LoginInput) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email: input.email,
    password: input.password,
  });

  if (error) throw new Error(error.message);
  return data;
}

export async function signOut() {
  const { error } = await supabase.auth.signOut();
  if (error) throw new Error(error.message);
}

export async function getSession() {
  const { data: { session } } = await supabase.auth.getSession();
  return session;
}

export async function getUser() {
  const { data: { user } } = await supabase.auth.getUser();
  return user;
}

export async function resetPassword(email: string) {
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/auth/reset-password`,
  });
  if (error) throw new Error(error.message);
}

export async function updatePassword(password: string) {
  const { error } = await supabase.auth.updateUser({ password });
  if (error) throw new Error(error.message);
}

export async function createTeam(ownerId: string, name: string, slug: string) {
  const team = await prisma.team.create({
    data: {
      name,
      slug,
      ownerId,
      encryptionKey: generateEncryptionKey(),
    },
  });

  await prisma.teamMember.create({
    data: {
      teamId: team.id,
      userId: ownerId,
      role: 'OWNER',
    },
  });

  await prisma.knowledgeGraph.create({
    data: {
      teamId: team.id,
      name: 'Main Knowledge Graph',
      description: 'Primary knowledge graph for this team',
    },
  });

  return team;
}

export async function inviteUser(input: InviteInput, invitedBy: string) {
  const { data, error } = await supabaseAdmin.auth.admin.inviteUserByEmail(input.email, {
    redirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/auth/accept-invite`,
    data: {
      teamId: input.teamId,
      role: input.role,
    },
  });

  if (error) throw new Error(error.message);

  const invitation = await prisma.invitation.create({
    data: {
      email: input.email,
      teamId: input.teamId,
      role: input.role as TeamMemberRole,
      token: generateInviteToken(),
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      inviterId: invitedBy,
    } as Prisma.InvitationUncheckedCreateInput,
  });

  return invitation;
}

export async function acceptInvitation(token: string) {
  const session = await getSession();
  if (!session) throw new Error('No active session');

  // Use transaction to prevent race conditions
  return prisma.$transaction(async (tx) => {
    const invitation = await tx.invitation.findUnique({
      where: { token },
      include: { team: true },
    });

    if (!invitation || invitation.expiresAt < new Date() || invitation.acceptedAt) {
      throw new Error('Invalid or expired invitation');
    }

    // Check if user is already a member
    const existingMember = await tx.teamMember.findUnique({
      where: { userId_teamId: { userId: session.user.id, teamId: invitation.teamId } },
    });

    if (existingMember) {
      // Already a member, just mark invitation as accepted
      await tx.invitation.update({
        where: { id: invitation.id },
        data: { acceptedAt: new Date() },
      });
      return invitation.team;
    }

    await tx.teamMember.create({
      data: {
        teamId: invitation.teamId,
        userId: session.user.id,
        role: invitation.role,
      },
    });

    await tx.invitation.update({
      where: { id: invitation.id },
      data: { acceptedAt: new Date() },
    });

    return invitation.team;
  });
}

export async function getUserTeams(userId: string) {
  return prisma.teamMember.findMany({
    where: { userId },
    include: {
      team: {
        include: {
          _count: { select: { members: true, memories: true } },
        },
      },
    },
  });
}

export async function getTeamMembers(teamId: string) {
  return prisma.teamMember.findMany({
    where: { teamId },
    include: {
      user: { select: { id: true, name: true, email: true, avatarUrl: true, lastActiveAt: true } },
    },
  });
}

export async function updateMemberRole(teamId: string, userId: string, role: string) {
  return prisma.teamMember.update({
    where: { userId_teamId: { userId, teamId } },
    data: { role: role as TeamMemberRole },
  });
}

export async function removeMember(teamId: string, userId: string) {
  return prisma.teamMember.delete({
    where: { userId_teamId: { userId, teamId } },
  });
}

export async function getTeamBySlug(slug: string) {
  return prisma.team.findUnique({
    where: { slug, deletedAt: null },
    include: {
      _count: { select: { members: true, memories: true } },
    },
  });
}

export async function updateTeamSettings(teamId: string, settings: Record<string, unknown>) {
  return prisma.team.update({
    where: { id: teamId },
    data: { settings: settings as Prisma.JsonObject },
  });
}

export function createAuthMiddleware() {
  return async (request: Request) => {
    const authHeader = request.headers.get('authorization');
    if (!authHeader?.startsWith('Bearer ')) {
      return { user: null, team: null };
    }

    const token = authHeader.slice(7);
    const { data: { user }, error } = await supabase.auth.getUser(token);

    if (error || !user) {
      return { user: null, team: null };
    }

    const teamId = request.headers.get('x-team-id');
    let team = null;

    if (teamId) {
      const membership = await prisma.teamMember.findUnique({
        where: { userId_teamId: { userId: user.id, teamId } },
        include: { team: true },
      });
      team = membership?.team || null;
    }

    return { user, team };
  };
}

interface TeamMember {
  id: string;
  userId: string;
  teamId: string;
  role: TeamMemberRole;
}

export function verifyTeamAccess(userId: string, teamId: string, requiredRoles: string[] = ['OWNER', 'ADMIN', 'MEMBER', 'VIEWER']) {
  return prisma.teamMember.findUnique({
    where: { userId_teamId: { userId, teamId } },
  }).then((member: TeamMember | null) => {
    if (member && requiredRoles.includes(member.role)) {
      return member;
    }
    return null;
  });
}