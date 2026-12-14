/** @type {import('next').NextConfig} */
const nextConfig = {
  images: { unoptimized: true },
  outputFileTracingExcludes: {
    '*': [
      'node_modules/@img/**',
      'node_modules/sharp/**',
      'node_modules/@swc/core-linux-x64-gnu',
      'node_modules/@swc/core-linux-x64-musl',
      'node_modules/@esbuild/**',
      'node_modules/eslint/**',
      'node_modules/typescript/**',
      'node_modules/@types/**',
    ],
  },
  turbopack: {
    root: __dirname,
  },
};

module.exports = nextConfig;
