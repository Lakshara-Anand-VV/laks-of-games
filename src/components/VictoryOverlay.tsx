import { useMemo } from 'react';
import { Trophy, Handshake, Shield } from 'lucide-react';

const COLORS = ['#ad5b3e', '#829e6c', '#d2a24c', '#cf816f', '#9d83aa'];

/** Full-screen overlay with confetti when a match ends. */
export default function VictoryOverlay({
  result,
  winnerName,
  isDraw,
  onRematch,
  onExit,
  rematchRequested,
}: {
  result: 'win' | 'loss' | 'draw';
  winnerName: string;
  isDraw: boolean;
  onRematch: () => void;
  onExit: () => void;
  rematchRequested: boolean;
}) {
  const confetti = useMemo(
    () =>
      Array.from({ length: 40 }, (_, i) => ({
        left: `${(i * 2.5 + Math.random() * 2) % 100}%`,
        delay: `${Math.random() * 2}s`,
        color: COLORS[i % COLORS.length],
      })),
    []
  );

  const icon = isDraw ? <Handshake className="h-14 w-14 text-emerald-400" /> : result === 'win' ? <Trophy className="h-14 w-14 text-emerald-400" /> : <Shield className="h-14 w-14 text-slate-400" />;
  const title = isDraw ? "It's a draw!" : result === 'win' ? 'Victory!' : 'Defeat';
  const sub = isDraw ? 'Nobody wins this one.' : result === 'win' ? 'You outplayed your opponent.' : `${winnerName} took this one.`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-arcade-navy/65 p-4 backdrop-blur-sm">
      {result === 'win' &&
        confetti.map((c, i) => (
          <span key={i} className="confetti-piece" style={{ left: c.left, animationDelay: c.delay, backgroundColor: c.color }} />
        ))}
      <div className="card animate-victory w-full max-w-sm p-8 text-center">
        <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-emerald-50">{icon}</div>
        <h2 className="mt-4 text-3xl font-black tracking-tight">{title}</h2>
        <p className="mt-1 text-slate-400">{sub}</p>
        <div className="mt-6 flex flex-col gap-3">
          <button onClick={onRematch} className="btn-primary w-full" disabled={rematchRequested}>
            {rematchRequested ? 'Waiting for opponent…' : 'Rematch'}
          </button>
          <button onClick={onExit} className="btn-secondary w-full">
            Exit Room
          </button>
        </div>
      </div>
    </div>
  );
}
