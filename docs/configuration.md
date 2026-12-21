# Configuration

## Provider API keys

The action exposes one input per provider TeXRA supports. Each is forwarded to
the CLI as the environment variable the CLI reads (`<PROVIDER>_API_KEY`):

| Input               | Environment variable | Provider id |
| ------------------- | -------------------- | ----------- |
| `anthropic-api-key` | `ANTHROPIC_API_KEY`  | `anthropic` |
| `openai-api-key`    | `OPENAI_API_KEY`     | `openai`    |
| `deepseek-api-key`  | `DEEPSEEK_API_KEY`   | `deepseek`  |
| `google-api-key`    | `GOOGLE_API_KEY`     | `google`    |
| `xai-api-key`       | `XAI_API_KEY`        | `xai`       |
| `moonshot-api-key`  | `MOONSHOT_API_KEY`   | `moonshot`  |
| `dashscope-api-key` | `DASHSCOPE_API_KEY`  | `dashscope` |
| `minimax-api-key`   | `MINIMAX_API_KEY`    | `minimax`   |
| `glm-api-key`       | `GLM_API_KEY`        | `glm`       |

Provide only the keys you use. Keys are injected only into the step that runs the
CLI (and, for review mode, the model-resolution step).

## Approval policy

TeXRA 1.0 runs approve every tool call: the agent has the bash tool and runs
shell commands in the runner. `approval-policy` accepts only an empty value or
`yolo`; any other value, such as `never`, fails the run instead of being ignored.
See [security](./security.md) for the trust model.

## Model selection (review mode)

When `model` is empty, the review action picks a default model from the first
configured provider in this precedence order:

`deepseek → anthropic → openai → google → xai → moonshot → dashscope →
minimax → glm`

Models are named `provider/id`, as `texra models list --all` prints them. The
built-in defaults:

| Provider    | Default model               |
| ----------- | --------------------------- |
| `deepseek`  | `deepseek/deepseek-flash`   |
| `anthropic` | `anthropic/claude-opus-5-5` |
| `openai`    | `openai/gpt-6.2-sol`        |
| `google`    | `google/gemini-4-neon`      |
| `xai`       | `xai/grok-4.7`              |
| `moonshot`  | `moonshot/kimi-k3.1-pro`    |
| `dashscope` | `dashscope/qwen4-max`       |
| `minimax`   | `minimax/MiniMax-M4`        |
| `glm`       | `glm/glm-5.4`               |

Override them:

- Per provider, via `model-defaults`, a JSON map. For example,
  `model-defaults: '{"anthropic":"anthropic/claude-sonnet-5-5"}'`.
- Globally, by setting `model` to a specific `provider/id`.

## Configuration precedence

Following the CLI guidelines, configuration resolves as:
**action inputs → environment → repository config → defaults**. Action inputs
always win, so a workflow can override anything the repository configures.
