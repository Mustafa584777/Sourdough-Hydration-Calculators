import {
  FAQItem,
  GRAMS_PER_OUNCE,
  Unit,
  formatWeight,
} from '@/lib/sourdough-math';

export type StarterCalculatorMode = 'feed' | 'target';

export interface StarterFeedState {
  seedGrams: number;
  seedHydrationPct: number;
  flourParts: number;
  waterParts: number;
}

export interface StarterFeedResult {
  seedGrams: number;
  seedFlourGrams: number;
  seedWaterGrams: number;
  addedFlourGrams: number;
  addedWaterGrams: number;
  totalFlourGrams: number;
  totalWaterGrams: number;
  totalYieldGrams: number;
  resultingHydrationPct: number;
  feedHydrationPct: number;
  ratioLabel: string;
}

export interface StarterTargetState {
  targetYieldGrams: number;
  extraReserveGrams: number;
  seedHydrationPct: number;
  targetHydrationPct: number;
  flourRatioPerSeed: number;
}

export interface StarterTargetResult {
  totalToMixGrams: number;
  seedNeededGrams: number;
  seedFlourGrams: number;
  seedWaterGrams: number;
  addedFlourGrams: number;
  addedWaterGrams: number;
  totalFlourGrams: number;
  totalWaterGrams: number;
  isFeasible: boolean;
  infeasibilityReason: string | null;
  effectiveRatioLabel: string;
}

export interface StarterTier {
  id: string;
  label: string;
  rangeLabel: string;
  flavorProfile: string;
  guidance: string;
  accentBg: string;
  accentText: string;
  accentBorder: string;
}

export interface StarterPreset {
  id: string;
  name: string;
  ratioBadge: string;
  description: string;
  mode: StarterCalculatorMode;
  feedState?: StarterFeedState;
  targetState?: StarterTargetState;
}

export interface StarterChartRow {
  range: string;
  styleName: string;
  texture: string;
  flavorAndActivity: string;
  bestFor: string;
}

export interface FeedingRatioRow {
  ratio: string;
  inoculation: string;
  peakTime: string;
  bestUse: string;
}

export const DEFAULT_STARTER_FEED_STATE: StarterFeedState = {
  seedGrams: 50,
  seedHydrationPct: 100,
  flourParts: 2,
  waterParts: 2,
};

export const DEFAULT_STARTER_TARGET_STATE: StarterTargetState = {
  targetYieldGrams: 150,
  extraReserveGrams: 20,
  seedHydrationPct: 100,
  targetHydrationPct: 100,
  flourRatioPerSeed: 2,
};

export const STARTER_PRESETS: StarterPreset[] = [
  {
    id: 'daily-111',
    name: 'Daily Refresh',
    ratioBadge: '1:1:1',
    description: 'Fast 4–5 hr peak for active weekday feeding.',
    mode: 'feed',
    feedState: {
      seedGrams: 50,
      seedHydrationPct: 100,
      flourParts: 1,
      waterParts: 1,
    },
  },
  {
    id: 'overnight-122',
    name: 'Classic Levain',
    ratioBadge: '1:2:2',
    description: 'Balanced 6–8 hr fermentation for weekend loaves.',
    mode: 'feed',
    feedState: {
      seedGrams: 50,
      seedHydrationPct: 100,
      flourParts: 2,
      waterParts: 2,
    },
  },
  {
    id: 'warm-155',
    name: 'High-Ratio Overnight',
    ratioBadge: '1:5:5',
    description: 'Slow 10–12 hr peak ideal for warm kitchens.',
    mode: 'feed',
    feedState: {
      seedGrams: 20,
      seedHydrationPct: 100,
      flourParts: 5,
      waterParts: 5,
    },
  },
  {
    id: 'convert-stiff',
    name: 'Liquid → 50% Stiff',
    ratioBadge: 'Pasta Madre',
    description: 'Convert a 100% liquid starter into a stiff 50% levain.',
    mode: 'feed',
    feedState: {
      seedGrams: 30,
      seedHydrationPct: 100,
      flourParts: 2,
      waterParts: 0.75,
    },
  },
  {
    id: 'liquid-125',
    name: 'High-Hydration Levain',
    ratioBadge: '125%',
    description: 'Runny, fast-acting levain for open-crumb loaves.',
    mode: 'feed',
    feedState: {
      seedGrams: 40,
      seedHydrationPct: 100,
      flourParts: 2,
      waterParts: 2.5,
    },
  },
];

