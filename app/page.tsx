"use client";

import { useState } from "react";
import { Coffee, Search, AlertCircle } from "lucide-react";
import LocationInput from "@/components/LocationInput";
import ResultCard from "@/components/ResultCard";
import LoadingSkeleton from "@/components/LoadingSkeleton";
import { PlanResponse } from "@/lib/types";

export default function Home() {
  const [locationA, setLocationA] = useState("");
  const [locationB, setLocationB] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<PlanResponse | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!locationA.trim() || !locationB.trim()) return;

    setLoading(true);
    setError(null);
    setData(null);

    try {
      const res = await fetch("/api/plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ locationA, locationB }),
      });

      const json = await res.json();

      if (!res.ok) {
        setError(json.error || "Something went wrong");
        return;
      }

      setData(json as PlanResponse);
    } catch {
      setError("Network error. Please check your connection and try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col flex-1">
      {/* Hero / Header */}
      <header className="bg-gradient-to-br from-amber-50 via-orange-50 to-stone-50 border-b border-stone-200">
        <div className="mx-auto max-w-2xl px-4 py-10 sm:py-14 text-center">
          <div className="flex items-center justify-center gap-2 mb-3">
            <Coffee className="h-8 w-8 text-amber-700" />
            <h1 className="text-2xl sm:text-3xl font-bold text-stone-900 tracking-tight">
              London Coffee Meetup
            </h1>
          </div>
          <p className="text-stone-600 text-sm sm:text-base max-w-md mx-auto">
            Find the fairest coffee spot between two people. We balance TfL
            commute times and surface real cafes near the best areas.
          </p>
        </div>
      </header>

      {/* Form */}
      <main className="mx-auto w-full max-w-2xl px-4 py-8 flex-1">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <LocationInput
              label="Person A"
              placeholder="e.g. Wimbledon"
              value={locationA}
              onChange={setLocationA}
              colorAccent="text-blue-500"
            />
            <LocationInput
              label="Person B"
              placeholder="e.g. Walthamstow"
              value={locationB}
              onChange={setLocationB}
              colorAccent="text-violet-500"
            />
          </div>

          <button
            type="submit"
            disabled={loading || !locationA.trim() || !locationB.trim()}
            className="w-full flex items-center justify-center gap-2 rounded-lg bg-amber-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-amber-700 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <Search className="h-4 w-4" />
            {loading ? "Searching..." : "Find fair meeting spots"}
          </button>
        </form>

        {/* Error */}
        {error && (
          <div className="mt-6 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
            <p>{error}</p>
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="mt-8">
            <LoadingSkeleton />
          </div>
        )}

        {/* Results */}
        {data && !loading && (
          <div className="mt-8 space-y-4">
            <h2 className="text-lg font-semibold text-stone-800">
              Top meeting spots
            </h2>
            <p className="text-sm text-stone-500">
              Ranked by fairness of commute between{" "}
              <span className="font-medium text-blue-700">
                {data.locationAName}
              </span>{" "}
              and{" "}
              <span className="font-medium text-violet-700">
                {data.locationBName}
              </span>
              .
            </p>
            <div className="space-y-4">
              {data.results.map((result) => (
                <ResultCard
                  key={result.rank}
                  result={result}
                  nameA={data.locationAName}
                  nameB={data.locationBName}
                />
              ))}
            </div>
          </div>
        )}

        {/* Empty state */}
        {!data && !loading && !error && (
          <div className="mt-16 text-center text-stone-400">
            <Coffee className="h-12 w-12 mx-auto mb-3 opacity-30" />
            <p className="text-sm">
              Enter two London locations above to find the fairest coffee meeting
              spot.
            </p>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-stone-200 py-4 text-center text-xs text-stone-400">
        Powered by TfL Journey Planner &amp; OpenStreetMap &middot; No account
        needed
      </footer>
    </div>
  );
}
