import Parser from 'rss-parser';
import crypto from 'node:crypto';
import { db } from '@/lib/db';
import { stories } from '@/lib/db/schema';
import type { VerticalConfig, IngestSource } from '@/lib/types';

const parser = new Parser({ timeout: 15000 });

type RawItem = {
  title?: string;
  contentSnippet?: string;
  content?: string;
  link?: string;
  guid?: string;
  isoDate?: string;
  pubDate?: string;
};

function dedupeKey(source: IngestSource, item: RawItem): string {
  const seed = item.guid || item.link || `${source.id}:${item.title}`;
  return crypto.createHash('sha256').update(seed).digest('hex').slice(0, 32);
}

// Extract searchable text from a URL slug — many feeds (Yahoo, CFPB) leave
// description empty but the URL path encodes the topic.
// e.g. "https://finance.yahoo.com/news/credit-card-debt-record-122000000.html"
//   →  "news credit card debt record 122000000 html"
function slugText(url?: string): string {
  if (!url) return '';
  try {
    const u = new URL(url);
    return u.pathname
      .replace(/[-_/]+/g, ' ')
      .replace(/\.\w+$/, '') // drop file extension
      .toLowerCase()
      .trim();
  } catch {
    return '';
  }
}

// Normalize for matching: lowercase, treat hyphens/underscores as spaces,
// collapse whitespace. So "credit-card debt" matches "credit card debt".
function normalize(s: string): string {
  return s.toLowerCase().replace(/[-_]+/g, ' ').replace(/\s+/g, ' ').trim();
}

function passesFilters(
  text: string,
  source: IngestSource,
  vertical: VerticalConfig,
): { pass: boolean; reason?: string } {
  if (source.keepAll) return { pass: true, reason: 'keepAll' };

  const haystack = normalize(text);
  const includes = source.includeOverride ?? vertical.universalInclude;
  const excludes = source.excludeOverride ?? vertical.universalExclude;
  const minMatches = source.minIncludeMatches ?? 1;

  // Exclude wins
  for (const ex of excludes) {
    if (haystack.includes(normalize(ex))) {
      return { pass: false, reason: `exclude: ${ex}` };
    }
  }
  // Count includes
  let hits = 0;
  for (const inc of includes) {
    if (haystack.includes(normalize(inc))) hits++;
    if (hits >= minMatches) break;
  }
  return hits >= minMatches
    ? { pass: true }
    : { pass: false, reason: `include<${minMatches}: ${hits} hits` };
}

export type IngestStats = {
  source: string;
  fetched: number;
  filteredIn: number;
  inserted: number;
  duplicates: number;
  errors: string[];
  keepAll?: boolean;
};

export async function ingestSource(
  source: IngestSource,
  vertical: VerticalConfig,
): Promise<IngestStats> {
  const stats: IngestStats = {
    source: source.id,
    fetched: 0,
    filteredIn: 0,
    inserted: 0,
    duplicates: 0,
    errors: [],
    keepAll: source.keepAll,
  };

  try {
    const feed = await parser.parseURL(source.url);
    stats.fetched = feed.items.length;

    for (const item of feed.items as RawItem[]) {
      const headline = item.title?.trim();
      if (!headline) continue;

      // Match against title + description + URL slug.
      // URL slug rescues sources where description is empty (Yahoo, CFPB, etc).
      const text = [
        headline,
        item.contentSnippet ?? item.content ?? '',
        slugText(item.link),
      ].join(' ');

      const { pass } = passesFilters(text, source, vertical);
      if (!pass) continue;
      stats.filteredIn++;

      const key = dedupeKey(source, item);
      const publishedAt = item.isoDate || item.pubDate || new Date().toISOString();

      try {
        await db.insert(stories).values({
          vertical: vertical.id,
          sourceId: source.id,
          sourceName: source.name,
          sourceUrl: item.link ?? source.url,
          headline,
          description: item.contentSnippet ?? null,
          publishedAt: new Date(publishedAt).toISOString(),
          dedupeKey: key,
        });
        stats.inserted++;
      } catch (e) {
        const msg = (e as Error).message || '';
        if (msg.includes('UNIQUE') || msg.includes('SQLITE_CONSTRAINT')) {
          stats.duplicates++;
        } else {
          stats.errors.push(`insert: ${msg}`);
        }
      }
    }
  } catch (e) {
    stats.errors.push(`fetch: ${(e as Error).message}`);
  }

  return stats;
}

export async function ingestAll(vertical: VerticalConfig): Promise<IngestStats[]> {
  const all: IngestStats[] = [];
  for (const source of vertical.sources) {
    const stats = await ingestSource(source, vertical);
    all.push(stats);
    const keepAllTag = stats.keepAll ? ' keepAll' : '';
    console.log(
      `[ingest] ${source.id}:${keepAllTag} fetched=${stats.fetched} filtered=${stats.filteredIn} new=${stats.inserted} dup=${stats.duplicates}` +
        (stats.errors.length ? ` errors=${stats.errors.length}` : ''),
    );
  }
  return all;
}
