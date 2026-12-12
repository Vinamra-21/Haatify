"use client";

import dynamic from "next/dynamic";
import { useRef, useState } from "react";
import type { MapPoint } from "./LocationMapCanvas";

const LocationMapCanvas = dynamic(() => import("./LocationMapCanvas"), {
  ssr: false,
  loading: () => <div className="location-map-loading">Loading map…</div>,
});

export type ListingLocation = MapPoint & { state: string; city: string; area: string };

export default function LocationPicker({
  onSelect,
  initialPoint = null,
}: {
  onSelect: (location: ListingLocation) => void;
  initialPoint?: MapPoint | null;
}) {
  const [point, setPoint] = useState<MapPoint | null>(initialPoint);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const lastLookup = useRef(0);

  async function lookupAddress(latitude: number, longitude: number) {
    if (busy) return;
    setPoint({ latitude, longitude });
    setBusy(true);
    setError("");

    try {
      const wait = Math.max(0, 1_100 - (Date.now() - lastLookup.current));
      if (wait) await new Promise((resolve) => setTimeout(resolve, wait));
      lastLookup.current = Date.now();
      const response = await fetch(`/api/location/reverse?lat=${latitude}&lon=${longitude}`);
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || "Could not look up this address.");

      onSelect({
        latitude: Number(latitude.toFixed(2)),
        longitude: Number(longitude.toFixed(2)),
        state: data.state,
        city: data.city,
        area: data.area,
      });
    } catch (lookupError) {
      setError(lookupError instanceof Error ? lookupError.message : "Could not look up this address.");
    } finally {
      setBusy(false);
    }
  }

  function useCurrentLocation() {
    if (!navigator.geolocation) {
      setError("This browser does not support location access. Choose a point on the map or enter the location manually.");
      return;
    }
    setBusy(true);
    setError("");
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setBusy(false);
        void lookupAddress(coords.latitude, coords.longitude);
      },
      (locationError) => {
        setBusy(false);
        setError(locationError.code === locationError.PERMISSION_DENIED
          ? "Location permission was denied. Choose a point on the map or enter the location manually."
          : "Could not get your location. Choose a point on the map or enter it manually.");
      },
      { enableHighAccuracy: false, timeout: 12_000 },
    );
  }

  return (
    <div className="location-picker">
      <button className="btn ghost" type="button" onClick={useCurrentLocation} disabled={busy}>
        {busy ? "Finding location…" : "Use my current location"}
      </button>
      <p className="meta location-help">
        Or click the map to place a pin. Location access is only requested when you press the button. The saved map pin is approximate (rounded to about 1 km) for privacy. Address lookup is provided by OpenStreetMap.
      </p>
      <LocationMapCanvas point={point} onPick={(latitude, longitude) => void lookupAddress(latitude, longitude)} />
      {busy && <p className="meta" role="status">Looking up the selected location…</p>}
      {error && <p className="err" role="alert">{error}</p>}
    </div>
  );
}
