import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Adil Munawar, Head of AI at AOS Group',
    short_name: 'Adil Munawar',
    description:
      'Head of AI at AOS Group. Production AI for satellite imagery, and the platforms that put it to work.',
    start_url: '/',
    display: 'standalone',
    background_color: '#F6F8FB',
    theme_color: '#FFFFFF',
    icons: [
      { src: '/favicon.ico', sizes: 'any', type: 'image/x-icon' },
      { src: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
    ],
  };
}
