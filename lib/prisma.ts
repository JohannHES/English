import { PrismaClient } from '@prisma/client';

const databaseUrl = process.env.DATABASE_URL ?? 'file:./dev.db';

if (process.env.VERCEL === '1' && databaseUrl.startsWith('file:')) {
  throw new Error(
    'SQLite is not supported in production on Vercel. Configure a managed database and set DATABASE_URL accordingly.'
  );
}

const globalForPrisma = global as typeof globalThis & {
  prisma?: PrismaClient;
};

const prisma = globalForPrisma.prisma ?? new PrismaClient({
  datasources: {
    db: {
      url: databaseUrl,
    },
  },
});

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;

export default prisma;
