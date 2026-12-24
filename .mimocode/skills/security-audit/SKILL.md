---
name: security-audit
description: Analyze codebase for security vulnerabilities, data leaks, and best practices
---

# Security Audit

Systematic security analysis of the codebase, checking for vulnerabilities, data leaks, and security best practices.

## When to use

- User asks for "análise de segurança", "vazamento de dados", "vulnerabilidade"
- Before major releases or deployments
- Periodic security reviews
- When integrating third-party services

## Procedure

### Phase 1: Code Scan

1. **Hardcoded secrets**: Search for API keys, tokens, passwords in source
   ```
   grep -r "api_key\|secret\|password\|token" lib/ --include="*.dart"
   ```
2. **Insecure storage**: Check for plaintext sensitive data storage
3. **Network security**: Verify HTTPS usage, certificate pinning
4. **Input validation**: Check for SQL injection, XSS vectors
5. **Dependency audit**: Check pubspec.yaml for known vulnerable packages

### Phase 2: Data Flow Analysis

1. **Data collection**: What user data is collected?
2. **Data storage**: Where is sensitive data stored? (Hive, SQLite, files)
3. **Data transmission**: What data leaves the device?
4. **Data retention**: Is data properly cleaned up?
5. **Third-party services**: What data do external services receive?

### Phase 3: Commit History

1. Check recent commits for accidentally committed secrets
   ```
   git log --all -p --diff-filter=D -- "*.env" "*.key" "*.pem"
   ```
2. Search for removed sensitive files
3. Check for large file uploads that might contain sensitive data

### Phase 4: Configuration

1. Check build configs for debug flags in release
2. Verify AndroidManifest.xml / Info.plist permissions
3. Check for overly permissive CORS/network security configs

## Output

Produce a report with:
- **Critical**: Immediate security risks (hardcoded secrets, data leaks)
- **High**: Significant vulnerabilities to fix soon
- **Medium**: Security improvements to consider
- **Low**: Best practice recommendations
- **Info**: Observations and notes

Include file paths and line numbers for each finding.
