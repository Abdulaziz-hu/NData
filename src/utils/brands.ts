// Resolves manufacturer names to logo files in public/assets/companies/.
// This runs at build time in Astro frontmatter only.
import fs from 'node:fs';
import path from 'node:path';
import { url } from './site';

const DIR = path.join(process.cwd(), 'public', 'assets', 'companies');
const EXTS = ['svg', 'webp', 'png', 'jpg', 'jpeg'];

// Manufacturer slug → logo filename slug, for cases where they differ.
const ALIASES: Record<string, string> = {};

export function brandSlug(name: string) {
  return name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

let cache: { mtime: number; files: Map<string, string> } | null = null;

function logoFiles() {
  try {
    const mtime = fs.statSync(DIR).mtimeMs;
    if (cache && cache.mtime === mtime) return cache.files;
    const files = new Map<string, string>();
    const entries = fs.readdirSync(DIR).filter((f) => !f.startsWith('.'));
    // Earlier extensions win when the same brand has multiple formats.
    for (const ext of EXTS) {
      for (const file of entries) {
        if (path.extname(file).slice(1).toLowerCase() !== ext) continue;
        const slug = path.basename(file, path.extname(file)).toLowerCase();
        if (!files.has(slug)) files.set(slug, file);
      }
    }
    cache = { mtime, files };
    return files;
  } catch {
    cache = null;
    return new Map<string, string>();
  }
}

export function brandLogo(name: string) {
  const slug = brandSlug(name);
  if (!slug) return null;
  const file = logoFiles().get(ALIASES[slug] ?? slug);
  return file ? url(`assets/companies/${file}`) : null;
}
