export type Unit = 'g' | 'oz';
export type SaltMode = 'percent' | 'weight';
export type CalculatorMode = 'forward' | 'target';

export interface FlourItem {
  id: string;
  name: string;
  weightGrams: number;
}

export interface RecipeState {
  flours: FlourItem[];
  waterGrams: number;
  starterGrams: number;
  starterHydrationPct: number;
  starterFlourName?: string;
  saltMode: SaltMode;
  saltPercent: number;
  saltGrams: number;
  scaleMultiplier: number;
  // Optional enriched / add-in weights (base 1x batch, in grams)
  milkGrams?: number;
  butterGrams?: number;
  oilGrams?: number;
  eggGrams?: number;
  honeyGrams?: number;
}

export interface EnrichedBreakdownItem {
  key: string;
  label: string;
  weightGrams: number;
  waterGrams: number;
  waterPct: number;
  pctOfTotalFlour: number;
}

export interface SavedFormula {
  id: string;
  name: string;
  hydrationPct: number;
  savedAt: string;
  state: RecipeState;
}

export type TempUnit = 'F' | 'C';

export interface WaterTempState {
  unit: TempUnit;
  desiredDoughTemp: number;
  roomTemp: number;
  flourTemp: number;
  starterTemp: number;
  frictionFactor: number;
}

export interface WaterTempResult {
  requiredWaterTemp: number;
  altUnitTemp: number;
  altUnit: TempUnit;
  advisory: string | null;
  advisoryTone: 'info' | 'warning' | null;
}

export interface TargetModeState {
  totalFlourGrams: number;
  starterGrams: number;
  starterHydrationPct: number;
  targetHydrationPct: number;
  saltPercent: number;
}

export interface CalculatedResult {
  addedFlourGrams: number;
  starterFlourGrams: number;
  starterWaterGrams: number;
  starterFlourName: string;
  totalFlourGrams: number;
  addedWaterGrams: number;
  enrichedWaterGrams: number;
  enrichedWeightGrams: number;
  hasEnriched: boolean;
  scaledEnriched: EnrichedBreakdownItem[];
  totalWaterGrams: number;
  starterGrams: number;
  saltGrams: number;
  saltPercentOfTotalFlour: number;
  totalDoughGrams: number;
  trueHydrationPct: number;
  bakersWaterPct: number;
  inoculationPct: number;
  wholeGrainPct: number;
  scaledFlours: Array<{
    id: string;
    name: string;
    weightGrams: number;
    pctOfTotalFlour: number;
  }>;
}

export interface TargetCalculatedResult {
  totalFlourGrams: number;
  addedFlourNeededGrams: number;
  starterGrams: number;
  starterFlourGrams: number;
  starterWaterGrams: number;
  targetTotalWaterGrams: number;
  addedWaterNeededGrams: number;
  saltGrams: number;
  totalDoughGrams: number;
  inoculationPct: number;
  isFeasible: boolean;
  infeasibilityReason: string | null;
}

export interface HydrationTier {
  id: string;
  label: string;
  rangeLabel: string;
  styleSummary: string;
  handlingGuide: string;
  accentBg: string;
  accentText: string;
  accentBorder: string;
}

export interface RecipePreset {
  id: string;
  name: string;
  shortName: string;
  hydrationLabel: string;
  description: string;
  state: RecipeState;
}

export interface HydrationChartRow {
  range: string;
  breadStyle: string;
  crumbAndCrust: string;
  difficulty: 'Low' | 'Moderate' | 'Intermediate' | 'Advanced';
  presetId?: string;
}

export interface FAQItem {
  question: string;
  answer: string;
}

export const GRAMS_PER_OUNCE = 28.349523125;
export const SAVED_FORMULAS_KEY = 'sourdough_saved_formulas_v1';

export const ENRICHED_WATER_RATIOS = {
  milk: 0.87,
  butter: 0.16,
  oil: 0,
  egg: 0.74,
  honey: 0.18,
} as const;

export const FLOUR_NAME_OPTIONS = [
  'Bread Flour',
  'All-Purpose Flour',
  'Whole Wheat',
  'Dark Rye',
  'Spelt Flour',
  'High-Extraction T85',
  'Semolina',
];

