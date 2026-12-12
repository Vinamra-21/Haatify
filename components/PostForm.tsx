"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { CATEGORIES, COUNTRY } from "@/lib/data";
import LocationPicker, { type ListingLocation } from "./LocationPicker";
import { listingImageSrc } from "@/lib/images";

type EditableListing = {
  id: string;
  type: string;
  name: string;
  detail: string;
  category: string;
  subcategory: string;
  state: string;
  city: string;
  area: string;
  latitude: number | null;
  longitude: number | null;
  price: number;
  images: string[];
};

type NewPhoto = { file: File; preview: string };
type ExistingPhoto = { src: string; index: number };

export default function PostForm({ listing }: { listing?: EditableListing }) {
  const router = useRouter();
  const [cat, setCat] = useState(listing?.category ?? "");
  const [subcategory, setSubcategory] = useState(listing?.subcategory ?? "");
  const [type, setType] = useState<"PRODUCT" | "SERVICE">(listing?.type === "SERVICE" ? "SERVICE" : "PRODUCT");
  const [state, setState] = useState(listing?.state ?? "");
  const [city, setCity] = useState(listing?.city ?? "");
  const [area, setArea] = useState(listing?.area ?? "");
  const [coordinates, setCoordinates] = useState<{ latitude: number; longitude: number } | null>(
    listing?.latitude != null && listing.longitude != null
      ? { latitude: listing.latitude, longitude: listing.longitude }
      : null,
  );
  const [manualLocation, setManualLocation] = useState(Boolean(listing && listing.latitude === null));
  const [existingPhotos, setExistingPhotos] = useState<ExistingPhoto[]>(
    listing?.images.map((src, index) => ({ src, index })) ?? [],
  );
  const [newPhotos, setNewPhotos] = useState<NewPhoto[]>([]);
  const photoUrls = useRef<string[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => () => photoUrls.current.forEach(URL.revokeObjectURL), []);

  const subs = CATEGORIES.find((c) => c.name === cat)?.subs ?? [];
  const listingId = listing?.id;

  function applyLocation(location: ListingLocation) {
    setState(location.state);
    setCity(location.city);
    setArea(location.area);
    setCoordinates({ latitude: location.latitude, longitude: location.longitude });
  }

  function selectPhotos(files: File[]) {
    photoUrls.current.forEach(URL.revokeObjectURL);
    const selected = files.map((file) => ({ file, preview: URL.createObjectURL(file) }));
    photoUrls.current = selected.map((photo) => photo.preview);
    setNewPhotos(selected);
  }

  function removeNewPhoto(index: number) {
    const removed = newPhotos[index];
    if (!removed) return;
    URL.revokeObjectURL(removed.preview);
    photoUrls.current = photoUrls.current.filter((url) => url !== removed.preview);
    setNewPhotos(newPhotos.filter((_, photoIndex) => photoIndex !== index));
  }

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    if (!state.trim() || !city.trim() || !area.trim()) {
      setError("Choose a location on the map or enter the state, city and area manually.");
      return;
    }
    setBusy(true);
    const form = new FormData(e.currentTarget);
    newPhotos.forEach(({ file }) => form.append("images", file));
    const next = listing ? `/my-listings/${listing.id}/edit` : "/post";
    try {
      const res = await fetch(listing ? `/api/listings/${encodeURIComponent(listing.id)}` : "/api/listings", {
        method: listing ? "PATCH" : "POST",
        body: form,
      });
      const data = await res.json().catch(() => ({})) as { id?: string; error?: string };
      if (res.status === 401) {
        setBusy(false);
        router.push(`/login?next=${encodeURIComponent(next)}`);
        return;
      }
      if (!res.ok) {
        setError(data.error || "Could not save your ad. Try again.");
        window.scrollTo({ top: 0, behavior: "smooth" });
        setBusy(false);
        return;
      }
      if (!data.id) throw new Error("The server did not confirm the saved ad.");
      router.push(`/listing/${data.id}`);
      router.refresh();
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Could not save your ad. Try again.");
      setBusy(false);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  return (
    <form className="form panel" onSubmit={submit}>
      {error && <div className="err" role="alert">{error}</div>}

      <fieldset className="field" style={{ border: 0 }}>
        <legend style={{ fontSize: 13, fontWeight: 700, color: "var(--muted)", marginBottom: 6 }}>What are you listing?</legend>
        <div className="seg">
          <label><input type="radio" name="type" value="PRODUCT" checked={type === "PRODUCT"} onChange={() => setType("PRODUCT")} /> Product</label>
          <label><input type="radio" name="type" value="SERVICE" checked={type === "SERVICE"} onChange={() => setType("SERVICE")} /> Service</label>
        </div>
      </fieldset>

      <div className="field"><label htmlFor="name">Name</label><input id="name" name="name" defaultValue={listing?.name} maxLength={100} placeholder="e.g. iPhone 13, 128 GB, with box" required /></div>
      <div className="field"><label htmlFor="detail">Details</label><textarea id="detail" name="detail" defaultValue={listing?.detail} maxLength={3000} placeholder="Condition, features, what is included, how to reach you" required /></div>

      <div className="row2">
        <div className="field"><label htmlFor="category">Category</label>
          <select id="category" name="category" value={cat} onChange={(e) => { setCat(e.target.value); setSubcategory(""); }} required>
            <option value="">Select category</option>
            {CATEGORIES.map((c) => <option key={c.name}>{c.name}</option>)}
          </select></div>
        <div className="field"><label htmlFor="subcategory">Subcategory</label>
          <select id="subcategory" name="subcategory" value={subcategory} onChange={(e) => setSubcategory(e.target.value)} disabled={!cat} required>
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
        <LocationPicker
          onSelect={applyLocation}
          initialPoint={coordinates}
        />
        <input type="hidden" name="state" value={state} />
        <input type="hidden" name="city" value={city} />
        <input type="hidden" name="area" value={area} />
        <input type="hidden" name="latitude" value={coordinates?.latitude ?? ""} />
        <input type="hidden" name="longitude" value={coordinates?.longitude ?? ""} />
      </div>
      <details className="manual-location" open={manualLocation} onToggle={(e) => setManualLocation(e.currentTarget.open)}>
        <summary>Enter location manually instead</summary>
        <div className="row2">
          <div className="field"><label htmlFor="manual-state">State</label><input id="manual-state" value={state} onChange={(e) => { setState(e.target.value); setCoordinates(null); }} maxLength={100} required={manualLocation} /></div>
          <div className="field"><label htmlFor="manual-city">City</label><input id="manual-city" value={city} onChange={(e) => { setCity(e.target.value); setCoordinates(null); }} maxLength={100} required={manualLocation} /></div>
        </div>
        <div className="field"><label htmlFor="manual-area">Area</label><input id="manual-area" value={area} onChange={(e) => { setArea(e.target.value); setCoordinates(null); }} maxLength={100} required={manualLocation} /></div>
      </details>

      <div className="field"><label htmlFor="price">Price (₹, enter 0 if negotiable)</label><input id="price" name="price" type="number" min={0} defaultValue={listing?.price} inputMode="numeric" required /></div>

      <div className="field">
        <label htmlFor="images">Photos (up to 5, JPG, PNG or WebP, 5 MB each)</label>
        <input id="images" name="images" type="file" accept="image/jpeg,image/png,image/webp" multiple
          onChange={(e) => {
            const files = Array.from(e.currentTarget.files ?? []);
            e.currentTarget.value = "";
            if (files.length + existingPhotos.length > 5) {
              setError("You can keep or upload up to 5 photos total.");
              return;
            }
            setError("");
            selectPhotos(files);
          }} />
        {listing && existingPhotos.map((photo) => (
          <input key={`${photo.index}-${photo.src}`} type="hidden" name="existingImages" value={photo.src} />
        ))}
        {(existingPhotos.length > 0 || newPhotos.length > 0) && (
          <div className="previews">
            {listingId && existingPhotos.map((photo) => (
              <div className="preview-item" key={`${photo.index}-${photo.src}`}>
                <img src={listingImageSrc(listingId, photo.index, photo.src)} alt="Current listing photo" />
                <button className="btn danger sm" type="button" onClick={() => setExistingPhotos(existingPhotos.filter((item) => item !== photo))}>Remove</button>
              </div>
            ))}
            {newPhotos.map((photo, index) => (
              <div className="preview-item" key={photo.preview}>
                <img src={photo.preview} alt="Selected photo preview" />
                <button className="btn danger sm" type="button" onClick={() => removeNewPhoto(index)}>Remove</button>
              </div>
            ))}
          </div>
        )}
      </div>

      <button className="btn wide" disabled={busy}>{busy ? "Saving your ad" : listing ? "Save changes" : "Post ad"}</button>
    </form>
  );
}
