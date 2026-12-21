# Usage

The repository ships two actions:

- **`texra-ai/texra-action@v2`**: a generic runner for any instruction.
- **`texra-ai/texra-action/review@v2`**: review mode, which wraps the runner
  with diff preparation and pull-request posting.

Both install `@texra-ai/cli` and run `texra run`. They differ only in the
surrounding steps.

## Providing the prompt

Provide exactly one of:

- `prompt`: an inline instruction string.
- `prompt-file`: a path to an instruction file in the checked-out repository.

Additional context can be appended with `prompt-context` (inline) or
`prompt-context-file` (a path). Read-only files the agent should consult are
passed with `context-files` (newline-separated), each forwarded as `--context`.

## Selecting the model

`model` is a `provider/id` and maps to `--model`. When empty, `TEXRA_MODEL` or the
CLI default is used. In review mode, an empty `model` is resolved from the
configured provider keys (see [review mode](./review-mode.md)).

## CLI version (`texra-version`)

| Value            | Behavior                                                                   |
| ---------------- | -------------------------------------------------------------------------- |
| `` (empty)       | Installs the version in `CLI_VERSION`, which this release was tested with. |
| an exact version | Installs that published version.                                           |
| `workspace`      | Builds the CLI from the checked-out monorepo (dogfooding).                 |

The action needs `@texra-ai/cli` 1.0.0-preview.12 or newer; 0.40 releases work only
with action v1. `workspace` only works when the checked-out repository is the TeXRA
monorepo.

## Passing extra CLI flags

`cli-args` is appended verbatim to the `texra run` invocation. A value
starting with `[` is parsed as a JSON array; otherwise it is split shell-style
with basic quote support.

```yaml
cli-args: '["--no-color"]'
# or
cli-args: --no-color
```

## Outputs (core action)

| Output              | Description                                               |
| ------------------- | --------------------------------------------------------- |
| `final-message`     | The agent's final message.                                |
| `output-file`       | Path to a file containing the final message.              |
| `result-json`       | Path to the raw `texra ... --output-format json` payload. |
| `structured-output` | JSON object extracted from the final message, if present. |
| `github-token`      | Short-lived App token for a later GitHub API step.        |

```yaml
- id: texra
  uses: texra-ai/texra-action@v2
  with:
    prompt: "..."
    anthropic-api-key: ${{ secrets.ANTHROPIC_API_KEY }}
- run: |
    echo "${{ steps.texra.outputs.final-message }}"
    echo "${{ steps.texra.outputs.structured-output }}"
```

## Requirements

- Install the [TeXRA GitHub App](https://github.com/apps/texra-ai-bot) on the
  repository and grant the job `id-token: write`. The action exchanges OIDC for
  a short-lived App token. Set `github-token` only to override this with a
  controlled custom credential.
- A pull request that edits the workflow file itself cannot use App
  authentication until the change reaches the default branch. Those runs log a
  notice and do nothing rather than failing.
- An interactive checkout is **not** used; the action never runs the TeXRA TUI.
- Review mode requires `fetch-depth: 0` so the merge base is reachable.
- Node 22 and Bun are installed by the action; no setup is needed in your job.
