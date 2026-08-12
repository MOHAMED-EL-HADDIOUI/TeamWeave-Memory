import { defineConfig } from 'vitest/config';
import path from 'path';

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    include: ['packages/*/__tests__/**/*.test.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
    },
  },
  resolve: {
    alias: {
      '@teamweave/db': path.resolve(__dirname, 'packages/db/src'),
      '@teamweave/ai': path.resolve(__dirname, 'packages/ai/src'),
      '@teamweave/auth': path.resolve(__dirname, 'packages/auth/src'),
      '@teamweave/sync': path.resolve(__dirname, 'packages/sync/src'),
      '@teamweave/billing': path.resolve(__dirname, 'packages/billing/src'),
      '@teamweave/core': path.resolve(__dirname, 'packages/core/src'),
      '@teamweave/ui': path.resolve(__dirname, 'packages/ui/src'),
    },
  },
});
