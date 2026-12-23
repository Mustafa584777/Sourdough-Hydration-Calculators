'use client';

import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  Bookmark,
  ChevronDown,
  SlidersHorizontal,
  Thermometer,
  Trash2,
} from 'lucide-react';
import {
  DEFAULT_WATER_TEMP_STATE_F,
  ENRICHED_WATER_RATIOS,
  FLOUR_NAME_OPTIONS,
  RecipeState,
  SavedFormula,
  Unit,
  WaterTempState,
  calculateWaterTemperature,
  displayValueToGrams,
  formatNumberInput,
  formatWeight,
} from '@/lib/sourdough-math';
import { trackEvent } from '@/lib/analytics';

interface SourdoughAdvancedPanelProps {
  isOpen: boolean;
  onToggle: () => void;
  recipe: RecipeState;
  unit: Unit;
  enrichedWaterGrams: number;
  activeAdvancedCount: number;
  savedFormulas: SavedFormula[];
  onUpdateRecipe: (updater: (prev: RecipeState) => RecipeState) => void;
  onSaveFormula: (name: string) => void;
  onLoadFormula: (formula: SavedFormula) => void;
  onDeleteFormula: (id: string) => void;
}

interface CompactWeightInputProps {
  id: string;
  label: string;
  hint: string;
  grams: number;
  unit: Unit;
  onChangeGrams: (grams: number) => void;
}

function CompactWeightInput({
  id,
  label,
  hint,
  grams,
  unit,
  onChangeGrams,
}: CompactWeightInputProps) {
  const [focused, setFocused] = useState(false);
  const [draft, setDraft] = useState(() => formatNumberInput(grams, unit));

  return (
    <div className="space-y-1">
      <div className="flex items-baseline justify-between gap-2">
        <label htmlFor={id} className="text-xs font-semibold text-[#1C1917]">
          {label}
        </label>
        <span className="text-[11px] text-stone-500">{hint}</span>
      </div>
      <div className="relative">
        <input
          id={id}
          type="number"
          inputMode="decimal"
          min={0}
          step={unit === 'g' ? '1' : '0.1'}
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
          className="h-9 w-full rounded-lg border border-stone-300 bg-white pr-8 pl-2.5 font-mono text-xs font-medium text-[#1C1917] tabular-nums focus:border-[#C2410C] focus:outline-none focus:ring-2 focus:ring-[#C2410C]/20"
        />
        <span className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 font-mono text-[11px] text-stone-400">
          {unit}
        </span>
      </div>
    </div>
  );
}