export const STARTER_CHART_ROWS: StarterChartRow[] = [
  {
    range: '45% – 55%',
    styleName: 'Stiff Starter / Pasta Madre',
    texture: 'Firm, kneadable dough ball that holds its shape.',
    flavorAndActivity: 'Milder, sweeter lactic notes; slower fermentation; boosts yeast strength.',
    bestFor: 'Panettone, brioche, bagels, sweet enriched doughs.',
  },
  {
    range: '60% – 75%',
    styleName: 'Firm Artisan Levain',
    texture: 'Thick, shaggy paste that mounds slightly off a spoon.',
    flavorAndActivity: 'Balanced creamy sweetness with restrained tang; slower to over-ferment.',
    bestFor: 'Country boules, batards, cool-proofed loaves.',
  },
  {
    range: '100%',
    styleName: 'Standard Liquid Starter',
    texture: 'Thick pancake batter; bubbly and easily stirrable.',
    flavorAndActivity: 'Classic artisanal balance; easy 1:1 math and predictable 4–8 hr peaks.',
    bestFor: 'Everyday sourdough loaves, pizza dough, focaccia.',
  },
  {
    range: '120% – 150%',
    styleName: 'High-Hydration Liquid Levain',
    texture: 'Pourable, frothy batter that settles flat quickly.',
    flavorAndActivity: 'Faster bacterial activity, milder acid bite when used young.',
    bestFor: 'Ciabatta, pan de cristal, rapid same-day bakes.',
  },
];

export const FEEDING_RATIO_ROWS: FeedingRatioRow[] = [
  {
    ratio: '1 : 1 : 1',
    inoculation: '100% seed to fresh flour',
    peakTime: '4 – 5 hours',
    bestUse: 'Quick morning refresh or waking up a chilled starter.',
  },
  {
    ratio: '1 : 2 : 2',
    inoculation: '50% seed to fresh flour',
    peakTime: '6 – 8 hours',
    bestUse: 'Standard levain build for same-day mixing.',
  },
  {
    ratio: '1 : 3 : 3',
    inoculation: '33% seed to fresh flour',
    peakTime: '8 – 10 hours',
    bestUse: 'Cool overnight levain build before morning autolyse.',
  },
  {
    ratio: '1 : 5 : 5',
    inoculation: '20% seed to fresh flour',
    peakTime: '10 – 12 hours',
    bestUse: 'Warm kitchens (76°F+ / 24°C+) or reducing excess acidity.',
  },
  {
    ratio: '1 : 10 : 10',
    inoculation: '10% seed to fresh flour',
    peakTime: '12 – 16 hours',
    bestUse: 'Once-daily maintenance or long overnight sweet levain.',
  },
];

export const STARTER_FAQ_ITEMS: FAQItem[] = [
  {
    question: 'What does a 1:2:2 sourdough starter feeding ratio mean?',
    answer:
      'A 1:2:2 ratio is written by weight as Seed Starter : Fresh Flour : Fresh Water. For example, feeding 50g of starter with 100g of flour and 100g of water gives you 250g of active levain at 100% hydration (assuming your seed starter was also 100% hydration).',
  },
  {
    question: 'How do you calculate the true hydration of a fed starter?',
    answer:
      'Split your existing seed starter into its flour and water components first: Seed Flour = Seed Weight ÷ (1 + Seed Hydration / 100), and Seed Water = Seed Weight − Seed Flour. Add those to your fresh flour and fresh water, then divide Total Water by Total Flour and multiply by 100.',
  },
  {
    question: 'How do I convert a 100% liquid starter to a 50% stiff starter?',
    answer:
      'To turn a 100% hydration starter into a 50% stiff starter in a single feed, feed it roughly twice as much flour as water—plus a small adjustment to offset the liquid already inside your seed starter. For example, 30g of 100% starter + 60g flour + 22.5g water yields 112.5g of true 50% stiff levain.',
  },
  {
    question: 'Does starter hydration affect bread dough flavor and rise?',
    answer:
      'Yes. Stiff starters (50%–65% hydration) tend to favor yeast strength and milder lactic sweetness, making them popular for panettone and bagels. Liquid starters (100%–125%) ferment faster and spread heat more evenly, producing the classic open-crumb artisan loaf.',
  },
];

