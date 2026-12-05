import type {NextConfig} from 'next';

const directusHostname = (() => {
  try {
    return process.env.DIRECTUS_URL ? new URL(process.env.DIRECTUS_URL).hostname : null;
  } catch {
    return null;
  }
})();

const remotePatterns: NonNullable<NextConfig['images']>['remotePatterns'] = [
  {
    protocol: 'https',
    hostname: 'api.tankhor.com',
    port: '',
    pathname: '/assets/**',
  },
];

if (directusHostname && directusHostname !== 'api.tankhor.com') {
  remotePatterns.push({
    protocol: 'https',
    hostname: directusHostname,
    port: '',
    pathname: '/assets/**',
  });
}

const nextConfig: NextConfig = {
  reactStrictMode: true,
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: false,
  },
  images: {
    remotePatterns,
  },
  output: 'standalone',
  transpilePackages: ['motion'],
  webpack: (config, {dev}) => {
    // HMR is disabled in AI Studio via DISABLE_HMR env var.
    // Do not modifyâfile watching is disabled to prevent flickering during agent edits.
    if (dev && process.env.DISABLE_HMR === 'true') {
      config.watchOptions = {
        ignored: /.*/,
      };
    }
    return config;
  },
};

export default nextConfig;
