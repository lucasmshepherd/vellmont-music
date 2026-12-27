import type { Metadata } from "next";
import { artist, single } from "../lib/catalog";
import "./globals.css";
export const metadata: Metadata = {
  title: "Vellmont Music — Naturally Alien",
  description: `Vellmont Music is an independent label for fictional artists. Discover ${artist.name} and ${single.title}.`,
  icons: { icon: "/mark-gold.svg" },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
