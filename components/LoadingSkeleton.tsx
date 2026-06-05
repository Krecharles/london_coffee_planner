"use client";

import { Coffee, Loader2 } from "lucide-react";

export default function LoadingSkeleton() {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-center gap-2 text-amber-700 animate-pulse">
        <Coffee className="h-5 w-5" />
        <span className="text-sm font-medium">
          Finding the fairest meeting spots...
        </span>
        <Loader2 className="h-4 w-4 animate-spin" />
      </div>
      <p className="text-xs text-center text-stone-400">
        Checking commute times via TfL and searching for cafes. This may take
        15-30 seconds.
      </p>
      {[1, 2, 3].map((i) => (
        <div
          key={i}
          className="rounded-xl border border-stone-200 bg-white p-4 animate-pulse"
        >
          <div className="flex items-start gap-3">
            <div className="h-8 w-8 rounded-full bg-stone-200" />
            <div className="flex-1 space-y-3">
              <div className="h-5 w-40 rounded bg-stone-200" />
              <div className="grid grid-cols-2 gap-3">
                <div className="h-20 rounded-lg bg-stone-100" />
                <div className="h-20 rounded-lg bg-stone-100" />
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
