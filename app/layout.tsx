import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title:"Snap & Solve", description:"Turn photos into multiplayer jigsaw races."
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
