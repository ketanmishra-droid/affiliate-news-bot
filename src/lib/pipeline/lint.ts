import type { VerticalConfig, AdScript } from '@/lib/types';

export type LintIssue = {
  severity: 'block' | 'warn';
  field: keyof AdScript;
  match: string;
  reason: string;
};

export function lintScript(script: AdScript, vertical: VerticalConfig): LintIssue[] {
  const fields: (keyof AdScript)[] = ['hook', 'agitate', 'solution', 'cta'];
  const issues: LintIssue[] = [];

  for (const field of fields) {
    const text = (script[field] as string) ?? '';
    if (!text) continue;

    for (const b of vertical.bannedPhrases.block) {
      const m = text.match(b.pattern);
      if (m) issues.push({ severity: 'block', field, match: m[0], reason: b.reason });
    }
    for (const w of vertical.bannedPhrases.warn) {
      const m = text.match(w.pattern);
      if (m) issues.push({ severity: 'warn', field, match: m[0], reason: w.reason });
    }
  }

  return issues;
}

export function hasBlockIssues(issues: LintIssue[]): boolean {
  return issues.some((i) => i.severity === 'block');
}
