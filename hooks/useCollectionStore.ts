
import { useState, useEffect, useCallback } from 'react';
import { CollectionState, VariantKey, PokemonCollectionStatus } from '../types';

const STORAGE_KEY = 'pokecollector_1025_data';

export const useCollectionStore = () => {
  const [collection, setCollection] = useState<CollectionState>({});
  const [isInitialized, setIsInitialized] = useState(false);

  // Load from local storage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        setCollection(JSON.parse(stored));
      }
    } catch (e) {
      console.error("Failed to load collection from local storage", e);
    } finally {
      setIsInitialized(true);
    }
  }, []);

  // Save to local storage whenever collection changes
  useEffect(() => {
    if (!isInitialized) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(collection));
    } catch (e) {
      console.error("Failed to save collection", e);
    }
  }, [collection, isInitialized]);

  const toggleVariant = useCallback((id: number, variant: VariantKey) => {
    setCollection(prev => {
      const currentStatus = prev[id] || { common: false, holo: false, fullArt: false, ir: false };
      const isCurrentlyActive = currentStatus[variant];
      
      // Mutual Exclusivity: 
      // If we are turning one ON, all others must be OFF.
      // If we are turning the active one OFF, all remain OFF.
      const updatedPokemonState = {
        common: false,
        holo: false,
        fullArt: false,
        ir: false,
        [variant]: !isCurrentlyActive
      };

      return {
        ...prev,
        [id]: updatedPokemonState
      };
    });
  }, []);

  const getStats = useCallback(() => {
    let completedPokemon = 0; // Number of unique pokemon with ANY variant checked

    (Object.values(collection) as PokemonCollectionStatus[]).forEach((status) => {
      const hasAny = status.common || status.holo || status.fullArt || status.ir;
      if (hasAny) {
        completedPokemon += 1;
      }
    });

    return { completedPokemon };
  }, [collection]);

  return { collection, toggleVariant, getStats };
};
