import React from 'react';

export interface CategoryChipProps {
  label: string;
  color?: string;
  selected: boolean;
  onPress: () => void;
  count?: number;
}

export const CategoryChip: React.FC<CategoryChipProps> = ({
  label,
  color = '#4338CA',
  selected,
  onPress,
  count,
}) => {
  return (
    <button
      type="button"
      onClick={onPress}
      aria-pressed={selected}
      className={`inline-flex min-h-[44px] shrink-0 items-center gap-2 whitespace-nowrap rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 ${
        selected
          ? 'border-indigo-700 bg-indigo-700 text-white'
          : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
      }`}
    >
      <span
        aria-hidden="true"
        className="h-2 w-2 shrink-0 rounded-full"
        style={{ backgroundColor: selected ? '#FFFFFF' : color }}
      />
      <span>
        {label}
        {typeof count === 'number' ? ` (${count})` : ''}
      </span>
    </button>
  );
};
