import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // Pages of the previous site that people and search engines may still link to.
  redirects: () => [
    { source: "/about", destination: "/", permanent: true },
    { source: "/memories", destination: "/", permanent: true },
    { source: "/blogs/:slug", destination: "/blogs", permanent: true },
  ],
  images: {
    // Project pictures; only from this one ImageKit account.
    remotePatterns: [new URL("https://ik.imagekit.io/devdsfolio/**")],
  },
};

export default nextConfig;
