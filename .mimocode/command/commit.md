---
description: Analyze staged changes and create a well-formed commit
---

# Commit

Analyze staged changes and create a commit with a descriptive message.

## Procedure

1. Run `git status` to see untracked and modified files
2. Run `git diff --staged` to see staged changes
3. Run `git diff` to see unstaged changes (if any, warn user)
4. Run `git log --oneline -5` to see recent commit style
5. Analyze all changes:
   - What was added/modified/removed
   - The purpose of each change
   - Any patterns or related changes
6. Draft commit message:
   - First line: imperative mood, <72 chars, summarize the "why"
   - Body (if needed): explain context and rationale
   - Use project's existing commit style (check recent logs)
7. Stage files: `git add <files>`
8. Create commit: `git commit -m "<message>"`
9. Verify: `git status` to confirm clean state

## Rules

- Never commit `.env`, credentials, or secrets
- Never commit generated files unless explicitly requested
- Match the project's commit message style (check recent logs first)
- If no staged changes and no unstaged changes, report "nothing to commit"
