import { cpSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

async function main(): Promise<void> {
  const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

  try {
    const sourceGameDir = join(__dirname, 'game');
    const sourceScreenshotsDir = join(__dirname, 'screenshots');
    const targetGameDir = join(outputDir, 'game');
    const targetScreenshotsDir = join(outputDir, 'screenshots');

    mkdirSync(outputDir, { recursive: true });
    mkdirSync(targetScreenshotsDir, { recursive: true });

    if (existsSync(sourceGameDir)) {
      cpSync(sourceGameDir, targetGameDir, { recursive: true });
    }

    if (existsSync(sourceScreenshotsDir)) {
      cpSync(sourceScreenshotsDir, targetScreenshotsDir, { recursive: true });
    }

    buildDossier(outputDir, {
      text_max_bytes: 163840,
      screenshots: { max: 4, max_bytes: 262144 },
      game_max_files: 993,
      game_max_bytes: 50331648,
      game_path_max_bytes: 1000,
    });
  } catch (error) {
    if (error instanceof DossierError) {
      console.error(`[LETTERFALL Refusal] Dossier validation failed: ${error.message}`);
    } else {
      console.error(`[LETTERFALL Error] Unexpected failure: ${error instanceof Error ? error.message : String(error)}`);
    }
    process.exitCode = 1;
  }
}

main();