export const DEFAULT_WATER_TEMP_STATE_F: WaterTempState = {
  unit: 'F',
  desiredDoughTemp: 78,
  roomTemp: 72,
  flourTemp: 70,
  starterTemp: 74,
  frictionFactor: 4,
};

export const DEFAULT_RECIPE_STATE: RecipeState = {
  flours: [
    { id: 'flour-1', name: 'Bread Flour', weightGrams: 405 },
    { id: 'flour-2', name: 'Whole Wheat', weightGrams: 45 },
  ],
  waterGrams: 340,
  starterGrams: 100,
  starterHydrationPct: 100,
  saltMode: 'percent',
  saltPercent: 2,
  saltGrams: 10,
  scaleMultiplier: 1,
};

export const RECIPE_PRESETS: RecipePreset[] = [
  {
    id: 'beginner-country',
    name: 'Beginner Country Loaf',
    shortName: 'Beginner Country',
    hydrationLabel: '70%',
    description: 'Forgiving, easy to shape, crisp golden ear.',
    state: {
      flours: [
        { id: 'flour-1', name: 'Bread Flour', weightGrams: 450 },
        { id: 'flour-2', name: 'Whole Wheat', weightGrams: 50 },
      ],
      waterGrams: 335,
      starterGrams: 100,
      starterHydrationPct: 100,
      saltMode: 'percent',
      saltPercent: 2,
      saltGrams: 11,
      scaleMultiplier: 1,
    },
  },
  {
    id: 'classic-tartine',
    name: 'Classic Tartine Style',
    shortName: 'Classic Tartine',
    hydrationLabel: '78%',
    description: 'Open, custardy crumb with blistered artisanal crust.',
    state: {
      flours: [
        { id: 'flour-1', name: 'Bread Flour', weightGrams: 405 },
        { id: 'flour-2', name: 'Whole Wheat', weightGrams: 45 },
      ],
      waterGrams: 340,
      starterGrams: 100,
      starterHydrationPct: 100,
      saltMode: 'percent',
      saltPercent: 2,
      saltGrams: 10,
      scaleMultiplier: 1,
    },
  },
  {
    id: 'ciabatta-focaccia',
    name: 'High-Hydration Ciabatta / Focaccia',
    shortName: 'Ciabatta / Focaccia',
    hydrationLabel: '85%',
    description: 'Ultra-wet dough for big irregular alveoli and tender crumb.',
    state: {
      flours: [{ id: 'flour-1', name: 'Bread Flour', weightGrams: 450 }],
      waterGrams: 375,
      starterGrams: 100,
      starterHydrationPct: 100,
      saltMode: 'percent',
      saltPercent: 2.2,
      saltGrams: 11,
      scaleMultiplier: 1,
    },
  },
  {
    id: 'stiff-bagels',
    name: 'Stiff Sourdough Bagels',
    shortName: 'Stiff Bagels',
    hydrationLabel: '58%',
    description: 'Dense, chewy dough built with a 50% stiff levain.',
    state: {
      flours: [{ id: 'flour-1', name: 'Bread Flour', weightGrams: 440 }],
      waterGrams: 260,
      starterGrams: 90,
      starterHydrationPct: 50,
      saltMode: 'percent',
      saltPercent: 2,
      saltGrams: 10,
      scaleMultiplier: 1,
    },
  },
];

export const HYDRATION_CHART_ROWS: HydrationChartRow[] = [
  {
    range: '55% – 60%',
    breadStyle: 'Sourdough Bagels, Pretzels, Pasta-Style Loaves',
    crumbAndCrust: 'Tight, uniform, very chewy crumb; thin satin crust after boiling.',
    difficulty: 'Low',
    presetId: 'stiff-bagels',
  },
  {
    range: '62% – 70%',
    breadStyle: 'Beginner Country Loaf, Sandwich Boule, Pain de Mie',
    crumbAndCrust: 'Even, soft tender crumb; holds tall scoring lines effortlessly.',
    difficulty: 'Low',
    presetId: 'beginner-country',
  },
  {
    range: '71% – 78%',
    breadStyle: 'Tartine Country Bread, Batard, French Miche',
    crumbAndCrust: 'Open, irregular honeycomb crumb; thin, shattering, blistered crust.',
    difficulty: 'Moderate',
    presetId: 'classic-tartine',
  },
  {
    range: '79% – 85%',
    breadStyle: 'High-Hydration Artisan Country, Pan de Cristal Prep',
    crumbAndCrust: 'Translucent, custard-like alveoli; requires coil folds and strong flour.',
    difficulty: 'Intermediate',
  },
  {
    range: '86% – 95%+',
    breadStyle: 'Focaccia, Ciabatta, Pan de Cristal',
    crumbAndCrust: 'Batter-like, ultra-open lacy interior; baked in oiled pans or heavily floured couche.',
    difficulty: 'Advanced',
    presetId: 'ciabatta-focaccia',
  },
];

