import type { NextConfig } from "next";

type RemotePattern = NonNullable<
  NonNullable<NextConfig["images"]>["remotePatterns"]
>[number];

function imageRemotePatterns(): RemotePattern[] {
  const patterns: RemotePattern[] = [
    {
      protocol: "http",
      hostname: "localhost",
      port: "5000",
      pathname: "/**",
    },
  ];

  const base =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";
  try {
    const u = new URL(base);
    const isLocal5000 = u.hostname === "localhost" && u.port === "5000";
    if (isLocal5000) return patterns;

    const extra: RemotePattern = {
      protocol: u.protocol === "https:" ? "https" : "http",
      hostname: u.hostname,
      pathname: "/**",
    };
    if (u.port) extra.port = u.port;
    patterns.push(extra);
  } catch {
    /* ignore */
  }

  return patterns;
}

const nextConfig: NextConfig = {
  images: {
    remotePatterns: imageRemotePatterns(),
    dangerouslyAllowLocalIP: true,
  },
};

export default nextConfig;
