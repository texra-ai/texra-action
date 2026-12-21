# TeXRA Action

Run [TeXRA](https://texra.ai) in GitHub Actions. Use it to
review pull requests inline, or to run any instruction headlessly in CI and
consume its output.

The action installs the [`@texra-ai/cli`](https://www.npmjs.com/package/@texra-ai/cli),
runs `texra run` against your repository, and (in review mode) posts a
pull-request review with inline comments and a summary.

## Quickstart: pull request review

```yaml
# .github/workflows/texra-code-review.yml
name: TeXRA Code Review

on:
  pull_request:
    types: [opened, synchronize, ready_for_review, reopened]

concurrency:
  group: texra-review-${{ github.event.pull_request.number }}
  cancel-in-progress: true

jobs:
  review:
    runs-on: ubuntu-latest
    permissions:
      contents: read
      pull-requests: write
      id-token: write
    steps:
      - uses: actions/checkout@v6
        with:
          ref: refs/pull/${{ github.event.pull_request.number }}/merge
          fetch-depth: 0
          persist-credentials: false
      - uses: texra-ai/texra-action/review@v2
        with:
          anthropic-api-key: ${{ secrets.ANTHROPIC_API_KEY }}
```

`fetch-depth: 0` is required so the action can compute the `merge-base..head`
diff. Provide at least one provider key; the review model is auto-selected from
whichever keys are present (override with `model`). Install the
[TeXRA GitHub App](https://github.com/apps/texra-ai-bot) on the repository;
`id-token: write` lets the action obtain a short-lived, repository-scoped App
token without storing the App private key in your repository.

## Run any instruction

```yaml
- id: texra
  uses: texra-ai/texra-action@v2
  with:
    prompt: "Summarize the riskiest changes in this repository."
    anthropic-api-key: ${{ secrets.ANTHROPIC_API_KEY }}
- run: echo "${{ steps.texra.outputs.final-message }}"
```

See [`examples/`](./examples) for path-filtered review, custom prompts,
`@texra` mention handling, manual dispatch, and structured-output consumption.

## Two actions

| Action                            | Purpose                                                       |
| --------------------------------- | ------------------------------------------------------------- |
| `texra-ai/texra-action@v2`        | Generic runner. Run an instruction, expose the final message. |
| `texra-ai/texra-action/review@v2` | Review mode. Diff, run, and post a PR review with comments.   |

## Core action inputs (selected)

| Input                  | Default                   | Description                                                                                                 |
| ---------------------- | ------------------------- | ----------------------------------------------------------------------------------------------------------- |
| `prompt`               |                           | Inline instruction (or use `prompt-file`).                                                                  |
| `prompt-file`          |                           | Path to an instruction file.                                                                                |
| `model`                |                           | Model as `provider/id` (`--model`). Empty uses the CLI default.                                             |
| `context-files`        |                           | Newline-separated read-only files passed as `--context`.                                                    |
| `texra-version`        | tested version            | CLI version; empty installs the one in [`CLI_VERSION`](./CLI_VERSION); `workspace` builds a local checkout. |
| `approval-policy`      |                           | Empty or `yolo`; any other value fails, because TeXRA 1.0 runs approve every tool call.                     |
| `working-directory`    | `${{ github.workspace }}` | Directory the agent runs against (`--cwd`).                                                                 |
| `cli-args`             |                           | Extra CLI args (JSON array or shell string).                                                                |
| `require-write-access` | `false`                   | Require the actor to have write access before running.                                                      |
| `*-api-key`            |                           | Provider keys: anthropic, openai, deepseek, google, xai, moonshot, dashscope, minimax, glm.                 |

Outputs: `final-message`, `output-file`, `result-json`, `structured-output`.

## Review action inputs (selected)

| Input             | Default                 | Description                                                     |
| ----------------- | ----------------------- | --------------------------------------------------------------- |
| `prompt-file`     | bundled neutral prompt  | Your own review prompt (kept in your repo).                     |
| `model`           |                         | Model as `provider/id` (`--model`). Empty uses the CLI default. |
| `model-defaults`  |                         | JSON map of provider → default model (`provider/id`).           |
| `review-marker`   | `<!-- texra-review -->` | Marker used to find TeXRA review threads.                       |
| `resolve-threads` | `false`                 | Reply/resolve threads (needs a thread-capable token).           |
| `github-token`    |                         | Explicit token override; empty uses TeXRA App OIDC.             |

Outputs: `review-json`, `final-message`, `model`, `output-file`.

Full reference: [docs/usage.md](./docs/usage.md) ·
[configuration](./docs/configuration.md) · [review mode](./docs/review-mode.md) ·
[how it works](./docs/how-it-works.md) · [security](./docs/security.md).

## How it works

1. Installs Bun and Node, then installs the action's dependencies.
2. Exchanges GitHub Actions OIDC for a short-lived TeXRA App installation
   token. An explicit `github-token` overrides this.
3. Installs `@texra-ai/cli` from npm (or builds a `workspace` checkout).
4. (review) Computes the PR diff and the commentable-line anchors, collects
   previous TeXRA review threads, and assembles the prompt.
5. Runs `texra run --output-format json --print`. The run approves every tool call,
   so the agent has the bash tool and full tool access.
6. (review) Normalizes the agent's JSON and posts a single `COMMENT` review
   with inline comments that land on commentable lines.

## Upgrading from v1

v2 runs the TeXRA 1.0 CLI; see the [changelog](./CHANGELOG.md) for what to change.
To stay on 0.40, keep `@v1`.

## Security

The agent has the bash tool and unrestricted tool calls, executing in the runner
with the job's privileges. There is no read-only mode. PR title, body, diff, and comments
are treated as untrusted input; on fork PRs no provider secret is exposed, so the
run no-ops before the agent starts. For mention/`pull_request_target` triggers,
set `require-write-access: true`. See [docs/security.md](./docs/security.md).

## License

[MIT](./LICENSE)