export const FAQ_ITEMS: FAQItem[] = [
  {
    question: 'What is the best sourdough hydration for beginners?',
    answer:
      'For most new bakers, 68% to 72% true hydration is the sweet spot. At 70% hydration, dough made with standard bread flour feels supple and cohesive without sticking excessively to your hands or the bench, making shaping, tension building, and clean razor scoring much easier.',
  },
  {
    question: 'Does sourdough starter count towards hydration?',
    answer:
      'Yes. Your sourdough starter (or levain) contains both flour and water, and ignoring it skews your hydration calculation—especially at higher inoculation rates or with stiff/liquid starters. To find true hydration, divide starter weight by (1 + starter hydration / 100) to isolate the starter flour and starter water, then add both to your recipe totals.',
  },
  {
    question: 'How does whole wheat or rye flour affect hydration?',
    answer:
      'Whole wheat and rye flours retain their bran and germ, which absorb significantly more water than sifted white bread flour. A 75% hydration dough made with 40% whole wheat will feel noticeably firmer—closer to a 68% white dough—so bakers typically add 3% to 6% more water when increasing whole-grain percentages.',
  },
  {
    question: 'How do I calculate hydration for a stiff starter (50% hydration)?',
    answer:
      'For a 50% hydration stiff starter (two parts flour to one part water by weight), divide the starter weight by 1.50 to get the starter flour, and subtract that from the starter weight to get the starter water. For example, 90g of 50% stiff starter contributes 60g of flour and 30g of water to your total dough.',
  },
];

export function gramsToDisplayValue(grams: number, unit: Unit): number {
  if (unit === 'g') {
    return Math.round(grams * 10) / 10;
  }
  return Math.round((grams / GRAMS_PER_OUNCE) * 100) / 100;
}

export function displayValueToGrams(value: number, unit: Unit): number {
  if (unit === 'g') {
    return Math.max(0, value);
  }
  return Math.max(0, value * GRAMS_PER_OUNCE);
}

export function formatWeight(grams: number, unit: Unit): string {
  if (!Number.isFinite(grams) || grams < 0) return unit === 'g' ? '0g' : '0.00oz';
  if (unit === 'g') {
    const rounded = Math.round(grams * 10) / 10;
    const str = Number.isInteger(rounded) ? rounded.toFixed(0) : rounded.toFixed(1);
    return `${str}g`;
  }
  const oz = grams / GRAMS_PER_OUNCE;
  return `${oz.toFixed(2)}oz`;
}

export function formatNumberInput(grams: number, unit: Unit): string {
  if (!Number.isFinite(grams)) return '0';
  if (unit === 'g') {
    const rounded = Math.round(grams * 10) / 10;
    return Number.isInteger(rounded) ? rounded.toFixed(0) : rounded.toFixed(1);
  }
  const oz = grams / GRAMS_PER_OUNCE;
  return (Math.round(oz * 100) / 100).toString();
}

function isWholeGrainFlour(name: string): boolean {
  const lower = name.toLowerCase();
  return (
    lower.includes('whole') ||
    lower.includes('rye') ||
    lower.includes('spelt') ||
    lower.includes('einkorn') ||
    lower.includes('emmer') ||
    lower.includes('khorasan') ||
    lower.includes('kamut')
  );
}

