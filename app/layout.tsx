import type { Metadata } from "next";
import "./globals.css";
import "./accessibility.css";
import "./theme.css";
import "./features.css";
import "./lavender-quiet.css";

export const metadata: Metadata = { title: "Bingo", description: "A calm medication and caregiver companion for families" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
