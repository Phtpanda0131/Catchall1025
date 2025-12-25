
import React, { memo } from 'react';
import { PokemonRef, PokemonCollectionStatus, VARIANT_LABELS, VariantKey } from '../types';

interface PokemonCardProps {
  pokemon: PokemonRef;
  status: PokemonCollectionStatus;
  onToggle: (id: number, variant: VariantKey) => void;
}

const PokemonCard: React.FC<PokemonCardProps> = memo(({ pokemon, status, onToggle }) => {
  const displayId = `#${pokemon.id.toString().padStart(4, '0')}`;
  
  // Official Artwork URL
  const imageUrl = `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${pokemon.id}.png`;

  const variants: VariantKey[] = ['common', 'holo', 'fullArt', 'ir'];

  const getLabel = (key: VariantKey) => {
    if (key === 'fullArt') return 'Full/EX';
    if (key === 'ir') return 'IR';
    return VARIANT_LABELS[key];
  };

  const isIR = status.ir;
  const isCollected = status.common || status.holo || status.fullArt || status.ir;

  // Determine card theme
  let cardStyles = 'bg-white border-slate-200';
  let titleStyles = 'text-slate-800';
  let idStyles = 'text-slate-400';
  let imgContainerStyles = 'bg-slate-50 border-slate-100';

  if (isIR) {
    cardStyles = 'bg-amber-50 border-amber-300 shadow-amber-100/50';
    titleStyles = 'text-amber-900';
    idStyles = 'text-amber-500';
    imgContainerStyles = 'bg-white border-amber-200';
  } else if (isCollected) {
    cardStyles = 'bg-indigo-50 border-indigo-200';
    titleStyles = 'text-indigo-900';
    idStyles = 'text-indigo-400';
    imgContainerStyles = 'bg-white border-indigo-100';
  }

  return (
    <div 
      id={`pokemon-${pokemon.id}`}
      className={`
      rounded-lg p-2 sm:p-3 flex items-center gap-3 border shadow-sm hover:shadow-md transition-all duration-200
      ${cardStyles}
    `}>
      
      {/* Image Container */}
      <div className={`
        relative w-12 h-12 sm:w-14 sm:h-14 rounded border flex-shrink-0 flex items-center justify-center overflow-hidden
        ${imgContainerStyles}
      `}>
        <img 
          src={imageUrl} 
          alt={pokemon.name}
          loading="lazy"
          className="w-10 h-10 sm:w-12 sm:h-12 object-contain"
          onError={(e) => {
            (e.target as HTMLImageElement).src = 'https://via.placeholder.com/50?text=?';
          }}
        />
      </div>

      {/* Info Section */}
      <div className="flex-1 min-w-0 flex flex-col justify-center">
        <span className={`text-[10px] sm:text-xs font-mono font-bold leading-tight ${idStyles}`}>
          {displayId}
        </span>
        <h3 className={`text-sm sm:text-base font-bold capitalize truncate leading-tight ${titleStyles}`}>
          {pokemon.name}
        </h3>
      </div>
        
      {/* Variants Controls */}
      <div className="flex items-center gap-1 sm:gap-2">
        {variants.map((variant) => {
          const isActive = status[variant];
          
          // Style specific variants differently
          let activeBg = 'bg-poke-red border-poke-red';
          let inactiveBorder = isIR ? 'border-amber-200 hover:border-amber-300 hover:bg-amber-100/50' : isCollected ? 'border-indigo-200 hover:border-indigo-300 hover:bg-indigo-50' : 'border-slate-200 hover:bg-slate-100';
          let textColor = isActive ? 'text-white' : isIR ? 'text-amber-600' : isCollected ? 'text-indigo-400' : 'text-slate-500';

          if (variant === 'ir' && isActive) {
            activeBg = 'bg-amber-500 border-amber-600';
          }

          return (
            <button
              key={variant}
              onClick={() => onToggle(pokemon.id, variant)}
              className={`
                relative flex flex-col items-center justify-center
                w-10 h-11 sm:w-14 sm:h-14
                rounded-md border transition-all duration-200
                ${isActive 
                  ? `${activeBg} shadow-sm` 
                  : `bg-transparent ${inactiveBorder}`
                }
              `}
              title={VARIANT_LABELS[variant]}
            >
              <div className={`
                w-3 h-3 sm:w-4 sm:h-4 rounded-sm border flex items-center justify-center mb-0.5 sm:mb-1 transition-colors
                ${isActive 
                  ? 'bg-white border-white text-poke-red' 
                  : isIR
                    ? 'bg-amber-50 border-amber-200'
                    : isCollected
                    ? 'bg-indigo-50 border-indigo-200'
                    : 'bg-white border-slate-300'
                }
              `}>
                {isActive && <div className={`w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-sm ${variant === 'ir' ? 'bg-amber-500' : 'bg-poke-red'}`} />}
              </div>
              
              <span className={`
                text-[9px] sm:text-[10px] font-bold uppercase tracking-tight max-w-full truncate px-0.5
                ${textColor}
              `}>
                {getLabel(variant)}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
});

export default PokemonCard;
