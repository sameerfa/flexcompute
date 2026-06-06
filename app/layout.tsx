import "./globals.css";
import Link from "next/link";
import Image from "next/image";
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
          <Link className="brand" href="/" aria-label="Flex Compute home">
            <Image
              src="/flexcompute-logo.png"
              alt="Flex Compute"
              width={248}
              height={165}
              className="brandLogo"
              priority
            />
          </Link>
          <nav>
            <a href="/#waitlist">Join Waitlist</a>
          </nav>
        </header>
        <main className="container">{children}</main>
      </body>
    </html>
  );
}
