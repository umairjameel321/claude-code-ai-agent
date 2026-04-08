import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Explicitly set the root for Turbopack to avoid scanning parent directories
  outputFileTracingRoot: process.cwd(),
};

export default nextConfig;
