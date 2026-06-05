"use client";

import { Coffee, ExternalLink } from "lucide-react";
import { Cafe } from "@/lib/types";

export default function CafeList({ cafes }: { cafes: Cafe[] }) {
  if (cafes.length === 0) {
    return (
      <p className="text-xs text-stone-400 italic">
        No named cafes found nearby.
      </p>
    );
  }

  return (
    <ul className="space-y-1.5">
      {cafes.slice(0, 6).map((cafe, i) => (
        <li key={i}>
          <a
            href={cafe.mapUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-start gap-2 text-sm text-stone-700 hover:text-amber-700 transition-colors"
          >
            <Coffee className="h-3.5 w-3.5 mt-0.5 shrink-0 text-amber-600" />
            <span className="flex-1">
              <span className="font-medium">{cafe.name}</span>
              {cafe.address && (
                <span className="text-stone-400 ml-1">— {cafe.address}</span>
              )}
            </span>
            <ExternalLink className="h-3 w-3 mt-1 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity" />
          </a>
        </li>
      ))}
      {cafes.length > 6 && (
        <li className="text-xs text-stone-400">
          + {cafes.length - 6} more nearby
        </li>
      )}
    </ul>
  );
}
