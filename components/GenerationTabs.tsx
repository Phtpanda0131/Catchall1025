import React from 'react';

export interface Generation {
  id: string;
  label: string;
  min: number;
  max: number;
}

export const GENERATIONS: Generation[] = [
  { id: 'all', label: 'All', min: 0, max: 2000 },
  { id: 'gen1', label: 'Gen 1', min: 1, max: 151 },
  { id: 'gen2', label: 'Gen 2', min: 152, max: 251 },
  { id: 'gen3', label: 'Gen 3', min: 252, max: 386 },
  { id: 'gen4', label: 'Gen 4', min: 387, max: 493 },
  { id: 'gen5', label: 'Gen 5', min: 494, max: 649 },
  { id: 'gen6', label: 'Gen 6', min: 650, max: 721 },
  { id: 'gen7', label: 'Gen 7', min: 722, max: 809 },
  { id: 'gen8', label: 'Gen 8', min: 810, max: 905 },
  { id: 'gen9', label: 'Gen 9', min: 906, max: 1025 },
];

interface GenerationTabsProps {
  activeTab: string;
  onTabChange: (id: string) => void;
}

export const GenerationTabs: React.FC<GenerationTabsProps> = ({ activeTab, onTabChange }) => {
  return (
    <div className="w-full overflow-x-auto no-scrollbar bg-white border-b border-slate-200">
      <div className="flex px-4 py-2 gap-2 min-w-max">
        {GENERATIONS.map((gen) => (
          <button
            key={gen.id}
            onClick={() => onTabChange(gen.id)}
            className={`
              px-4 py-1.5 rounded-full text-sm font-medium transition-all duration-200 whitespace-nowrap
              ${activeTab === gen.id 
                ? 'bg-poke-red text-white shadow-sm' 
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }
            `}
          >
            {gen.label}
          </button>
        ))}
      </div>
    </div>
  );
};