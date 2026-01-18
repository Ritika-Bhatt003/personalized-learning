/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    domains: [
      'firebasestorage.googleapis.com', // existing domain
      'placehold.co',                    // add this for placeholder images
    ],
  },
};

export default nextConfig;
