import 'dotenv/config';
import { getActiveVertical } from '../config';
import { runPipeline } from '../src/lib/pipeline';

async function main() {
  const vertical = getActiveVertical();
  console.log(`Running pipeline for ${vertical.id}…`);
  await runPipeline(vertical);
  console.log('Done.');
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
