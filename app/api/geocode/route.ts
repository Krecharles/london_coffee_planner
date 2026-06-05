import { NextRequest, NextResponse } from "next/server";
import { geocode } from "@/lib/osm";

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get("q");
  if (!q || q.trim().length < 2) {
    return NextResponse.json([]);
  }

  try {
    const results = await geocode(q.trim());
    return NextResponse.json(results);
  } catch (e) {
    console.error("Geocode error:", e);
    return NextResponse.json(
      { error: "Geocoding failed" },
      { status: 502 }
    );
  }
}
