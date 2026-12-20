import type { Metadata } from "next";
import { AdminShell } from "./AdminShell";

// The dashboard is private: kept out of search engines and out of the sitemap.
export const metadata: Metadata = {
  title: { default: "Dashboard", template: "%s | AKSD dashboard" },
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <AdminShell>{children}</AdminShell>;
}
