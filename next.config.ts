import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
  outputFileTracingRoot: path.join(__dirname),
  outputFileTracingIncludes: {
    "/search": ["./node_modules/geoip-lite/data/**"],
  },
};

export default nextConfig;
