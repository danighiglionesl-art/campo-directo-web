/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "www.minisistema.com.ar",
      },
      {
        protocol: "https",
        hostname: "minisistema.com.ar",
      },
      {
        protocol: "https",
        hostname: "**.mm.bing.net",
      },
      {
        protocol: "https",
        hostname: "www.campodirecto.ar",
      },
      {
        protocol: "https",
        hostname: "campodirecto.ar",
      },
      {
        protocol: "https",
        hostname: "**.googleusercontent.com",
      },
    ],
  },
};

export default nextConfig;
