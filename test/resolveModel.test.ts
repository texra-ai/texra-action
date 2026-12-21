import { describe, expect, it } from "bun:test";
import {
  resolveReviewModel,
  resolveReviewModelFromConfig,
} from "../src/review/resolveModel";

describe("resolveReviewModel", () => {
  it("uses an explicitly configured model", () => {
    expect(
      resolveReviewModel({
        configuredModel: "anthropic/claude-opus-5-5",
        providerKeys: {},
      }),
    ).toEqual({ model: "anthropic/claude-opus-5-5", source: "configured" });
  });

  it("picks the first provider with a key, in precedence order", () => {
    expect(
      resolveReviewModel({
        providerKeys: { anthropic: "sk-ant", openai: "sk-oai" },
      }),
    ).toEqual({ model: "anthropic/claude-opus-5-5", source: "anthropic" });
  });

  it("prefers deepseek when several keys are present", () => {
    expect(
      resolveReviewModel({
        providerKeys: { deepseek: "k", anthropic: "k" },
      }),
    ).toEqual({ model: "deepseek/deepseek-flash", source: "deepseek" });
  });

  it("honors default-model overrides", () => {
    expect(
      resolveReviewModel({
        providerKeys: { xai: "k" },
        defaultModels: { xai: "xai/grok-4.7@low" },
      }),
    ).toEqual({ model: "xai/grok-4.7@low", source: "xai" });
  });

  it("falls back to the deepseek default with no keys", () => {
    expect(resolveReviewModel({})).toEqual({
      model: "deepseek/deepseek-flash",
      source: "default",
    });
  });

  it("resolves a default for the newer providers", () => {
    expect(resolveReviewModel({ providerKeys: { moonshot: "k" } })).toEqual({
      model: "moonshot/kimi-k3.1-pro",
      source: "moonshot",
    });
    expect(resolveReviewModel({ providerKeys: { glm: "k" } })).toEqual({
      model: "glm/glm-5.4",
      source: "glm",
    });
  });
});

describe("resolveReviewModelFromConfig", () => {
  it("reads provider keys and JSON default overrides from the config", () => {
    expect(
      resolveReviewModelFromConfig({
        model: "",
        modelDefaults: '{"openai":"openai/gpt-6-luna"}',
        providerKeys: { openai: "k" },
      }),
    ).toEqual({ model: "openai/gpt-6-luna", source: "openai" });
  });

  it("ignores malformed default overrides", () => {
    expect(
      resolveReviewModelFromConfig({
        model: "",
        modelDefaults: "not json",
        providerKeys: { anthropic: "k" },
      }),
    ).toEqual({ model: "anthropic/claude-opus-5-5", source: "anthropic" });
  });
});
