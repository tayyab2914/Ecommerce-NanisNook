import path from 'node:path';
import { defineConfig } from 'prisma/config';

// When a Prisma config file is present, Prisma stops auto-loading `.env`.
// Load `.env.local` ourselves so the CLI (migrate / seed / studio) reads the
// same connection strings as the Next.js app. Fall back to `.env`, then to the
// ambient environment.
try {
  process.loadEnvFile(path.join(process.cwd(), '.env.local'));
} catch {
  try {
    process.loadEnvFile();
  } catch {
    // No env file on disk — rely on real environment variables.
  }
}

export default defineConfig({
  schema: path.join('prisma', 'schema.prisma'),
  migrations: {
    seed: 'tsx prisma/seed.ts',
  },
});
