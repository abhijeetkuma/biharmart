import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
  outputFileTracingRoot: path.join(__dirname),
  outputFileTracingIncludes: {
    "/search": ["./node_modules/geoip-lite/data/**"],
  },
  async redirects() {
    // The "shops" module/routes were renamed to "listings". Keep the old
    // public and admin URLs working (bookmarks, indexed search results)
    // by forwarding them to their new equivalents.
    return [
      { source: "/shops", destination: "/listings", permanent: true },
      { source: "/shops/:slug", destination: "/listings/:slug", permanent: true },
      { source: "/admin/shops", destination: "/admin/listings", permanent: true },
      { source: "/admin/shops/new", destination: "/admin/listings/new", permanent: true },
      { source: "/admin/shops/:id/edit", destination: "/admin/listings/:id/edit", permanent: true },
      { source: "/dashboard/shops/new", destination: "/dashboard/listings/new", permanent: true },
      { source: "/dashboard/shops/:id/edit", destination: "/dashboard/listings/:id/edit", permanent: true },
      { source: "/dashboard/shops/:id/enquiries", destination: "/dashboard/listings/:id/enquiries", permanent: true },
      { source: "/dashboard/shops/:id/reviews", destination: "/dashboard/listings/:id/reviews", permanent: true },
    ];
  },
};

export default nextConfig;
