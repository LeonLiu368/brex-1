---
name: git-commit
description: Executes git commits with Conventional Commits analysis, intelligent staging, and message generation. Use when the user asks to commit changes, create a git commit, mentions "/commit", or wants conventional commits from the diff. Supports auto-detecting type and scope from changes, generating messages from staged or unstaged diffs, interactive commits with optional type/scope/description overrides, and staging files for logical grouping.
license: MIT
---

# Git commit with Conventional Commits

Use the [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/) specification. Analyze the actual diff to choose type, scope, and message. Run git commands via the terminal; request **git_write** permission when staging or committing.

## Format

```
<type>[optional scope]: <description>

[optional body]

[optional footer(s)]
```

## Commit types

| Type       | Purpose                        |
| ---------- | ------------------------------ |
| `feat`     | New feature                    |
| `fix`      | Bug fix                        |
| `docs`     | Documentation only             |
| `style`    | Formatting/style (no logic)    |
| `refactor` | Code refactor (no feature/fix) |
| `perf`     | Performance improvement        |
| `test`     | Add/update tests               |
| `build`    | Build system/dependencies      |
| `ci`       | CI/config changes              |
| `chore`    | Maintenance/misc               |
| `revert`   | Revert commit                  |

## Breaking changes

```
feat!: remove deprecated endpoint
```

```
feat: allow config to extend other configs

BREAKING CHANGE: `extends` key behavior changed
```

## Workflow

### 1. Analyze diff

```bash
git status --porcelain
```

- If there are staged changes: `git diff --staged`
- If nothing staged (or staging strategy needs full picture): `git diff`

Use staged diff as the source of truth for what will be committed once files are staged.

### 2. Stage files (intelligent grouping)

- Prefer **one logical change per commit**; stage only files that belong together.
- Stage specific paths: `git add path/to/file1 path/to/file2`
- Stage by pattern when appropriate: `git add 'src/components/*'` (quote globs as needed)
- Partial hunks: `git add -p`

**Never stage or commit secrets** (e.g. `.env`, credential files, private keys).

### 3. Generate message

From the diff, determine:

- **Type**: kind of change (table above).
- **Scope**: affected area or module (omit if unclear).
- **Description**: imperative, present tense, under ~72 characters (e.g. "add retry", not "added retries").

If the user overrides type, scope, or description, use their values while keeping the format valid.

### 4. Execute commit

Single line:

```bash
git commit -m "<type>[scope]: <description>"
```

Multi-line (body/footer):

```bash
git commit -m "$(cat <<'EOF'
<type>[scope]: <description>

<optional body>

<optional footer>
EOF
)"
```

Or multiple `-m` arguments for separate paragraphs.

## Best practices

- One logical change per commit.
- Imperative mood; reference issues in footer: `Closes #123`, `Refs #456`.

## Git safety

- Do **not** change `git config`.
- Do **not** run destructive commands (`--force`, hard reset) unless the user explicitly asks.
- Do **not** use `--no-verify` unless the user asks to skip hooks.
- Do **not** force-push to `main` / `master`.
- If a commit fails due to hooks, address hook feedback and create a **new** commit (do not amend unless the user requests amend).

## Related project skill

For an XML planning template and alternate phrasing workflow, see [.cursor/skills/conventional-commit/SKILL.md](../conventional-commit/SKILL.md).
