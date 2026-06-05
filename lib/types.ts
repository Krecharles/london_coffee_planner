export interface LatLng {
  lat: number;
  lng: number;
}

export interface GeocodeSuggestion {
  displayName: string;
  lat: number;
  lng: number;
}

export interface Cafe {
  name: string;
  lat: number;
  lng: number;
  address?: string;
  mapUrl: string;
}

export interface JourneyLeg {
  mode: string;
  lineName?: string;
  from: string;
  to: string;
  duration: number; // minutes
}

export interface JourneyResult {
  duration: number; // total minutes
  legs: JourneyLeg[];
}

export interface CandidateArea {
  name: string;
  lat: number;
  lng: number;
}

export interface RankedResult {
  rank: number;
  area: CandidateArea;
  journeyA: JourneyResult;
  journeyB: JourneyResult;
  diff: number;
  total: number;
  score: number;
  cafes: Cafe[];
}

export interface PlanRequest {
  locationA: string;
  locationB: string;
}

export interface PlanResponse {
  results: RankedResult[];
  locationAName: string;
  locationBName: string;
}
