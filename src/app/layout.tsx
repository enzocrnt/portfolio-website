import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { cursorStyles } from "@/lib/cursor";
import "./globals.css";

const garamond = localFont({
  src: [
    { path: "./fonts/EBGaramond-400.woff2", weight: "400" },
    { path: "./fonts/EBGaramond-700.woff2", weight: "700" },
  ],
  variable: "--font-garamond",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Enzo Carnate | Portfolio",
  description:
    "Portfolio of Enzo Carnate, an Information Technology student at the University of Santo Tomas specializing in Network and Security.",
};

export const viewport: Viewport = { themeColor: "#07080c", colorScheme: "dark" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={garamond.variable}>
      <head>
        <style dangerouslySetInnerHTML={{ __html: cursorStyles }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
