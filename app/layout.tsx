import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "Vellmont Music — Naturally Alien",
  description:
    "Vellmont Music is an independent label for fictional artists. Discover Dead Herd and Dead Till the Drop.",
  icons: { icon: "/mark-gold.svg" },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
