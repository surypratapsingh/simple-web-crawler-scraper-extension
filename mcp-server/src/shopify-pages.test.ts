import { describe, expect, it } from 'vitest';
import { readShopifyCatalog, type Fetcher } from './shopify';

const jsonRes = (body: unknown) => ({ ok: true, status: 200, json: async () => body, text: async () => JSON.stringify(body) });
const fullPage = { products: Array.from({ length: 250 }, (_, i) => ({ title: `P${i}`, handle: `p-${i}`, variants: [{}] })) };

describe('readShopifyCatalog page accounting', () => {
  it('reports truncated when the cap lands exactly on a full page', async () => {
    const fetcher: Fetcher = async () => jsonRes(fullPage);
    const r = await readShopifyCatalog('https://shop.example.com', { fetcher, maxProducts: 250, maxPages: 5 });
    expect(r.products).toBe(250);
    expect(r.truncated).toBe(true);
  });

  it('pagesRead never counts past the pages actually fetched', async () => {
    let calls = 0;
    const fetcher: Fetcher = async () => { calls++; return jsonRes(fullPage); };
    const r = await readShopifyCatalog('https://shop.example.com', { fetcher, maxProducts: 5000, maxPages: 2 });
    expect(calls).toBe(2);
    expect(r.pagesRead).toBe(2);
    expect(r.truncated).toBe(true);
  });
});
