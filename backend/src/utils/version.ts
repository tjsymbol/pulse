import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));

let cachedVersion: string | null = null;

/** Product version from root package.json (fallback: backend package.json). */
export function getAppVersion(): string {
  if (cachedVersion) return cachedVersion;

  const candidates = [
    join(__dirname, '../../../package.json'), // src -> backend -> root
    join(__dirname, '../../package.json'), // dist -> backend package
  ];

  for (const path of candidates) {
    try {
      const pkg = JSON.parse(readFileSync(path, 'utf8')) as { name?: string; version?: string };
      if (pkg.version) {
        cachedVersion = pkg.version;
        return cachedVersion;
      }
    } catch {
      // continue
    }
  }

  cachedVersion = '0.0.0';
  return cachedVersion;
}
