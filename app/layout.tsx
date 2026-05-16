import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "School Result Management",
  description: "Role-based school result generation and management system"
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
