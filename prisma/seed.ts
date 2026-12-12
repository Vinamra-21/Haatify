import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const user = await prisma.user.upsert({
    where: { email: "demo@haatify.local" },
    update: {},
    create: { name: "Demo Seller", email: "demo@haatify.local", phone: "9876543210", passwordHash: await bcrypt.hash("demo12345", 10) },
  });
  const seed = [
    ["PRODUCT", "iPhone 13, 128 GB, excellent condition", "Single owner, battery health 91%. Box and charger included.", "Mobiles", "Mobile Phones", "Delhi", "Delhi", "Dwarka", 38000],
    ["PRODUCT", "Hyundai i20 2019 petrol, 32,000 km", "Well maintained, first owner, all service records available.", "Vehicles", "Cars", "Maharashtra", "Pune", "Baner", 585000],
    ["PRODUCT", "2 BHK flat for rent, semi furnished", "Close to metro and market. Society with parking and 24x7 security.", "Properties", "Houses & Apartments for Rent", "Karnataka", "Bengaluru", "Indiranagar", 32000],
    ["SERVICE", "Home tutor for Class 9 and 10 Maths and Science", "8 years of experience. Online and home classes. First class free.", "Services", "Education & Classes", "Haryana", "Gurugram", "Sector 56", 600],
    ["PRODUCT", "Sony 55 inch 4K smart TV", "Two years old, working perfectly, wall mount included.", "Electronics & Appliances", "TVs & Audio", "Tamil Nadu", "Chennai", "Adyar", 28500],
    ["SERVICE", "AC repair and gas filling at your doorstep", "Same day visit. All brands. 30 day service warranty.", "Services", "Repair & Maintenance", "Telangana", "Hyderabad", "Madhapur", 499],
    ["PRODUCT", "Solid wood 6-seater dining table", "Sheesham wood with 6 chairs. Minor scratches, priced for quick sale.", "Furniture & Home", "Sofa & Dining", "Rajasthan", "Jaipur", "Malviya Nagar", 14500],
    ["PRODUCT", "Labrador puppy, vaccinated", "Two months old, first vaccination done, KCI papers available.", "Pets", "Dogs", "Gujarat", "Ahmedabad", "Bopal", 18000],
  ] as const;
  for (const [type, name, detail, category, subcategory, state, city, area, price] of seed) {
    await prisma.listing.create({
      data: { type, name, detail, category, subcategory, state, city, area, price, userId: user.id, images: [`https://picsum.photos/seed/${encodeURIComponent(name.slice(0, 12))}/800/600`] },
    });
  }
  console.log("Seeded demo seller (demo@haatify.local / demo12345) and 8 listings");
}

main().finally(() => prisma.$disconnect());
