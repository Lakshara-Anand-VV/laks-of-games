import { useEffect, useState } from 'react';
import { Trophy, Medal } from 'lucide-react';
import { getLeaderboard } from '@/lib/rooms';
import { getPlayerId } from '@/lib/identity';

type Row = { player_id: string; nickname: string; wins: number; games: number };

export default function LeaderboardPage() {
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const meId = getPlayerId();

  useEffect(() => {
    getLeaderboard().then((r) => {
      setRows(r);
      setLoading(false);
    });
  }, []);

  return (
    <div className="mx-auto max-w-3xl">
      <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
        <div>
          <h1 className="flex items-center gap-2 text-3xl font-black tracking-tight">
            <Trophy aria-hidden="true" className="h-8 w-8 text-emerald-400" /> Leaderboard
          </h1>
          <p className="mt-1 text-slate-400">Friendly rivalries, real match results. Who’s on a roll?</p>
        </div>
        <div className="rounded-full border border-slate-700 bg-slate-900 px-4 py-2 text-sm font-bold text-slate-200">
          All-time scores
        </div>
      </div>

      <div className="card mt-6 divide-y divide-white/5">
        {loading && (
          <div className="flex justify-center p-12">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-sky-400 border-t-transparent" />
          </div>
        )}
        {!loading && rows.length === 0 && (
          <p className="p-10 text-center text-slate-400">
            No matches have been played yet. Be the first on the board!
          </p>
        )}
        {rows.map((r, i) => (
          <div key={r.player_id} className={`flex items-center gap-4 p-4 ${r.player_id === meId ? 'bg-sky-500/5' : ''}`}>
            <span role="img" aria-label={`Rank ${i + 1}`} className={`flex h-9 w-9 items-center justify-center rounded-full ${i < 3 ? 'bg-emerald-100' : 'bg-slate-800'}`}>
              {i < 3 ? (
                <Medal aria-hidden="true" className={`h-5 w-5 ${['text-emerald-400', 'text-slate-400', 'text-orange-300'][i]}`} />
              ) : (
                <span className="text-sm font-bold text-slate-400">#{i + 1}</span>
              )}
            </span>
            <div className="flex-1">
              <p className="font-semibold">
                {r.nickname}
                {r.player_id === meId && <span className="ml-2 text-xs font-bold text-sky-300">(you)</span>}
              </p>
              <p className="text-xs text-slate-500">{r.games} games · {r.games > 0 ? Math.round((r.wins / r.games) * 100) : 0}% wins</p>
            </div>
            <div className="text-right">
              <p className="flex items-center justify-end gap-1 font-bold text-emerald-300">
                <Medal className="h-4 w-4" /> {r.wins}
              </p>
              <p className="text-xs text-slate-500">wins</p>
            </div>
          </div>
        ))}
      </div>
      <p className="mt-4 text-center text-xs text-slate-500">
        Standings update as soon as matches finish.
      </p>
    </div>
  );
}
