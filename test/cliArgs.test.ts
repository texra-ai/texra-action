import { describe, expect, it } from "bun:test";
import { buildRunArgs, parseCliArgs } from "../src/lib/cliArgs";

describe("parseCliArgs", () => {
  it("returns an empty array for blank input", () => {
    expect(parseCliArgs("")).toEqual([]);
    expect(parseCliArgs(undefined)).toEqual([]);
  });

  it("parses a JSON array", () => {
    expect(parseCliArgs('["--no-color"]')).toEqual(["--no-color"]);
  });

  it("splits a shell-style string", () => {
    expect(parseCliArgs("--no-color --quiet")).toEqual([
      "--no-color",
      "--quiet",
    ]);
  });

  it("respects double quotes", () => {
    expect(parseCliArgs('--note "hello world" --flag')).toEqual([
      "--note",
      "hello world",
      "--flag",
    ]);
  });

  it("respects single quotes and collapses extra whitespace", () => {
    expect(parseCliArgs("  --note 'hello world'   --flag  ")).toEqual([
      "--note",
      "hello world",
      "--flag",
    ]);
  });

  it("falls back to shell-splitting a malformed JSON-array value", () => {
    expect(parseCliArgs("[broken --flag")).toEqual(["[broken", "--flag"]);
  });
});

describe("buildRunArgs", () => {
  it("builds the action's CLI argument list", () => {
    const args = buildRunArgs(
      ".texra/prompt.md",
      "/workspace",
      "json",
      "anthropic/claude-opus-5-5",
      ["pr.diff", "threads.json"],
      ["--no-color"],
    );

    expect(args).toEqual([
      "run",
      "--instruction-file",
      ".texra/prompt.md",
      "--cwd",
      "/workspace",
      "--output-format",
      "json",
      "--print",
      "--model",
      "anthropic/claude-opus-5-5",
      "--context",
      "pr.diff",
      "--context",
      "threads.json",
      "--no-color",
    ]);
  });
});
