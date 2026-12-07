import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

// Public repo rule: any email address written in the source, tests or docs is a placeholder on
// example.com (a reserved domain), so no real person or real domain is ever named.
const ROOT = join(__dirname, '..', '..');
const SKIP = new Set(['node_modules', '.git', '.output', 'dist', 'test-results', 'playwright-report']);
const TEXT = /\.(ts|tsx|js|mjs|json|md|html|toml)$/;
const EMAIL = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    if (SKIP.has(name) || name === 'package-lock.json') return [];
    const p = join(dir, name);
    if (statSync(p).isDirectory()) return files(p);
    return TEXT.test(name) ? [p] : [];
  });
}

describe('emails in the repository', () => {
  it('are all on example.com', () => {
    const bad: string[] = [];
    for (const f of files(ROOT)) {
      for (const m of readFileSync(f, 'utf8').match(EMAIL) ?? []) {
        if (!/@example\.com$/i.test(m)) bad.push(`${f.slice(ROOT.length + 1)}: ${m}`);
      }
    }
    expect(bad).toEqual([]);
  });
});
