import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "OmniAgent | Web Scraper, Research, Email",
  description: "A unified agentic platform for high-performance lead generation and outreach.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
