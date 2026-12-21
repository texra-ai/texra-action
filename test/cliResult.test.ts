import { describe, expect, test } from "bun:test";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { isStatusOnlyMessage, loadCliResult } from "../src/lib/cliResult";

function writeResult(payload: unknown): string {
  const dir = mkdtempSync(join(tmpdir(), "texra-cli-result-"));
  const file = join(dir, "result.json");
  writeFileSync(file, JSON.stringify(payload));
  return file;
}

describe("loadCliResult", () => {
  test("reads the response and structured output", () => {
    const file = writeResult({
      outcome: "completed",
      output: {
        response: " Review body. ",
        files: [],
        structured: { body: "Review." },
      },
      runId: "r1",
    });
    const result = loadCliResult(file);
    expect(result.finalMessage).toBe("Review body.");
    expect(result.structured).toEqual({ body: "Review." });
  });

  test("rejects the 0.40 result shape", () => {
    const file = writeResult({
      result: { outcome: "completed", response: "Review body." },
    });
    expect(() => loadCliResult(file)).toThrow(/expected CLI result shape/);
  });
});

describe("isStatusOnlyMessage", () => {
  test("matches short acknowledgements case-insensitively", () => {
    expect(isStatusOnlyMessage(" Done ")).toBe(true);
    expect(isStatusOnlyMessage("A real review sentence.")).toBe(false);
  });
});
