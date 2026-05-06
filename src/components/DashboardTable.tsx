'use client';

import { useMemo, useState } from 'react';
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  getFilteredRowModel,
  flexRender,
  type ColumnDef,
  type SortingState,
} from '@tanstack/react-table';
import type { StoryRow } from '@/lib/types';
import { cn } from '@/lib/utils';

export type VerticalView = {
  id: string;
  name: string;
  slug: string;
  relevanceLabel: string;
  categories: { id: string; label: string; color: string }[];
  avatars: { id: string; label: string; desc: string }[];
  sources: { id: string; name: string }[];
  promptVersion: { classify: string; score: string; angle: string };
  ingestCadenceMinutes: number;
};

function ScoreCell({ value }: { value: number | null }) {
  if (value == null) return <span className="text-muted-foreground">—</span>;
  return <span className={cn('score-cell', `score-${value}`)}>{value}</span>;
}

function CategoryPill({ id, vertical }: { id: string | null; vertical: VerticalView }) {
  if (!id) return <span className="text-muted-foreground text-xs">—</span>;
  const cat = vertical.categories.find((c) => c.id === id);
  if (!cat) return <span className="text-xs">{id}</span>;
  return <span className="cat-pill" style={{ background: cat.color }}>{cat.label}</span>;
}

function ScriptModal({ row, onClose, vertical }: { row: StoryRow; onClose: () => void; vertical: VerticalView }) {
  const cat = vertical.categories.find((c) => c.id === row.category);
  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white max-w-2xl w-full rounded-lg p-6 max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between gap-4 mb-4">
          <div>
            {cat && <span className="cat-pill" style={{ background: cat.color }}>{cat.label}</span>}
            <h2 className="text-lg font-bold mt-2">{row.headline}</h2>
            <div className="text-xs text-muted-foreground mt-1">
              {row.source} · {new Date(row.date).toLocaleString()} · {row.bestAvatar}
            </div>
          </div>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground">✕</button>
        </div>

        {row.summary && (
          <div className="bg-yellow-50 border border-yellow-200 rounded p-3 mb-4 text-sm">{row.summary}</div>
        )}

        {row.script ? (
          <div className="space-y-3 text-sm">
            <div><div className="font-semibold text-xs uppercase text-muted-foreground mb-1">Hook</div>{row.script.hook}</div>
            <div><div className="font-semibold text-xs uppercase text-muted-foreground mb-1">Agitate</div>{row.script.agitate}</div>
            <div><div className="font-semibold text-xs uppercase text-muted-foreground mb-1">Solution</div>{row.script.solution}</div>
            <div><div className="font-semibold text-xs uppercase text-muted-foreground mb-1">CTA</div>{row.script.cta}</div>
            {row.script.platformNotes && (
              <div className="text-xs text-muted-foreground border-t pt-2 mt-3">📱 {row.script.platformNotes}</div>
            )}
            {row.script.lintWarnings && row.script.lintWarnings.length > 0 && (
              <div className="text-xs bg-orange-50 border border-orange-200 p-2 rounded">
                ⚠ Linter notes:
                <pre className="mt-1 whitespace-pre-wrap">{JSON.stringify(row.script.lintWarnings, null, 2)}</pre>
              </div>
            )}
          </div>
        ) : (
          <div className="text-sm text-muted-foreground italic">No angle generated yet. Click Regenerate.</div>
        )}

        <div className="flex gap-2 mt-6 pt-4 border-t">
          <button
            className="text-xs px-3 py-1.5 bg-primary text-primary-foreground rounded"
            onClick={async () => {
              await fetch(`/api/regenerate?id=${row.id}&vertical=${row.vertical}`, { method: 'POST' });
              onClose();
              location.reload();
            }}
          >
            Regenerate angle
          </button>
          <a href={row.sourceUrl} target="_blank" rel="noreferrer" className="text-xs px-3 py-1.5 border rounded">
            Open source ↗
          </a>
        </div>
      </div>
    </div>
  );
}

// A row is "rejected" if the classifier ran but returned null category.
// Rows that haven't been classified yet (classifyVersion === null) are NOT rejected —
// they're pending, and the user should see them.
function isRejected(r: StoryRow): boolean {
  return r.category === null && r.classifyVersion !== null;
}

