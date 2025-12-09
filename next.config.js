/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  serverExternalPackages: ['pino', 'thread-stream'],
  turbopack: {},
}

export default nextConfig
