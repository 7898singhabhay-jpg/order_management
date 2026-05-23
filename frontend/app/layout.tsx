import "../styles/globals.css";
import type { Metadata } from "next";
import TopNav from "@/components/TopNav";

export const metadata: Metadata = {
  title: "SROT | QR Ordering SaaS",
  description: "Premium multi-tenant QR ordering platform for restaurants, hotels and hospitality businesses.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-950 text-slate-100 antialiased">
        <TopNav />
        <div className="mt-6">{children}</div>
      </body>
    </html>
  );
}
