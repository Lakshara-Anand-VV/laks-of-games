import { useState } from 'react';
import { Bomb, Ship } from 'lucide-react';
import type { GameProps } from '@/pages/RoomPage';
import GameMascot from '@/components/GameMascot';

const GRID = 8;
const SHIPS = [3, 2, 2]; // sizes to place
const CELL_MISS = 1;
const CELL_HIT = 2;

type BSState = {
  placements: { 0: number[][] | null; 1: number[][] | null }; // per seat: list of [r,c] occupied cells
  attacks: { 0: number[][]; 1: number[][] }; // per seat: list of [r,c, result] attacks made
  turn: 0 | 1;
  winner: number | null;
};

function emptyState(): BSState {
  return { placements: { 0: null, 1: null }, attacks: { 0: [], 1: [] }, turn: 0, winner: null };
}

function generateFleet(): number[][] {
  const cells: number[][] = [];
  const occupied = new Set<string>();
  for (const size of SHIPS) {
    let placed = false;
    while (!placed) {
      const horizontal = Math.random() < 0.5;
      const r = Math.floor(Math.random() * (horizontal ? GRID : GRID - size + 1));
      const c = Math.floor(Math.random() * (horizontal ? GRID - size + 1 : GRID));
      const cellsForShip: number[][] = [];
      for (let k = 0; k < size; k++) {
        const rr = horizontal ? r : r + k;
        const cc = horizontal ? c + k : c;
        cellsForShip.push([rr, cc]);
      }
      if (cellsForShip.every(([rr, cc]) => !occupied.has(`${rr},${cc}`))) {
        for (const [rr, cc] of cellsForShip) {
          occupied.add(`${rr},${cc}`);
          cells.push([rr, cc]);
        }
        placed = true;
      }
    }
  }
  return cells;
}

