// Company logos from public/companies/<company>/, resolved at build time.
import fs from 'node:fs';
import path from 'node:path';
import { url, devices } from './site';

const DIR = path.join(process.cwd(), 'public', 'companies');
const IMAGE = /\.(svg|webp|avif|png|jpe?g)$/i;

export function brandSlug(name: string) {
  return name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function folderLogo(slug: string) {
  try {
    const files = fs.readdirSync(path.join(DIR, slug)).filter((f) => IMAGE.test(f));
    const file = files.find((f) => f.startsWith(`${slug}-logo.`)) ?? files.sort()[0];
    return file ? `companies/${slug}/${file}` : null;
  } catch {
    return null;
  }
}

export function brandLogo(name: string) {
  const slug = brandSlug(name);
  if (!slug) return null;
  const set = devices.find((d: any) => d.logo && brandSlug(d.manufacturer) === slug)?.logo;
  const file = set ?? folderLogo(slug);
  return file ? url(file) : null;
}
