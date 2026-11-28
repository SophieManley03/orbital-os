export const EARTH_RADIUS_KM = 6371;

/** Typical minimum elevation for a usable ground-station link. */
export const DEFAULT_MIN_ELEVATION_DEG = 10;

/**
 * Earth-central half-angle (degrees) of a satellite's coverage footprint:
 * the spherical cap of ground points that see the satellite at or above
 * `minElevationDeg` above the horizon.
 *
 *   λ = acos(R / (R + h) · cos ε) − ε
 *
 * With ε = 0 this is the geometric horizon (full visibility cone).
 */
export function footprintRadiusDeg(altKm: number, minElevationDeg = DEFAULT_MIN_ELEVATION_DEG): number {
  const eps = (minElevationDeg * Math.PI) / 180;
  const ratio = EARTH_RADIUS_KM / (EARTH_RADIUS_KM + Math.max(0, altKm));
  const lambda = Math.acos(ratio * Math.cos(eps)) - eps;
  return Math.max(0, (lambda * 180) / Math.PI);
}

/** Ground distance (km) from the sub-satellite point to the footprint edge. */
export function footprintRadiusKm(altKm: number, minElevationDeg = DEFAULT_MIN_ELEVATION_DEG): number {
  return (footprintRadiusDeg(altKm, minElevationDeg) * Math.PI * EARTH_RADIUS_KM) / 180;
}
