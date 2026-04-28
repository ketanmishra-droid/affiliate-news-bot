// scripts/diagnose-sources.ts
// For each source: fetch, print HTTP status, item count, first 3 raw items.
// Tells us exactly what's broken vs. what's just filtered out.

import 'dotenv/config';
import Parser from 'rss-parser';
import { getActiveVertical } from '../config';

const parser = new Parser({ timeout: 15000 });

async function diagnose(name: string, url: string) {
  console.log(`\n━━━ ${name} ━━━`);
  console.log(`URL: ${url}`);

  // 1. Raw HTTP first — distinguish 404 from parse failure
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(10000) });
    console.log(`HTTP: ${res.status} ${res.statusText}`);
    const ct = res.headers.get('content-type') ?? 'unknown';
    console.log(`Content-Type: ${ct}`);
    if (!res.ok) {
      const body = await res.text();
      console.log(`Body (first 200 chars): ${body.slice(0, 200)}`);
      return;
    }
  } catch (e) {
    console.log(`HTTP FAIL: ${(e as Error).message}`);
    return;
  }

  // 2. RSS parse
  try {
    const feed = await parser.parseURL(url);
    console.log(`Feed title: ${feed.title ?? '(none)'}`);
    console.log(`Items: ${feed.items.length}`);
    feed.items.slice(0, 3).forEach((item, i) => {
      console.log(`\n  [${i + 1}] ${item.title ?? '(no title)'}`);
      console.log(`      pub: ${item.isoDate ?? item.pubDate ?? '(no date)'}`);
      const desc = (item.contentSnippet ?? item.content ?? '').slice(0, 150);
      console.log(`      desc: ${desc || '(empty)'}`);
    });
  } catch (e) {
    console.log(`PARSE FAIL: ${(e as Error).message}`);
  }
}

async function main() {
  const vertical = getActiveVertical();
  console.log(`Diagnosing ${vertical.sources.length} sources for ${vertical.id}`);
  for (const s of vertical.sources) {
    await diagnose(s.name, s.url);
  }
  console.log(`\n━━━ done ━━━`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
