import { GeocodeSuggestion, Cafe, LatLng } from "./types";

const NOMINATIM_BASE = "https://nominatim.openstreetmap.org";
const OVERPASS_BASE = "https://overpass-api.de/api/interpreter";
const USER_AGENT = "LondonCoffeeMeetupPlanner/1.0 (github.com/coffee-planner)";

export async function reverseGeocode(lat: number, lng: number): Promise<string | null> {
  const url = new URL(`${NOMINATIM_BASE}/reverse`);
  url.searchParams.set("lat", String(lat));
  url.searchParams.set("lon", String(lng));
  url.searchParams.set("format", "jsonv2");
  url.searchParams.set("zoom", "16");

  const res = await fetch(url.toString(), {
    headers: { "User-Agent": USER_AGENT },
    next: { revalidate: 3600 },
  });

  if (!res.ok) return null;

  const data = await res.json();
  const parts = [
    data.address?.road,
    data.address?.suburb ?? data.address?.neighbourhood ?? data.address?.hamlet,
    data.address?.postcode,
  ].filter(Boolean);

  return parts.length > 0 ? parts.join(", ") : data.display_name?.split(",").slice(0, 2).join(",") ?? null;
}

export async function geocode(query: string): Promise<GeocodeSuggestion[]> {
  const url = new URL(`${NOMINATIM_BASE}/search`);
  url.searchParams.set("q", query);
  url.searchParams.set("format", "jsonv2");
  url.searchParams.set("limit", "5");
  url.searchParams.set("countrycodes", "gb");
  url.searchParams.set("viewbox", "-0.6,51.25,0.4,51.75");
  url.searchParams.set("bounded", "0");

  const res = await fetch(url.toString(), {
    headers: { "User-Agent": USER_AGENT },
    next: { revalidate: 3600 },
  });

  if (!res.ok) throw new Error(`Nominatim error: ${res.status}`);

  const data = await res.json();
  return data.map(
    (item: { display_name: string; lat: string; lon: string }) => ({
      displayName: item.display_name,
      lat: parseFloat(item.lat),
      lng: parseFloat(item.lon),
    })
  );
}

export async function searchCafes(
  center: LatLng,
  radiusMeters: number = 500
): Promise<Cafe[]> {
  const results = await searchCafesBatch([center], radiusMeters);
  return results.get(`${center.lat},${center.lng}`) ?? [];
}

/**
 * Fetch cafes for multiple centres in a single Overpass request to avoid
 * rate-limiting (Overpass returns 429 on parallel requests).
 */
export async function searchCafesBatch(
  centres: LatLng[],
  radiusMeters: number = 400
): Promise<Map<string, Cafe[]>> {
  if (centres.length === 0) return new Map();

  // Build a union query: one (around:...) clause per centre
  const unions = centres
    .map((c) => `node["amenity"="cafe"](around:${radiusMeters},${c.lat},${c.lng});`)
    .join("\n    ");

  const query = `
    [out:json][timeout:25];
    (
    ${unions}
    );
    out body;
  `;

  const res = await fetch(OVERPASS_BASE, {
    method: "POST",
    body: `data=${encodeURIComponent(query)}`,
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      "User-Agent": USER_AGENT,
    },
  });

  if (!res.ok) throw new Error(`Overpass error: ${res.status}`);

  const data = await res.json();

  const allCafes: { cafe: Cafe; lat: number; lng: number }[] = (
    data.elements as {
      lat: number;
      lon: number;
      tags?: Record<string, string>;
    }[]
  )
    .filter((el) => el.tags?.name)
    .map((el) => ({
      cafe: {
        name: el.tags!.name!,
        lat: el.lat,
        lng: el.lon,
        address:
          [
            el.tags?.["addr:housenumber"],
            el.tags?.["addr:street"],
            el.tags?.["addr:postcode"],
          ]
            .filter(Boolean)
            .join(" ") || undefined,
        mapUrl: `https://www.google.com/maps/search/?api=1&query=${el.lat},${el.lon}`,
      },
      lat: el.lat,
      lng: el.lon,
    }));

  // Assign each cafe to the closest centre(s) within radius
  const result = new Map<string, Cafe[]>();
  for (const centre of centres) {
    const key = `${centre.lat},${centre.lng}`;
    const nearby = allCafes
      .filter((c) => haversineMetres(centre, { lat: c.lat, lng: c.lng }) <= radiusMeters)
      .map((c) => c.cafe);
    result.set(key, nearby);
  }

  return result;
}

function haversineMetres(a: LatLng, b: LatLng): number {
  const R = 6371000;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const sinLat = Math.sin(dLat / 2);
  const sinLng = Math.sin(dLng / 2);
  const h =
    sinLat * sinLat +
    Math.cos((a.lat * Math.PI) / 180) *
      Math.cos((b.lat * Math.PI) / 180) *
      sinLng * sinLng;
  return R * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}
