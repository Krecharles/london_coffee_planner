import { CandidateArea, LatLng } from "./types";

const LONDON_HUBS: CandidateArea[] = [
  { name: "King's Cross", lat: 51.5308, lng: -0.1238 },
  { name: "Bank", lat: 51.5133, lng: -0.0886 },
  { name: "London Bridge", lat: 51.5055, lng: -0.0861 },
  { name: "Oxford Circus", lat: 51.515, lng: -0.1415 },
  { name: "Waterloo", lat: 51.5031, lng: -0.1132 },
  { name: "Angel", lat: 51.5322, lng: -0.1058 },
  { name: "Shoreditch High Street", lat: 51.5234, lng: -0.0756 },
  { name: "Clapham Junction", lat: 51.4636, lng: -0.1703 },
  { name: "Stratford", lat: 51.5416, lng: -0.0033 },
  { name: "Hammersmith", lat: 51.4924, lng: -0.2226 },
  { name: "Camden Town", lat: 51.5392, lng: -0.1426 },
  { name: "Brixton", lat: 51.4613, lng: -0.1145 },
  { name: "Victoria", lat: 51.4965, lng: -0.1447 },
  { name: "Paddington", lat: 51.5154, lng: -0.1755 },
  { name: "Farringdon", lat: 51.5203, lng: -0.1053 },
  { name: "Tottenham Court Road", lat: 51.5165, lng: -0.131 },
  { name: "Old Street", lat: 51.5263, lng: -0.0873 },
  { name: "Bermondsey", lat: 51.4979, lng: -0.0637 },
  { name: "Canary Wharf", lat: 51.5054, lng: -0.0235 },
  { name: "Greenwich", lat: 51.4769, lng: -0.0103 },
];

function midpoint(a: LatLng, b: LatLng): LatLng {
  return {
    lat: (a.lat + b.lat) / 2,
    lng: (a.lng + b.lng) / 2,
  };
}

function haversineKm(a: LatLng, b: LatLng): number {
  const R = 6371;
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

export function getCandidates(a: LatLng, b: LatLng): CandidateArea[] {
  const mid = midpoint(a, b);
  const candidates = [...LONDON_HUBS];

  // Add the midpoint itself as a candidate if it's in London roughly
  if (mid.lat > 51.3 && mid.lat < 51.7 && mid.lng > -0.6 && mid.lng < 0.4) {
    // Check it's not too close to an existing hub
    const tooClose = candidates.some(
      (c) => haversineKm(mid, { lat: c.lat, lng: c.lng }) < 0.3
    );
    if (!tooClose) {
      candidates.push({ name: "Midpoint Area", lat: mid.lat, lng: mid.lng });
    }
  }

  // Sort by distance to the midpoint to prioritize central-to-both areas
  candidates.sort(
    (x, y) =>
      haversineKm(mid, { lat: x.lat, lng: x.lng }) -
      haversineKm(mid, { lat: y.lat, lng: y.lng })
  );

  // Take the closest 12 hubs to keep API calls manageable
  return candidates.slice(0, 12);
}
