import { Link } from 'react-router-dom';
import type { GameInfo } from '@/lib/games';
import GameMascot from '@/components/GameMascot';

export default function GameCard({ game }: { game: GameInfo }) {
  return (
    <article className="card group flex flex-col overflow-hidden transition duration-200 hover:-translate-y-1 hover:shadow-lg">
      <div className={`relative flex h-40 items-center justify-center ${game.color}`}>
        <GameMascot gameId={game.id} className="h-32 w-32 transition-transform duration-200 group-hover:scale-105" />
        <span className="absolute right-3 top-3 rounded-full bg-slate-900/90 px-3 py-1 text-xs font-bold text-slate-100 shadow-sm">
          {game.players}
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-2 p-5">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold">{game.name}</h3>
          <span
            className={`rounded-full px-2.5 py-1 text-xs font-bold ${
              game.difficulty === 'Easy'
                ? 'bg-emerald-100 text-emerald-900'
                : game.difficulty === 'Medium'
                    ? 'bg-emerald-100 text-emerald-950'
                    : 'bg-rose-100 text-rose-800'
            }`}
          >
            {game.difficulty}
          </span>
        </div>
        <p className="flex-1 text-sm leading-relaxed text-slate-400">{game.description}</p>
        <Link to={`/play/${game.id}`} className="btn-primary mt-2 w-full !py-2.5 text-sm">
          Play Now
        </Link>
      </div>
    </article>
  );
}