export function calculateSourdough(state: RecipeState): CalculatedResult {
  const m = Math.max(0.1, state.scaleMultiplier);
  const scaledFloursRaw = state.flours.map((f) => ({
    id: f.id,
    name: f.name.trim() || 'Flour',
    weightGrams: Math.max(0, f.weightGrams) * m,
  }));

  const starterFlourName = state.starterFlourName?.trim() || 'Bread Flour';
  const addedFlourGrams = scaledFloursRaw.reduce((sum, f) => sum + f.weightGrams, 0);
  const addedWaterGrams = Math.max(0, state.waterGrams) * m;
  const starterGrams = Math.max(0, state.starterGrams) * m;
  const starterRatio = Math.max(0, state.starterHydrationPct) / 100;

  const starterFlourGrams = starterGrams / (1 + starterRatio);
  const starterWaterGrams = starterGrams - starterFlourGrams;

  const totalFlourGrams = addedFlourGrams + starterFlourGrams;

  // Enriched dough / add-ins scaled by multiplier
  const enrichedSpecs = [
    { key: 'milk', label: 'Whole Milk', raw: Math.max(0, state.milkGrams ?? 0), waterRatio: ENRICHED_WATER_RATIOS.milk },
    { key: 'butter', label: 'Butter', raw: Math.max(0, state.butterGrams ?? 0), waterRatio: ENRICHED_WATER_RATIOS.butter },
    { key: 'oil', label: 'Oil', raw: Math.max(0, state.oilGrams ?? 0), waterRatio: ENRICHED_WATER_RATIOS.oil },
    { key: 'egg', label: 'Eggs', raw: Math.max(0, state.eggGrams ?? 0), waterRatio: ENRICHED_WATER_RATIOS.egg },
    { key: 'honey', label: 'Honey / Malt', raw: Math.max(0, state.honeyGrams ?? 0), waterRatio: ENRICHED_WATER_RATIOS.honey },
  ];

  const scaledEnriched: EnrichedBreakdownItem[] = enrichedSpecs
    .filter((item) => item.raw > 0)
    .map((item) => {
      const weightGrams = item.raw * m;
      const waterGrams = weightGrams * item.waterRatio;
      return {
        key: item.key,
        label: item.label,
        weightGrams,
        waterGrams,
        waterPct: item.waterRatio * 100,
        pctOfTotalFlour: totalFlourGrams > 0 ? (weightGrams / totalFlourGrams) * 100 : 0,
      };
    });

  const enrichedWeightGrams = scaledEnriched.reduce((sum, i) => sum + i.weightGrams, 0);
  const enrichedWaterGrams = scaledEnriched.reduce((sum, i) => sum + i.waterGrams, 0);
  const hasEnriched = scaledEnriched.length > 0;

  const totalWaterGrams = addedWaterGrams + starterWaterGrams + enrichedWaterGrams;

  const trueHydrationPct = totalFlourGrams > 0 ? (totalWaterGrams / totalFlourGrams) * 100 : 0;
  const bakersWaterPct = totalFlourGrams > 0 ? (addedWaterGrams / totalFlourGrams) * 100 : 0;
  const inoculationPct = totalFlourGrams > 0 ? (starterGrams / totalFlourGrams) * 100 : 0;

  const saltGrams =
    state.saltMode === 'percent'
      ? (totalFlourGrams * Math.max(0, state.saltPercent)) / 100
      : Math.max(0, state.saltGrams) * m;

  const saltPercentOfTotalFlour =
    totalFlourGrams > 0 ? (saltGrams / totalFlourGrams) * 100 : 0;

  const totalDoughGrams = totalFlourGrams + starterWaterGrams + addedWaterGrams + enrichedWeightGrams + saltGrams;

  const mainWholeGrainGrams = scaledFloursRaw.reduce(
    (sum, f) => (isWholeGrainFlour(f.name) ? sum + f.weightGrams : sum),
    0
  );
  const starterWholeGrainGrams = isWholeGrainFlour(starterFlourName) ? starterFlourGrams : 0;
  const wholeGrainPct =
    totalFlourGrams > 0
      ? ((mainWholeGrainGrams + starterWholeGrainGrams) / totalFlourGrams) * 100
      : 0;

  const scaledFlours = scaledFloursRaw.map((f) => ({
    ...f,
    pctOfTotalFlour: totalFlourGrams > 0 ? (f.weightGrams / totalFlourGrams) * 100 : 0,
  }));

  return {
    addedFlourGrams,
    starterFlourGrams,
    starterWaterGrams,
    starterFlourName,
    totalFlourGrams,
    addedWaterGrams,
    enrichedWaterGrams,
    enrichedWeightGrams,
    hasEnriched,
    scaledEnriched,
    totalWaterGrams,
    starterGrams,
    saltGrams,
    saltPercentOfTotalFlour,
    totalDoughGrams,
    trueHydrationPct,
    bakersWaterPct,
    inoculationPct,
    wholeGrainPct,
    scaledFlours,
  };
}

