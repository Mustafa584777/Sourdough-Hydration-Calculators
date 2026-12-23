import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';

export const metadata: Metadata = {
  title: 'Privacy Policy – Sourdough Hydration Calculator',
  description:
    'Privacy Policy for sourdoughhydrationcalculator.online. Learn how all sourdough calculations run locally in your browser without collecting personal recipe data.',
  alternates: {
    canonical: 'https://sourdoughhydrationcalculator.online/privacy-policy',
  },
};

export default function PrivacyPolicyPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1 mx-auto w-full max-w-4xl px-4 py-10 sm:px-6 sm:py-14">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-600 hover:text-[#C2410C] transition-colors"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Calculator</span>
        </Link>

        <article className="mt-6 rounded-2xl border border-stone-200/90 bg-white p-6 sm:p-10">
          <p className="text-xs font-semibold uppercase tracking-widest text-stone-500">
            Legal · Last Updated December 2026
          </p>
          <h1 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-[#1C1917] sm:text-4xl [text-wrap:balance]">
            Privacy Policy
          </h1>
          <p className="mt-3 text-base leading-relaxed text-stone-600">
            Your privacy matters. This Privacy Policy explains how{' '}
            <span className="font-medium text-[#1C1917]">
              sourdoughhydrationcalculator.online
            </span>{' '}
            handles information when you use our calculator.
          </p>

          <div className="my-8 border-t border-stone-200/80" />

          <div className="space-y-6 text-sm leading-relaxed text-stone-700 sm:text-base">
            <section className="space-y-2">
              <h2 className="font-serif text-xl font-semibold text-[#1C1917]">
                1. Local Browser Calculations (No Recipe Storage)
              </h2>
              <p>
                Every calculation—including flour blends, water weights, starter
                hydration splits, batch scaling, and PNG recipe card rendering—is
                executed 100% locally inside your web browser. We do not transmit, sell,
                or store your personal recipes on any server database.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-serif text-xl font-semibold text-[#1C1917]">
                2. Personal Information &amp; Accounts
              </h2>
              <p>
                Our calculator does not require registration, login, or payment. If you
                choose to email us via our{' '}
                <Link
                  href="/contact"
                  className="font-semibold text-[#C2410C] underline-offset-4 hover:underline"
                >
                  Contact page
                </Link>
                , we only use your email address and message content to respond to your
                inquiry.
              </p>
            </section>

            <section className="space-y-2.5">
              <h2 className="font-serif text-xl font-semibold text-[#1C1917]">
                3. Analytics, Cookies &amp; Usability Tools
              </h2>
              <p>
                To keep this free tool fast, accurate, and easy to use on every device,
                we use privacy-focused measurement and diagnostics tools that rely on
                first-party and third-party cookies or similar technologies:
              </p>
              <ul className="list-disc space-y-2 pl-5">
                <li>
                  <strong>Google Tag Manager &amp; Google Analytics:</strong> Helps us
                  understand aggregated traffic trends, device compatibility, and which
                  calculator features (such as presets, unit toggles, or print sheets)
                  are most helpful. You can review how Google handles data in the{' '}
                  <a
                    href="https://policies.google.com/privacy"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-[#C2410C] underline-offset-4 hover:underline"
                  >
                    Google Privacy Policy
                  </a>{' '}
                  or opt out with the{' '}
                  <a
                    href="https://tools.google.com/dlpage/gaoptout"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-[#C2410C] underline-offset-4 hover:underline"
                  >
                    Google Analytics Opt-out Browser Add-on
                  </a>
                  .
                </li>
                <li>
                  <strong>Microsoft Clarity:</strong> We partner with Microsoft Clarity
                  to capture how you use and interact with our website through behavioral
                  metrics, heatmaps, and session replay to improve and optimize our
                  calculator and fix layout or usability issues. Website usage data is
                  captured using first- and third-party cookies and other tracking
                  technologies to determine feature popularity and site performance. We
                  do not use this information to identify you personally, and typed form
                  values are masked by default. For more information about how Microsoft
                  collects and uses your data, visit the{' '}
                  <a
                    href="https://privacy.microsoft.com/en-us/privacystatement"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-[#C2410C] underline-offset-4 hover:underline"
                  >
                    Microsoft Privacy Statement
                  </a>
                  .
                </li>
              </ul>
              <p className="text-sm text-stone-600">
                <strong>Your Choices:</strong> You can disable or clear cookies at any
                time in your browser settings or use a content blocker. All calculator
                features continue to work normally even if analytics scripts are blocked.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-serif text-xl font-semibold text-[#1C1917]">
                4. Hosting &amp; Standard Server Logs
              </h2>
              <p>
                Like most websites hosted on modern cloud infrastructure (such as Vercel),
                our hosting provider may automatically process standard, non-identifying
                HTTP request metadata (such as browser user-agent, requested URL, and
                aggregated traffic metrics) to keep the service fast, secure, and
                reliable.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-serif text-xl font-semibold text-[#1C1917]">
                5. Third-Party Links &amp; Updates
              </h2>
              <p>
                We may update this Privacy Policy periodically to reflect improvements
                to the site. Any changes will appear on this page with an updated
                revision date. If you have questions, please contact us at{' '}
                <a
                  href="mailto:hello@sourdoughhydrationcalculator.online"
                  className="font-semibold text-[#C2410C] underline-offset-4 hover:underline"
                >
                  hello@sourdoughhydrationcalculator.online
                </a>
                .
              </p>
            </section>
          </div>
        </article>
      </main>
      <Footer />
    </div>
  );
}
