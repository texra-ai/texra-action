import * as core from "@actions/core";
import { spawnSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { buildRunArgs, parseCliArgs } from "../lib/cliArgs";
import { readInputs } from "../lib/inputs";
import { splitLines } from "../lib/lines";
import { providerEnv } from "../lib/providers";
import { runnerTemp, workspaceDir } from "../lib/runnerEnv";

/**
 * Run `texra run ... --output-format json --print`, capturing the
 * JSON payload to a file and forwarding the CLI's stderr and exit status. When
 * `texra-version` is `workspace`, runs the locally built CLI bundle instead.
 *
 * Provider API keys are injected into the CLI subprocess environment from the
 * parsed inputs; the resolved model and prompt path arrive as step outputs.
 */
export async function run(): Promise<void> {
  const inputs = readInputs();
  // `texra run` approves every tool call. Running anyway would give shell
  // access to a workflow that asked for a read-only run.
  const policy = inputs.approvalPolicy.trim();
  if (policy && policy !== "yolo") {
    core.setFailed(
      `approval-policy: ${policy} is not supported: TeXRA 1.0 runs approve every tool call. Remove the input to accept that, or stay on texra-action v1 for a read-only run.`,
    );
    process.exit(1);
  }
  const resultJson =
    (process.env.TEXRA_RESULT_JSON || "").trim() ||
    join(runnerTemp(), "texra-result.json");
  const workingDirectory =
    process.env.TEXRA_WORKING_DIRECTORY || workspaceDir();
  const promptRelative = process.env.TEXRA_PROMPT_RELATIVE || "";
  const model = (process.env.TEXRA_MODEL || inputs.model).trim();
  const contextFiles = splitLines(
    process.env.TEXRA_CONTEXT_FILES || inputs.contextFiles,
  );
  const extraArgs = parseCliArgs(inputs.cliArgs);

  const args = buildRunArgs(
    promptRelative,
    workingDirectory,
    inputs.outputFormat,
    model,
    contextFiles,
    extraArgs,
  );

  const command =
    inputs.texraVersion.trim() === "workspace"
      ? {
          cmd: "node",
          argv: [
            join(workingDirectory, "packages/cli/dist/bin/texra.js"),
            ...args,
          ],
        }
      : { cmd: "texra", argv: args };

  const result = spawnSync(command.cmd, command.argv, {
    encoding: "utf8",
    maxBuffer: 64 * 1024 * 1024,
    env: { ...process.env, ...providerEnv(inputs.providerKeys) },
  });

  writeFileSync(resultJson, result.stdout ?? "");
  if (result.stderr) process.stderr.write(result.stderr);
  core.setOutput("result-json", resultJson);

  if (result.error) {
    core.setFailed(`Failed to run texra: ${result.error.message}`);
    process.exit(1);
  }
  process.exit(result.status ?? 0);
}
