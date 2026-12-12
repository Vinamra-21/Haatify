"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { CATEGORIES, COUNTRY } from "@/lib/data";
import LocationPicker, { type ListingLocation } from "./LocationPicker";

export default function PostForm() {
  const router = useRouter();
  const [cat, setCat] = useState("");
  const [state, setState] = useState("");
  const [city, setCity] = useState("");
  const [area, setArea] = useState("");
  const [coordinates, setCoordinates] = useState<{ latitude: number; longitude: number } | null>(null);
  const [manualLocation, setManualLocation] = useState(false);
  const [previews, setPreviews] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const subs = CATEGORIES.find((c) => c.name === cat)?.subs ?? [];

  function applyLocation(location: ListingLocation) {
    setState(location.state);
    setCity(location.city);
    setArea(location.area);
    setCoordinates({ latitude: location.latitude, longitude: location.longitude });
  }

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    if (!state.trim() || !city.trim() || !area.trim()) {
      setError("Choose a location on the map or enter the state, city and area manually.");
      return;
    }
    setBusy(true);
    const res = await fetch("/api/listings", { method: "POST", body: new FormData(e.currentTarget) });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setBusy(false);
      if (res.status === 401) return router.push("/login?next=/post");
      setError(data.error || "Could not post your ad. Try again.");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    router.push(`/listing/${data.id}`);
    router.refresh();
  }

  return (
    <form className="form panel" onSubmit={submit}>
      {error && <div className="err" role="alert">{error}</div>}

      <fieldset className="field" style={{ border: 0 }}>
        <legend style={{ fontSize: 13, fontWeight: 700, color: "var(--muted)", marginBottom: 6 }}>What are you listing?</legend>
        <div className="seg">
          <label><input type="radio" name="type" value="PRODUCT" defaultChecked /> Product</label>
          <label><input type="radio" name="type" value="SERVICE" /> Service</label>
        </div>
      </fieldset>

      <div className="field"><label htmlFor="name">Name</label><input id="name" name="name" maxLength={100} placeholder="e.g. iPhone 13, 128 GB, with box" required /></div>
      <div className="field"><label htmlFor="detail">Details</label><textarea id="detail" name="detail" maxLength={3000} placeholder="Condition, features, what is included, how to reach you" required /></div>

      <div className="row2">
        <div className="field"><label htmlFor="category">Category</label>
          <select id="category" name="category" value={cat} onChange={(e) => setCat(e.target.value)} required>
            <option value="">Select category</option>
            {CATEGORIES.map((c) => <option key={c.name}>{c.name}</option>)}
          </select></div>
        <div className="field"><label htmlFor="subcategory">Subcategory</label>
          <select id="subcategory" name="subcategory" disabled={!cat} required>
            <option value="">Select subcategory</option>
            {subs.map((s) => <option key={s}>{s}</option>)}
          </select></div>
      </div>

      <div className="row2">
        <div className="field"><label htmlFor="country">Country</label><input id="country" value={COUNTRY} readOnly /></div>
        <div className="field"><label>Location</label><span className="location-summary">{area && city ? `${area}, ${city}${state ? `, ${state}` : ""}` : "Choose a map pin or enter location manually"}</span></div>
      </div>
      <div className="field">
        <label>Pin your location</label>
        <LocationPicker onSelect={applyLocation} />
        <input type="hidden" name="state" value={state} />
        <input type="hidden" name="city" value={city} />
        <input type="hidden" name="area" value={area} />
        <input type="hidden" name="latitude" value={coordinates?.latitude ?? ""} />
        <input type="hidden" name="longitude" value={coordinates?.longitude ?? ""} />
      </div>
      <details className="manual-location" onToggle={(e) => setManualLocation(e.currentTarget.open)}>
        <summary>Enter location manually instead</summary>
        <div className="row2">
          <div className="field"><label htmlFor="manual-state">State</label><input id="manual-state" value={state} onChange={(e) => { setState(e.target.value); setCoordinates(null); }} maxLength={100} required={manualLocation} /></div>
          <div className="field"><label htmlFor="manual-city">City</label><input id="manual-city" value={city} onChange={(e) => { setCity(e.target.value); setCoordinates(null); }} maxLength={100} required={manualLocation} /></div>
        </div>
        <div className="field"><label htmlFor="manual-area">Area</label><input id="manual-area" value={area} onChange={(e) => { setArea(e.target.value); setCoordinates(null); }} maxLength={100} required={manualLocation} /></div>
      </details>

      <div className="field"><label htmlFor="price">Price (₹, enter 0 if negotiable)</label><input id="price" name="price" type="number" min={0} inputMode="numeric" required /></div>

      <div className="field">
        <label htmlFor="images">Photos (up to 5, JPG, PNG or WebP, 5 MB each)</label>
        <input id="images" name="images" type="file" accept="image/jpeg,image/png,image/webp" multiple
          onChange={(e) => setPreviews(Array.from(e.target.files ?? []).slice(0, 5).map((f) => URL.createObjectURL(f)))} />
        {previews.length > 0 && <div className="previews">{previews.map((p) => <img key={p} src={p} alt="Selected photo preview" />)}</div>}
      </div>

      <button className="btn wide" disabled={busy}>{busy ? "Posting your ad" : "Post ad"}</button>
    </form>
  );
}
