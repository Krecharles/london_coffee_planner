"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { MapPin, X, LocateFixed } from "lucide-react";
import { GeocodeSuggestion } from "@/lib/types";

interface Props {
  label: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
  colorAccent: string;
}

export default function LocationInput({
  label,
  placeholder,
  value,
  onChange,
  colorAccent,
}: Props) {
  const [suggestions, setSuggestions] = useState<GeocodeSuggestion[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [locating, setLocating] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);

  const handleMyLocation = useCallback(async () => {
    if (!navigator.geolocation) return;
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const res = await fetch(
            `/api/reverse-geocode?lat=${pos.coords.latitude}&lng=${pos.coords.longitude}`
          );
          if (res.ok) {
            const data = await res.json();
            onChange(data.name);
          } else {
            onChange(`${pos.coords.latitude.toFixed(5)}, ${pos.coords.longitude.toFixed(5)}`);
          }
        } catch {
          onChange(`${pos.coords.latitude.toFixed(5)}, ${pos.coords.longitude.toFixed(5)}`);
        } finally {
          setLocating(false);
          setSuggestions([]);
          setOpen(false);
        }
      },
      () => setLocating(false),
      { enableHighAccuracy: false, timeout: 10000 }
    );
  }, [onChange]);

  const fetchSuggestions = useCallback(async (q: string) => {
    if (q.length < 2) {
      setSuggestions([]);
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(
        `/api/geocode?q=${encodeURIComponent(q)}`
      );
      if (res.ok) {
        const data = await res.json();
        setSuggestions(data);
        setOpen(data.length > 0);
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, []);

  const handleChange = (val: string) => {
    onChange(val);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => fetchSuggestions(val), 400);
  };

  const handleSelect = (s: GeocodeSuggestion) => {
    onChange(s.displayName.split(",").slice(0, 2).join(","));
    setSuggestions([]);
    setOpen(false);
  };

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (
        wrapperRef.current &&
        !wrapperRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  return (
    <div ref={wrapperRef} className="relative">
      <label className="block text-sm font-medium text-stone-600 mb-1">
        {label}
      </label>
      <div className="relative">
        <MapPin
          className={`absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 ${colorAccent}`}
        />
        <input
          type="text"
          value={value}
          onChange={(e) => handleChange(e.target.value)}
          onFocus={() => suggestions.length > 0 && setOpen(true)}
          placeholder={placeholder}
          className="w-full rounded-lg border border-stone-300 bg-white py-2.5 pl-10 pr-16 text-sm placeholder:text-stone-400 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20 transition-colors"
        />
        <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
          {value && (
            <button
              type="button"
              onClick={() => {
                onChange("");
                setSuggestions([]);
              }}
              className="p-0.5 text-stone-400 hover:text-stone-600"
            >
              <X className="h-4 w-4" />
            </button>
          )}
          <button
            type="button"
            onClick={handleMyLocation}
            disabled={locating}
            title="Use my location"
            className="p-0.5 text-stone-400 hover:text-amber-600 disabled:opacity-50 transition-colors"
          >
            <LocateFixed className={`h-4 w-4 ${locating ? "animate-pulse text-amber-500" : ""}`} />
          </button>
        </div>
      </div>

      {open && suggestions.length > 0 && (
        <ul className="absolute z-20 mt-1 w-full rounded-lg border border-stone-200 bg-white shadow-lg max-h-56 overflow-y-auto">
          {suggestions.map((s, i) => (
            <li key={i}>
              <button
                type="button"
                onClick={() => handleSelect(s)}
                className="flex w-full items-start gap-2 px-3 py-2 text-left text-sm hover:bg-stone-50"
              >
                <MapPin className="h-4 w-4 mt-0.5 shrink-0 text-stone-400" />
                <span className="line-clamp-2">{s.displayName}</span>
              </button>
            </li>
          ))}
        </ul>
      )}

      {loading && (
        <div className="absolute right-10 top-[2.15rem] -translate-y-1/2">
          <div className="h-4 w-4 animate-spin rounded-full border-2 border-stone-300 border-t-amber-500" />
        </div>
      )}
    </div>
  );
}
