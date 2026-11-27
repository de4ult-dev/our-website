import type { Metadata } from "next";
import type { ReactNode } from "react";
import "@/styles/globals.css";
import "./admin.css";

export const metadata: Metadata = {
  title: "Admin · DEFAULT",
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Sora:wght@700;800&family=DM+Sans:wght@400;500;700&family=IBM+Plex+Sans+Arabic:wght@400;700&display=swap" />
      </head>
      <body className="admin">{children}</body>
    </html>
  );
}
