import { NextRequest, NextResponse } from "next/server";
import { getJourney } from "@/lib/tfl";

export async function GET(req: NextRequest) {
  const fromLat = parseFloat(req.nextUrl.searchParams.get("fromLat") ?? "");
  const fromLng = parseFloat(req.nextUrl.searchParams.get("fromLng") ?? "");
  const toLat = parseFloat(req.nextUrl.searchParams.get("toLat") ?? "");
  const toLng = parseFloat(req.nextUrl.searchParams.get("toLng") ?? "");

  if ([fromLat, fromLng, toLat, toLng].some(isNaN)) {
    return NextResponse.json(
      { error: "Missing or invalid coordinates" },
      { status: 400 }
    );
  }

  try {
    const result = await getJourney(
      { lat: fromLat, lng: fromLng },
      { lat: toLat, lng: toLng }
    );
    if (!result) {
      return NextResponse.json(
        { error: "No journey found" },
        { status: 404 }
      );
    }
    return NextResponse.json(result);
  } catch (e) {
    console.error("Journey error:", e);
    return NextResponse.json(
      { error: "TfL API error" },
      { status: 502 }
    );
  }
}
