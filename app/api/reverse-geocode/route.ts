import { NextRequest, NextResponse } from "next/server";
import { reverseGeocode } from "@/lib/osm";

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
    const name = await reverseGeocode(lat, lng);
    if (!name) {
      return NextResponse.json(
        { error: "Could not reverse geocode" },
        { status: 404 }
      );
    }
    return NextResponse.json({ name });
  } catch (e) {
    console.error("Reverse geocode error:", e);
    return NextResponse.json(
      { error: "Reverse geocoding failed" },
      { status: 502 }
    );
  }
}