export function SourdoughAdvancedPanel({
  isOpen,
  onToggle,
  recipe,
  unit,
  enrichedWaterGrams,
  activeAdvancedCount,
  savedFormulas,
  onUpdateRecipe,
  onSaveFormula,
  onLoadFormula,
  onDeleteFormula,
}: SourdoughAdvancedPanelProps) {
  const prefersReducedMotion = useReducedMotion();
  const [waterTempState, setWaterTempState] = useState<WaterTempState>(
    DEFAULT_WATER_TEMP_STATE_F
  );
  const [saveName, setSaveName] = useState('');

  const m = Math.max(0.1, recipe.scaleMultiplier);
  const ddtResult = calculateWaterTemperature(waterTempState);

  const handleToggleTempUnit = (nextUnit: 'F' | 'C') => {
    if (nextUnit === waterTempState.unit) return;
    const convert = (v: number) =>
      nextUnit === 'C'
        ? Math.round((((v - 32) * 5) / 9) * 10) / 10
        : Math.round(((v * 9) / 5 + 32) * 10) / 10;
    const convertDiff = (d: number) =>
      nextUnit === 'C' ? Math.round(((d * 5) / 9) * 10) / 10 : Math.round(((d * 9) / 5) * 10) / 10;

    setWaterTempState({
      unit: nextUnit,
      desiredDoughTemp: convert(waterTempState.desiredDoughTemp),
      roomTemp: convert(waterTempState.roomTemp),
      flourTemp: convert(waterTempState.flourTemp),
      starterTemp: convert(waterTempState.starterTemp),
      frictionFactor: convertDiff(waterTempState.frictionFactor),
    });
  };

  const handleSaveSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = saveName.trim();
    onSaveFormula(cleaned || 'My Sourdough Formula');
    setSaveName('');
  };

  return (
    <div className="mt-5 border-t border-stone-200/80 pt-4">
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls="advanced-options-panel"
        onClick={() => {
          trackEvent('advanced_options_toggled', { open: !isOpen });
          onToggle();
        }}
        className="flex w-full items-center justify-between gap-3 rounded-xl border border-stone-200 bg-[#FAF8F5] px-4 py-3 text-left transition-colors hover:border-stone-300 hover:bg-stone-100/80 cursor-pointer"
      >
        <div className="flex min-w-0 items-center gap-2.5">
          <SlidersHorizontal className="h-4 w-4 shrink-0 text-[#C2410C]" aria-hidden="true" />
          <div className="min-w-0">
            <span className="flex items-center gap-2 text-xs font-semibold text-[#1C1917] sm:text-sm">
              <span>Advanced Options</span>
              {activeAdvancedCount > 0 && (
                <span className="inline-flex items-center rounded-full bg-[#C2410C]/12 px-2 py-0.5 font-mono text-[10px] font-semibold text-[#9A3412]">
                  {activeAdvancedCount} active
                </span>
              )}
            </span>
            <span className="block truncate text-[11px] text-stone-500">
              Starter flour, enriched liquids, water temp (DDT) &amp; saved formulas
            </span>
          </div>
        </div>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-stone-500 transition-transform duration-200 ${
            isOpen ? 'rotate-180 text-[#C2410C]' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            id="advanced-options-panel"
            initial={prefersReducedMotion ? false : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, height: 0 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.22 }}
            className="overflow-hidden"
          >
            <div className="mt-4 space-y-5 rounded-xl border border-stone-200/80 bg-[#FAF8F5]/60 p-4">
              {/* 1. Starter Flour Type */}
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <label
                    htmlFor="starter-flour-type"
                    className="text-xs font-semibold text-[#1C1917]"
                  >
                    Starter Flour Type
                  </label>
                  <p className="text-[11px] text-stone-500">
                    Counts whole-grain starter flour toward your dough absorption note
                  </p>
                </div>
                <select
                  id="starter-flour-type"
                  value={recipe.starterFlourName || 'Bread Flour'}
                  onChange={(e) =>
                    onUpdateRecipe((prev) => ({
                      ...prev,
                      starterFlourName: e.target.value,
                    }))
                  }
                  className="h-9 w-full rounded-lg border border-stone-300 bg-white px-2.5 text-xs font-medium text-[#1C1917] sm:w-48 focus:border-[#C2410C] focus:outline-none focus:ring-2 focus:ring-[#C2410C]/20"
                >
                  {FLOUR_NAME_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div className="border-t border-stone-200/80" />

              {/* 2. Enriched Dough & Add-Ins */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <h3 className="text-xs font-semibold text-[#1C1917]">
                      Enriched Dough &amp; Liquid Add-Ins
                    </h3>
                    <p className="text-[11px] text-stone-500">
                      Automatically adds each ingredient&apos;s real water content to True Hydration
                    </p>
                  </div>
                  {enrichedWaterGrams > 0 && (
                    <span className="font-mono text-[11px] font-semibold text-[#C2410C] tabular-nums">
                      +{formatWeight(enrichedWaterGrams, unit)} water
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  <CompactWeightInput
                    id="enriched-milk"
                    label="Milk"
                    hint={`${Math.round(ENRICHED_WATER_RATIOS.milk * 100)}% water`}
                    grams={(recipe.milkGrams ?? 0) * m}
                    unit={unit}
                    onChangeGrams={(g) =>
                      onUpdateRecipe((prev) => ({ ...prev, milkGrams: g / m }))
                    }
                  />
                  <CompactWeightInput
                    id="enriched-butter"
                    label="Butter"
                    hint={`${Math.round(ENRICHED_WATER_RATIOS.butter * 100)}% water`}
                    grams={(recipe.butterGrams ?? 0) * m}
                    unit={unit}
                    onChangeGrams={(g) =>
                      onUpdateRecipe((prev) => ({ ...prev, butterGrams: g / m }))
                    }
                  />
                  <CompactWeightInput
                    id="enriched-oil"
                    label="Olive Oil"
                    hint="0% water"
                    grams={(recipe.oilGrams ?? 0) * m}
                    unit={unit}
                    onChangeGrams={(g) =>
                      onUpdateRecipe((prev) => ({ ...prev, oilGrams: g / m }))
                    }
                  />
                  <CompactWeightInput
                    id="enriched-egg"
                    label="Eggs"
                    hint={`${Math.round(ENRICHED_WATER_RATIOS.egg * 100)}% water`}
                    grams={(recipe.eggGrams ?? 0) * m}
                    unit={unit}
                    onChangeGrams={(g) =>
                      onUpdateRecipe((prev) => ({ ...prev, eggGrams: g / m }))
                    }
                  />
                  <CompactWeightInput
                    id="enriched-honey"
                    label="Honey / Malt"
                    hint={`${Math.round(ENRICHED_WATER_RATIOS.honey * 100)}% water`}
                    grams={(recipe.honeyGrams ?? 0) * m}
                    unit={unit}
                    onChangeGrams={(g) =>
                      onUpdateRecipe((prev) => ({ ...prev, honeyGrams: g / m }))
                    }
                  />
                </div>
              </div>

              <div className="border-t border-stone-200/80" />

              {/* 3. Water Temperature (DDT) Calculator */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <Thermometer className="h-3.5 w-3.5 text-[#C2410C]" aria-hidden="true" />
                    <h3 className="text-xs font-semibold text-[#1C1917]">
                      Water Temp (DDT) Calculator
                    </h3>
                  </div>
                  <div className="inline-flex rounded-md border border-stone-200 bg-white p-0.5">
                    {(['F', 'C'] as const).map((tUnit) => (
                      <button
                        key={tUnit}
                        type="button"
                        onClick={() => handleToggleTempUnit(tUnit)}
                        className={`h-6 rounded px-2 font-mono text-[11px] font-semibold cursor-pointer ${
                          waterTempState.unit === tUnit
                            ? 'bg-[#1C1917] text-white'
                            : 'text-stone-600 hover:text-[#1C1917]'
                        }`}
                      >
                        °{tUnit}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
                  {[
                    { key: 'desiredDoughTemp', label: 'Target DDT' },
                    { key: 'roomTemp', label: 'Room' },
                    { key: 'flourTemp', label: 'Flour' },
                    { key: 'starterTemp', label: 'Starter' },
                    { key: 'frictionFactor', label: 'Friction' },
                  ].map((field) => (
                    <div key={field.key} className="space-y-1">
                      <label
                        htmlFor={`ddt-${field.key}`}
                        className="block text-[11px] font-medium text-stone-600"
                      >
                        {field.label}
                      </label>
                      <div className="relative">
                        <input
                          id={`ddt-${field.key}`}
                          type="number"
                          inputMode="decimal"
                          step="1"
                          value={waterTempState[field.key as keyof WaterTempState] as number}
                          onChange={(e) => {
                            const v = Number.parseFloat(e.target.value);
                            setWaterTempState((prev) => ({
                              ...prev,
                              [field.key]: Number.isNaN(v) ? 0 : v,
                            }));
                          }}
                          className="h-9 w-full rounded-lg border border-stone-300 bg-white pr-6 pl-2 font-mono text-xs font-medium text-[#1C1917] tabular-nums focus:border-[#C2410C] focus:outline-none focus:ring-2 focus:ring-[#C2410C]/20"
                        />
                        <span className="pointer-events-none absolute top-1/2 right-1.5 -translate-y-1/2 font-mono text-[10px] text-stone-400">
                          {field.key === 'frictionFactor' ? 'Δ' : `°${waterTempState.unit}`}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-stone-200 bg-white px-3 py-2.5 text-xs">
                  <span className="text-stone-600">Recommended water temp:</span>
                  <span className="font-mono font-bold text-[#C2410C] tabular-nums">
                    {Math.round(ddtResult.requiredWaterTemp)}°{waterTempState.unit}{' '}
                    <span className="font-normal text-stone-500">
                      ({Math.round(ddtResult.altUnitTemp)}°{ddtResult.altUnit})
                    </span>
                  </span>
                </div>
                {ddtResult.advisory && (
                  <p
                    className={`text-[11px] leading-relaxed ${
                      ddtResult.advisoryTone === 'warning'
                        ? 'text-amber-800'
                        : 'text-stone-600'
                    }`}
                  >
                    {ddtResult.advisory}
                  </p>
                )}
              </div>

              <div className="border-t border-stone-200/80" />

              {/* 4. Save Formula Locally */}
              <div className="space-y-2.5">
                <div className="flex items-center gap-1.5">
                  <Bookmark className="h-3.5 w-3.5 text-[#C2410C]" aria-hidden="true" />
                  <h3 className="text-xs font-semibold text-[#1C1917]">
                    Save Formula to Browser
                  </h3>
                </div>
                <form onSubmit={handleSaveSubmit} className="flex gap-2">
                  <input
                    type="text"
                    placeholder="e.g. Weekend 75% Country Loaf"
                    maxLength={48}
                    value={saveName}
                    onChange={(e) => setSaveName(e.target.value)}
                    className="h-9 min-w-0 flex-1 rounded-lg border border-stone-300 bg-white px-3 text-xs text-[#1C1917] placeholder:text-stone-400 focus:border-[#C2410C] focus:outline-none focus:ring-2 focus:ring-[#C2410C]/20"
                  />
                  <button
                    type="submit"
                    className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg bg-[#1C1917] px-3.5 text-xs font-semibold text-white transition-colors hover:bg-stone-800 cursor-pointer whitespace-nowrap"
                  >
                    <span>Save</span>
                  </button>
                </form>

                {savedFormulas.length > 0 && (
                  <div className="space-y-1.5 pt-1">
                    {savedFormulas.map((saved) => (
                      <div
                        key={saved.id}
                        className="flex items-center justify-between gap-2 rounded-lg border border-stone-200 bg-white px-3 py-2 text-xs"
                      >
                        <button
                          type="button"
                          onClick={() => onLoadFormula(saved)}
                          className="min-w-0 flex-1 truncate text-left font-medium text-[#1C1917] hover:text-[#C2410C] cursor-pointer"
                        >
                          {saved.name}{' '}
                          <span className="font-mono text-[11px] text-stone-500 tabular-nums">
                            ({saved.hydrationPct.toFixed(1)}%)
                          </span>
                        </button>
                        <button
                          type="button"
                          aria-label={`Delete ${saved.name}`}
                          onClick={() => onDeleteFormula(saved.id)}
                          className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-stone-400 hover:bg-red-50 hover:text-red-700 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
