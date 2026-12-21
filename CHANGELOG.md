# Changelog

## v2.0.0

Runs the TeXRA 1.0 CLI.

### Breaking

- The action runs `texra run`. The `agent` input is gone: 1.0 has one assistant,
  and the prompt says what to do.
- Models are named `provider/id` (`anthropic/claude-opus-5-5`), in `model` and in
  `model-defaults`. The 0.40 short names (`opus48T`, `gpt55`) are not accepted.
- `openrouter-api-key` is gone; 1.0 does not route through OpenRouter.
- `approval-policy: never` fails the run. 1.0 approves every tool call of a
  headless run, so there is no read-only mode to select.
- `result-json` is the 1.0 result: the final message is `output.response`.

To stay on 0.40, keep `@v1`.

### Changed

- An empty `texra-version` installs the version in `CLI_VERSION`, which this
  release was tested with, not the newest one on npm.
- The default review model of each provider is a current one. CI runs the pinned
  CLI with the action's arguments and every default model.

## v1.1.5

### Fixed

- With `texra-version` unset, the action installs `@texra-ai/cli` 0.40.10. It
  used to install npm `latest`, now a 1.0 build without the `texra agents run`
  command v1 calls, so every such workflow failed.
- The default xAI review model is `grok46`; `grok4` is retired.

## v1.1.0

### Changed

- **Default `approval-policy` is now `yolo`.** The review agent runs with the
  bash tool and unrestricted tool calls by default, executing shell commands in
  the runner to investigate changes. The bundled review prompt no longer forbids
  shell use. Set `approval-policy: never` to restore the previous read-only
  behavior. On fork PRs the run still no-ops for lack of a provider secret; read
  [docs/security.md](./docs/security.md) before adopting on secret-exposing
  triggers.

### Added

- `approval-policy` input exposed on the **review action** (it was already
  present on the core action), so review workflows can choose `yolo` (default)
  or `never`.

## v1.0.0

### Features

- Initial release of `texra-ai/texra-action`.
- **Core action** (`texra-ai/texra-action`): run any TeXRA tool-use agent in CI
  with `texra agents run --output-format json --print`, exposing `final-message`,
  `output-file`, `result-json`, and `structured-output`.
- **Review action** (`texra-ai/texra-action/review`): compute the PR diff and
  commentable-line anchors, collect previous TeXRA review threads, run the agent
  read-only, and post a `COMMENT` review with validated inline comments.
- All ten TeXRA providers exposed as `*-api-key` inputs (anthropic, openai,
  deepseek, google, openrouter, xai, moonshot, dashscope, minimax, glm).
- Optional `require-write-access` authorization gate for mention /
  `pull_request_target` triggers.
- Bundled neutral review prompt, with `prompt-file` to supply your own.
