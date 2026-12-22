import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The SQL in /drizzle creates the tables on a brand new database, so it has to ship with the server.
  outputFileTracingIncludes: { "/*": ["./drizzle/**/*"] },
};

export default nextConfig;
