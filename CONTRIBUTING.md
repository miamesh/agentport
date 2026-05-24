# Contributing to AgentPort

Thanks for your interest in contributing. This document covers how to get started, submit changes, and the conventions we follow.

## Getting Started

```bash
# Fork the repo, then clone your fork
git clone https://github.com/<your-username>/agentport.git
cd agentport

# Install dependencies
pnpm install

# Set up env vars
cp apps/gateway/.env.example apps/gateway/.env
cp apps/website/.env.example apps/website/.env.local

# Start dev servers
pnpm dev
```

## Project Structure

```
apps/
  gateway/    Fastify API server (agent proxy, receipts, admin)
  website/    Next.js 15 public site + dashboard
```

## Development Workflow

1. Create a branch from `main`: `git checkout -b feat/your-feature`
2. Make your changes
3. Test locally — gateway on `:4000`, website on `:3000`
4. Open a pull request against `main`

## Conventions

- **TypeScript** everywhere — no `any` without a comment explaining why
- **No secrets in code** — use `.env` files and `.env.example` templates
- **Receipt integrity** — never modify the receipt hash algorithm without a version bump
- **No breaking admin API changes** without a migration path

## Submitting Issues

Use the GitHub issue templates:
- **Bug report** — reproducible steps, expected vs actual behavior
- **Feature request** — problem statement, proposed solution

## Questions

Open a [GitHub Discussion](https://github.com/miamesh/agentport/discussions) for questions that aren't bugs or features.
