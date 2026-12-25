import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { checkClaude, claudeState, installClaude, SHARED_SKILLS } from '../src/claude.ts';

let dir = '';
const file = (...path: string[]): string => join(dir, ...path);
const text = (...path: string[]): string => readFileSync(file(...path), 'utf8');

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'eng-claude-'));
});
afterEach(() => rmSync(dir, { recursive: true, force: true }));

describe('installClaude', () => {
  it('installs the instructions and the skills in an empty folder', () => {
    expect(claudeState(dir)).toBe('missing');
    installClaude(dir);
    expect(text('rules', 'ideasquared.md')).toContain('Semantic Versioning');
    for (const name of SHARED_SKILLS) expect(text('skills', name, 'SKILL.md')).toContain(`name: ${name}`);
    expect(claudeState(dir)).toBe('installed');
  });

  it('leaves a CLAUDE.md and other rules the person already has alone', () => {
    mkdirSync(file('rules'));
    writeFileSync(file('CLAUDE.md'), 'mine');
    writeFileSync(file('rules', 'mine.md'), 'mine');
    installClaude(dir);
    expect(text('CLAUDE.md')).toBe('mine');
    expect(text('rules', 'mine.md')).toBe('mine');
  });

  it('brings an old copy up to date', () => {
    installClaude(dir);
    writeFileSync(file('rules', 'ideasquared.md'), 'old');
    writeFileSync(file('skills', 'logging', 'SKILL.md'), 'old');
    expect(claudeState(dir)).toBe('old');
    installClaude(dir);
    expect(claudeState(dir)).toBe('installed');
  });

  it("never overwrites a person's own skill of the same name", () => {
    mkdirSync(file('skills', 'logging'), { recursive: true });
    writeFileSync(file('skills', 'logging', 'SKILL.md'), 'mine');
    expect(installClaude(dir).join('\n')).toContain('kept your own copy');
    expect(text('skills', 'logging', 'SKILL.md')).toBe('mine');
    expect(claudeState(dir)).toBe('installed');
  });
});

describe('checkClaude', () => {
  it('warns, without failing doctor, when the instructions are missing', () => {
    expect(checkClaude(dir)).toMatchObject({ ok: false, required: false, detail: 'not installed', fix: 'Run: eng claude' });
  });
});
