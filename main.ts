import { cpSync, mkdirSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

async function main() {
  const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

  try {
    const gameDir = join(__dirname, 'game');
    const screenshotsDir = join(__dirname, 'screenshots');
    const targetGameDir = join(outputDir, 'game');
    const targetScreenshotsDir = join(outputDir, 'screenshots');

    // Ensure output directories exist
    mkdirSync(outputDir, { recursive: true });
    mkdirSync(targetScreenshotsDir, { recursive: true });

    // Copy game directory if it exists
    if (existsSync(gameDir)) {
      cpSync(gameDir, targetGameDir, { recursive: true });
    }

    // Copy screenshots directory if it exists
    if (existsSync(screenshotsDir)) {
      cpSync(screenshotsDir, targetScreenshotsDir, { recursive: true });
    }

    // Build dossier with specified caps
    buildDossier(outputDir, {
      text_max_bytes: 163840,
      screenshots: { max: 4, max_bytes: 262144 },
      game_max_files: 993,
      game_max_bytes: 50331648,
      game_path_max_bytes: 1000
    });
  } catch (err) {
    if (err instanceof DossierError) {
      console.error(`DossierError: ${err.message}`);
    } else {
      console.error(`Error: ${err instanceof Error ? err.message : String(err)}`);
    }
    process.exitCode = 1;
  }
}

main();
