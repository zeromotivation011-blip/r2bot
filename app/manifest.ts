import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: '/',
    name: 'R2BOT: Learn Robotics',
    short_name: 'R2BOT',
    description: 'Understand robots by playing with them. Lessons, simulators, news and a kids area, free and in plain words.',
    start_url: '/',
    scope: '/',
    lang: 'en',
    display: 'standalone',
    background_color: '#F4F6F8',
    theme_color: '#F4F6F8',
    categories: ['education', 'science', 'technology'],
    shortcuts: [
      { name: 'Simulators', url: '/visualizer' },
      { name: 'Kids', url: '/kids' },
      { name: 'News', url: '/news' },
    ],
    icons: [
      { src: '/icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' },
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
      { src: '/favicon.ico', sizes: '32x32', type: 'image/x-icon' },
    ],
  };
}
