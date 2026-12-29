import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "BFC Automation",
  description: "Weekly Burmese Facebook Content Automation",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
