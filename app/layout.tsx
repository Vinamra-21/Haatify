import type { Metadata } from "next";
import { Bricolage_Grotesque, Hanken_Grotesk } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";

const head = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-head", weight: ["600", "800"] });
const body = Hanken_Grotesk({ subsets: ["latin"], variable: "--font-body" });

export const metadata: Metadata = {
  title: { default: "Haat: buy, sell and hire near you", template: "%s | Haat" },
  description: "Post free ads and find products and services in your city across India.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${head.variable} ${body.variable}`}>
      <body>
        <Navbar />
        <main>{children}</main>
        <footer className="footer">
          <div className="wrap">Haat is a local marketplace. Meet in public places and never pay before you see the item.</div>
        </footer>
      </body>
    </html>
  );
}
