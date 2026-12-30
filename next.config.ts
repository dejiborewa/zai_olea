import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // HTML emails are read from disk by the routes that send them
  outputFileTracingIncludes: {
    "/api/auth/*": ["./emails/*.html"],
    "/api/checkout/verify": ["./emails/*.html"],
    "/api/paystack/webhook": ["./emails/*.html"],
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
      },
    ],
  },
};

export default nextConfig;
