import { PrismaClient, Prisma } from '@prisma/client';

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient };

export const prisma = globalForPrisma.prisma || new PrismaClient({
  log: ['error', 'warn'],
});

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;

export type PrismaTransactionClient = Prisma.TransactionClient;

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
  queries: (client: Prisma.TransactionClient) => Promise<T>
): Promise<T> {
  return prisma.$transaction(async (tx) => {
    await tx.$executeRaw`SET LOCAL "app.current_team_id" = ${teamId}`;
    await tx.$executeRaw`SET LOCAL "app.current_user_id" = ${userId}`;
    return queries(tx);
  });
}

export default prisma;