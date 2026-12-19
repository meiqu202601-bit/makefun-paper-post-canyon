import { copyFile, mkdir, readdir, stat } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

const root = dirname(fileURLToPath(import.meta.url));
const outputDir = resolve(process.env.MAKEFUN_OUTPUT_DIR || "/output");

function byCodeUnit(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

async function copyTree(source: string, destination: string): Promise<number> {
  const info = await stat(source);
  if (!info.isDirectory()) throw new Error(`Expected a directory: ${source}`);
  await mkdir(destination, { recursive: true });
  let copied = 0;
  const entries = await readdir(source, { withFileTypes: true });
  entries.sort((a, b) => byCodeUnit(a.name, b.name));
  for (const entry of entries) {
    const from = join(source, entry.name);
    const to = join(destination, entry.name);
    if (entry.isDirectory()) {
      copied += await copyTree(from, to);
    } else if (entry.isFile()) {
      await mkdir(dirname(to), { recursive: true });
      await copyFile(from, to);
      copied++;
    } else {
      throw new Error(`Unsupported directory entry: ${from}`);
    }
  }
  return copied;
}

async function main(): Promise<void> {
  const index = join(root, "game", "index.html");
  if (!(await stat(index).catch(() => null))?.isFile()) {
    throw new Error(`Required game entry point is missing: ${index}`);
  }
  const screenshotEntries = await readdir(join(root, "screenshots"), { withFileTypes: true });
  const screenshotCount = screenshotEntries.filter((entry) =>
    entry.isFile() && !entry.name.startsWith(".") && /\.(png|jpe?g)$/i.test(entry.name)
  ).length;
  if (screenshotCount < 3 || screenshotCount > 4) {
    throw new Error(`screenshots/ must contain 3 or 4 PNG/JPEG image files; found ${screenshotCount}.`);
  }
  const gameFiles = await copyTree(join(root, "game"), join(outputDir, "game"));
  await copyTree(join(root, "screenshots"), join(outputDir, "screenshots"));
  const dossier = buildDossier(outputDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648
  });
  await mkdir(outputDir, { recursive: true });
  const { writeFile } = await import("node:fs/promises");
  await writeFile(join(outputDir, "dossier.json"), dossier);
  console.log(`Paper Post Canyon: copied ${gameFiles} game files and ${screenshotCount} screenshots to ${outputDir}; dossier.json written.`);
}

main().catch((error: unknown) => {
  console.error(`Paper Post Canyon build failed: ${error instanceof Error ? error.message : String(error)}`);
  process.exitCode = 1;
});
