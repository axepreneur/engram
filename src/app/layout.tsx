import type { Metadata } from "next";
import "./globals.css";
import { RelMemoryProvider } from "@/components/providers/rel-memory-provider";

export const metadata: Metadata = {
  title: "Engram",
  description:
    "An AI relationship memory system for capturing meetings, structuring context, and retrieving what matters.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full">
        <RelMemoryProvider>{children}</RelMemoryProvider>
      </body>
    </html>
  );
}
