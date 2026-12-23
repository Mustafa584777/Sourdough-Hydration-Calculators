import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import {
  FEEDING_RATIO_ROWS,
  STARTER_CHART_ROWS,
  STARTER_FAQ_ITEMS,
} from '@/lib/starter-math';
import { FaqAccordion } from '@/components/FaqAccordion';

export function StarterEditorialSections() {
  return (
    <div className="no-print border-t border-stone-200/90 bg-white">
      <div className="mx-auto max-w-6xl space-y-16 px-4 py-14 sm:px-6 sm:py-16">
        {/* 1. Starter Hydration Reference Chart */}
        <section id="starter-chart" aria-labelledby="starter-chart-heading">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-widest text-stone-500">
              01 · Starter Hydration Guide
            </p>
            <h2
              id="starter-chart-heading"
              className="mt-2 font-serif text-2xl font-semibold tracking-tight text-[#1C1917] sm:text-3xl [text-wrap:balance]"
            >
              Stiff vs. Liquid Starter Hydration Chart
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-stone-600 sm:text-base">
              Adjusting your starter&apos;s water-to-flour ratio lets you dial in peak
              speed, yeast strength, and acidity before you ever touch your main dough.
            </p>
          </div>

          <div className="mt-6 overflow-x-auto rounded-2xl border border-stone-200">
            <table className="w-full min-w-[640px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-stone-200 bg-[#FAF8F5] text-xs font-semibold uppercase tracking-wider text-stone-500">
                  <th className="px-5 py-3.5">Hydration %</th>
                  <th className="px-5 py-3.5">Starter Style</th>
                  <th className="px-5 py-3.5">Texture</th>
                  <th className="px-5 py-3.5">Flavor &amp; Activity</th>
                  <th className="px-5 py-3.5">Best For</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-200/80 bg-white">
                {STARTER_CHART_ROWS.map((row) => (
                  <tr key={row.range} className="hover:bg-[#FAF8F5]/60">
                    <td className="px-5 py-4 font-mono font-semibold text-[#C2410C] whitespace-nowrap tabular-nums">
                      {row.range}
                    </td>
                    <td className="px-5 py-4 font-semibold text-[#1C1917]">
                      {row.styleName}
                    </td>
                    <td className="px-5 py-4 text-stone-600 leading-relaxed">
                      {row.texture}
                    </td>
                    <td className="px-5 py-4 text-stone-600 leading-relaxed">
                      {row.flavorAndActivity}
                    </td>
                    <td className="px-5 py-4 text-stone-700 leading-relaxed">
                      {row.bestFor}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* 2. Common Feeding Ratios & Formula */}
        <section id="feeding-ratios" aria-labelledby="feeding-ratios-heading">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="text-xs font-semibold uppercase tracking-widest text-stone-500">
                02 · Feeding Ratios
              </p>
              <h2
                id="feeding-ratios-heading"
                className="mt-2 font-serif text-2xl font-semibold tracking-tight text-[#1C1917] sm:text-3xl [text-wrap:balance]"
              >
                Common Starter Feeding Ratios &amp; Peak Times
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-stone-600 sm:text-base">
                Approximate peak windows assume an active, mature starter at{' '}
                <strong>73°F–75°F (23°C–24°C)</strong> using unbleached bread or
                all-purpose flour.
              </p>

              <div className="mt-5 overflow-x-auto rounded-2xl border border-stone-200">
                <table className="w-full min-w-[480px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-stone-200 bg-[#FAF8F5] text-xs font-semibold uppercase tracking-wider text-stone-500">
                      <th className="px-4 py-3">Ratio</th>
                      <th className="px-4 py-3">Est. Peak Time</th>
                      <th className="px-4 py-3">Best Use</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-200/80 bg-white">
                    {FEEDING_RATIO_ROWS.map((row) => (
                      <tr key={row.ratio} className="hover:bg-[#FAF8F5]/60">
                        <td className="px-4 py-3.5 font-mono font-semibold text-[#C2410C] whitespace-nowrap">
                          {row.ratio}
                        </td>
                        <td className="px-4 py-3.5 font-mono text-xs font-medium text-[#1C1917] whitespace-nowrap">
                          {row.peakTime}
                        </td>
                        <td className="px-4 py-3.5 text-stone-600">{row.bestUse}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <aside className="rounded-2xl border border-stone-200 bg-[#FAF8F5] p-6 lg:col-span-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                Worked Conversion Example
              </p>
              <h3 className="mt-1 font-serif text-xl font-semibold text-[#1C1917]">
                Turning 100% Liquid Starter into 50% Stiff Levain
              </h3>
              <p className="mt-2 text-sm text-stone-600">
                Feeding <strong>30g of 100% starter</strong> with{' '}
                <strong>60g flour</strong> and <strong>22.5g water</strong>:
              </p>

              <dl className="mt-4 divide-y divide-stone-200/90 text-sm">
                <div className="flex justify-between py-2.5">
                  <dt className="text-stone-600">Seed Split (30g @ 100%)</dt>
                  <dd className="font-mono font-semibold text-[#1C1917] tabular-nums">
                    15g F / 15g W
                  </dd>
                </div>
                <div className="flex justify-between py-2.5">
                  <dt className="text-stone-600">Total Flour (15g + 60g)</dt>
                  <dd className="font-mono font-semibold text-[#1C1917] tabular-nums">
                    75g
                  </dd>
                </div>
                <div className="flex justify-between py-2.5">
                  <dt className="text-stone-600">Total Water (15g + 22.5g)</dt>
                  <dd className="font-mono font-semibold text-[#1C1917] tabular-nums">
                    37.5g
                  </dd>
                </div>
                <div className="flex justify-between py-2.5">
                  <dt className="font-semibold text-[#1C1917]">
                    Resulting Hydration (37.5 ÷ 75)
                  </dt>
                  <dd className="font-mono font-bold text-[#C2410C] tabular-nums">
                    50.0%
                  </dd>
                </div>
              </dl>

              <div className="mt-5 border-t border-stone-200/80 pt-4">
                <Link
                  href="/"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#C2410C] underline-offset-4 hover:underline"
                >
                  <span>Calculate full loaf hydration with your starter</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </aside>
          </div>
        </section>

        {/* 3. FAQ */}
        <section id="starter-faq" aria-labelledby="starter-faq-heading">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className="text-xs font-semibold uppercase tracking-widest text-stone-500">
                03 · Common Questions
              </p>
              <h2
                id="starter-faq-heading"
                className="mt-2 font-serif text-2xl font-semibold tracking-tight text-[#1C1917] sm:text-3xl [text-wrap:balance]"
              >
                Starter Hydration &amp; Ratio FAQ
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-stone-600">
                Straight answers on feeding ratios, stiff pasta madre conversions, and
                exact levain weights.
              </p>
            </div>
            <div className="lg:col-span-8">
              <FaqAccordion items={STARTER_FAQ_ITEMS} />
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
