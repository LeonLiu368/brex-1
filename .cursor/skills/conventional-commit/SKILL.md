---
name: conventional-commit
description: Generates Conventional Commits messages using a structured XML planning format, then outputs a valid git commit command. Use when writing commit messages, before committing, or when the user asks for conventional commits, semantic commits, or commit message standards.
---

# Conventional Commit Messages

Structured prompt and workflow aligned with [Conventional Commits 1.0.0](https://www.conventionalcommits.org/en/v1.0.0/#specification). Use the XML block as a **planning template**; the final git invocation uses plain text in the required format.

## Workflow

1. Run `git status` to list changed files.
2. Run `git diff` (unstaged) and/or `git diff --cached` (staged) to understand the change.
3. If needed, tell the user to stage with `git add <path>` (or stage after message approval, per user preference).
4. Fill the XML structure below (internally or in the reply) so `type`, `scope`, and `description` match the diff.
5. Produce the **final** commit as one imperative subject line: `type(optional-scope): description`
6. If `body` or `footer` are needed, use multiple `-m` flags (see [Multi-line commits](#multi-line-commits)).
7. Run `git commit` with the constructed message. Request `git_write` permission when committing.

## Commit message structure (planning)

```xml
<commit-message>
	<type>feat|fix|docs|style|refactor|perf|test|build|ci|chore|revert</type>
	<scope>optional-module-or-area</scope>
	<description>A short, imperative summary of the change</description>
	<body>Optional: more detailed explanation</body>
	<footer>Optional: BREAKING CHANGE, issue refs (e.g. Closes #123)</footer>
</commit-message>
```

- **Breaking change**: use `!` after the type, e.g. `feat!:` or `feat(api)!:`, and explain in body/footer per the spec.

## Examples

```xml
<examples>
	<example>feat(parser): add ability to parse arrays</example>
	<example>fix(ui): correct button alignment</example>
	<example>docs: update README with usage instructions</example>
	<example>refactor: improve performance of data processing</example>
	<example>chore: update dependencies</example>
	<example>feat!: send email on registration</example>
</examples>
```

Breaking change example (body/footer in git):

```text
feat!: send email on registration

BREAKING CHANGE: email service configuration is required
```

## Multi-line commits

- Subject only:

```bash
git commit -m "type(scope): description"
```

- Subject + body + footer:

```bash
git commit -m "type(scope): description" -m "Body paragraph." -m "BREAKING CHANGE: details or Closes #123"
```

## Validation

| Part | Rule |
|------|------|
| type | One of: `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`, `revert` |
| scope | Optional; use a short area name (e.g. `auth`, `api`) |
| description | Required; **imperative mood** (e.g. "add", not "added" or "adds") |
| body | Optional; extra context |
| footer | Optional; breaking changes, issue references |

## Additional resources

- Full rules: [Conventional Commits specification](https://www.conventionalcommits.org/en/v1.0.0/#specification)
