import { spawnSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { buildRunArgs } from "../src/lib/cliArgs";
import { PROVIDERS } from "../src/lib/providers";

/**
 * Run the installed `texra` with the action's own arguments and each default
 * review model, with no API key set. A CLI that takes both stops at the
 * missing key; an unknown flag or model stops earlier, with another message.
 */
const dir = mkdtempSync(join(tmpdir(), "texra-check-cli-"));
const prompt = join(dir, "prompt.md");
const context = join(dir, "context.md");
writeFileSync(prompt, "Review.");
writeFileSync(context, "Context.");

const env: NodeJS.ProcessEnv = {
  ...process.env,
  HOME: dir,
  TEXRA_NO_TELEMETRY: "1",
};
for (const { envVar } of PROVIDERS) delete env[envVar];

let failed = false;
for (const { reviewDefaultModel: model } of PROVIDERS) {
  const args = buildRunArgs(prompt, dir, "json", model, [context], []);
  const { error, stdout, stderr } = spawnSync("texra", args, {
    encoding: "utf8",
    env,
  });
  if (error) throw error;
  const ok = stderr.includes(`"${model}" is not available (missing api key)`);
  if (!ok) failed = true;
  console.log(`${ok ? "ok" : "FAILED"} ${model}`);
  if (!ok) console.log(stdout + stderr);
}
process.exit(failed ? 1 : 0);
