'use client';

import { useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { motion, useReducedMotion } from 'motion/react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowRight,
  Check,
  Copy,
  Printer,
  RotateCcw,
} from 'lucide-react';
import {
  Unit,
  displayValueToGrams,
  formatNumberInput,
  formatWeight,
} from '@/lib/sourdough-math';
import {
  DEFAULT_STARTER_FEED_STATE,
  DEFAULT_STARTER_TARGET_STATE,
  STARTER_PRESETS,
  StarterCalculatorMode,
  StarterFeedState,
  StarterTargetState,
  calculateStarterFeed,
  calculateStarterTarget,
  formatStarterFeedClipboard,
  formatStarterTargetClipboard,
  getStarterTier,
} from '@/lib/starter-math';
import { trackEvent } from '@/lib/analytics';

interface WeightInputProps {
  id: string;
  grams: number;
  unit: Unit;
  ariaLabel: string;
  onChangeGrams: (grams: number) => void;
}

function WeightInput({ id, grams, unit, ariaLabel, onChangeGrams }: WeightInputProps) {
  const [focused, setFocused] = useState(false);
  const [draft, setDraft] = useState<string>(() => formatNumberInput(grams, unit));

  return (
    <div className="relative flex w-32 shrink-0 items-center sm:w-36">
      <input
        id={id}
        type="number"
        inputMode="decimal"
        min={0}
        step={unit === 'g' ? '1' : '0.1'}
        aria-label={ariaLabel}
        value={focused ? draft : formatNumberInput(grams, unit)}
        onFocus={(e) => {
          setFocused(true);
          setDraft(formatNumberInput(grams, unit));
          e.currentTarget.select();
        }}
        onChange={(e) => {
          const raw = e.target.value;
          setDraft(raw);
          if (raw.trim() === '') {
            onChangeGrams(0);
            return;
          }
          const parsed = Number.parseFloat(raw);
          if (!Number.isNaN(parsed) && parsed >= 0) {
            onChangeGrams(displayValueToGrams(parsed, unit));
          }
        }}
        onBlur={() => {
          setFocused(false);
          setDraft(formatNumberInput(grams, unit));
        }}
        className="h-10 w-full rounded-lg border border-stone-300 bg-white pr-9 pl-3 font-mono text-sm font-medium text-[#1C1917] tabular-nums transition-colors focus:border-[#C2410C] focus:outline-none focus:ring-2 focus:ring-[#C2410C]/20"
      />
      <span className="pointer-events-none absolute right-3 font-mono text-xs font-medium text-stone-400">
        {unit}
      </span>
    </div>
  );
}

const STARTER_SEGMENTS = [
  { label: 'Stiff', width: '25%', color: 'bg-amber-200/80' },
  { label: 'Firm', width: '25%', color: 'bg-emerald-200/80' },
  { label: 'Liquid', width: '25%', color: 'bg-orange-200/90' },
  { label: 'Runny', width: '25%', color: 'bg-rose-200/90' },
];

function StarterConsistencyBar({ hydrationPct }: { hydrationPct: number }) {
  const prefersReducedMotion = useReducedMotion();
  const tier = getStarterTier(hydrationPct);
  const clamped = Math.min(140, Math.max(40, hydrationPct));
  const positionPct = ((clamped - 40) / (140 - 40)) * 100;

  return (
    <div className="space-y-3.5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-stone-500">
            Starter Texture &amp; Profile
          </span>
          <div className="mt-1 flex flex-wrap items-center gap-2 text-sm">
            <span className={`font-semibold ${tier.accentText}`}>{tier.label}</span>
            <span className="text-stone-400" aria-hidden="true">
              ·
            </span>
            <span className="text-stone-700">{tier.flavorProfile}</span>
          </div>
        </div>
        <span className="font-mono text-xs font-medium text-stone-500 tabular-nums">
          Band: {tier.rangeLabel}
        </span>
      </div>

      <div className="relative pt-1 pb-4">
        <div
          className="flex h-3 w-full overflow-hidden rounded-full border border-stone-200/80"
          role="meter"
          aria-label="Starter hydration consistency meter"
          aria-valuemin={40}
          aria-valuemax={140}
          aria-valuenow={Math.round(hydrationPct * 10) / 10}
        >
          {STARTER_SEGMENTS.map((seg) => (
            <div
              key={seg.label}
              style={{ width: seg.width }}
              className={`${seg.color} border-r border-white/60 last:border-r-0`}
            />
          ))}
        </div>

        <motion.div
          className="pointer-events-none absolute top-0 -ml-2 flex flex-col items-center"
          initial={false}
          animate={{ left: `${positionPct}%` }}
          transition={
            prefersReducedMotion
              ? { duration: 0 }
              : { type: 'spring', stiffness: 320, damping: 28 }
          }
          style={{ left: `${positionPct}%` }}
        >
          <div className="h-5 w-4 rounded-sm border-2 border-white bg-[#C2410C] shadow-sm" />
        </motion.div>

        <div className="mt-2 flex justify-between font-mono text-[11px] text-stone-500 tabular-nums">
          <span>40%</span>
          <span>65%</span>
          <span>90%</span>
          <span>115%</span>
          <span>140%+</span>
        </div>
      </div>

      <div className={`rounded-xl border p-3.5 ${tier.accentBg} ${tier.accentBorder}`}>
        <p className={`text-sm leading-relaxed ${tier.accentText}`}>
          <span className="font-semibold">Baker&apos;s Note: </span>
          {tier.guidance}
        </p>
      </div>
    </div>
  );
}

