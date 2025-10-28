import { execSync } from 'child_process';
import { prisma } from '../db/client';
import { seedDatabase } from '../../prisma/seed';

beforeAll(async () => {
  try {
    execSync('npx prisma db push --force-reset --skip-generate --schema prisma/schema.prisma', {
      stdio: 'pipe',
    });
  } catch (error) {
    console.warn('[jest] prisma db push failed, continuing if schema exists.', error);
  }
  await seedDatabase(prisma);
});

beforeEach(async () => {
  await seedDatabase(prisma);
});

afterAll(async () => {
  await prisma.$disconnect();
});
