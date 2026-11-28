export const FLEETS = [
  { id: 'starlink', label: 'STARLINK' },
  { id: 'stations', label: 'STATIONS' },
  { id: 'gps-ops', label: 'GPS' },
  { id: 'galileo', label: 'GALILEO' },
  { id: 'oneweb', label: 'ONEWEB' },
] as const;

export type FleetId = (typeof FLEETS)[number]['id'];
