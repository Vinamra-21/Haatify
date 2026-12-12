export const slugify = (s: string) =>
  s.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export const CATEGORIES: { name: string; icon: string; subs: string[] }[] = [
  { name: "Vehicles", icon: "🚗", subs: ["Cars", "Bikes & Scooters", "Commercial Vehicles", "Bicycles", "Spare Parts"] },
  { name: "Properties", icon: "🏠", subs: ["Houses & Apartments for Sale", "Houses & Apartments for Rent", "Land & Plots", "Shops & Offices", "PG & Guest Houses"] },
  { name: "Mobiles", icon: "📱", subs: ["Mobile Phones", "Tablets", "Accessories"] },
  { name: "Electronics & Appliances", icon: "💻", subs: ["Laptops & Computers", "TVs & Audio", "Cameras", "ACs & Coolers", "Kitchen Appliances", "Fridges & Washing Machines"] },
  { name: "Furniture & Home", icon: "🛋️", subs: ["Sofa & Dining", "Beds & Wardrobes", "Home Decor", "Kitchenware"] },
  { name: "Fashion", icon: "👗", subs: ["Men", "Women", "Kids", "Watches & Jewellery"] },
  { name: "Books, Sports & Hobbies", icon: "📚", subs: ["Books", "Gym & Fitness", "Musical Instruments", "Sports Equipment"] },
  { name: "Pets", icon: "🐕", subs: ["Dogs", "Cats", "Birds & Fish", "Pet Food & Accessories"] },
  { name: "Jobs", icon: "💼", subs: ["Full Time", "Part Time", "Work From Home", "Internships"] },
  { name: "Services", icon: "🛠️", subs: ["Education & Classes", "Repair & Maintenance", "Cleaning & Pest Control", "Events & Catering", "Health & Beauty", "Packers & Movers", "Legal & Finance"] },
];

export const catBySlug = (slug: string) => CATEGORIES.find((c) => slugify(c.name) === slug);
export const catByName = (name: string) => CATEGORIES.find((c) => c.name === name);

// Country > State > City > Areas. Sample data: extend freely.
export const COUNTRY = "India";
export const LOCATIONS: Record<string, Record<string, string[]>> = {
  Delhi: { Delhi: ["Connaught Place", "Dwarka", "Rohini", "Saket", "Lajpat Nagar", "Karol Bagh"] },
  Maharashtra: {
    Mumbai: ["Andheri", "Bandra", "Powai", "Borivali", "Dadar"],
    Pune: ["Kothrud", "Hinjewadi", "Baner", "Viman Nagar", "Hadapsar"],
  },
  Karnataka: {
    Bengaluru: ["Indiranagar", "Koramangala", "Whitefield", "HSR Layout", "Jayanagar"],
    Mysuru: ["Vijayanagar", "Kuvempunagar", "Hebbal"],
  },
  "Tamil Nadu": {
    Chennai: ["T. Nagar", "Adyar", "Velachery", "Anna Nagar"],
    Coimbatore: ["RS Puram", "Gandhipuram", "Peelamedu"],
  },
  Telangana: { Hyderabad: ["Gachibowli", "Madhapur", "Banjara Hills", "Kukatpally", "Secunderabad"] },
  "West Bengal": { Kolkata: ["Salt Lake", "Park Street", "Howrah", "New Town", "Behala"] },
  Gujarat: {
    Ahmedabad: ["Navrangpura", "Satellite", "Maninagar", "Bopal"],
    Surat: ["Adajan", "Vesu", "Varachha"],
  },
  Rajasthan: { Jaipur: ["Malviya Nagar", "Vaishali Nagar", "Mansarovar", "C-Scheme"] },
  "Uttar Pradesh": {
    Lucknow: ["Gomti Nagar", "Hazratganj", "Aliganj"],
    Noida: ["Sector 18", "Sector 62", "Sector 137"],
  },
  Haryana: {
    Gurugram: ["DLF Phase 1", "Sohna Road", "Sector 56", "Golf Course Road"],
    Faridabad: ["Sector 15", "NIT", "Ballabgarh"],
    Karnal: ["Model Town", "Sector 13", "Sector 8"],
    Kaithal: ["Civil Lines", "Subhash Nagar", "Ambala Road"],
  },
  Chandigarh: { Chandigarh: ["Sector 17", "Sector 22", "Manimajra", "Sector 35"] },
};

export const ALL_CITIES = Object.entries(LOCATIONS).flatMap(([state, cities]) =>
  Object.keys(cities).map((city) => ({ city, state, slug: slugify(city) }))
);
export const cityBySlug = (slug: string) => ALL_CITIES.find((c) => c.slug === slug);

export const formatPrice = (n: number) =>
  n === 0 ? "Free / Negotiable" : new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);

export function timeAgo(d: Date) {
  const s = Math.floor((Date.now() - new Date(d).getTime()) / 1000);
  if (s < 3600) return `${Math.max(1, Math.floor(s / 60))} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} hr ago`;
  if (s < 86400 * 30) return `${Math.floor(s / 86400)} days ago`;
  return new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}
