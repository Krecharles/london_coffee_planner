import { NextRequest, NextResponse } from "next/server";
import { geocode, searchCafesBatch } from "@/lib/osm";
import { getJourney } from "@/lib/tfl";
import { getCandidates } from "@/lib/candidates";
import { scoreCandidates } from "@/lib/scoring";
import { CandidateArea, JourneyResult, RankedResult } from "@/lib/types";

const TOP_N = 6;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { locationA, locationB } = body as {
      locationA: string;
      locationB: string;
    };

    if (!locationA?.trim() || !locationB?.trim()) {
      return NextResponse.json(
        { error: "Both locations are required" },
        { status: 400 }
      );
    }

    // 1. Geocode both locations in parallel
    const [geoA, geoB] = await Promise.all([
      geocode(locationA.trim()),
      geocode(locationB.trim()),
    ]);

    if (!geoA.length || !geoB.length) {
      return NextResponse.json(
        {
          error: `Could not find ${!geoA.length ? "location A" : "location B"}. Try a London postcode or place name.`,
        },
        { status: 404 }
      );
    }

    const a = { lat: geoA[0].lat, lng: geoA[0].lng };
    const b = { lat: geoB[0].lat, lng: geoB[0].lng };

    // 2. Generate candidate areas
    const candidates: CandidateArea[] = getCandidates(a, b);

    // 3. Fetch journeys for all candidates in parallel (A->cand and B->cand)
    const journeyPairs = await Promise.all(
      candidates.map(async (cand) => {
        const [ja, jb] = await Promise.all([
          getJourney(a, { lat: cand.lat, lng: cand.lng }),
          getJourney(b, { lat: cand.lat, lng: cand.lng }),
        ]);
        return { a: ja, b: jb };
      })
    );

    // 4. Score and rank
    const scored = scoreCandidates(journeyPairs);
    const topScored = scored.slice(0, TOP_N);

    if (topScored.length === 0) {
      return NextResponse.json(
        { error: "No reachable meeting areas found. Try different locations." },
        { status: 404 }
      );
    }

    // 5. Fetch cafes for all top areas in a single Overpass request
    const topCentres = topScored.map((s) => ({
      lat: candidates[s.index].lat,
      lng: candidates[s.index].lng,
    }));

    let cafeMap: Map<string, import("@/lib/types").Cafe[]>;
    try {
      cafeMap = await searchCafesBatch(topCentres, 400);
    } catch {
      cafeMap = new Map();
    }

    // 6. Build response
    const results: RankedResult[] = topScored.map((s, i) => {
      const cand = candidates[s.index];
      const key = `${cand.lat},${cand.lng}`;
      return {
        rank: i + 1,
        area: cand,
        journeyA: journeyPairs[s.index].a as JourneyResult,
        journeyB: journeyPairs[s.index].b as JourneyResult,
        diff: s.diff,
        total: s.total,
        score: s.score,
        cafes: cafeMap.get(key) ?? [],
      };
    });

    return NextResponse.json({
      results,
      locationAName: geoA[0].displayName.split(",")[0],
      locationBName: geoB[0].displayName.split(",")[0],
    });
  } catch (e) {
    console.error("Plan error:", e);
    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}
