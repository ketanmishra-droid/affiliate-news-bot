import { fetchStoriesForActiveVertical } from '@/lib/dashboard-data';
import { DashboardTable } from '@/components/DashboardTable';
import { availableProviders } from '@/lib/env';

export const dynamic = 'force-dynamic';

export default async function Home() {
  const { rows, vertical } = await fetchStoriesForActiveVertical();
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

  return (
    <main className="container mx-auto py-6 px-4">
      <header className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold tracking-tight">📰 News Intel — {vertical.name}</h1>
          <div className="text-xs text-muted-foreground mt-1">
            {vertical.sources.length} sources · cadence {vertical.ingestCadenceMinutes}m · prompts cls/{vertical.promptVersion.classify} sc/{vertical.promptVersion.score} ang/{vertical.promptVersion.angle}
          </div>
        </div>
        <div className="text-xs text-right text-muted-foreground">
          LLM: {providers.gemini ? '✓ Gemini' : '✗ Gemini'} · {providers.claude ? '✓ Claude' : '✗ Claude'}
          <br />
          {!providers.gemini && !providers.claude && (
            <span className="text-orange-600">Set GEMINI_API_KEY in .env to enable scoring</span>
          )}
        </div>
      </header>
      <DashboardTable rows={rows} vertical={verticalView} />
    </main>
  );
}
