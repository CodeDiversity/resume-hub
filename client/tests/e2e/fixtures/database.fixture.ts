import { PrismaClient } from '@prisma/client';
import { test as base, WorkerInfo } from '@playwright/test';

/**
 * Database fixtures for E2E tests
 *
 * Provides database setup/teardown using TEST_DATABASE_URL.
 * Cleans up test users (email contains 'test+') after each test.
 */

export interface DatabaseFixtures {
  cleanDatabase: () => Promise<void>;
}

// Track PrismaClient instances per worker
const workerClients = new Map<number, PrismaClient>();

function getPrismaClient(workerIndex: number): PrismaClient {
  if (!workerClients.has(workerIndex)) {
    const testDatabaseUrl = process.env.TEST_DATABASE_URL;

    if (!testDatabaseUrl) {
      throw new Error(
        'TEST_DATABASE_URL is not set. Please add TEST_DATABASE_URL to your .env file.\n' +
        'Example: postgresql://USER:PASSWORD@HOST:PORT/resume-hub-test?schema=public'
      );
    }

    const client = new PrismaClient({
      datasources: {
        db: {
          url: testDatabaseUrl,
        },
      },
    });

    workerClients.set(workerIndex, client);
  }

  return workerClients.get(workerIndex)!;
}

// Extend Playwright test with database fixtures
export const test = base.extend<DatabaseFixtures>({
  cleanDatabase: async ({}, use, testInfo) => {
    const workerIndex = testInfo.workerIndex;
    const prisma = getPrismaClient(workerIndex);

    // Clean up before test
    await prisma.user.deleteMany({
      where: {
        email: {
          contains: 'test+',
        },
      },
    });

    await use(async () => {
      // Cleanup is done in the afterEach hook below
    });

    // Clean up after test - delete test users
    await prisma.user.deleteMany({
      where: {
        email: {
          contains: 'test+',
        },
      },
    });
  },
});

// Helper to manually clean database if needed
export async function cleanTestDatabase(): Promise<void> {
  const testDatabaseUrl = process.env.TEST_DATABASE_URL;

  if (!testDatabaseUrl) {
    throw new Error('TEST_DATABASE_URL is not set');
  }

  const prisma = new PrismaClient({
    datasources: {
      db: {
        url: testDatabaseUrl,
      },
    },
  });

  await prisma.user.deleteMany({
    where: {
      email: {
        contains: 'test+',
      },
    },
  });

  await prisma.$disconnect();
}

export { expect } from '@playwright/test';
