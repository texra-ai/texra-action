import { readFileSync } from "node:fs";
import { z } from "zod";

/**
 * The result `texra run --output-format json --print` writes to stdout. A
 * payload of another shape is a loud error, not an empty result.
 */
const RunResultSchema = z.looseObject({
  outcome: z.string(),
  output: z.looseObject({
    response: z.string(),
    /** Workspace-relative paths the run edited. */
    files: z.array(z.string()),
    structured: z.unknown().optional(),
  }),
});

export type CliRunResult = z.infer<typeof RunResultSchema>;

/** Short acknowledgements a tool-use agent may emit instead of real content. */
export const STATUS_ONLY_MESSAGES = new Set([
  "complete",
  "completed",
  "done",
  "ok",
  "success",
  "succeeded",
]);

export function isStatusOnlyMessage(value: string): boolean {
  return STATUS_ONLY_MESSAGES.has(value.trim().toLowerCase());
}

export interface CliResult {
  result: CliRunResult;
  /** Trimmed `result.output.response`, or "" when the run produced none. */
  finalMessage: string;
  /** Native structured output, `undefined` when the agent produced none. */
  structured: unknown;
}

export function loadCliResult(resultJsonPath: string): CliResult {
  if (!resultJsonPath) {
    throw new Error(
      "No TeXRA result file was provided (RESULT_JSON is empty); the run step did not produce output.",
    );
  }
  let raw: string;
  try {
    raw = readFileSync(resultJsonPath, "utf8");
  } catch {
    throw new Error(
      `Could not read the TeXRA result file at ${resultJsonPath}; the run step may have failed before writing it.`,
    );
  }
  let payload: unknown;
  try {
    payload = JSON.parse(raw);
  } catch {
    throw new Error(
      `The TeXRA result file at ${resultJsonPath} is not valid JSON; ensure the agent ran with --output-format json --print.`,
    );
  }
  const parsed = RunResultSchema.safeParse(payload);
  if (!parsed.success) {
    throw new Error(
      `The TeXRA result file at ${resultJsonPath} does not match the expected CLI result shape: ${parsed.error.message}`,
    );
  }
  const result = parsed.data;
  return {
    result,
    finalMessage: result.output.response.trim(),
    structured: result.output.structured,
  };
}
