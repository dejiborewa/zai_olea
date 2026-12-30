import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The order email is read from disk when a payment is confirmed
  outputFileTracingIncludes: {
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
