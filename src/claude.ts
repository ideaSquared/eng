// The instructions and skills every ideaSquared developer's Claude Code shares. Claude Code loads every file in its
// rules folder, so a person's own CLAUDE.md is never touched. eng owns rules/ideasquared.md and the skill folders it marked.
import { cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Result } from './checks.ts';

const PACKAGE = fileURLToPath(new URL('..', import.meta.url));
const FILE = 'ideasquared.md';
const MARKER = '.installed-by-eng';

// Skills that apply in every repo, by folder name in eng's own .claude/skills.
export const SHARED_SKILLS: readonly string[] = ['logging', 'public-claims-check'];

export const claudeDir = (): string => process.env.CLAUDE_CONFIG_DIR || join(homedir(), '.claude');

const read = (path: string): string | undefined => (existsSync(path) ? readFileSync(path, 'utf8') : undefined);

export type ClaudeState = 'missing' | 'old' | 'installed';

const skillPaths = (dir: string, name: string) => ({ from: join(PACKAGE, '.claude', 'skills', name), to: join(dir, 'skills', name) });

const isOurs = (skill: string): boolean => !existsSync(skill) || existsSync(join(skill, MARKER));

export const claudeState = (dir: string): ClaudeState => {
  const installed = read(join(dir, 'rules', FILE));
  if (installed === undefined) return 'missing';
  // An update can remove the folder this eng runs from. With nothing to compare against, the file counts as current.
  const shared = read(join(PACKAGE, 'claude', FILE));
  if (shared === undefined) return 'installed';
  const skillsCurrent = SHARED_SKILLS.map((name) => skillPaths(dir, name)).every(
    ({ from, to }) => !isOurs(to) || read(join(to, 'SKILL.md')) === read(join(from, 'SKILL.md')),
  );
  return installed === shared && skillsCurrent ? 'installed' : 'old';
};

export const checkClaude = (dir: string): Result => {
  const base = { name: 'Claude instructions', required: false };
  const state = claudeState(dir);
  if (state === 'installed') return { ...base, ok: true, detail: 'installed' };
  return { ...base, ok: false, detail: state === 'old' ? 'out of date' : 'not installed', fix: 'Run: eng claude' };
};

export const installClaude = (dir: string): string[] => {
  const rules = join(dir, 'rules');
  mkdirSync(rules, { recursive: true });
  cpSync(join(PACKAGE, 'claude', FILE), join(rules, FILE));
  const skills = SHARED_SKILLS.map((name) => {
    const { from, to } = skillPaths(dir, name);
    if (!isOurs(to)) return `! Claude skill ${name}: kept your own copy in ${to}`;
    cpSync(from, to, { recursive: true });
    writeFileSync(join(to, MARKER), 'eng update overwrites this folder.\n');
    return `✓ Claude skill ${name}: installed`;
  });
  return [`✓ Claude instructions: ${join(rules, FILE)}`, ...skills];
};
