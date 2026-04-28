import fs from 'node:fs';
import path from 'node:path';
import type { VerticalConfig } from '@/lib/types';

function loadFile(verticalSlug: string, task: string, version: string): string {
  const p = path.join(process.cwd(), 'prompts', verticalSlug, `${task}.${version}.md`);
  return fs.readFileSync(p, 'utf-8');
}

function fillCommon(template: string, vertical: VerticalConfig): string {
  const categories = vertical.categories
    .map((c) => `- ${c.id} — ${c.label}`)
    .join('\n');
  const avatars = vertical.avatars
    .map((a) => `- ${a.id}: ${a.desc}`)
    .join('\n');
  const ctas = vertical.ctaRotation
    .map((c, i) => `${i + 1}. "${c}"`)
    .join('\n');
  const blocked = vertical.bannedPhrases.block.map((b) => `- ${b.reason}`).join('\n');
  const warn = vertical.bannedPhrases.warn.map((b) => `- ${b.reason}`).join('\n');

  return template
    .replace(/\{\{VERTICAL_NAME\}\}/g, vertical.name)
    .replace(/\{\{CATEGORIES\}\}/g, categories)
    .replace(/\{\{AVATARS\}\}/g, avatars)
    .replace(/\{\{CTAS\}\}/g, ctas)
    .replace(/\{\{BLOCKED_PHRASES\}\}/g, blocked)
    .replace(/\{\{WARN_PHRASES\}\}/g, warn);
}

export function loadPrompt(
  task: 'classify' | 'score' | 'angle',
  vertical: VerticalConfig,
): { system: string; version: string } {
  const version = vertical.promptVersion[task];
  const raw = loadFile(vertical.slug, task, version);
  return { system: fillCommon(raw, vertical), version };
}