export function calculateTargetHydration(state: TargetModeState): TargetCalculatedResult {
  const totalFlourGrams = Math.max(0, state.totalFlourGrams);
  const starterGrams = Math.max(0, state.starterGrams);
  const starterRatio = Math.max(0, state.starterHydrationPct) / 100;

  const starterFlourGrams = starterGrams / (1 + starterRatio);
  const starterWaterGrams = starterGrams - starterFlourGrams;
  const addedFlourNeededGrams = totalFlourGrams - starterFlourGrams;

  const targetTotalWaterGrams = (totalFlourGrams * Math.max(0, state.targetHydrationPct)) / 100;
  const addedWaterNeededGrams = targetTotalWaterGrams - starterWaterGrams;

  const saltGrams = (totalFlourGrams * Math.max(0, state.saltPercent)) / 100;
  const totalDoughGrams = totalFlourGrams + targetTotalWaterGrams + saltGrams;
  const inoculationPct = totalFlourGrams > 0 ? (starterGrams / totalFlourGrams) * 100 : 0;

  let isFeasible = true;
  let infeasibilityReason: string | null = null;

  if (addedFlourNeededGrams < 0) {
    isFeasible = false;
    infeasibilityReason =
      'Starter flour alone exceeds your Total Flour target. Increase Total Flour or reduce Starter Weight.';
  } else if (addedWaterNeededGrams < 0) {
    isFeasible = false;
    infeasibilityReason =
      'Your starter already supplies more water than needed for this target hydration. Raise Target Hydration % or use a stiffer/smaller starter.';
  }

  return {
    totalFlourGrams,
    addedFlourNeededGrams,
    starterGrams,
    starterFlourGrams,
    starterWaterGrams,
    targetTotalWaterGrams,
    addedWaterNeededGrams,
    saltGrams,
    totalDoughGrams,
    inoculationPct,
    isFeasible,
    infeasibilityReason,
  };
}

export function getHydrationTier(hydrationPct: number): HydrationTier {
  if (hydrationPct < 62) {
    return {
      id: 'stiff',
      label: 'Stiff Dough',
      rangeLabel: '< 62%',
      styleSummary: 'Bagels, Pretzels & Braided Loaves',
      handlingGuide:
        'Firm, low-moisture dough. Knead firmly or use a spiral/stand mixer; holds dense structure and crisp boiled shapes.',
      accentBg: 'bg-amber-50',
      accentText: 'text-amber-900',
      accentBorder: 'border-amber-200',
    };
  }
  if (hydrationPct <= 70.5) {
    return {
      id: 'beginner',
      label: 'Beginner Friendly',
      rangeLabel: '62% – 70%',
      styleSummary: 'Easy-to-Shape Country Boule',
      handlingGuide:
        'Supple, cohesive, and forgiving on the bench. Builds surface tension cleanly and yields tall, well-defined scoring ears.',
      accentBg: 'bg-emerald-50',
      accentText: 'text-emerald-900',
      accentBorder: 'border-emerald-200',
    };
  }
  if (hydrationPct <= 78.5) {
    return {
      id: 'artisan',
      label: 'Open Crumb / Artisan',
      rangeLabel: '71% – 78%',
      styleSummary: 'Classic Tartine & Batard',
      handlingGuide:
        'Balanced artisanal dough for an open honeycomb crumb. Perform 3–4 sets of stretch-and-folds spaced 30 minutes apart.',
      accentBg: 'bg-orange-50',
      accentText: 'text-[#9A3412]',
      accentBorder: 'border-orange-200',
    };
  }
  if (hydrationPct <= 85.5) {
    return {
      id: 'wet',
      label: 'Wet / Coil Folds Needed',
      rangeLabel: '79% – 85%',
      styleSummary: 'High-Hydration Country & Ciabatta',
      handlingGuide:
        'Extensible, slack dough requiring high-protein bread flour, bassinage (held-back water), and gentle coil folds.',
      accentBg: 'bg-rose-50',
      accentText: 'text-rose-900',
      accentBorder: 'border-rose-200',
    };
  }
  return {
    id: 'batter',
    label: 'Batter-Like / Pan Dough',
    rangeLabel: '> 85%',
    styleSummary: 'Focaccia & Pan de Cristal',
    handlingGuide:
      'Pourable, ultra-hydrated dough. Ferment in a well-oiled baking pan or use lamination and strong gluten development.',
    accentBg: 'bg-red-50',
    accentText: 'text-red-900',
    accentBorder: 'border-red-200',
  };
}

