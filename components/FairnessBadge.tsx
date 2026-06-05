"use client";

import { Scale } from "lucide-react";
import { fairnessLabel } from "@/lib/scoring";

const colorMap: Record<string, string> = {
  emerald: "bg-emerald-100 text-emerald-800 border-emerald-200",
  green: "bg-green-100 text-green-800 border-green-200",
  yellow: "bg-yellow-100 text-yellow-800 border-yellow-200",
  orange: "bg-orange-100 text-orange-800 border-orange-200",
  red: "bg-red-100 text-red-800 border-red-200",
};

export default function FairnessBadge({ diff }: { diff: number }) {
  const { label, color } = fairnessLabel(diff);
  const cls = colorMap[color] ?? colorMap.green;

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium ${cls}`}
    >
      <Scale className="h-3 w-3" />
      {label} ({diff} min diff)
    </span>
  );
}
