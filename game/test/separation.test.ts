import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

// Founder condition on ADR-001: strict separation of rendering from simulation and rules.
describe('architecture separation', () => {
  it('the simulation core uses no browser, rendering or wall-clock APIs', () => {
    const dir = join(dirname(fileURLToPath(import.meta.url)), '../src/sim');
    for (const f of readdirSync(dir)) {
      const src = readFileSync(join(dir, f), 'utf8');
      for (const banned of [/\bwindow\b/, /\bdocument\b/, /\bperformance\./, /\bDate\.now\b/, /\bMath\.random\b/, /from ['"]three['"]/, /\.\.\/client/]) {
        expect(banned.test(src), `${f} must not use ${banned}`).toBe(false);
      }
    }
  });
});
