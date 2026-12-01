import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  // Test against the runtime's source rather than its built `dist` exports.
  resolve: {
    alias: {
      '@linearbits/runtime': fileURLToPath(new URL('../anim-runtime/src', import.meta.url)),
    },
  },
  test: {
    environment: 'node',
  },
});
