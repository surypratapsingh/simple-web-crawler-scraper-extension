import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { listRecipes, saveRecipe } from './recipes';

let dir = '';
afterEach(() => {
  if (dir) rmSync(dir, { recursive: true, force: true });
  dir = '';
});

describe('listRecipes with a bad file', () => {
  it('skips a malformed or foreign JSON file and still lists the good recipes', () => {
    dir = mkdtempSync(join(tmpdir(), 'scrapeline-recipes-'));
    saveRecipe('good', 'page_extract', { tabId: 1 }, dir);
    writeFileSync(join(dir, 'broken.json'), '{ "name": "half', 'utf8');
    writeFileSync(join(dir, 'other.json'), '[1, 2, 3]', 'utf8');
    expect(listRecipes(dir).map((r) => r.name)).toEqual(['good']);
  });
});
