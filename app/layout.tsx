import "./globals.css";
import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Flex Compute",
  description: "Phase 1 prototype for flexible, energy-aware AI compute scheduling"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header className="header">
          <Link className="brand" href="/">Flex Compute</Link>
          <nav>
            <a href="/#waitlist">Join Waitlist</a>
          </nav>
        </header>
        <main className="container">{children}</main>
      </body>
    </html>
  );
}
