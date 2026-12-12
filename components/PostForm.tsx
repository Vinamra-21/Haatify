"use client";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { CATEGORIES, COUNTRY, LOCATIONS } from "@/lib/data";

export default function PostForm() {
  const router = useRouter();
  const [cat, setCat] = useState("");
  const [state, setState] = useState("");
  const [city, setCity] = useState("");
  const [previews, setPreviews] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const subs = useMemo(() => CATEGORIES.find((c) => c.name === cat)?.subs ?? [], [cat]);
  const cities = state ? Object.keys(LOCATIONS[state]) : [];
  const areas = state && city ? LOCATIONS[state][city] : [];

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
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
        <div className="field"><label htmlFor="state">State</label>
          <select id="state" name="state" value={state} onChange={(e) => { setState(e.target.value); setCity(""); }} required>
            <option value="">Select state</option>
            {Object.keys(LOCATIONS).map((s) => <option key={s}>{s}</option>)}
          </select></div>
      </div>
      <div className="row2">
        <div className="field"><label htmlFor="city">City</label>
          <select id="city" name="city" value={city} onChange={(e) => setCity(e.target.value)} disabled={!state} required>
            <option value="">Select city</option>
            {cities.map((c) => <option key={c}>{c}</option>)}
          </select></div>
        <div className="field"><label htmlFor="area">Area</label>
          <select id="area" name="area" disabled={!city} required>
            <option value="">Select area</option>
            {areas.map((a) => <option key={a}>{a}</option>)}
          </select></div>
      </div>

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