const FEED_RATIO_OPTIONS = [
  { label: '1:1:1', flour: 1, water: 1 },
  { label: '1:2:2', flour: 2, water: 2 },
  { label: '1:3:3', flour: 3, water: 3 },
  { label: '1:5:5', flour: 5, water: 5 },
  { label: '1:10:10', flour: 10, water: 10 },
];

export function StarterHydrationCalculator() {
  const [mode, setMode] = useState<StarterCalculatorMode>('feed');
  const [unit, setUnit] = useState<Unit>('g');
  const [activePresetId, setActivePresetId] = useState<string | null>('overnight-122');
  const [feedState, setFeedState] = useState<StarterFeedState>(DEFAULT_STARTER_FEED_STATE);
  const [targetState, setTargetState] = useState<StarterTargetState>(
    DEFAULT_STARTER_TARGET_STATE
  );
  const [copied, setCopied] = useState(false);
  const hasInteractedRef = useRef(false);

  const feedResult = useMemo(() => calculateStarterFeed(feedState), [feedState]);
  const targetResult = useMemo(() => calculateStarterTarget(targetState), [targetState]);

  const handleLoadPreset = (presetId: string) => {
    const preset = STARTER_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setActivePresetId(preset.id);
    if (preset.mode === 'feed' && preset.feedState) {
      setMode('feed');
      setFeedState({ ...preset.feedState });
    } else if (preset.mode === 'target' && preset.targetState) {
      setMode('target');
      setTargetState({ ...preset.targetState });
    }
    trackEvent('starter_preset_loaded', { preset_id: preset.id });
  };

  const handleReset = () => {
    setFeedState({ ...DEFAULT_STARTER_FEED_STATE });
    setTargetState({ ...DEFAULT_STARTER_TARGET_STATE });
    setActivePresetId('overnight-122');
  };

  const handleCopy = async () => {
    try {
      const text =
        mode === 'feed'
          ? formatStarterFeedClipboard(feedState, feedResult, unit)
          : formatStarterTargetClipboard(targetState, targetResult, unit);
      await navigator.clipboard.writeText(text);
      setCopied(true);
      trackEvent('starter_formula_copied', { mode, unit });
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API unavailable
    }
  };

  return (
    <section
      id="starter-calculator"
      aria-label="Interactive Sourdough Starter Hydration & Ratio Calculator"
      className="mx-auto max-w-6xl px-4 pt-6 pb-12 sm:px-6 sm:pt-8"
      onChangeCapture={() => {
        if (!hasInteractedRef.current) {
          hasInteractedRef.current = true;
          trackEvent('starter_calculator_used', { mode });
        }
      }}
    >
      {/* Headline & Mode Controls */}
      <div className="no-print mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="max-w-2xl">
          <h1 className="font-serif text-3xl font-semibold tracking-tight text-[#1C1917] sm:text-4xl [text-wrap:balance]">
            Sourdough Starter Hydration &amp; Ratio Calculator
          </h1>
          <p className="mt-1.5 text-sm leading-relaxed text-stone-600 sm:text-base">
            Calculate true starter hydration across feeding ratios (1:1:1 to 1:10:10),
            convert liquid starter to stiff levain, or build an exact levain weight.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div
            role="tablist"
            aria-label="Starter calculator mode"
            className="inline-flex rounded-lg border border-stone-200 bg-stone-100/90 p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'feed'}
              onClick={() => {
                setMode('feed');
                trackEvent('starter_mode_switched', { mode: 'feed' });
              }}
              className={`h-9 rounded-md px-3.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                mode === 'feed'
                  ? 'bg-white text-[#1C1917] shadow-xs'
                  : 'text-stone-600 hover:text-[#1C1917]'
              }`}
            >
              Ratio &amp; Hydration
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'target'}
              onClick={() => {
                setMode('target');
                trackEvent('starter_mode_switched', { mode: 'target' });
              }}
              className={`h-9 rounded-md px-3.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                mode === 'target'
                  ? 'bg-white text-[#1C1917] shadow-xs'
                  : 'text-stone-600 hover:text-[#1C1917]'
              }`}
            >
              Target Levain Builder
            </button>
          </div>

          <div
            role="group"
            aria-label="Measurement unit"
            className="inline-flex rounded-lg border border-stone-200 bg-stone-100/90 p-1"
          >
            <button
              type="button"
              onClick={() => {
                setUnit('g');
                trackEvent('unit_switched', { unit: 'g', tool: 'starter' });
              }}
              aria-pressed={unit === 'g'}
              className={`h-9 rounded-md px-3 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                unit === 'g'
                  ? 'bg-[#1C1917] text-white'
                  : 'text-stone-600 hover:text-[#1C1917]'
              }`}
            >
              Grams (g)
            </button>
            <button
              type="button"
              onClick={() => {
                setUnit('oz');
                trackEvent('unit_switched', { unit: 'oz', tool: 'starter' });
              }}
              aria-pressed={unit === 'oz'}
              className={`h-9 rounded-md px-3 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                unit === 'oz'
                  ? 'bg-[#1C1917] text-white'
                  : 'text-stone-600 hover:text-[#1C1917]'
              }`}
            >
              Ounces (oz)
            </button>
          </div>
        </div>
      </div>

      {/* Print-Only Header */}
      <div className="hidden print-only mb-4 border-b border-stone-300 pb-3">
        <p className="text-xs uppercase tracking-wider text-stone-500">
          sourdoughhydrationcalculator.online · Starter &amp; Levain Sheet
        </p>
        <h2 className="font-serif text-2xl font-bold text-black">
          Sourdough Starter Hydration &amp; Feeding Ratio Breakdown
        </h2>
      </div>

      {/* Quick Presets */}
      <div className="no-print mb-5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 text-xs font-semibold uppercase tracking-wider text-stone-500">
            Presets:
          </span>
          {STARTER_PRESETS.map((preset) => {
            const isActive = activePresetId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleLoadPreset(preset.id)}
                title={preset.description}
                className={`inline-flex h-10 items-center gap-1.5 rounded-lg border px-3.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'border-[#C2410C] bg-[#C2410C]/8 text-[#9A3412] font-semibold'
                    : 'border-stone-200 bg-white text-stone-700 hover:border-stone-300 hover:bg-stone-50'
                }`}
              >
                <span>{preset.name}</span>
                <span className="font-mono text-[11px] opacity-80 tabular-nums">
                  ({preset.ratioBadge})
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {mode === 'feed' ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          {/* LEFT: FEEDING RATIO INPUTS */}
          <div className="no-print rounded-2xl border border-stone-200/90 bg-white p-5 sm:p-6 lg:col-span-6">
            <div className="space-y-5">
              {/* Existing Seed Starter Weight */}
              <div className="flex items-center justify-between gap-4">
                <div>
                  <label
                    htmlFor="seed-starter-weight"
                    className="text-sm font-semibold text-[#1C1917]"
                  >
                    Seed Starter Weight
                  </label>
                  <p className="text-xs text-stone-500 tabular-nums">
                    Split: {formatWeight(feedResult.seedFlourGrams, unit)} flour ·{' '}
                    {formatWeight(feedResult.seedWaterGrams, unit)} water
                  </p>
                </div>
                <WeightInput
                  id="seed-starter-weight"
                  grams={feedState.seedGrams}
                  unit={unit}
                  ariaLabel="Seed starter weight"
                  onChangeGrams={(g) => {
                    setActivePresetId(null);
                    setFeedState((prev) => ({ ...prev, seedGrams: g }));
                  }}
                />
              </div>

              <div className="border-t border-stone-200/80" />

              {/* Existing Seed Starter Hydration */}
              <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <label
                    htmlFor="seed-hydration-input"
                    className="text-sm font-semibold text-[#1C1917]"
                  >
                    Current Starter Hydration %
                  </label>
                  <p className="text-xs text-stone-500">
                    Hydration of the starter already in your jar
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  {[
                    { label: '50%', val: 50 },
                    { label: '100%', val: 100 },
                    { label: '125%', val: 125 },
                  ].map((opt) => (
                    <button
                      key={opt.val}
                      type="button"
                      onClick={() => {
                        setActivePresetId(null);
                        setFeedState((prev) => ({
                          ...prev,
                          seedHydrationPct: opt.val,
                        }));
                      }}
                      className={`h-9 rounded-md border px-2.5 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                        feedState.seedHydrationPct === opt.val
                          ? 'border-[#C2410C] bg-[#C2410C]/10 text-[#9A3412] font-semibold'
                          : 'border-stone-200 bg-stone-50 text-stone-700 hover:bg-stone-100'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                  <div className="relative w-24 shrink-0">
                    <input
                      id="seed-hydration-input"
                      type="number"
                      inputMode="decimal"
                      min={10}
                      max={300}
                      step={5}
                      value={feedState.seedHydrationPct}
                      onChange={(e) => {
                        const v = Number.parseFloat(e.target.value);
                        setActivePresetId(null);
                        setFeedState((prev) => ({
                          ...prev,
                          seedHydrationPct: Number.isNaN(v) ? 0 : Math.max(0, v),
                        }));
                      }}
                      className="h-9 w-full rounded-md border border-stone-300 bg-white pr-6 pl-2.5 font-mono text-xs font-semibold text-[#1C1917] tabular-nums focus:border-[#C2410C] focus:outline-none focus:ring-2 focus:ring-[#C2410C]/20"
                    />
                    <span className="pointer-events-none absolute top-1/2 right-2 -translate-y-1/2 font-mono text-xs text-stone-400">
                      %
                    </span>
                  </div>
                </div>
              </div>

              <div className="border-t border-stone-200/80" />

              {/* Feeding Ratio Quick Selector */}
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-[#1C1917]">
                    Feeding Ratio (Starter : Flour : Water)
                  </span>
                  <span className="font-mono text-xs font-semibold text-[#C2410C] tabular-nums">
                    {feedResult.ratioLabel}
                  </span>
                </div>
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {FEED_RATIO_OPTIONS.map((opt) => {
                    const isActive =
                      feedState.flourParts === opt.flour &&
                      feedState.waterParts === opt.water;
                    return (
                      <button
                        key={opt.label}
                        type="button"
                        onClick={() => {
                          setActivePresetId(null);
                          setFeedState((prev) => ({
                            ...prev,
                            flourParts: opt.flour,
                            waterParts: opt.water,
                          }));
                        }}
                        className={`h-9 rounded-lg border px-3 font-mono text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          isActive
                            ? 'border-[#1C1917] bg-[#1C1917] text-white'
                            : 'border-stone-200 bg-stone-50 text-stone-700 hover:bg-stone-100'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Flour Parts Slider & Input */}
              <div>
                <div className="flex items-center justify-between gap-4">
                  <label
                    htmlFor="flour-parts-input"
                    className="text-sm font-medium text-stone-700"
                  >
                    Fresh Flour Parts{' '}
                    <span className="font-mono text-xs text-stone-500">
                      ({formatWeight(feedResult.addedFlourGrams, unit)})
                    </span>
                  </label>
                  <input
                    id="flour-parts-input"
                    type="number"
                    inputMode="decimal"
                    min={0}
                    max={20}
                    step={0.25}
                    value={feedState.flourParts}
                    onChange={(e) => {
                      const v = Number.parseFloat(e.target.value);
                      setActivePresetId(null);
                      setFeedState((prev) => ({
                        ...prev,
                        flourParts: Number.isNaN(v) ? 0 : Math.max(0, v),
                      }));
                    }}
                    className="h-9 w-24 rounded-md border border-stone-300 bg-white px-2.5 text-right font-mono text-xs font-semibold text-[#1C1917] tabular-nums focus:border-[#C2410C] focus:outline-none focus:ring-2 focus:ring-[#C2410C]/20"
                  />
                </div>
                <input
                  type="range"
                  aria-label="Fresh flour parts slider"
                  className="crust-slider mt-2.5"
                  min={0.5}
                  max={10}
                  step={0.25}
                  value={Math.min(10, Math.max(0.5, feedState.flourParts))}
                  onChange={(e) => {
                    const v = Number.parseFloat(e.target.value);
                    if (!Number.isNaN(v)) {
                      setActivePresetId(null);
                      setFeedState((prev) => ({ ...prev, flourParts: v }));
                    }
                  }}
                />
              </div>

              {/* Water Parts Slider & Input */}
              <div>
                <div className="flex items-center justify-between gap-4">
                  <label
                    htmlFor="water-parts-input"
                    className="text-sm font-medium text-stone-700"
                  >
                    Fresh Water Parts{' '}
                    <span className="font-mono text-xs text-stone-500">
                      ({formatWeight(feedResult.addedWaterGrams, unit)})
                    </span>
                  </label>
                  <input
                    id="water-parts-input"
                    type="number"
                    inputMode="decimal"
                    min={0}
                    max={20}
                    step={0.25}
                    value={feedState.waterParts}
                    onChange={(e) => {
                      const v = Number.parseFloat(e.target.value);
                      setActivePresetId(null);
                      setFeedState((prev) => ({
                        ...prev,
                        waterParts: Number.isNaN(v) ? 0 : Math.max(0, v),
                      }));
                    }}
                    className="h-9 w-24 rounded-md border border-stone-300 bg-white px-2.5 text-right font-mono text-xs font-semibold text-[#1C1917] tabular-nums focus:border-[#C2410C] focus:outline-none focus:ring-2 focus:ring-[#C2410C]/20"
                  />
                </div>
                <input
                  type="range"
                  aria-label="Fresh water parts slider"
                  className="crust-slider mt-2.5"
                  min={0}
                  max={10}
                  step={0.25}
                  value={Math.min(10, Math.max(0, feedState.waterParts))}
                  onChange={(e) => {
                    const v = Number.parseFloat(e.target.value);
                    if (!Number.isNaN(v)) {
                      setActivePresetId(null);
                      setFeedState((prev) => ({ ...prev, waterParts: v }));
                    }
                  }}
                />
              </div>
            </div>

            {/* Mobile Sticky Live Bar */}
            <div
              aria-live="polite"
              className="sticky bottom-0 z-30 -mx-5 -mb-5 mt-5 flex items-center justify-between gap-3 rounded-b-2xl border-t border-stone-200 bg-white/95 px-5 py-3 backdrop-blur-md shadow-[0_-8px_24px_-12px_rgba(28,25,23,0.18)] sm:-mx-6 sm:-mb-6 sm:px-6 lg:hidden"
            >
              <div className="min-w-0">
                <span className="block text-[10px] font-semibold uppercase tracking-wider text-stone-500">
                  True Starter Hydration
                </span>
                <div className="flex items-baseline gap-2">
                  <span className="font-serif text-2xl font-bold leading-none text-[#C2410C] tabular-nums">
                    {feedResult.resultingHydrationPct.toFixed(1)}%
                  </span>
                  <span className="truncate font-mono text-xs font-medium text-stone-600 tabular-nums">
                    {formatWeight(feedResult.totalYieldGrams, unit)} yield
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  document
                    .getElementById('starter-results-card')
                    ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }}
                className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-lg bg-[#C2410C] px-3.5 text-xs font-semibold text-white transition-colors hover:bg-[#9A3412] cursor-pointer whitespace-nowrap"
              >
                <span>Breakdown</span>
                <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* RIGHT: FEEDING RATIO OUTPUTS */}
          <div
            id="starter-results-card"
            className="print-clean-card scroll-mt-4 rounded-2xl border border-stone-200/90 bg-white p-5 sm:p-6 lg:col-span-6"
          >
            <div className="flex flex-wrap items-end justify-between gap-4 border-b border-stone-200/80 pb-5">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                  Resulting True Hydration
                </span>
                <div className="mt-1 font-serif text-5xl font-bold tracking-tight text-[#C2410C] sm:text-6xl tabular-nums">
                  {feedResult.resultingHydrationPct.toFixed(1)}%
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4 text-right sm:gap-6">
                <div>
                  <span className="block text-[11px] font-semibold uppercase tracking-wider text-stone-500">
                    Ratio
                  </span>
                  <span className="mt-0.5 block font-mono text-base font-semibold text-[#1C1917] tabular-nums sm:text-lg">
                    {feedResult.ratioLabel}
                  </span>
                </div>
                <div>
                  <span className="block text-[11px] font-semibold uppercase tracking-wider text-stone-500">
                    Feed Hyd.
                  </span>
                  <span className="mt-0.5 block font-mono text-base font-semibold text-[#1C1917] tabular-nums sm:text-lg">
                    {feedResult.feedHydrationPct.toFixed(0)}%
                  </span>
                </div>
                <div>
                  <span className="block text-[11px] font-semibold uppercase tracking-wider text-stone-500">
                    Total Yield
                  </span>
                  <span className="mt-0.5 block font-mono text-base font-semibold text-[#1C1917] tabular-nums sm:text-lg">
                    {formatWeight(feedResult.totalYieldGrams, unit)}
                  </span>
                </div>
              </div>
            </div>

            <div className="border-b border-stone-200/80 py-5">
              <StarterConsistencyBar hydrationPct={feedResult.resultingHydrationPct} />
            </div>

            {/* Breakdown Table */}
            <div className="py-5">
              <h2 className="mb-3 text-sm font-semibold text-[#1C1917]">
                Seed Starter vs. Fresh Feed Breakdown
              </h2>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-stone-200 text-left text-[11px] font-semibold uppercase tracking-wider text-stone-500">
                      <th className="py-2 pr-3 font-semibold">Component</th>
                      <th className="py-2 px-2 text-right font-semibold">Seed Starter</th>
                      <th className="py-2 px-2 text-right font-semibold">Fresh Feed</th>
                      <th className="py-2 pl-2 text-right font-semibold">Final Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    <tr>
                      <td className="py-2.5 pr-3 font-medium text-[#1C1917]">Flour</td>
                      <td className="py-2.5 px-2 text-right font-mono text-stone-600 tabular-nums">
                        {formatWeight(feedResult.seedFlourGrams, unit)}
                      </td>
                      <td className="py-2.5 px-2 text-right font-mono text-stone-700 tabular-nums">
                        +{formatWeight(feedResult.addedFlourGrams, unit)}
                      </td>
                      <td className="py-2.5 pl-2 text-right font-mono font-semibold text-[#1C1917] tabular-nums">
                        {formatWeight(feedResult.totalFlourGrams, unit)}
                      </td>
                    </tr>
                    <tr>
                      <td className="py-2.5 pr-3 font-medium text-[#1C1917]">Water</td>
                      <td className="py-2.5 px-2 text-right font-mono text-stone-600 tabular-nums">
                        {formatWeight(feedResult.seedWaterGrams, unit)}
                      </td>
                      <td className="py-2.5 px-2 text-right font-mono text-stone-700 tabular-nums">
                        +{formatWeight(feedResult.addedWaterGrams, unit)}
                      </td>
                      <td className="py-2.5 pl-2 text-right font-mono font-semibold text-[#C2410C] tabular-nums">
                        {formatWeight(feedResult.totalWaterGrams, unit)}
                      </td>
                    </tr>
                  </tbody>
                  <tfoot>
                    <tr className="border-t-2 border-stone-200 font-semibold text-[#1C1917]">
                      <td className="pt-3 pr-3">Total Active Levain</td>
                      <td className="pt-3 px-2 text-right font-mono text-stone-600 tabular-nums">
                        {formatWeight(feedResult.seedGrams, unit)}
                      </td>
                      <td className="pt-3 px-2 text-right font-mono text-stone-600 tabular-nums">
                        +{formatWeight(feedResult.addedFlourGrams + feedResult.addedWaterGrams, unit)}
                      </td>
                      <td className="pt-3 pl-2 text-right font-mono text-base text-[#1C1917] tabular-nums">
                        {formatWeight(feedResult.totalYieldGrams, unit)}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>

            {/* Action Bar */}
            <div className="no-print flex flex-wrap items-center gap-2.5 border-t border-stone-200/80 pt-4">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#C2410C] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#9A3412] cursor-pointer whitespace-nowrap shrink-0"
              >
                {copied ? (
                  <>
                    <Check className="h-4 w-4" aria-hidden="true" />
                    <span>Copied Feed</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" aria-hidden="true" />
                    <span>Copy Feed</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  trackEvent('print_sheet_clicked', { mode: 'starter-feed' });
                  window.print();
                }}
                className="inline-flex h-10 items-center gap-2 rounded-lg border border-stone-300 bg-white px-4 text-sm font-medium text-[#1C1917] transition-colors hover:bg-stone-50 cursor-pointer whitespace-nowrap shrink-0"
              >
                <Printer className="h-4 w-4 text-stone-600" aria-hidden="true" />
                <span>Print Sheet</span>
              </button>

              <button
                type="button"
                onClick={handleReset}
                className="ml-auto inline-flex h-10 items-center gap-1.5 rounded-lg px-3 text-xs font-semibold text-stone-500 transition-colors hover:bg-stone-100 hover:text-[#1C1917] cursor-pointer whitespace-nowrap shrink-0"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reset</span>
              </button>
            </div>

            {/* Internal Link CTA back to Main Dough Hydration Calculator */}
            <div className="no-print mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-stone-200/80 bg-[#FAF8F5] px-4 py-3 text-xs sm:text-sm">
              <span className="text-stone-600">
                Ready to mix your loaf with this{' '}
                <strong className="font-semibold text-[#1C1917] tabular-nums">
                  {feedResult.resultingHydrationPct.toFixed(0)}%
                </strong>{' '}
                starter?
              </span>
              <Link
                href="/"
                className="inline-flex items-center gap-1 font-semibold text-[#C2410C] underline-offset-4 hover:underline whitespace-nowrap"
              >
                <span>Open Full Dough Calculator</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      ) : (
        /* TAB 2: TARGET LEVAIN BUILDER */
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          {/* LEFT: TARGET LEVAIN INPUTS */}
          <div className="no-print rounded-2xl border border-stone-200/90 bg-white p-5 sm:p-6 lg:col-span-6">
            <h2 className="font-serif text-xl font-semibold text-[#1C1917]">
              Target Levain Builder
            </h2>
            <p className="mt-1 text-sm text-stone-600">
              Enter how much active levain your recipe calls for and your desired
              hydration—we&apos;ll calculate exact jar weights with zero waste.
            </p>

            <div className="mt-5 space-y-5">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <label
                    htmlFor="target-levain-yield"
                    className="text-sm font-semibold text-[#1C1917]"
                  >
                    Levain Needed for Dough
                  </label>
                  <p className="text-xs text-stone-500">Exact amount required by recipe</p>
                </div>
                <WeightInput
                  id="target-levain-yield"
                  grams={targetState.targetYieldGrams}
                  unit={unit}
                  ariaLabel="Target levain weight needed for dough"
                  onChangeGrams={(g) => {
                    setActivePresetId(null);
                    setTargetState((prev) => ({ ...prev, targetYieldGrams: g }));
                  }}
                />
              </div>

              <div className="flex items-center justify-between gap-4">
                <div>
                  <label
                    htmlFor="target-extra-reserve"
                    className="text-sm font-semibold text-[#1C1917]"
                  >
                    Mother Starter Reserve
                  </label>
                  <p className="text-xs text-stone-500">Extra buffer to keep your jar alive</p>
                </div>
                <WeightInput
                  id="target-extra-reserve"
                  grams={targetState.extraReserveGrams}
                  unit={unit}
                  ariaLabel="Extra reserve weight to keep starter"
                  onChangeGrams={(g) => {
                    setActivePresetId(null);
                    setTargetState((prev) => ({ ...prev, extraReserveGrams: g }));
                  }}
                />
              </div>

              <div className="border-t border-stone-200/80" />

              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <label
                  htmlFor="target-seed-hydration"
                  className="text-sm font-medium text-stone-700"
                >
                  Current Seed Hydration %
                </label>
                <div className="flex flex-wrap items-center gap-1.5">
                  {[50, 100, 125].map((pct) => (
                    <button
                      key={pct}
                      type="button"
                      onClick={() => {
                        setActivePresetId(null);
                        setTargetState((prev) => ({
                          ...prev,
                          seedHydrationPct: pct,
                        }));
                      }}
                      className={`h-9 rounded-md border px-2.5 text-xs font-medium cursor-pointer ${
                        targetState.seedHydrationPct === pct
                          ? 'border-[#C2410C] bg-[#C2410C]/10 text-[#9A3412] font-semibold'
                          : 'border-stone-200 bg-stone-50 text-stone-700 hover:bg-stone-100'
                      }`}
                    >
                      {pct}%
                    </button>
                  ))}
                  <div className="relative w-24 shrink-0">
                    <input
                      id="target-seed-hydration"
                      type="number"
                      min={10}
                      max={300}
                      step={5}
                      value={targetState.seedHydrationPct}
                      onChange={(e) => {
                        const v = Number.parseFloat(e.target.value);
                        setActivePresetId(null);
                        setTargetState((prev) => ({
                          ...prev,
                          seedHydrationPct: Number.isNaN(v) ? 0 : Math.max(0, v),
                        }));
                      }}
                      className="h-9 w-full rounded-md border border-stone-300 bg-white pr-6 pl-2.5 font-mono text-xs font-semibold text-[#1C1917] tabular-nums focus:border-[#C2410C] focus:outline-none focus:ring-2 focus:ring-[#C2410C]/20"
                    />
                    <span className="pointer-events-none absolute top-1/2 right-2 -translate-y-1/2 font-mono text-xs text-stone-400">
                      %
                    </span>
                  </div>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between gap-4">
                  <label
                    htmlFor="target-levain-hydration"
                    className="text-sm font-semibold text-[#1C1917]"
                  >
                    Desired Levain Hydration %
                  </label>
                  <div className="relative w-28 shrink-0">
                    <input
                      id="target-levain-hydration"
                      type="number"
                      inputMode="decimal"
                      min={40}
                      max={200}
                      step={5}
                      value={targetState.targetHydrationPct}
                      onChange={(e) => {
                        const v = Number.parseFloat(e.target.value);
                        setActivePresetId(null);
                        setTargetState((prev) => ({
                          ...prev,
                          targetHydrationPct: Number.isNaN(v) ? 0 : Math.max(0, v),
                        }));
                      }}
                      className="h-10 w-full rounded-lg border border-stone-300 bg-white pr-7 pl-3 font-mono text-sm font-semibold text-[#1C1917] tabular-nums focus:border-[#C2410C] focus:outline-none focus:ring-2 focus:ring-[#C2410C]/20"
                    />
                    <span className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 font-mono text-xs text-stone-400">
                      %
                    </span>
                  </div>
                </div>
                <input
                  type="range"
                  aria-label="Target levain hydration slider"
                  className="crust-slider mt-3"
                  min={45}
                  max={140}
                  step={5}
                  value={Math.min(140, Math.max(45, targetState.targetHydrationPct))}
                  onChange={(e) => {
                    const v = Number.parseFloat(e.target.value);
                    if (!Number.isNaN(v)) {
                      setActivePresetId(null);
                      setTargetState((prev) => ({ ...prev, targetHydrationPct: v }));
                    }
                  }}
                />
                <div className="mt-1 flex justify-between font-mono text-[11px] text-stone-400 tabular-nums">
                  <span>50% Stiff</span>
                  <span>80% Firm</span>
                  <span>100% Liquid</span>
                  <span>140% Runny</span>
                </div>
              </div>

              <div className="border-t border-stone-200/80" />

              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-[#1C1917]">
                    Flour-to-Seed Ratio (1 : X)
                  </span>
                  <span className="font-mono text-xs font-semibold text-stone-600 tabular-nums">
                    1:{targetState.flourRatioPerSeed} flour
                  </span>
                </div>
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {[1, 2, 3, 5, 10].map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => {
                        setActivePresetId(null);
                        setTargetState((prev) => ({ ...prev, flourRatioPerSeed: r }));
                      }}
                      className={`h-9 rounded-lg border px-3 font-mono text-xs font-semibold cursor-pointer ${
                        targetState.flourRatioPerSeed === r
                          ? 'border-[#1C1917] bg-[#1C1917] text-white'
                          : 'border-stone-200 bg-stone-50 text-stone-700 hover:bg-stone-100'
                      }`}
                    >
                      1:{r}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Mobile Sticky Live Bar (Target Mode) */}
            <div
              aria-live="polite"
              className="sticky bottom-0 z-30 -mx-5 -mb-5 mt-5 flex items-center justify-between gap-3 rounded-b-2xl border-t border-stone-200 bg-white/95 px-5 py-3 backdrop-blur-md shadow-[0_-8px_24px_-12px_rgba(28,25,23,0.18)] sm:-mx-6 sm:-mb-6 sm:px-6 lg:hidden"
            >
              <div className="min-w-0">
                <span className="block text-[10px] font-semibold uppercase tracking-wider text-stone-500">
                  {targetResult.isFeasible ? 'Total Levain Build' : 'Adjust Ratio'}
                </span>
                {targetResult.isFeasible ? (
                  <div className="flex items-baseline gap-2">
                    <span className="font-serif text-2xl font-bold leading-none text-[#C2410C] tabular-nums">
                      {formatWeight(targetResult.totalToMixGrams, unit)}
                    </span>
                    <span className="truncate font-mono text-xs font-medium text-stone-600 tabular-nums">
                      @ {targetState.targetHydrationPct.toFixed(0)}%
                    </span>
                  </div>
                ) : (
                  <span className="block truncate text-sm font-semibold text-red-700">
                    Increase feeding ratio
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={() => {
                  document
                    .getElementById('starter-results-card')
                    ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }}
                className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-lg bg-[#C2410C] px-3.5 text-xs font-semibold text-white transition-colors hover:bg-[#9A3412] cursor-pointer whitespace-nowrap"
              >
                <span>Weigh List</span>
                <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* RIGHT: TARGET LEVAIN OUTPUTS */}
          <div
            id="starter-results-card"
            className="print-clean-card scroll-mt-4 rounded-2xl border border-stone-200/90 bg-white p-5 sm:p-6 lg:col-span-6"
          >
            {!targetResult.isFeasible ? (
              <div
                role="alert"
                className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-red-900"
              >
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-700" aria-hidden="true" />
                <div>
                  <h3 className="text-sm font-semibold">Target Hydration Not Reachable</h3>
                  <p className="mt-1 text-sm leading-relaxed">
                    {targetResult.infeasibilityReason}
                  </p>
                </div>
              </div>
            ) : (
              <>
                <div className="flex flex-wrap items-end justify-between gap-4 border-b border-stone-200/80 pb-5">
                  <div>
                    <span className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                      Total Levain to Build
                    </span>
                    <div className="mt-1 font-serif text-5xl font-bold tracking-tight text-[#C2410C] sm:text-6xl tabular-nums">
                      {formatWeight(targetResult.totalToMixGrams, unit)}
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-5 text-right">
                    <div>
                      <span className="block text-[11px] font-semibold uppercase tracking-wider text-stone-500">
                        Effective Ratio
                      </span>
                      <span className="mt-0.5 block font-mono text-lg font-semibold text-[#1C1917] tabular-nums">
                        {targetResult.effectiveRatioLabel}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[11px] font-semibold uppercase tracking-wider text-stone-500">
                        Target Hyd.
                      </span>
                      <span className="mt-0.5 block font-mono text-lg font-semibold text-[#1C1917] tabular-nums">
                        {targetState.targetHydrationPct.toFixed(0)}%
                      </span>
                    </div>
                  </div>
                </div>

                <div className="border-b border-stone-200/80 py-5">
                  <StarterConsistencyBar hydrationPct={targetState.targetHydrationPct} />
                </div>

                <div className="py-5">
                  <h3 className="mb-3 text-sm font-semibold text-[#1C1917]">
                    Exact Jar Feeding Checklist
                  </h3>
                  <table className="w-full border-collapse text-sm">
                    <thead>
                      <tr className="border-b border-stone-200 text-left text-[11px] font-semibold uppercase tracking-wider text-stone-500">
                        <th className="py-2 pr-3 font-semibold">Ingredient</th>
                        <th className="py-2 px-2 text-right font-semibold">Add to Jar</th>
                        <th className="py-2 pl-2 text-right font-semibold">Notes</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-100">
                      <tr>
                        <td className="py-2.5 pr-3 font-medium text-[#1C1917]">
                          Seed Starter ({targetState.seedHydrationPct}%)
                        </td>
                        <td className="py-2.5 px-2 text-right font-mono font-semibold text-[#1C1917] tabular-nums">
                          {formatWeight(targetResult.seedNeededGrams, unit)}
                        </td>
                        <td className="py-2.5 pl-2 text-right font-mono text-xs text-stone-500 tabular-nums">
                          {formatWeight(targetResult.seedFlourGrams, unit)}F /{' '}
                          {formatWeight(targetResult.seedWaterGrams, unit)}W
                        </td>
                      </tr>
                      <tr>
                        <td className="py-2.5 pr-3 font-medium text-[#1C1917]">Fresh Flour</td>
                        <td className="py-2.5 px-2 text-right font-mono font-semibold text-[#1C1917] tabular-nums">
                          {formatWeight(targetResult.addedFlourGrams, unit)}
                        </td>
                        <td className="py-2.5 pl-2 text-right text-xs text-stone-500">
                          Total flour: {formatWeight(targetResult.totalFlourGrams, unit)}
                        </td>
                      </tr>
                      <tr>
                        <td className="py-2.5 pr-3 font-medium text-[#1C1917]">Fresh Water</td>
                        <td className="py-2.5 px-2 text-right font-mono font-semibold text-[#C2410C] tabular-nums">
                          {formatWeight(targetResult.addedWaterGrams, unit)}
                        </td>
                        <td className="py-2.5 pl-2 text-right text-xs text-stone-500">
                          Total water: {formatWeight(targetResult.totalWaterGrams, unit)}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div className="no-print flex flex-wrap items-center gap-2.5 border-t border-stone-200/80 pt-4">
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#C2410C] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#9A3412] cursor-pointer whitespace-nowrap shrink-0"
                  >
                    {copied ? (
                      <>
                        <Check className="h-4 w-4" aria-hidden="true" />
                        <span>Copied Build</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4" aria-hidden="true" />
                        <span>Copy Build</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      trackEvent('print_sheet_clicked', { mode: 'starter-target' });
                      window.print();
                    }}
                    className="inline-flex h-10 items-center gap-2 rounded-lg border border-stone-300 bg-white px-4 text-sm font-medium text-[#1C1917] hover:bg-stone-50 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Printer className="h-4 w-4 text-stone-600" aria-hidden="true" />
                    <span>Print Sheet</span>
                  </button>
                </div>

                <div className="no-print mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-stone-200/80 bg-[#FAF8F5] px-4 py-3 text-xs sm:text-sm">
                  <span className="text-stone-600">
                    Next step: plug{' '}
                    <strong className="font-semibold text-[#1C1917] tabular-nums">
                      {formatWeight(targetState.targetYieldGrams, unit)}
                    </strong>{' '}
                    levain into your bread recipe.
                  </span>
                  <Link
                    href="/"
                    className="inline-flex items-center gap-1 font-semibold text-[#C2410C] underline-offset-4 hover:underline whitespace-nowrap"
                  >
                    <span>Open Dough Calculator</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
