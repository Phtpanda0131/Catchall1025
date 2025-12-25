
import React, { useState, useMemo, useEffect, useRef } from 'react';
import { usePokemonData } from './hooks/usePokemonData';
import { useCollectionStore } from './hooks/useCollectionStore';
import PokemonCard from './components/PokemonCard';
import { SearchBar } from './components/SearchBar';
import { StatsHeader } from './components/StatsHeader';
import { GenerationTabs, GENERATIONS } from './components/GenerationTabs';
import { Loader2, ArrowUpDown } from 'lucide-react';

const PAGE_SIZE = 60;
type SortOption = 'id' | 'collected' | 'missing';

const App: React.FC = () => {
  const { pokemonList, loading, error } = usePokemonData();
  const { collection, toggleVariant, getStats } = useCollectionStore();
  
  // UI State
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState('all');
  const [sortBy, setSortBy] = useState<SortOption>('id');
  const [displayCount, setDisplayCount] = useState(PAGE_SIZE);
  
  // Scroll Targeting State
  const [scrollToId, setScrollToId] = useState<number | null>(null);
  
  const observerTarget = useRef<HTMLDivElement>(null);

  // 1. Filter and Sort the list based on current settings
  const processedList = useMemo(() => {
    let list = [...pokemonList];

    // Filter by Generation
    const currentGen = GENERATIONS.find(g => g.id === activeTab);
    if (currentGen && activeTab !== 'all') {
      list = list.filter(p => p.id >= currentGen.min && p.id <= currentGen.max);
    }

    // Sort
    if (sortBy !== 'id') {
      list.sort((a, b) => {
        const aStatus = collection[a.id];
        const bStatus = collection[b.id];
        
        // Helper to check if any variant is collected
        const isCollected = (status: any) => 
          status ? (status.common || status.holo || status.fullArt || status.ir) : false;

        const aOwned = isCollected(aStatus);
        const bOwned = isCollected(bStatus);

        if (sortBy === 'collected') {
          // Collected first
          if (aOwned && !bOwned) return -1;
          if (!aOwned && bOwned) return 1;
        } else if (sortBy === 'missing') {
          // Missing first
          if (!aOwned && bOwned) return -1;
          if (aOwned && !bOwned) return 1;
        }
        
        // Secondary sort by ID to keep order stable
        return a.id - b.id;
      });
    }

    return list;
  }, [pokemonList, activeTab, sortBy, collection]);

  // 2. Slice the list for display (Infinite Scroll)
  const visiblePokemon = useMemo(() => {
    return processedList.slice(0, displayCount);
  }, [processedList, displayCount]);

  const { completedPokemon } = getStats();

  // Reset display count when filters change (unless we are performing a search-scroll)
  useEffect(() => {
    if (!scrollToId) {
      setDisplayCount(PAGE_SIZE);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [activeTab, sortBy]);

  // 3. Search Logic: Find item, Switch Tab, Trigger Scroll
  useEffect(() => {
    if (!searchTerm) return;

    const delayDebounceFn = setTimeout(() => {
      const lowerTerm = searchTerm.toLowerCase();
      const match = pokemonList.find(p => 
        p.id.toString() === lowerTerm ||
        p.name.toLowerCase().includes(lowerTerm)
      );

      if (match) {
        const gen = GENERATIONS.find(g => match.id >= g.min && match.id <= g.max);
        const currentGenObj = GENERATIONS.find(g => g.id === activeTab);
        const isInCurrentView = currentGenObj && match.id >= currentGenObj.min && match.id <= currentGenObj.max;

        if (!isInCurrentView && activeTab !== 'all' && gen) {
           setActiveTab(gen.id);
        }
        setScrollToId(match.id);
      }
    }, 500);

    return () => clearTimeout(delayDebounceFn);
  }, [searchTerm, pokemonList]);

  // 4. Handle Scroll after render
  useEffect(() => {
    if (scrollToId !== null) {
      const index = processedList.findIndex(p => p.id === scrollToId);
      
      if (index !== -1) {
        if (index >= displayCount) {
          setDisplayCount(index + 20);
        }

        setTimeout(() => {
          const element = document.getElementById(`pokemon-${scrollToId}`);
          if (element) {
            const headerOffset = 140; // approx height of top header + tabs
            const elementPosition = element.getBoundingClientRect().top;
            const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
          
            window.scrollTo({
              top: offsetPosition,
              behavior: "smooth"
            });
            
            element.classList.add('ring-4', 'ring-poke-red', 'ring-offset-2');
            setTimeout(() => {
              element.classList.remove('ring-4', 'ring-poke-red', 'ring-offset-2');
            }, 2000);
            
            setScrollToId(null);
          }
        }, 100);
      }
    }
  }, [scrollToId, processedList, displayCount]);

  // Infinite Scroll Observer
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setDisplayCount((prev) => Math.min(prev + PAGE_SIZE, processedList.length));
        }
      },
      { threshold: 0.1, rootMargin: '200px' }
    );

    const target = observerTarget.current;
    if (target) {
      observer.observe(target);
    }

    return () => {
      if (target) {
        observer.unobserve(target);
      }
    };
  }, [visiblePokemon.length, processedList.length]);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 text-slate-400">
        <Loader2 className="w-12 h-12 animate-spin mb-4 text-poke-red" />
        <p className="font-medium animate-pulse">Catching data...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-red-50 text-red-600 p-4 text-center">
        <div className="max-w-md">
          <h2 className="text-2xl font-bold mb-2">Network Error</h2>
          <p>{error}</p>
          <button 
            onClick={() => window.location.reload()}
            className="mt-4 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-100 pb-24 sm:pb-32">
      {/* Top Header - Stats and Tabs */}
      <div className="sticky top-0 z-30 bg-white/95 backdrop-blur-md shadow-sm">
        <StatsHeader 
          totalPokemon={pokemonList.length}
          uniqueOwned={completedPokemon}
        />
        <div className="max-w-4xl mx-auto">
          <GenerationTabs activeTab={activeTab} onTabChange={setActiveTab} />
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        <div className="max-w-4xl mx-auto px-3 sm:px-6 lg:px-8 py-6 w-full flex-1 flex flex-col">
          
          <div className="flex justify-between items-center mb-4 text-sm font-medium text-slate-600 px-1">
             <span className="bg-slate-200 px-3 py-1 rounded-full">{GENERATIONS.find(g => g.id === activeTab)?.label}</span>
             <span className="text-slate-400">Showing {visiblePokemon.length} / {processedList.length}</span>
          </div>

          <div className="flex flex-col gap-2.5 min-h-[50vh]">
            {visiblePokemon.map(pokemon => (
              <PokemonCard
                key={pokemon.id}
                pokemon={pokemon}
                status={collection[pokemon.id] || { common: false, holo: false, fullArt: false, ir: false }}
                onToggle={toggleVariant}
              />
            ))}
            
            {visiblePokemon.length === 0 && (
              <div className="text-center py-24 text-slate-400">
                <p className="text-lg">No Pokémon found.</p>
                <button 
                  onClick={() => {setSearchTerm(''); setActiveTab('all');}}
                  className="mt-4 text-poke-red font-bold underline"
                >
                  Clear all filters
                </button>
              </div>
            )}
          </div>

          {displayCount < processedList.length && (
            <div ref={observerTarget} className="py-12 flex justify-center w-full">
                <Loader2 className="w-8 h-8 animate-spin text-poke-red/40" />
            </div>
          )}
          
          {displayCount >= processedList.length && processedList.length > 0 && (
            <div className="py-12 text-center text-slate-400 text-sm italic">
              — You've reached the end of this region —
            </div>
          )}
        </div>
      </div>

      {/* FIXED BOTTOM NAVIGATION BAR */}
      <div className="fixed bottom-0 left-0 right-0 z-40 px-4 pb-6 pt-2 bg-gradient-to-t from-slate-100 via-slate-100/95 to-transparent">
        <div className="max-w-3xl mx-auto">
          <div className="bg-white/90 backdrop-blur-lg border border-slate-200 shadow-2xl rounded-2xl p-2 sm:p-3 flex gap-2 items-center">
            
            <div className="flex-1">
              <SearchBar value={searchTerm} onChange={setSearchTerm} />
            </div>
            
            <div className="relative">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="appearance-none pl-9 pr-4 sm:pr-8 py-2.5 bg-slate-50 border border-slate-200 text-slate-700 text-sm rounded-xl focus:outline-none focus:ring-2 focus:ring-poke-red shadow-inner cursor-pointer font-bold transition-all"
              >
                <option value="id"># Dex</option>
                <option value="collected">Found</option>
                <option value="missing">Missing</option>
              </select>
              <ArrowUpDown className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
            </div>

          </div>
          {/* Safe Area Spacer for iOS/Android home bars */}
          <div className="h-[env(safe-area-inset-bottom)]" />
        </div>
      </div>
      
      <footer className="bg-white border-t border-slate-200 pt-8 pb-32 text-center text-slate-400 text-xs">
        <p>Data provided by <a href="https://pokeapi.co/" target="_blank" rel="noreferrer" className="underline hover:text-poke-red">PokéAPI</a></p>
        <p className="mt-1">© {new Date().getFullYear()} PokeCollector 1025</p>
      </footer>
    </div>
  );
};

export default App;
