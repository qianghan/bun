"use client";

import { formatCurrency } from "@/lib/utils";

interface BudgetSliderProps {
  value: { min: number; max: number } | null;
  onChange: (budget: { min: number; max: number }) => void;
}

export function BudgetSlider({ value, onChange }: BudgetSliderProps) {
  const min = value?.min ?? 50;
  const max = value?.max ?? 300;

  return (
    <div className="space-y-3">
      <div className="flex justify-between text-sm text-charcoal">
        <span>{formatCurrency(min)}</span>
        <span>{formatCurrency(max)}</span>
      </div>
      <div className="space-y-2">
        <label className="text-xs text-stone">Min per night</label>
        <input
          type="range"
          min={0}
          max={500}
          step={10}
          value={min}
          onChange={(e) => onChange({ min: parseInt(e.target.value), max })}
          className="w-full accent-moss"
          aria-label="Minimum budget per night"
        />
        <label className="text-xs text-stone">Max per night</label>
        <input
          type="range"
          min={50}
          max={800}
          step={10}
          value={max}
          onChange={(e) => onChange({ min, max: parseInt(e.target.value) })}
          className="w-full accent-moss"
          aria-label="Maximum budget per night"
        />
      </div>
    </div>
  );
}
