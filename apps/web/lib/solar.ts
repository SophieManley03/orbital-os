/**
 * Subsolar point (where the sun is directly overhead) as [lon, lat] in degrees.
 * Low-precision solar ephemeris; accurate to ~0.01°, plenty for rendering.
 */
export function subsolarPoint(date: Date): [number, number] {
  const rad = Math.PI / 180;
  const d = (date.getTime() - Date.UTC(2000, 0, 1, 12)) / 864e5; // days since J2000
  const g = (357.529 + 0.98560028 * d) * rad; // mean anomaly
  const q = 280.459 + 0.98564736 * d; // mean longitude
  const L = (q + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * rad; // ecliptic longitude
  const e = (23.439 - 0.00000036 * d) * rad; // obliquity of the ecliptic
  const dec = Math.asin(Math.sin(e) * Math.sin(L)) / rad;
  const ra = Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L)) / rad;
  const gmst = (((18.697374558 + 24.06570982441908 * d) % 24) + 24) % 24; // hours
  const lon = ((((ra - gmst * 15 + 180) % 360) + 360) % 360) - 180;
  return [lon, dec];
}

/** Antisolar point — centre of the night hemisphere. */
export function antisolarPoint(date: Date): [number, number] {
  const [lon, lat] = subsolarPoint(date);
  return [lon > 0 ? lon - 180 : lon + 180, -lat];
}
