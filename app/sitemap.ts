import type { MetadataRoute } from 'next';

const SITE_URL = 'https://sourdoughhydrationcalculator.online';

export default function sitemap(): MetadataRoute.Sitemap {
  const updatedToday = new Date('2026-12-29T00:00:00.000Z');
  const privacyUpdated = new Date('2026-12-22T00:00:00.000Z');
  const initialDate = new Date('2026-11-13T00:00:00.000Z');

  return [
    {
      url: `${SITE_URL}/`,
      lastModified: updatedToday,
      changeFrequency: 'weekly',
      priority: 1.0,
    },
    {
      url: `${SITE_URL}/starter-hydration-calculator`,
      lastModified: updatedToday,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/about`,
      lastModified: initialDate,
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/contact`,
      lastModified: initialDate,
      changeFrequency: 'monthly',
      priority: 0.6,
    },
    {
      url: `${SITE_URL}/privacy-policy`,
      lastModified: privacyUpdated,
      changeFrequency: 'monthly',
      priority: 0.4,
    },
    {
      url: `${SITE_URL}/terms`,
      lastModified: initialDate,
      changeFrequency: 'yearly',
      priority: 0.4,
    },
    {
      url: `${SITE_URL}/disclaimer`,
      lastModified: initialDate,
      changeFrequency: 'yearly',
      priority: 0.4,
    },
  ];
}
