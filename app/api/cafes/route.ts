import { NextRequest, NextResponse } from "next/server";
import { searchCafes } from "@/lib/osm";

export async function GET(req: NextRequest) {
  const lat = parseFloat(req.nextUrl.searchParams.get("lat") ?? "");
  const lng = parseFloat(req.nextUrl.searchParams.get("lng") ?? "");

  if (isNaN(lat) || isNaN(lng)) {
    return NextResponse.json(
      { error: "Missing or invalid coordinates" },
      { status: 400 }
    );
  }

  try {
    const cafes = await searchCafes({ lat, lng });
    return NextResponse.json(cafes);
  } catch (e) {
    console.error("Cafe search error:", e);
    return NextResponse.json(
      { error: "Cafe search failed" },
      { status: 502 }
    );
  }
}
