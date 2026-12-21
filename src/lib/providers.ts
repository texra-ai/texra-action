/**
 * Single source of truth for the AI providers TeXRA supports. Drives the action
 * input names, the environment variables the CLI subprocess reads, and the
 * review-model defaults — add a provider here and the input, the key passthrough,
 * and model resolution all follow. Ids match the CLI's API_KEY_PROVIDER_IDS.
 */
export interface ProviderSpec {
  id: string;
  /** Environment variable the CLI reads the key from (`<ID>_API_KEY`). */
  envVar: string;
  /** Hyphenated action input name. */
  inputKey: string;
  /**
   * Default review model, a `provider/id` reference the CLI in `CLI_VERSION`
   * lists (`scripts/check-cli.ts` checks each one).
   */
  reviewDefaultModel: string;
}

export const PROVIDERS: ProviderSpec[] = [
  {
    id: "deepseek",
    envVar: "DEEPSEEK_API_KEY",
    inputKey: "deepseek-api-key",
    reviewDefaultModel: "deepseek/deepseek-flash",
  },
  {
    id: "anthropic",
    envVar: "ANTHROPIC_API_KEY",
    inputKey: "anthropic-api-key",
    reviewDefaultModel: "anthropic/claude-opus-5-5",
  },
  {
    id: "openai",
    envVar: "OPENAI_API_KEY",
    inputKey: "openai-api-key",
    reviewDefaultModel: "openai/gpt-6.2-sol",
  },
  {
    id: "google",
    envVar: "GOOGLE_API_KEY",
    inputKey: "google-api-key",
    reviewDefaultModel: "google/gemini-4-neon",
  },
  {
    id: "xai",
    envVar: "XAI_API_KEY",
    inputKey: "xai-api-key",
    reviewDefaultModel: "xai/grok-4.7",
  },
  {
    id: "moonshot",
    envVar: "MOONSHOT_API_KEY",
    inputKey: "moonshot-api-key",
    reviewDefaultModel: "moonshot/kimi-k3.1-pro",
  },
  {
    id: "dashscope",
    envVar: "DASHSCOPE_API_KEY",
    inputKey: "dashscope-api-key",
    reviewDefaultModel: "dashscope/qwen4-max",
  },
  {
    id: "minimax",
    envVar: "MINIMAX_API_KEY",
    inputKey: "minimax-api-key",
    reviewDefaultModel: "minimax/MiniMax-M4",
  },
  {
    id: "glm",
    envVar: "GLM_API_KEY",
    inputKey: "glm-api-key",
    reviewDefaultModel: "glm/glm-5.4",
  },
];

/** Map provider id -> configured key value (from the parsed action inputs). */
export function providerKeysFromInputs(
  inputs: Record<string, string>,
): Record<string, string> {
  return Object.fromEntries(
    PROVIDERS.map((p) => [p.id, inputs[p.inputKey] ?? ""]),
  );
}

/**
 * Environment overrides (`<PROVIDER>_API_KEY`) to merge into the CLI subprocess
 * environment, for the providers whose key is configured.
 */
export function providerEnv(
  providerKeys: Record<string, string>,
): Record<string, string> {
  const env: Record<string, string> = {};
  for (const provider of PROVIDERS) {
    const value = providerKeys[provider.id];
    if (value) env[provider.envVar] = value;
  }
  return env;
}
