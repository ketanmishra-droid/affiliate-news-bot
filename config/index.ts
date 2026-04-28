import type { VerticalConfig } from '@/lib/types';
import { ccDebtResolution } from '@/config/verticals/cc-debt-resolution';

export const verticals: Record<string, VerticalConfig> = {
  [ccDebtResolution.id]: ccDebtResolution,
};

export function getActiveVertical(): VerticalConfig {
  const id = process.env.ACTIVE_VERTICAL || 'cc-debt-resolution';
  const v = verticals[id];
  if (!v) throw new Error(`Unknown vertical: ${id}`);
  return v;
}

export function getVertical(id: string): VerticalConfig {
  const v = verticals[id];
  if (!v) throw new Error(`Unknown vertical: ${id}`);
  return v;
}
