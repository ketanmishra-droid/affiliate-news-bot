import 'dotenv/config';
import { getActiveVertical } from '../config';
import { ingestAll } from '../src/lib/ingest';

async function main() {
  const vertical = getActiveVertical();
  console.log(`Ingesting for ${vertical.id} (${vertical.sources.length} sources)…`);
  const stats = await ingestAll(vertical);
  const totals = stats.reduce(
    (acc, s) => ({
      fetched: acc.fetched + s.fetched,
      filtered: acc.filtered + s.filteredIn,
      inserted: acc.inserted + s.inserted,
      duplicates: acc.duplicates + s.duplicates,
      errors: acc.errors + s.errors.length,
    }),
    { fetched: 0, filtered: 0, inserted: 0, duplicates: 0, errors: 0 },
  );
  console.log('\n=== TOTALS ===');
  console.table(totals);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
