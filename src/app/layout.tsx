import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "EKY BAROON — Personal Branding Platform",
  description:
    "Platform personal branding Rezky Aditya (Eky Baroon). Konten masih dalam tahap penyusunan.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id">
      <body className="min-h-dvh bg-canvas font-sans text-ink antialiased">
        {children}
      </body>
    </html>
  );
}
