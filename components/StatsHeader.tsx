
import React from 'react';
import { Trophy, Layers, Target } from 'lucide-react';

interface StatsHeaderProps {
  totalPokemon: number;
  uniqueOwned: number;
}

export const StatsHeader: React.FC<StatsHeaderProps> = ({ totalPokemon, uniqueOwned }) => {
  const uniquePercent = Math.round((uniqueOwned / totalPokemon) * 100);

  return (
    <div className="bg-white border-b border-slate-100">
      <div className="max-w-4xl mx-auto px-4 py-2">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="bg-poke-red text-white p-1 rounded-md">
              <Layers size={18} />
            </div>
            <h1 className="text-lg font-black tracking-tight text-slate-900 hidden sm:block">
              PokeCollector
            </h1>
          </div>
          
          <div className="flex items-center gap-4 sm:gap-8">
            <div className="flex flex-col items-end sm:items-center">
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Progress</span>
              <div className="flex items-center gap-2">
                <div className="w-20 sm:w-32 h-2 bg-slate-100 rounded-full overflow-hidden hidden xs:block">
                  <div 
                    className="h-full bg-poke-red transition-all duration-500 ease-out" 
                    style={{ width: `${uniquePercent}%` }}
                  />
                </div>
                <span className="text-sm font-bold text-slate-800">
                  {uniquePercent}%
                </span>
              </div>
            </div>
            
            <div className="flex flex-col items-center">
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Collected</span>
              <span className="text-sm font-bold text-slate-800 flex items-center gap-1">
                <Target size={12} className="text-poke-red" />
                {uniqueOwned} <span className="text-slate-300 font-normal">/ {totalPokemon}</span>
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
