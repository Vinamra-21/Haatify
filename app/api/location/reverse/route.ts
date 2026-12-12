import { NextResponse } from "next/server";

type NominatimResult = {
  address?: {
    country?: string;
    state?: string;
    region?: string;
    province?: string;
    city?: string;
    town?: string;
    village?: string;
    municipality?: string;
    county?: string;
    suburb?: string;
    neighbourhood?: string;
    quarter?: string;
    hamlet?: string;
    locality?: string;
    residential?: string;
    road?: string;
  };
};

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const latitude = Number(searchParams.get("lat"));
  const longitude = Number(searchParams.get("lon"));
  if (
    !Number.isFinite(latitude) ||
    !Number.isFinite(longitude) ||
    latitude < 6 ||
    latitude > 38 ||
    longitude < 68 ||
    longitude > 98
  ) {
    return NextResponse.json({ error: "Choose a location in India." }, { status: 400 });
  }

  const url = new URL("https://nominatim.openstreetmap.org/reverse");
  url.searchParams.set("format", "jsonv2");
  url.searchParams.set("lat", String(latitude));
  url.searchParams.set("lon", String(longitude));
  url.searchParams.set("addressdetails", "1");
  if (process.env.NOMINATIM_EMAIL) url.searchParams.set("email", process.env.NOMINATIM_EMAIL);

  let response: Response;
  try {
    response = await fetch(url, {
      headers: { "User-Agent": "Haatify/1.0", "Accept-Language": "en" },
      next: { revalidate: 86_400 },
      signal: AbortSignal.timeout(8_000),
    });
  } catch {
    return NextResponse.json({ error: "Address lookup is unavailable. Enter your location manually." }, { status: 502 });
  }
  if (!response.ok) {
    return NextResponse.json({ error: "Address lookup is unavailable. Enter your location manually." }, { status: 502 });
  }

  const result = await response.json() as NominatimResult;
  const address = result.address;
  if (address?.country?.toLowerCase() !== "india") {
    return NextResponse.json({ error: "Choose a location in India." }, { status: 400 });
  }

  const state = address.state || address.region || address.province || "";
  const city = address.city || address.town || address.village || address.municipality || address.county || "";
  const area = address.neighbourhood || address.suburb || address.quarter || address.hamlet || address.locality || address.residential || address.road || city;
  if (!state || !city) {
    return NextResponse.json({ error: "Could not identify the state and city. Enter your location manually." }, { status: 422 });
  }

  return NextResponse.json({ state, city, area });
}
