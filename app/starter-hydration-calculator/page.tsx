import type { Metadata } from 'next';
import { Header } from '@/components/Header';
import { StarterHydrationCalculator } from '@/components/StarterHydrationCalculator';
import { StarterEditorialSections } from '@/components/StarterEditorialSections';
import { Footer } from '@/components/Footer';
import { STARTER_FAQ_ITEMS } from '@/lib/starter-math';

const PAGE_URL = 'https://sourdoughhydrationcalculator.online/starter-hydration-calculator';
const PAGE_TITLE = 'Sourdough Starter Hydration & Ratio Calculator (1:1 to 1:10)';
const PAGE_DESCRIPTION =
  'Free sourdough starter hydration percentage & ratio calculator. Calculate 1:1:1 to 1:10:10 feeds, convert liquid starter to stiff levain, and weigh builds.';

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  keywords: [
    'sourdough starter hydration calculator',
    'sourdough starter hydration percentage calculator',
    'sourdough starter hydration ratio calculator',
    'levain ratio calculator',
    'stiff starter conversion calculator',
  ],
  alternates: {
    canonical: PAGE_URL,
  },
  openGraph: {
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    url: PAGE_URL,
    siteName: 'Sourdough Hydration Calculator',
    type: 'website',
    locale: 'en_US',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'Sourdough Starter Hydration & Ratio Calculator',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    images: ['/og-image.png'],
  },
};

const softwareSchema = {
  '@context': 'https://schema.org',
  '@type': 'SoftwareApplication',
  name: 'Sourdough Starter Hydration & Ratio Calculator',
  url: PAGE_URL,
  applicationCategory: 'UtilitiesApplication',
  operatingSystem: 'Any',
  browserRequirements: 'Requires JavaScript',
  description: PAGE_DESCRIPTION,
  offers: {
    '@type': 'Offer',
    price: '0',
    priceCurrency: 'USD',
  },
  featureList: [
    'True Starter Hydration Percentage Calculation',
    'Custom Feeding Ratios (1:1:1 to 1:10:10)',
    'Liquid to Stiff Starter (Pasta Madre) Conversion',
    'Target Levain Yield Builder with Reserve Buffer',
    'Instant Grams and Ounces Conversion',
  ],
};

const faqSchema = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: STARTER_FAQ_ITEMS.map((item) => ({
    '@type': 'Question',
    name: item.question,
    acceptedAnswer: {
      '@type': 'Answer',
      text: item.answer,
    },
  })),
};

const breadcrumbSchema = {
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    {
      '@type': 'ListItem',
      position: 1,
      name: 'Sourdough Hydration Calculator',
      item: 'https://sourdoughhydrationcalculator.online/',
    },
    {
      '@type': 'ListItem',
      position: 2,
      name: 'Starter Hydration & Ratio Calculator',
      item: PAGE_URL,
    },
  ],
};

export default function StarterHydrationCalculatorPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />

      <div className="flex min-h-screen flex-col">
        <Header />
        <main className="flex-1">
          <StarterHydrationCalculator />
          <StarterEditorialSections />
        </main>
        <Footer />
      </div>
    </>
  );
}
