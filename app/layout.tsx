import type { Metadata } from "next";
import "./globals.css";
import { TewDataProvider } from "@/lib/tew-data";

export const metadata: Metadata = {
  title: "TEW IX Helper",
  description: "TEW IX Helper / Tracker",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <TewDataProvider>{children}</TewDataProvider>
      </body>
    </html>
  );
}