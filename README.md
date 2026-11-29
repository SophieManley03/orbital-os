# orbital_os

> A real-time satellite tracker: live orbital positions plotted on an interactive 3D globe.

Orbital OS fetches current TLE (two-line element) data from [CelesTrak](https://celestrak.org), propagates each orbit in the browser with [satellite.js](https://github.com/shashwatak/satellite-js), and renders the results on a D3 orthographic globe.

## Features

- **Fleet selection**: switch between Starlink, space stations, GPS, Galileo and OneWeb
- **Live positions**: recomputed every 30 s from cached TLEs, with no refetch
- **Satellite details**: click a satellite to see altitude, velocity, inclination and orbital period
- **Coverage footprint**: shows the ground area a selected satellite can see (geometric horizon, and link radius at ≥10° elevation)
- **Day/night terminator**: the night side is shaded from a computed subsolar point
- **Globe controls**: drag to rotate, with an optional auto-rotate toggle
- **Station merging**: ISS and Tiangong modules and docked vehicles collapse into a single entry each

## Repository layout

```
apps/
  web/                 Next.js 16 app (React 19, Tailwind 4)
    app/
      page.tsx         Landing screen
      home/page.tsx    Main tracker view
      api/tle/         Proxy route to CelesTrak (cached 1 h)
    components/        Globe, satellite panel, clock, toggle
    hooks/             useSatellites (fetch + propagate), useNow
    lib/               Coverage and solar-position maths
    constants/         Fleet list, globe and satellite settings
packages/              Shared packages (currently empty)
turbo.json             Turborepo task config
pnpm-workspace.yaml    Workspace definition
```

## Requirements

- Node.js 22 (see `.nvmrc`)
- pnpm 11

## Getting started

```bash
nvm use
pnpm install
pnpm dev
```

Then open [http://localhost:3000](http://localhost:3000).

To run only the web app:

```bash
pnpm --filter web dev
```

## Scripts

Run these from the repo root. Turborepo runs each one across the workspace.

| Command          | Description              |
| ---------------- | ------------------------ |
| `pnpm dev`       | Start the dev server     |
| `pnpm build`     | Production build         |
| `pnpm lint`      | Run ESLint               |

## How it works

1. `useSatellites(group)` requests `/api/tle?group=<fleet>`.
2. The API route fetches the TLE set from CelesTrak, checks that it looks valid, and returns it with `s-maxage=3600` caching.
3. The client parses the TLEs into satellite records and propagates them to the current time. Large fleets are sampled down to a maximum of 1,200 satellites (`MAX_SATS`).
4. Every 30 s, positions are recomputed from the same records.

## Contributing

Open an issue or PR with a short description of the change.