export default function Battleship({ state, commitState, players, meId, room, onMatchEnd }: GameProps) {
  const s: BSState = state.bs ?? emptyState();
  const seat = players.findIndex((p) => p.player_id === meId) as 0 | 1;
  const opponent = (seat === 0 ? 1 : 0) as 0 | 1;
  const [error, setError] = useState('');
  const myFleet = s.placements[seat];
  const opponentFleet = s.placements[opponent];
  const bothPlaced = !!s.placements[0] && !!s.placements[1];
  const ended = s.winner !== null;

  const placeFleet = async () => {
    setError('');
    const fleet = generateFleet();
    const res = await commitState((prev) => {
      const st: BSState = prev.bs ?? emptyState();
      if (st.placements[seat]) return prev; // already placed
      const placements = { ...st.placements, [seat]: fleet };
      return { ...prev, bs: { ...st, placements } };
    });
    if (!res.ok) setError(res.error ?? 'Could not place fleet.');
  };

  const fire = async (r: number, c: number) => {
    if (!bothPlaced || ended) return;
    if (s.turn !== seat) return;
    setError('');
    const res = await commitState((prev) => {
      const st: BSState = prev.bs ?? emptyState();
      if (st.turn !== seat || st.winner !== null) return prev;
      const myAttacks = st.attacks[seat];
      if (myAttacks.some(([ar, ac]) => ar === r && ac === c)) return prev; // already fired here
      const isHit = st.placements[opponent]?.some(([pr, pc]) => pr === r && pc === c) ?? false;
      const attacks = { ...st.attacks, [seat]: [...myAttacks, [r, c, isHit ? CELL_HIT : CELL_MISS]] };

      // win check: all opponent cells hit
      const oppFleet = st.placements[opponent] ?? [];
      const allHit = oppFleet.length > 0 && oppFleet.every(([pr, pc]) =>
        attacks[seat].some(([ar, ac, res]) => ar === pr && ac === pc && res === CELL_HIT)
      );
      const winner = allHit ? seat : null;
      return { ...prev, bs: { ...st, attacks, turn: allHit ? seat : ((seat === 0 ? 1 : 0) as 0 | 1), winner } };
    });
    if (!res.ok) setError(res.error ?? 'Shot rejected — try again.');
  };

  if (ended && room.status === 'playing') {
    setTimeout(() => {
      onMatchEnd(players.map((_, i) => ({
        playerId: players[i].player_id,
        result: s.winner === i ? ('win' as const) : ('loss' as const),
      })));
    }, 0);
  }

  const myAttacksSet = new Set(s.attacks[seat].map(([r, c]) => `${r},${c}`));
  const attackResults = new Map(s.attacks[seat].map(([r, c, res]) => [`${r},${c}`, res]));
  // shots opponent fired at me
  const incoming = new Map(s.attacks[opponent].map(([r, c, res]) => [`${r},${c}`, res]));

  return (
    <div className="flex flex-col items-center gap-6 py-4">
      {!myFleet ? (
        <div className="card p-8 text-center">
          <GameMascot gameId="battleship" className="mx-auto h-20 w-20" />
          <h2 className="mt-2 text-xl font-bold">Hide your fleet</h2>
          <p className="mt-1 text-sm text-slate-400">
            Your ships are placed in secret positions. Your opponent can't see them.
          </p>
          <button className="btn-primary mt-5" onClick={placeFleet}>Place fleet randomly</button>
        </div>
      ) : !opponentFleet ? (
        <div className="card p-8 text-center text-slate-300">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-sky-400 border-t-transparent" />
          <p className="mt-4">Waiting for your opponent to place their fleet…</p>
        </div>
      ) : (
        <>
          <p className="h-6 text-sm font-semibold text-slate-300">
            {ended
              ? `${players[s.winner!]?.nickname} wins!`
              : s.turn === seat ? 'Your turn — fire at the enemy grid' : "Opponent's turn"}
          </p>

          <div className="flex flex-col gap-6 lg:flex-row lg:gap-10">
            {/* Enemy grid to attack */}
            <div>
              <h3 className="mb-2 text-center text-sm font-bold text-rose-300">Enemy waters</h3>
              <div className="grid gap-1" style={{ gridTemplateColumns: `repeat(${GRID}, minmax(0, 1fr))` }}>
                {Array.from({ length: GRID * GRID }, (_, i) => {
                  const r = Math.floor(i / GRID);
                  const c = i % GRID;
                  const key = `${r},${c}`;
                  const fired = myAttacksSet.has(key);
                  const result = attackResults.get(key);
                  return (
                    <button
                      key={i}
                      onClick={() => fire(r, c)}
                      disabled={!bothPlaced || ended || s.turn !== seat || fired}
                      className={`flex h-9 w-9 items-center justify-center rounded bg-cyan-900/50 text-sm ring-1 ring-cyan-400/20 transition hover:bg-cyan-800/60 sm:h-10 sm:w-10 ${
                        fired ? (result === CELL_HIT ? '!bg-rose-700' : '!bg-slate-700') : ''
                      }`}
                    >
                      {fired ? (
                        result === CELL_HIT
                          ? <Bomb aria-hidden="true" className="h-5 w-5 text-white" />
                          : <span aria-hidden="true" className="h-2 w-2 rounded-full bg-white/80" />
                      ) : null}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* My grid */}
            <div>
              <h3 className="mb-2 text-center text-sm font-bold text-sky-300">Your waters</h3>
              <div className="grid gap-1" style={{ gridTemplateColumns: `repeat(${GRID}, minmax(0, 1fr))` }}>
                {Array.from({ length: GRID * GRID }, (_, i) => {
                  const r = Math.floor(i / GRID);
                  const c = i % GRID;
                  const key = `${r},${c}`;
                  const hasShip = myFleet!.some(([pr, pc]) => pr === r && pc === c);
                  const shot = incoming.get(key);
                  return (
                    <div
                      key={i}
                      className={`flex h-9 w-9 items-center justify-center rounded text-sm ring-1 ring-white/10 sm:h-10 sm:w-10 ${
                        hasShip ? 'bg-arcade-navy/65' : 'bg-emerald-200/60'
                      } ${shot === CELL_HIT ? '!bg-rose-700/80' : shot === CELL_MISS ? '!bg-cyan-900/70' : ''}`}
                    >
                      {shot === CELL_HIT ? (
                        <Bomb aria-hidden="true" className="h-5 w-5 text-white" />
                      ) : shot === CELL_MISS ? (
                        <span aria-hidden="true" className="h-2 w-2 rounded-full bg-white/80" />
                      ) : hasShip ? (
                        <Ship aria-hidden="true" className="h-5 w-5 text-arcade-ivory" />
                      ) : null}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </>
      )}
      {error && <p className="text-sm text-rose-300">{error}</p>}

      <button className="btn-secondary" onClick={() => commitState(() => ({ ...state, bs: emptyState() }))}>
        New game
      </button>
    </div>
  );
}
