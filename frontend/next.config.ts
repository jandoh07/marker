import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  reactCompiler: true,
  // transpilePackages: ["@marker/shared"],
  allowedDevOrigins: ["marker.test", "jandoh.marker.test"],
};

export default nextConfig;
