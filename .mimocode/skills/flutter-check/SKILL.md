---
name: flutter-check
description: Run Flutter analyze and tests using nix develop, filter errors, and fix issues iteratively
---

# Flutter Check

Automated cycle of `flutter analyze` and `flutter test` via nix develop, with intelligent error filtering and iterative fixes.

## When to use

- After making code changes to verify no regressions
- When user says "corrija", "analise", "verifique erros", " rode os testes"
- Before commits to ensure code quality
- When debugging compilation or analysis errors

## Procedure

### Step 1: Analyze

```bash
nix develop -c flutter analyze <target> 2>&1 | tail -20
```

- Target defaults to `lib/` (whole project)
- Use specific file/directory when user points to a location
- Pipe through `tail -20` to show only recent errors
- For error details: `| grep -iE "error|warning" | head -20`

### Step 2: Run tests

```bash
nix develop -c flutter test 2>&1 | tail -10
```

- Use `timeout: 180000` for test runs (3 minutes)
- If tests fail, capture the failure output for analysis

### Step 3: Fix errors

For each error found:
1. Read the file at the error location
2. Apply the fix
3. Re-run analyze on that specific file to verify

### Step 4: Iterate

Repeat steps 1-3 until:
- Zero errors in analyze
- All tests pass
- Or user says to stop

## NixOS Notes

- Always prefix flutter commands with `nix develop -c`
- Use `timeout: 180000` for longer operations
- If nix develop fails, check if flake.nix exists and is valid

## Output

Report summary:
- Errors found and fixed
- Warnings remaining (if any)
- Test results (pass/fail count)
