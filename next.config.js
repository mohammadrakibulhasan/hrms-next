/** @type {import('next').NextConfig} */
const nextConfig = {
    images: {
        unoptimized: true,
        remotePatterns: [
            {
                protocol: 'http',
                hostname: 'test.localhost',
                port: '81',
                pathname: '/storage/**',
            },
            {
                protocol: 'https',
                hostname: 'test.localhost',
                port: '81',
                pathname: '/storage/**',
            },
            {
                protocol: 'http',
                hostname: 'localhost',
                port: '81',
                pathname: '/storage/**',
            },
            {
                protocol: 'https',
                hostname: 'localhost',
                port: '81',
                pathname: '/storage/**',
            }
        ],
    },
};

module.exports = nextConfig;
