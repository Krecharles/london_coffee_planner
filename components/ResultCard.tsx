"use client";

import { useState } from "react";
import {
  Clock,
  ChevronDown,
  ChevronUp,
  MapPin,
  Train,
  Bus,
  Footprints,
} from "lucide-react";
import { RankedResult, JourneyLeg } from "@/lib/types";
import FairnessBadge from "./FairnessBadge";
import CafeList from "./CafeList";

function modeIcon(mode: string) {
  const m = mode.toLowerCase();
  if (m.includes("bus")) return <Bus className="h-3.5 w-3.5" />;
  if (m.includes("walk") || m.includes("foot"))
    return <Footprints className="h-3.5 w-3.5" />;
  return <Train className="h-3.5 w-3.5" />;
}

function LegSummary({ legs }: { legs: JourneyLeg[] }) {
  return (
    <div className="flex flex-wrap items-center gap-1 text-xs text-stone-500">
      {legs.map((leg, i) => (
        <span key={i} className="inline-flex items-center gap-0.5">
          {i > 0 && <span className="mx-0.5 text-stone-300">&rarr;</span>}
          {modeIcon(leg.mode)}
          <span>{leg.lineName || leg.mode}</span>
        </span>
      ))}
    </div>
  );
}

interface Props {
  result: RankedResult;
  nameA: string;
  nameB: string;
}

export default function ResultCard({ result, nameA, nameB }: Props) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="rounded-xl border border-stone-200 bg-white shadow-sm hover:shadow-md transition-shadow">
      {/* Header */}
      <div className="flex items-start gap-3 p-4">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-amber-100 text-amber-700 font-bold text-sm">
          {result.rank}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="font-semibold text-stone-900 flex items-center gap-1.5">
              <MapPin className="h-4 w-4 text-amber-600" />
              {result.area.name}
            </h3>
            <FairnessBadge diff={result.diff} />
          </div>

          {/* Commute times */}
          <div className="mt-2 grid grid-cols-2 gap-3">
            <div className="rounded-lg bg-blue-50 px-3 py-2">
              <p className="text-xs text-blue-600 font-medium truncate">
                {nameA}
              </p>
              <p className="flex items-center gap-1 text-lg font-bold text-blue-900">
                <Clock className="h-4 w-4" />
                {result.journeyA.duration} min
              </p>
              <LegSummary legs={result.journeyA.legs} />
            </div>
            <div className="rounded-lg bg-violet-50 px-3 py-2">
              <p className="text-xs text-violet-600 font-medium truncate">
                {nameB}
              </p>
              <p className="flex items-center gap-1 text-lg font-bold text-violet-900">
                <Clock className="h-4 w-4" />
                {result.journeyB.duration} min
              </p>
              <LegSummary legs={result.journeyB.legs} />
            </div>
          </div>
        </div>
      </div>

      {/* Expand toggle */}
      <button
        onClick={() => setExpanded(!expanded)}
        className="flex w-full items-center justify-center gap-1 border-t border-stone-100 py-2 text-xs text-stone-500 hover:bg-stone-50 transition-colors"
      >
        {expanded ? (
          <>
            Hide details <ChevronUp className="h-3.5 w-3.5" />
          </>
        ) : (
          <>
            Journey details & cafes <ChevronDown className="h-3.5 w-3.5" />
          </>
        )}
      </button>

      {/* Expanded detail */}
      {expanded && (
        <div className="border-t border-stone-100 p-4 space-y-4">
          {/* Journey legs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <JourneyDetail
              label={nameA}
              legs={result.journeyA.legs}
              color="blue"
            />
            <JourneyDetail
              label={nameB}
              legs={result.journeyB.legs}
              color="violet"
            />
          </div>

          {/* Cafes */}
          <div>
            <h4 className="text-sm font-medium text-stone-700 mb-2">
              Nearby cafes
            </h4>
            <CafeList cafes={result.cafes} />
          </div>
        </div>
      )}
    </div>
  );
}

function JourneyDetail({
  label,
  legs,
  color,
}: {
  label: string;
  legs: JourneyLeg[];
  color: string;
}) {
  const borderColor =
    color === "blue" ? "border-blue-200" : "border-violet-200";
  const textColor =
    color === "blue" ? "text-blue-700" : "text-violet-700";

  return (
    <div>
      <p className={`text-xs font-medium ${textColor} mb-1`}>{label}</p>
      <ol className={`space-y-1 border-l-2 ${borderColor} pl-3`}>
        {legs.map((leg, i) => (
          <li key={i} className="text-xs text-stone-600">
            <span className="inline-flex items-center gap-1 font-medium text-stone-800">
              {modeIcon(leg.mode)}
              {leg.lineName || leg.mode}
            </span>
            <span className="text-stone-400 mx-1">&middot;</span>
            {leg.from} &rarr; {leg.to}
            <span className="text-stone-400 ml-1">({leg.duration} min)</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
