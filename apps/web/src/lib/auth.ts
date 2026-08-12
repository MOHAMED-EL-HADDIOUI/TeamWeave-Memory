import crypto from 'crypto';
import NextAuth from 'next-auth';
import Credentials from 'next-auth/providers/credentials';
import GitHub from 'next-auth/providers/github';
import Google from 'next-auth/providers/google';
import { prisma } from '@teamweave/db';

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
    Credentials({
      name: 'credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null;
        }

        try {
          // For development, accept any email/password combination
          // In production, this should verify against Supabase or database
          const user = await prisma.user.findUnique({
            where: { email: credentials.email as string },
            include: {
              memberships: {
                include: { team: true },
              },
            },
          });

          if (user) {
            return {
              id: user.id,
              email: user.email,
              name: user.name,
              image: user.avatarUrl,
            };
          }

          // For demo purposes, create a user if they don't exist
          const newUser = await prisma.user.create({
            data: {
              email: credentials.email as string,
              name: (credentials.email as string).split('@')[0],
            },
          });

          // Create a default team for the new user
          const team = await prisma.team.create({
            data: {
              name: `${newUser.name || newUser.email}'s Team`,
              slug: `${newUser.email?.split('@')[0]}-team`.toLowerCase(),
              ownerId: newUser.id,
              encryptionKey: crypto.randomBytes(32).toString('base64'),
            },
          });

          await prisma.teamMember.create({
            data: {
              teamId: team.id,
              userId: newUser.id,
              role: 'OWNER',
            },
          });

          return {
            id: newUser.id,
            email: newUser.email,
            name: newUser.name,
          };
        } catch (error) {
          console.error('Auth error:', error);
          return null;
        }
      },
    }),
    GitHub({
      clientId: process.env.GITHUB_CLIENT_ID,
      clientSecret: process.env.GITHUB_CLIENT_SECRET,
    }),
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        // Fetch user's first team membership to set defaultTeamId
        try {
          const membership = await prisma.teamMember.findFirst({
            where: { userId: user.id },
            select: { teamId: true },
            orderBy: { joinedAt: 'asc' },
          });
          if (membership) {
            token.defaultTeamId = membership.teamId;
          }
        } catch (e) {
          console.error('Failed to fetch defaultTeamId:', e);
        }
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.defaultTeamId = token.defaultTeamId as string | undefined;
      }
      return session;
    },
  },
  pages: {
    signIn: '/auth/signin',
  },
  session: {
    strategy: 'jwt',
  },
  secret: process.env.NEXTAUTH_SECRET,
});

// Helper function for API routes to get session
export async function getServerSession() {
  return auth();
}
