import type { Metadata } from "next";
import { Suspense } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Skoopay",
  description:
    "Skoopay helps Nigerian student bodies collect dues and levies with one link, confirm payments and give every student a verifiable receipt.",
  openGraph: {
    title: "Skoopay: student dues and levies, collected with proof",
    description: "One link per levy. Students pay by transfer, treasurers confirm, every payment gets a verifiable receipt.",
    type: "website",
    siteName: "Skoopay",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col"><Suspense fallback={null}>{children}</Suspense></body>
    </html>
  );
}
