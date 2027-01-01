import type { NextConfig } from 'next'

// Sent with every response. There is no script or style Content-Security-Policy:
// Next.js and the motion library emit inline scripts and styles, so a strict
// policy would need per-request nonces and make every page dynamic.
const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  { key: 'Content-Security-Policy', value: "frame-ancestors 'self'; base-uri 'self'; object-src 'none'" },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=()' },
  { key: 'Strict-Transport-Security', value: 'max-age=31536000' },
]

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Inlining the stylesheet removes the render-blocking request from the first paint.
  // viewTransition: the sheet that slides over the last page (see "From page to page" in globals.css).
  experimental: { inlineCss: true, viewTransition: true },
  images: {
    formats: ['image/avif', 'image/webp'],
    // Blog pictures live in the CMS.
    remotePatterns: [new URL('https://cms.nextxagency.com/assets/**')],
  },
  async headers() {
    return [{ source: '/:path*', headers: securityHeaders }]
  },
  // The site went English in November 2026; the one Dutch URL keeps working.
  async redirects() {
    return [
      { source: '/examples/grotere-webshop', destination: '/examples/larger-webshop', permanent: true },
      // UX Kukru is no longer offered.
      { source: '/examples/ux-kukru', destination: '/examples', permanent: true },
      // The board was briefly published as /canvas.
      { source: '/canvas', destination: '/portfolio', permanent: true },
    ]
  },
}

export default nextConfig
