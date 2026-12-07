// Local distance + travel-time estimation. No external map API required.

const R = 6371; // km

export function haversineKm(a, b) {
  const toRad = (d) => (d * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const h =
    Math.sin(dLat / 2) ** 2 + Math.sin(dLng / 2) ** 2 * Math.cos(lat1) * Math.cos(lat2);
  return 2 * R * Math.asin(Math.sqrt(h));
}

// Straight-line distance under-reports real routes. 1.28 is a common urban
// detour factor — good enough for "how far is this really" without a routing API.
const DETOUR = 1.28;

export function routeKm(a, b) {
  return haversineKm(a, b) * DETOUR;
}

export function formatKm(km) {
  if (km < 1) return `${Math.round(km * 1000)} m`;
  return `${km.toFixed(1)} km`;
}

// Rough campus-area speeds (km/h)
const SPEED = { walk: 4.8, bike: 12, drive: 22 };

export function travelMinutes(km, mode = 'drive') {
  return Math.max(1, Math.round((km / SPEED[mode]) * 60));
}

export function commuteLabel(km) {
  if (km <= 1.2) return `${formatKm(km)} · ~${travelMinutes(km, 'walk')} min walk`;
  return `${formatKm(km)} · ~${travelMinutes(km, 'drive')} min drive`;
}

/**
 * Project lat/lng into 0..100 percentage space for the map.
 *
 * `aspect` is the container's width / height. Percentages are relative to
 * different pixel lengths on each axis, so the y scale is multiplied by the
 * aspect ratio. That makes one kilometre span the same number of PIXELS
 * horizontally and vertically — which is what lets the distance rings be
 * drawn as true circles instead of lying to the student.
 *
 * Returns the points plus `kmToPctX`, the percentage-of-width that equals 1 km.
 */
export function projectToBox(points, origin, padding = 12, aspect = 1) {
  if (!points.length) return { points: [], kmToPctX: 6, aspect };
  const cosLat = Math.cos((origin.lat * Math.PI) / 180);
  // degrees -> km, so the scale factor is directly interpretable
  const KM_PER_DEG = 111.32;
  const raw = points.map((p) => ({
    ...p,
    x: (p.lng - origin.lng) * cosLat * KM_PER_DEG,
    y: -(p.lat - origin.lat) * KM_PER_DEG,
  }));

  // Always centre on the origin so the campus sits mid-map.
  const reach = Math.max(
    ...raw.map((r) => Math.max(Math.abs(r.x), Math.abs(r.y) / (aspect || 1))),
    0.5
  );
  const usable = (100 - padding * 2) / 2;
  const kmToPctX = usable / reach; // % of width per km

  return {
    points: raw.map((r) => ({
      ...r,
      px: 50 + r.x * kmToPctX,
      py: 50 + r.y * kmToPctX * (aspect || 1),
    })),
    kmToPctX,
    aspect: aspect || 1,
  };
}
