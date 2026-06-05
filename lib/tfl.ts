import { JourneyResult, JourneyLeg, LatLng } from "./types";

const TFL_BASE = "https://api.tfl.gov.uk";

export async function getJourney(
  from: LatLng,
  to: LatLng
): Promise<JourneyResult | null> {
  const url = new URL(
    `${TFL_BASE}/Journey/JourneyResults/${from.lat},${from.lng}/to/${to.lat},${to.lng}`
  );
  url.searchParams.set("mode", "tube,bus,overground,dlr,elizabeth-line,tram,national-rail");
  url.searchParams.set("journeyPreference", "leasttime");

  const appKey = process.env.TFL_APP_KEY;
  if (appKey) {
    url.searchParams.set("app_key", appKey);
  }

  try {
    const res = await fetch(url.toString(), {
      next: { revalidate: 300 },
    });

    if (!res.ok) return null;

    const data = await res.json();
    const journey = data.journeys?.[0];
    if (!journey) return null;

    const legs: JourneyLeg[] = (journey.legs ?? []).map(
      (leg: {
        duration: number;
        mode: { id: string; name: string };
        routeOptions?: { name: string }[];
        departurePoint?: { commonName: string };
        arrivalPoint?: { commonName: string };
      }) => ({
        mode: leg.mode?.name ?? leg.mode?.id ?? "Unknown",
        lineName: leg.routeOptions?.[0]?.name || undefined,
        from: leg.departurePoint?.commonName ?? "Start",
        to: leg.arrivalPoint?.commonName ?? "End",
        duration: leg.duration ?? 0,
      })
    );

    return {
      duration: journey.duration ?? legs.reduce((s: number, l: JourneyLeg) => s + l.duration, 0),
      legs,
    };
  } catch {
    return null;
  }
}