export function DashboardTable({ rows, vertical }: { rows: StoryRow[]; vertical: VerticalView }) {
  const [sorting, setSorting] = useState<SortingState>([{ id: 'date', desc: true }]);
  const [headlineFilter, setHeadlineFilter] = useState('');
  const [catFilter, setCatFilter] = useState<string>('all');
  const [showRejected, setShowRejected] = useState(false);
  const [openRow, setOpenRow] = useState<StoryRow | null>(null);

  const rejectedCount = useMemo(() => rows.filter(isRejected).length, [rows]);

  const filtered = useMemo(() => {
    return rows.filter((r) => {
      if (!showRejected && isRejected(r)) return false;
      if (catFilter !== 'all' && r.category !== catFilter) return false;
      if (headlineFilter && !r.headline.toLowerCase().includes(headlineFilter.toLowerCase())) return false;
      return true;
    });
  }, [rows, catFilter, headlineFilter, showRejected]);

  const columns = useMemo<ColumnDef<StoryRow>[]>(() => [
    { id: 'index', header: '#', cell: ({ row }) => <span className="text-muted-foreground">{row.index + 1}</span>, size: 40 },
    {
      accessorKey: 'date', header: 'DATE',
      cell: ({ getValue }) => {
        const d = new Date(getValue<string>());
        return <span className="text-xs">{d.toLocaleDateString()} {d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>;
      },
    },
    {
      accessorKey: 'headline', header: 'HEADLINE',
      cell: ({ row }) => (
        <div className="flex items-start gap-2 max-w-md">
          {row.original.isNew && <span className="text-[9px] font-bold bg-yellow-400 text-yellow-900 px-1 rounded">NEW</span>}
          {row.original.sensitive && <span className="text-xs">🔒</span>}
          <span className="font-medium leading-tight">{row.original.headline}</span>
        </div>
      ),
    },
    { accessorKey: 'source', header: 'SOURCE', cell: ({ getValue }) => <span className="text-xs">{getValue<string>()}</span> },
    {
      accessorKey: 'category', header: 'CATEGORY',
      cell: ({ row }) => <CategoryPill id={row.original.category} vertical={vertical} />,
    },
    {
      id: 'script', header: 'AD SCRIPT',
      cell: ({ row }) =>
        row.original.script ? (
          <button className="text-xs text-blue-600 hover:underline" onClick={() => setOpenRow(row.original)}>View</button>
        ) : (
          <span className="text-muted-foreground text-xs">—</span>
        ),
    },
    {
      accessorKey: 'videoUrl', header: 'VIDEO',
      cell: ({ getValue }) => {
        const v = getValue<string | null>();
        return v ? <a href={v} className="text-xs text-blue-600">▶</a> : <span className="text-muted-foreground text-xs">—</span>;
      },
    },
    { accessorKey: 'emo', header: 'EMO', cell: ({ getValue }) => <ScoreCell value={getValue<number | null>()} /> },
    { accessorKey: 'viral', header: 'VIRAL', cell: ({ getValue }) => <ScoreCell value={getValue<number | null>()} /> },
    {
      accessorKey: 'bestAvatar', header: 'TARGET',
      cell: ({ getValue }) => {
        const id = getValue<string | null>();
        const a = vertical.avatars.find((av) => av.id === id);
        return <span className="text-xs">{a?.label ?? '—'}</span>;
      },
    },
    {
      accessorKey: 'summary', header: 'SUMMARY',
      cell: ({ getValue }) => <span className="text-xs leading-tight max-w-sm block">{getValue<string | null>() ?? '—'}</span>,
    },
    { accessorKey: 'relevance', header: vertical.relevanceLabel, cell: ({ getValue }) => <ScoreCell value={getValue<number | null>()} /> },
  ], [vertical]);

  const table = useReactTable({
    data: filtered,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
  });

  return (
    <div className="w-full">
      <div className="flex items-center gap-3 mb-4 flex-wrap">
        <input
          type="text"
          placeholder="Search headlines…"
          value={headlineFilter}
          onChange={(e) => setHeadlineFilter(e.target.value)}
          className="px-3 py-1.5 text-sm border rounded w-64"
        />
        <select
          value={catFilter}
          onChange={(e) => setCatFilter(e.target.value)}
          className="px-3 py-1.5 text-sm border rounded"
        >
          <option value="all">All categories</option>
          {vertical.categories.map((c) => (
            <option key={c.id} value={c.id}>{c.label}</option>
          ))}
        </select>

        {rejectedCount > 0 && (
          <button
            onClick={() => setShowRejected((s) => !s)}
            className={cn(
              'px-3 py-1.5 text-xs rounded border transition-colors',
              showRejected
                ? 'bg-muted text-foreground border-foreground/20'
                : 'bg-white text-muted-foreground border-muted-foreground/20 hover:bg-muted',
            )}
            title="Stories the classifier rejected as off-topic for this vertical"
          >
            {showRejected ? '✓ Showing rejected' : `Show rejected (${rejectedCount})`}
          </button>
        )}

        <span className="text-xs text-muted-foreground ml-auto">
          {filtered.length} row{filtered.length === 1 ? '' : 's'}
          {!showRejected && rejectedCount > 0 && (
            <span className="ml-1">· {rejectedCount} rejected hidden</span>
          )}
        </span>
      </div>

      <div className="border rounded overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-muted">
            {table.getHeaderGroups().map((hg) => (
              <tr key={hg.id}>
                {hg.headers.map((h) => (
                  <th
                    key={h.id}
                    className="text-left px-2 py-2 text-[10px] font-bold uppercase tracking-wide text-muted-foreground cursor-pointer select-none"
                    onClick={h.column.getToggleSortingHandler()}
                  >
                    {flexRender(h.column.columnDef.header, h.getContext())}
                    {h.column.getIsSorted() === 'asc' && ' ↑'}
                    {h.column.getIsSorted() === 'desc' && ' ↓'}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody>
            {table.getRowModel().rows.map((r) => (
              <tr
                key={r.id}
                className={cn(
                  'border-t hover:bg-muted/50',
                  r.original.isNew && 'row-new',
                  isRejected(r.original) && 'opacity-50 italic',
                )}
              >
                {r.getVisibleCells().map((c) => (
                  <td key={c.id} className="px-2 py-1.5 align-top">
                    {flexRender(c.column.columnDef.cell, c.getContext())}
                  </td>
                ))}
              </tr>
            ))}
            {table.getRowModel().rows.length === 0 && (
              <tr><td colSpan={columns.length} className="text-center py-12 text-muted-foreground text-sm">
                No rows yet. Run <code className="text-xs bg-muted px-1">npm run ingest</code> to fetch news.
              </td></tr>
            )}
          </tbody>
        </table>
      </div>

      {openRow && <ScriptModal row={openRow} vertical={vertical} onClose={() => setOpenRow(null)} />}
    </div>
  );
}