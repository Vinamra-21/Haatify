"use client";

import { useState } from "react";
import { ALL_CITIES } from "@/lib/data";

type Props = {
  id: string;
  defaultValue?: string;
};

export default function BrowseLocationField({ id, defaultValue = "" }: Props) {
  const [city, setCity] = useState(defaultValue);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  function useCurrentLocation() {
    if (!navigator.geolocation) {
      setError("This browser does not support location access.");
      return;
    }

    setBusy(true);
    setError("");
    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        try {
          const response = await fetch(`/api/location/reverse?lat=${coords.latitude}&lon=${coords.longitude}`);
          const data = await response.json() as { city?: string; error?: string };
          if (!response.ok || !data.city) throw new Error(data.error || "Could not identify your city.");
          setCity(data.city);
        } catch (locationError) {
          setError(locationError instanceof Error ? locationError.message : "Could not identify your city.");
        } finally {
          setBusy(false);
        }
      },
      (locationError) => {
        setBusy(false);
        setError(locationError.code === locationError.PERMISSION_DENIED
          ? "Location permission was denied. Enter a city instead."
          : "Could not get your location. Enter a city instead.");
      },
      { enableHighAccuracy: false, timeout: 12_000 },
    );
  }

  return (
    <>
      <div className="browse-location-control">
        <input
          id={id}
          name="city"
          value={city}
          onChange={(event) => setCity(event.target.value)}
          list={`${id}-cities`}
          placeholder="All India"
          aria-label="City"
        />
        <button className="btn ghost sm" type="button" onClick={useCurrentLocation} disabled={busy}>
          {busy ? "Finding…" : "Use current location"}
        </button>
      </div>
      <datalist id={`${id}-cities`}>
        {ALL_CITIES.map((location) => <option key={location.slug} value={location.city} />)}
      </datalist>
      {error && <span className="browse-location-error" role="alert">{error}</span>}
    </>
  );
}
