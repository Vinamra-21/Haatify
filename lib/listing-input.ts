import { catByName, COUNTRY } from "./data";

export type ListingInput = {
  type: "PRODUCT" | "SERVICE";
  name: string;
  detail: string;
  category: string;
  subcategory: string;
  country: typeof COUNTRY;
  state: string;
  city: string;
  area: string;
  latitude: number | null;
  longitude: number | null;
  price: number;
};

export function parseListingInput(form: FormData):
  | { ok: true; value: ListingInput }
  | { ok: false; error: string } {
  const s = (key: string) => String(form.get(key) || "").trim();
  const typeValue = s("type");
  const name = s("name");
  const detail = s("detail");
  const category = s("category");
  const subcategory = s("subcategory");
  const state = s("state");
  const city = s("city");
  const area = s("area");
  const price = parseInt(s("price"));
  const latitudeValue = s("latitude");
  const longitudeValue = s("longitude");

  if (typeValue !== "PRODUCT" && typeValue !== "SERVICE") return { ok: false, error: "Choose product or service" };
  if (name.length < 3 || name.length > 100) return { ok: false, error: "Name must be 3 to 100 characters" };
  if (detail.length < 10 || detail.length > 3000) return { ok: false, error: "Details must be 10 to 3000 characters" };
  if (!catByName(category)?.subs.includes(subcategory)) return { ok: false, error: "Choose a valid category and subcategory" };
  if (!state || !city || !area || state.length > 100 || city.length > 100 || area.length > 100)
    return { ok: false, error: "Enter a valid state, city and area" };
  if (Boolean(latitudeValue) !== Boolean(longitudeValue))
    return { ok: false, error: "Choose a valid map location" };

  const latitude = latitudeValue ? Number(latitudeValue) : null;
  const longitude = longitudeValue ? Number(longitudeValue) : null;
  if (
    (latitude !== null && (!Number.isFinite(latitude) || latitude < 6 || latitude > 38)) ||
    (longitude !== null && (!Number.isFinite(longitude) || longitude < 68 || longitude > 98))
  ) return { ok: false, error: "Choose a map location in India" };
  if (isNaN(price) || price < 0 || price > 1_000_000_000)
    return { ok: false, error: "Enter a valid price (0 or more)" };

  return {
    ok: true,
    value: {
      type: typeValue,
      name,
      detail,
      category,
      subcategory,
      country: COUNTRY,
      state,
      city,
      area,
      latitude,
      longitude,
      price,
    },
  };
}
