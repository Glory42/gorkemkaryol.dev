import { places, type Place } from "@/features/site-map/site-map";

function distance(a: string, b: string): number {
  const row = Array.from({ length: b.length + 1 }, (_, index) => index);
  for (let i = 1; i <= a.length; i += 1) {
    let previous = row[0];
    row[0] = i;
    for (let j = 1; j <= b.length; j += 1) {
      const current = row[j];
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, previous + (a[i - 1] === b[j - 1] ? 0 : 1));
      previous = current;
    }
  }
  return row[b.length];
}

export function suggestPlace(pathname: string): Place | null {
  const normalized = pathname.replace(/\/+$/, "").toLowerCase() || "/";
  let best: { place: Place; distance: number } | null = null;

  for (const place of places) {
    const target = place.href.toLowerCase();
    if (target === normalized) continue;
    const limit = Math.max(1, Math.floor(target.length * 0.3));
    const score = distance(normalized, target);
    if (score > limit) continue;
    if (
      !best ||
      score < best.distance ||
      (score === best.distance && target.length < best.place.href.length)
    ) {
      best = { place, distance: score };
    }
  }

  return best?.place ?? null;
}