function formatRatioNumber(val: number): string {
  const rounded = Math.round(val * 100) / 100;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(2).replace(/0$/, '');
}

export function calculateStarterFeed(state: StarterFeedState): StarterFeedResult {
  const seedGrams = Math.max(0, state.seedGrams);
  const seedRatio = Math.max(0, state.seedHydrationPct) / 100;
  const flourParts = Math.max(0, state.flourParts);
  const waterParts = Math.max(0, state.waterParts);

  const seedFlourGrams = seedGrams / (1 + seedRatio);
  const seedWaterGrams = seedGrams - seedFlourGrams;

  const addedFlourGrams = seedGrams * flourParts;
  const addedWaterGrams = seedGrams * waterParts;

  const totalFlourGrams = seedFlourGrams + addedFlourGrams;
  const totalWaterGrams = seedWaterGrams + addedWaterGrams;
  const totalYieldGrams = totalFlourGrams + totalWaterGrams;

  const resultingHydrationPct =
    totalFlourGrams > 0 ? (totalWaterGrams / totalFlourGrams) * 100 : 0;
  const feedHydrationPct =
    addedFlourGrams > 0 ? (addedWaterGrams / addedFlourGrams) * 100 : 0;

  return {
    seedGrams,
    seedFlourGrams,
    seedWaterGrams,
    addedFlourGrams,
    addedWaterGrams,
    totalFlourGrams,
    totalWaterGrams,
    totalYieldGrams,
    resultingHydrationPct,
    feedHydrationPct,
    ratioLabel: `1:${formatRatioNumber(flourParts)}:${formatRatioNumber(waterParts)}`,
  };
}

export function calculateStarterTarget(state: StarterTargetState): StarterTargetResult {
  const targetYieldGrams = Math.max(0, state.targetYieldGrams);
  const extraReserveGrams = Math.max(0, state.extraReserveGrams);
  const totalToMixGrams = targetYieldGrams + extraReserveGrams;

  const s = Math.max(0, state.seedHydrationPct) / 100;
  const h = Math.max(0, state.targetHydrationPct) / 100;
  const r = Math.max(0.1, state.flourRatioPerSeed);

  const totalFlourPerSeed = 1 / (1 + s) + r;
  const totalWeightPerSeed = totalFlourPerSeed * (1 + h);

  const seedNeededGrams = totalWeightPerSeed > 0 ? totalToMixGrams / totalWeightPerSeed : 0;
  const seedFlourGrams = seedNeededGrams / (1 + s);
  const seedWaterGrams = seedNeededGrams - seedFlourGrams;

  const totalFlourGrams = totalToMixGrams / (1 + h);
  const totalWaterGrams = totalToMixGrams - totalFlourGrams;

  const addedFlourGrams = Math.max(0, totalFlourGrams - seedFlourGrams);
  const addedWaterRaw = totalWaterGrams - seedWaterGrams;

  const isFeasible = addedWaterRaw >= -0.05;
  const addedWaterGrams = Math.max(0, addedWaterRaw);
  const waterRatio = seedNeededGrams > 0 ? addedWaterGrams / seedNeededGrams : 0;

  const infeasibilityReason = isFeasible
    ? null
    : 'Your seed starter holds more water than this target hydration allows at the chosen feeding ratio. Increase the feeding ratio (e.g., from 1:1 to 1:2 or 1:3) or raise your target hydration.';

  return {
    totalToMixGrams,
    seedNeededGrams,
    seedFlourGrams,
    seedWaterGrams,
    addedFlourGrams,
    addedWaterGrams,
    totalFlourGrams,
    totalWaterGrams,
    isFeasible,
    infeasibilityReason,
    effectiveRatioLabel: `1:${formatRatioNumber(r)}:${formatRatioNumber(waterRatio)}`,
  };
}

