import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const read = (f: string) => readFileSync(resolve(root, f), 'utf8');

describe('static pages and typography', () => {
  it('uses IBM Plex and the paper muted token, not JetBrains Mono', () => {
    const css = read('src/style.css');
    const index = read('index.html');
    expect(css).toMatch(/--muted:\s*#5B6170/i);
    expect(css).toMatch(/IBM Plex Sans/);
    expect(css).toMatch(/IBM Plex Mono/);
    expect(css).not.toMatch(/JetBrains Mono/);
    expect(css).toMatch(/@fontsource\/ibm-plex-sans/);
    expect(index).not.toMatch(/jetbrains/i);
  });

  it('ships privacy, about, and a styled 404 with footer links and no company framing', () => {
    for (const f of ['privacy.html', 'about.html', '404.html']) {
      expect(existsSync(resolve(root, f))).toBe(true);
    }
    const privacy = read('privacy.html');
    const about = read('about.html');
    const notFound = read('404.html');
    const app = read('src/main.ts');
    expect(privacy).toMatch(/stays in this browser/i);
    expect(privacy).toMatch(/Sync message content/);
    expect(privacy).toMatch(/Google sign-in/);
    expect(privacy).toMatch(/redact/i);
    expect(about).toMatch(/Jeremy Hobson/);
    expect(about).toMatch(/Apache-2\.0/);
    expect(about).toContain('https://github.com/repr0bated/buildhybridai');
    expect(about).not.toMatch(/\b(Inc\.|LLC|Ltd\.|company)\b/i);
    expect(notFound).toMatch(/not found/i);
    expect(notFound).toContain('href="/"');
    expect(privacy).toContain('href="/privacy"');
    expect(about).toContain('href="/about"');
    expect(app).toContain('href="/privacy"');
    expect(app).toContain('href="/about"');
  });

  it('rewrites only the real static paths, not a SPA catch-all', () => {
    const fb = JSON.parse(read('firebase.json'));
    const rewrites = fb.hosting.rewrites ?? [];
    expect(rewrites).toEqual([
      { source: '/privacy', destination: '/privacy.html' },
      { source: '/about', destination: '/about.html' },
    ]);
    expect(rewrites.some((r: { source: string }) => r.source === '**')).toBe(false);
  });
});
