export const MAX_SATS = 1200;
export const REFRESH_MS = 30_000;

// CelesTrak's "stations" group lists every station module and docked vehicle
// as its own object. Collapse each station to a single entry.
export const STATION_RENAMES: Record<string, string> = {
  'ISS (ZARYA)': 'ISS',
  'CSS (TIANHE)': 'TIANGONG',
};

export const STATION_PART_PATTERNS: RegExp[] = [
  /^ISS\b/,          // ISS (NAUKA), ISS DEB, ...
  /^CSS\b/,          // CSS (WENTIAN), CSS (MENGTIAN)
  /^POISK\b/,
  /^PROGRESS/,
  /^SOYUZ/,
  /^CREW DRAGON/,
  /^DRAGON/,
  /^CYGNUS/,
  /^HTV/,
  /^SHENZHOU/,
  /^TIANZHOU/,
  /^SZ-\d+ MODULE/,
];
