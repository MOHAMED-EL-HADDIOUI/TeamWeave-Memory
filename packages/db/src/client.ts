import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient };

export const prisma = globalForPrisma.prisma || new PrismaClient({
  log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
  datasources: {
    db: {
      url: process.env.DATABASE_URL,
    },
  },
});

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;

export async function setTeamContext(teamId: string): Promise<void> {
  await prisma.$executeRaw`SET LOCAL "app.current_team_id" = ${teamId}`;
}

export async function setUserContext(userId: string): Promise<void> {
  await prisma.$executeRaw`SET LOCAL "app.current_user_id" = ${userId}`;
}

export async function withTeamContext<T>(
  teamId: string,
  userId: string,
  callback: () => Promise<T>
): Promise<T> {
  await setTeamContext(teamId);
  await setUserContext(userId);
  try {
    return await callback();
  } finally {
    await prisma.$executeRaw`RESET "app.current_team_id"`;
    await prisma.$executeRaw`RESET "app.current_user_id"`;
  }
}

export async function executeWithTeam<T>(
  teamId: string,
  userId: string,
  queries: (client: PrismaClient) => Promise<T>
): Promise<T> {
  const client = prisma.$extends({
    query: {
      $allModels: {
        async $allOperations({ args, query }) {
          return query(args);
        },
      },
    },
  });

  return withTeamContext(teamId, userId, () => queries(client as PrismaClient));
}

export default prisma;