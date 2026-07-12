/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Check } from 'lucide-react';

interface OptionCardProps {
  label: string;
  isSelected: boolean;
  onClick: () => void;
  icon?: string;
  badge?: string;
}

export const OptionCard: React.FC<OptionCardProps> = ({
  label,
  isSelected,
  onClick,
  icon,
  badge,
}) => {
  return (
    <button
      onClick={onClick}
      type="button"
      className={`p-3.5 rounded-2xl border-2 text-left relative transition-all flex items-center justify-between w-full ${
        isSelected
          ? 'border-brand-primary bg-brand-light/20 text-brand-primary'
          : 'border-brand-light/60 bg-white hover:border-brand-light text-brand-subtext'
      }`}
    >
      <div className="flex items-center space-x-2.5">
        {icon && <span className="text-lg">{icon}</span>}
        <div>
          <span className={`text-xs font-bold block ${isSelected ? 'text-brand-primary' : 'text-brand-text'}`}>
            {label}
          </span>
          {badge && <span className="text-[9px] text-brand-subtext font-semibold">{badge}</span>}
        </div>
      </div>

      <div
        className={`w-5 h-5 rounded-full border flex items-center justify-center transition-all ${
          isSelected ? 'bg-brand-primary border-brand-primary text-white' : 'border-brand-light'
        }`}
      >
        {isSelected && <Check className="w-3.5 h-3.5" />}
      </div>
    </button>
  );
};
