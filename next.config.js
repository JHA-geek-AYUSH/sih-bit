/** @type {import('next').NextConfig} */
const nextConfig = {
  // Optimize images
  images: {
    domains: ['localhost', '192.168.29.94'],
  },
  // App Router handles i18n differently, no need for top-level i18n config
  // Internationalization is handled through [locale] dynamic segments
  
  // External packages that should be bundled on the server
  serverExternalPackages: ['@formatjs/intl-localematcher'],
}

module.exports = nextConfig
