# orbital_os

> A monorepo for the Orbital OS project (frontend, API, shared packages).

## Repository layout

- `apps/` — application services
  - `api/` — NestJS backend
  - `web/` — Next.js frontend
- `packages/` — shared libraries and components (`ui`, `utils`, `config/graphql`, ...)
- `config/`, `turbo.json`, `pnpm-workspace.yaml` — build and workspace config

## Requirements

- Node.js (16+ recommended)
- pnpm

## Quick start (local)

Install dependencies from the repo root:

```bash
pnpm install
```

Start the development servers (from root):

```bash
pnpm dev
```

Or run apps individually:

```bash
cd apps/web
pnpm dev

cd ../api
pnpm dev
```

## Useful scripts

Typical root scripts to add if not present:

- `pnpm -w dev` — start all apps in workspace
- `pnpm -w build` — build all apps
- `pnpm -w lint` — run linters across workspace
- `pnpm -w test` — run tests across workspace

## Development notes

- Keep shared UI and utils inside `packages/` and publish or use workspace references.
- Centralize GraphQL schema and run codegen from `packages/config/graphql`.
- Use Turborepo caching and CI remote cache for faster builds.

## CI / Deployment

- Add a CI pipeline that runs: install, lint, typecheck, test, and turbo build.
- Use preview deployments for PRs, and separate staging/production environments.

## Contributing

Please open issues or PRs. Add a brief description of your change and update tests where applicable.

---

For more details, inspect the `apps/` and `packages/` folders to find per-app README and scripts.

RUN prisma studio: pnpm --filter @repo/db run studio
npx prisma validate
npx prisma migrate dev --name add_user_roles_permissions