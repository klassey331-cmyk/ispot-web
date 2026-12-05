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
      { protocol: "https", hostname: "images.unsplash.com" }
    ]
  }
};

module.exports = nextConfig;
