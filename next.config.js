/** @type {import('next').NextConfig} */
const path = require("node:path");

const nextConfig = {
  agentRules: false,
  experimental: {
    agentUpgrade: false
  },
  sassOptions: {
    includePaths: [path.join(__dirname, "node_modules", "bootstrap", "scss")]
  },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      {
        protocol: "https",
        hostname: "i.pinimg.com",
        pathname: "/736x/a8/af/49/**"
      }
    ]
  }
};

module.exports = nextConfig;
