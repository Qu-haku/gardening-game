import { cpSync, mkdirSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';

function copyEntry(source: string, output: string) {
  mkdirSync(output, { recursive: true });
  for (const entry of ['game', 'screenshots', 'dossier.json']) {
    rmSync(join(output, entry), { recursive: true, force: true });
  }
  for (const folder of ['game', 'screenshots']) {
    cpSync(join(source, folder), join(output, folder), { recursive: true });
  }
}

const source = dirname(fileURLToPath(import.meta.url));
const output = resolve(process.env.MAKEFUN_OUTPUT_DIR || '/output');
try {
  copyEntry(source, output);
  const dossier = buildDossier(output, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  });
  const temporaryDossier = join(output, '.dossier.json.tmp');
  writeFileSync(temporaryDossier, dossier, { flag: 'wx' });
  try {
    renameSync(temporaryDossier, join(output, 'dossier.json'));
  } catch (error) {
    rmSync(temporaryDossier, { force: true });
    throw error;
  }
} catch (error) {
  if (!(error instanceof DossierError)) throw error;
  console.error(error);
  process.exitCode = 1;
}
