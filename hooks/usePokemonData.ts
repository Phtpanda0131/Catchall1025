import { useState, useEffect } from 'react';
import { PokemonRef } from '../types';

export const usePokemonData = () => {
  const [pokemonList, setPokemonList] = useState<PokemonRef[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchPokemon = async () => {
      try {
        setLoading(true);
        // Fetch all 1025 Pokemon
        const response = await fetch('https://pokeapi.co/api/v2/pokemon?limit=1025');
        if (!response.ok) {
          throw new Error('Failed to fetch pokemon data');
        }
        const data = await response.json();
        
        const mapped: PokemonRef[] = data.results.map((p: { name: string; url: string }) => {
          // Extract ID from URL (e.g., https://pokeapi.co/api/v2/pokemon/1/)
          const parts = p.url.split('/');
          const id = parseInt(parts[parts.length - 2]);
          return {
            name: p.name,
            url: p.url,
            id: id
          };
        });

        setPokemonList(mapped);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error occurred');
      } finally {
        setLoading(false);
      }
    };

    fetchPokemon();
  }, []);

  return { pokemonList, loading, error };
};