export function getStarterTier(hydrationPct: number): StarterTier {
  if (hydrationPct < 60) {
    return {
      id: 'stiff',
      label: 'Stiff Starter (Pasta Madre)',
      rangeLabel: '45% – 59%',
      flavorProfile: 'Mild, sweet & yeast-forward',
      guidance:
        'Kneadable, dough-like starter that builds strong oven spring and gentler acidity. Store wrapped or in a tall jar to track rise accurately.',
      accentBg: 'bg-amber-50',
      accentText: 'text-amber-900',
      accentBorder: 'border-amber-200',
    };
  }
  if (hydrationPct < 88) {
    return {
      id: 'firm',
      label: 'Firm Artisan Levain',
      rangeLabel: '60% – 87%',
      flavorProfile: 'Balanced creaminess & low tang',
      guidance:
        'Thick, shaggy paste that resists collapsing past peak—ideal for long overnight builds and structured country loaves.',
      accentBg: 'bg-emerald-50',
      accentText: 'text-emerald-900',
      accentBorder: 'border-emerald-200',
    };
  }
  if (hydrationPct <= 112) {
    return {
      id: 'liquid',
      label: 'Standard Liquid Starter',
      rangeLabel: '88% – 112%',
      flavorProfile: 'Classic sourdough balance',
      guidance:
        'The 1:1 flour-to-water standard used in most recipes. Mixes easily with a spoon and peaks reliably in 4–8 hours at room temperature.',
      accentBg: 'bg-orange-50',
      accentText: 'text-[#9A3412]',
      accentBorder: 'border-orange-200',
    };
  }
  return {
    id: 'runny',
    label: 'High-Hydration Liquid Levain',
    rangeLabel: '> 112%',
    flavorProfile: 'Fast-fermenting & mild when young',
    guidance:
      'Pourable, frothy culture that rises fast and drops earlier than a 100% starter. Watch for peak dome bubbles before mixing into dough.',
    accentBg: 'bg-rose-50',
    accentText: 'text-rose-900',
    accentBorder: 'border-rose-200',
  };
}

export function formatStarterFeedClipboard(
  state: StarterFeedState,
  result: StarterFeedResult,
  unit: Unit
): string {
  const tier = getStarterTier(result.resultingHydrationPct);
  return [
    `SOURDOUGH STARTER FEED (${result.ratioLabel} · ${result.resultingHydrationPct.toFixed(1)}% True Hydration)`,
    `Profile: ${tier.label} — ${tier.flavorProfile}`,
    ``,
    `FEED MIX:`,
    `  - Seed Starter (${state.seedHydrationPct}% hyd.): ${formatWeight(result.seedGrams, unit)}`,
    `  - Fresh Flour: ${formatWeight(result.addedFlourGrams, unit)}`,
    `  - Fresh Water: ${formatWeight(result.addedWaterGrams, unit)}`,
    ``,
    `TOTAL YIELD: ${formatWeight(result.totalYieldGrams, unit)}`,
    `  - Total Flour: ${formatWeight(result.totalFlourGrams, unit)}`,
    `  - Total Water: ${formatWeight(result.totalWaterGrams, unit)}`,
    ``,
    `Calculated at https://sourdoughhydrationcalculator.online/starter-hydration-calculator`,
  ].join('\n');
}

export function formatStarterTargetClipboard(
  state: StarterTargetState,
  result: StarterTargetResult,
  unit: Unit
): string {
  const tier = getStarterTier(state.targetHydrationPct);
  return [
    `TARGET LEVAIN BUILD (${formatWeight(result.totalToMixGrams, unit)} @ ${state.targetHydrationPct.toFixed(1)}% Hydration)`,
    `Ratio: ${result.effectiveRatioLabel} · ${tier.label}`,
    ``,
    `WEIGH INTO JAR:`,
    `  - Seed Starter (${state.seedHydrationPct}% hyd.): ${formatWeight(result.seedNeededGrams, unit)}`,
    `  - Fresh Flour: ${formatWeight(result.addedFlourGrams, unit)}`,
    `  - Fresh Water: ${formatWeight(result.addedWaterGrams, unit)}`,
    ``,
    `ALLOCATION:`,
    `  - For Dough: ${formatWeight(state.targetYieldGrams, unit)}`,
    `  - Reserve Mother Starter: ${formatWeight(state.extraReserveGrams, unit)}`,
    ``,
    `Calculated at https://sourdoughhydrationcalculator.online/starter-hydration-calculator`,
  ].join('\n');
}

export function roundDisplayUnit(grams: number, unit: Unit): number {
  if (unit === 'g') return Math.round(grams * 10) / 10;
  return Math.round((grams / GRAMS_PER_OUNCE) * 100) / 100;
}
