import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts');
const config: NextConfig = {
  poweredByHeader: false,
  async rewrites() {
    const origin = new URL(process.env.API_ORIGIN ?? 'http://127.0.0.1:4000');
    if (!['http:', 'https:'].includes(origin.protocol) || origin.username || origin.password || origin.pathname !== '/' || origin.search || origin.hash) {
      throw new Error('API_ORIGIN must be an HTTP(S) origin');
    }
    return [{ source: '/api/:path*', destination: origin.origin + '/api/:path*' }];
  },
};
export default withNextIntl(config);
