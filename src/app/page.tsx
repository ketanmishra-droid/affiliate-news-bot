import { fetchStoriesForVertical } from '@/lib/dashboard-data';
import { DashboardTable } from '@/components/DashboardTable';
import { VerticalSwitcher } from '@/components/VerticalSwitcher';
import { CronTriggerButton } from '@/components/CronTriggerButton';
import { availableProviders } from '@/lib/env';
import { verticals } from '@/config';

export const dynamic = 'force-dynamic';
// Server actions invoked from this page (triggerCron) inherit this budget.
// 300s = Vercel Hobby max; matches the cron route's ceiling so a manual
// button click can run the full both-verticals pipeline.
export const maxDuration = 300;

const DEFAULT_VERTICAL_ID = 'cc-debt-resolution';

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ vertical?: string }>;
}) {
  const params = await searchParams;
  const requested = params.vertical;
  const verticalId =
    requested && requested in verticals ? requested : DEFAULT_VERTICAL_ID;

  const { rows, vertical } = await fetchStoriesForVertical(verticalId);
  const providers = availableProviders();

  // Plain-object view config — strips RegExp and other non-serializable fields
  // so it can cross the Server → Client component boundary in Next 15.
  const verticalView = {
    id: vertical.id,
    name: vertical.name,
    slug: vertical.slug,
    relevanceLabel: vertical.relevanceLabel,
    categories: vertical.categories,
    avatars: vertical.avatars,
    sources: vertical.sources.map((s) => ({ id: s.id, name: s.name })),
    promptVersion: vertical.promptVersion,
    ingestCadenceMinutes: vertical.ingestCadenceMinutes,
  };

  const verticalOptions = Object.values(verticals).map((v) => ({ id: v.id, name: v.name }));

  return (
    <main className="container mx-auto py-6 px-4">
      <header className="flex items-center justify-between mb-6">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-xl font-bold tracking-tight">📰 News Intel —</h1>
            <VerticalSwitcher current={vertical.id} options={verticalOptions} />
          </div>
          <div className="text-xs text-muted-foreground mt-1">
            {vertical.sources.length} sources · cadence {vertical.ingestCadenceMinutes}m · prompts cls/{vertical.promptVersion.classify} sc/{vertical.promptVersion.score} ang/{vertical.promptVersion.angle}
          </div>
        </div>
        <div className="flex items-start gap-4">
          <div className="text-xs text-right text-muted-foreground">
            LLM: {providers.gemini ? '✓ Gemini' : '✗ Gemini'} · {providers.claude ? '✓ Claude' : '✗ Claude'}
            <br />
            {!providers.gemini && !providers.claude && (
              <span className="text-orange-600">Set GEMINI_API_KEY in .env to enable scoring</span>
            )}
          </div>
          <CronTriggerButton />
        </div>
      </header>
      <DashboardTable rows={rows} vertical={verticalView} />
    </main>
  );
}
