import { useMemo, useState } from 'react';
import { Gamepad2, Search } from 'lucide-react';
import { GAMES } from '@/lib/games';
import GameCard from '@/components/GameCard';

const CATEGORIES = ['All', 'Classic', 'Board', 'Strategy', 'Party'] as const;

export default function GamesPage() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>('All');

  const filtered = useMemo(
    () =>
      GAMES.filter(
        (g) =>
          (category === 'All' || g.category === category) &&
          (g.name.toLowerCase().includes(query.toLowerCase()) ||
            g.description.toLowerCase().includes(query.toLowerCase()))
      ),
    [query, category]
  );

  return (
    <div>
      <h1 className="flex items-center gap-2 text-3xl font-black tracking-tight sm:text-4xl"><Gamepad2 aria-hidden="true" className="h-8 w-8 text-sky-500" /> Choose your next game</h1>
      <p className="mt-2 text-slate-400">From quick classics to clever strategy, there’s a game for every kind of game night.</p>

      <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative sm:w-72">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            className="input !pl-10"
            placeholder="Find a game…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
                category === c ? 'bg-arcade-coral text-arcade-navy' : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {filtered.map((g) => <GameCard key={g.id} game={g} />)}
      </div>
      {filtered.length === 0 && (
        <p className="flex items-center justify-center gap-2 py-16 text-center text-slate-400">
          <Search aria-hidden="true" className="h-4 w-4" /> No games found. Try another search.
        </p>
      )}
    </div>
  );
}
