import { defineConfig } from 'vitest/config';
// Diagnostics only (BAT-010): not part of `npm test`.
export default defineConfig({ test: { include: ['diag/**/*.diag.ts'], testTimeout: 600000 } });
