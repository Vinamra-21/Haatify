import type { Metadata } from "next";
import { Bricolage_Grotesque, Hanken_Grotesk } from "next/font/google";
import "leaflet/dist/leaflet.css";
import "./globals.css";
import Navbar from "@/components/Navbar";

const head = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-head", weight: ["600", "800"] });
const body = Hanken_Grotesk({ subsets: ["latin"], variable: "--font-body" });
const themeInitScript = `(() => {
  try {
    const saved = localStorage.getItem("haatify-theme");
    const preferred = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    document.documentElement.dataset.theme = saved === "dark" || saved === "light" ? saved : preferred;
  } catch {
    document.documentElement.dataset.theme = "light";
  }
})();`;

export const metadata: Metadata = {
  title: { default: "Haatify: buy, sell and hire near you", template: "%s | Haatify" },
  description: "Post free ads and find products and services in your city across India.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${head.variable} ${body.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body>
        <Navbar />
        <main>{children}</main>
        <footer className="footer">
          <div className="wrap">
            <p>Haatify is a local marketplace. Meet in public places and never pay before you see the item.</p>
            <p className="copyright">&copy; {new Date().getFullYear()} Haatify. All rights reserved.</p>
          </div>
        </footer>
      </body>
    </html>
  );
}
