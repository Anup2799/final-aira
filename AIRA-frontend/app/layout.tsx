// app/layout.tsx
import type { Metadata } from "next";
import "./globals.css"; 

export const metadata: Metadata = {
  title: "AI Readiness Assessment",
  description: "Discover your organization's AI maturity",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en-US" suppressHydrationWarning>
      <body className="antialiased dark:bg-black">
        {children}
      </body>
    </html>
  );
}