export function formatRecipeClipboardText(
  state: RecipeState,
  result: CalculatedResult,
  unit: Unit
): string {
  const tier = getHydrationTier(result.trueHydrationPct);
  const scaleLabel =
    state.scaleMultiplier === 1 ? '1x Batch' : `${state.scaleMultiplier}x Scaled Batch`;

  const flourLines = result.scaledFlours
    .map(
      (f) =>
        `  - ${f.name}: ${formatWeight(f.weightGrams, unit)} (${f.pctOfTotalFlour.toFixed(1)}%)`
    )
    .join('\n');

  const enrichedLines = result.scaledEnriched.map(
    (item) =>
      `  - ${item.label}: ${formatWeight(item.weightGrams, unit)} (${item.pctOfTotalFlour.toFixed(1)}%${item.waterGrams > 0 ? `, adds ${formatWeight(item.waterGrams, unit)} water` : ''})`
  );

  const starterFlourTag =
    result.starterFlourName !== 'Bread Flour' ? `, ${result.starterFlourName}` : '';

  return [
    `SOURDOUGH FORMULA (${result.trueHydrationPct.toFixed(1)}% True Hydration · ${scaleLabel})`,
    `Style: ${tier.label} — ${tier.styleSummary}`,
    ``,
    `INGREDIENTS (Added to Bowl):`,
    flourLines,
    `  - Water: ${formatWeight(result.addedWaterGrams, unit)} (${result.bakersWaterPct.toFixed(1)}%)`,
    `  - Sourdough Starter (${state.starterHydrationPct}% hyd.${starterFlourTag}): ${formatWeight(result.starterGrams, unit)} (${result.inoculationPct.toFixed(1)}% inoc.)`,
    `  - Salt: ${formatWeight(result.saltGrams, unit)} (${result.saltPercentOfTotalFlour.toFixed(1)}%)`,
    ...enrichedLines,
    ``,
    `TRUE BAKER'S TOTALS (Including Starter${result.hasEnriched ? ' & Enriched Liquids' : ''}):`,
    `  - Total Flour: ${formatWeight(result.totalFlourGrams, unit)} (100%)`,
    `  - Total Water: ${formatWeight(result.totalWaterGrams, unit)} (${result.trueHydrationPct.toFixed(1)}%)`,
    `  - Total Dough Weight: ${formatWeight(result.totalDoughGrams, unit)}`,
    ``,
    `Calculated at https://sourdoughhydrationcalculator.online`,
  ].join('\n');
}

export function calculateWaterTemperature(state: WaterTempState): WaterTempResult {
  const requiredWaterTemp =
    state.desiredDoughTemp * 4 -
    state.roomTemp -
    state.flourTemp -
    state.starterTemp -
    state.frictionFactor;

  const altUnit: TempUnit = state.unit === 'F' ? 'C' : 'F';
  const altUnitTemp =
    state.unit === 'F'
      ? ((requiredWaterTemp - 32) * 5) / 9
      : (requiredWaterTemp * 9) / 5 + 32;

  const tempF = state.unit === 'F' ? requiredWaterTemp : altUnitTemp;
  let advisory: string | null = null;
  let advisoryTone: 'info' | 'warning' | null = null;

  if (tempF > 110) {
    advisory = 'Water is hot enough to weaken wild yeast—aim slightly cooler and ferment longer.';
    advisoryTone = 'warning';
  } else if (tempF < 45) {
    advisory = 'Very chilled water needed—consider mixing with ice water to keep dough temperature down.';
    advisoryTone = 'info';
  }

  return {
    requiredWaterTemp,
    altUnitTemp,
    altUnit,
    advisory,
    advisoryTone,
  };
}

