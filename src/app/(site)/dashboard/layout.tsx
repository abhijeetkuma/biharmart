import type { Metadata } from "next";

// The dashboard is behind login and holds no content search engines should index.
// robots.ts also Disallows /dashboard/; this is defense-in-depth.
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return children;
}
