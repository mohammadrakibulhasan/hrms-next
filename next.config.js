/** @type {import('next').NextConfig} */
const nextConfig = {
    images: {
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
            },
        ],
    },
    async redirects() {
        return [
            {
                source: '/404-error',
                destination: '/not-found',
                permanent: true,
            },
        ];
    },
};

module.exports = nextConfig;
