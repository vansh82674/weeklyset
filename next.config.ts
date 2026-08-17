import type { NextConfig } from "next";
import withSerwistInit from "@serwist/next";

const withSerwist = withSerwistInit({
  swSrc: "src/app/sw.ts",
  swDest: "public/sw.js",
  disable: process.env.NODE_ENV === "development", // We disable it in dev so it doesn't cache our hot-reloads!
});

const nextConfig: NextConfig = {
  // Your existing config options can go here if you have any
  turbopack: {}, // Silences the Next.js 16 Turbopack error caused by Serwist's webpack plugin
};

export default withSerwist(nextConfig);
