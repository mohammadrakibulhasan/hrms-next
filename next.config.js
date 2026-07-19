/** @type {import('next').NextConfig} */

const devStoragePatterns = [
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
];

const productionStoragePatterns = (() => {
    const raw = process.env.NEXT_PUBLIC_BACKEND_URL?.trim();
    if (!raw) return [];

    try {
        const origin = raw.replace(/\/api\/?$/, '').replace(/\/+$/, '');
        const parsed = new URL(origin.startsWith('http') ? origin : `https://${origin}`);
        return [
            {
                protocol: parsed.protocol.replace(':', ''),
                hostname: parsed.hostname,
                ...(parsed.port ? { port: parsed.port } : {}),
                pathname: '/storage/**',
            },
        ];
    } catch {
        return [];
    }
})();

const nextConfig = {
    images: {
        remotePatterns: [...devStoragePatterns, ...productionStoragePatterns],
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