export function encodeRecipeToSearchParams(state: RecipeState, unit: Unit): string {
  const params = new URLSearchParams();
  params.set(
    'f',
    state.flours.map((f) => `${f.name}:${Math.round(f.weightGrams * 10) / 10}`).join(',')
  );
  params.set('w', String(Math.round(state.waterGrams * 10) / 10));
  params.set('st', String(Math.round(state.starterGrams * 10) / 10));
  params.set('sh', String(Math.round(state.starterHydrationPct * 10) / 10));
  if (state.starterFlourName && state.starterFlourName !== 'Bread Flour') {
    params.set('sf', state.starterFlourName);
  }
  if (state.saltMode === 'weight') {
    params.set('sm', 'w');
    params.set('sg', String(Math.round(state.saltGrams * 10) / 10));
  } else {
    params.set('sp', String(Math.round(state.saltPercent * 10) / 10));
  }
  if (state.scaleMultiplier !== 1) {
    params.set('m', String(Math.round(state.scaleMultiplier * 100) / 100));
  }
  if (unit === 'oz') params.set('u', 'oz');
  if (state.milkGrams && state.milkGrams > 0) params.set('mk', String(Math.round(state.milkGrams)));
  if (state.butterGrams && state.butterGrams > 0) params.set('bt', String(Math.round(state.butterGrams)));
  if (state.oilGrams && state.oilGrams > 0) params.set('ol', String(Math.round(state.oilGrams)));
  if (state.eggGrams && state.eggGrams > 0) params.set('eg', String(Math.round(state.eggGrams)));
  if (state.honeyGrams && state.honeyGrams > 0) params.set('hn', String(Math.round(state.honeyGrams)));
  return params.toString();
}

export function decodeRecipeFromSearchParams(
  search: string
): { state: RecipeState; unit?: Unit; hasAdvanced: boolean } | null {
  const params = new URLSearchParams(search);
  const fParam = params.get('f');
  if (!fParam) return null;

  const parseNum = (key: string, fallback: number, max = 50000): number => {
    const raw = params.get(key);
    if (raw === null) return fallback;
    const n = Number.parseFloat(raw);
    if (!Number.isFinite(n) || n < 0) return fallback;
    return Math.min(max, n);
  };

  const flours: FlourItem[] = fParam
    .split(',')
    .slice(0, 3)
    .map((entry, idx) => {
      const [nameRaw, weightRaw] = entry.split(':');
      const name = (nameRaw || 'Bread Flour').trim().slice(0, 40);
      const parsedW = Number.parseFloat(weightRaw ?? '');
      const weightGrams =
        Number.isFinite(parsedW) && parsedW >= 0 ? Math.min(50000, parsedW) : 0;
      return {
        id: `flour-url-${idx + 1}`,
        name,
        weightGrams,
      };
    });

  if (flours.length === 0) return null;

  const starterFlourName = params.get('sf')?.trim().slice(0, 40) || undefined;
  const milkGrams = parseNum('mk', 0);
  const butterGrams = parseNum('bt', 0);
  const oilGrams = parseNum('ol', 0);
  const eggGrams = parseNum('eg', 0);
  const honeyGrams = parseNum('hn', 0);

  const hasAdvanced = Boolean(
    (starterFlourName && starterFlourName !== 'Bread Flour') ||
      milkGrams > 0 ||
      butterGrams > 0 ||
      oilGrams > 0 ||
      eggGrams > 0 ||
      honeyGrams > 0
  );

  const unit: Unit | undefined = params.get('u') === 'oz' ? 'oz' : params.get('u') === 'g' ? 'g' : undefined;

  const state: RecipeState = {
    flours,
    waterGrams: parseNum('w', 340),
    starterGrams: parseNum('st', 100),
    starterHydrationPct: parseNum('sh', 100, 300),
    starterFlourName,
    saltMode: params.get('sm') === 'w' ? 'weight' : 'percent',
    saltPercent: parseNum('sp', 2, 10),
    saltGrams: parseNum('sg', 10),
    scaleMultiplier: Math.max(0.1, parseNum('m', 1, 50)),
    milkGrams,
    butterGrams,
    oilGrams,
    eggGrams,
    honeyGrams,
  };

  return { state, unit, hasAdvanced };
}

