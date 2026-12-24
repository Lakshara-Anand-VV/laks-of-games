import { useState } from 'react';
import { Dices } from 'lucide-react';
import type { GameProps } from '@/pages/RoomPage';
import TokenMarker from '@/components/TokenMarker';

// Ludo for 2-4 players on a compact 15x15 board.
// Track states: -1 base, 0..50 path (51 steps to home column), 51..56 home column
type LudoState = {
  players: { color: string; seat: number }[]; // seats 0..3, colors fixed
  tokens: number[][]; // tokens[color] = [pos, pos, pos, pos] (-1 base, 0..50 path, 51..56 home col, 57 done)
  turn: number; // seat index (0-3)
  dice: number | null;
  rolled: boolean;
  winner: number | null;
  rankings: number[]; // finished order of seats
};

const COLORS = ['red', 'green', 'yellow', 'blue'];
const PATH_LEN = 51; // 0..50
const HOME_COL = 6; // 51..56
const DONE = 57;

function initialState(playerCount: number): LudoState {
  const seats = Array.from({ length: playerCount }, (_, i) => ({ color: COLORS[i], seat: i }));
  return {
    players: seats,
    tokens: seats.map(() => [-1, -1, -1, -1]),
    turn: 0,
    dice: null,
    rolled: false,
    winner: null,
    rankings: [],
  };
}

// Each color has a start cell offset on the shared 52-cell ring.
const START_OFFSET = [0, 13, 26, 39];

// Absolute ring cell for color c at path step s (0..50): first 51 steps of that color's loop.
function ringCell(color: number, step: number): number {
  return (START_OFFSET[color] + step) % 52;
}

export default function Ludo({ state, commitState, players, meId, room }: GameProps) {
  const s: LudoState = state.ludo ?? initialState(players.length);
  const [error, setError] = useState('');
  const mySeat = players.findIndex((p) => p.player_id === meId);
  const myColor = mySeat; // colors assigned by seat
  const isMyTurn = mySeat === s.turn && room.status === 'playing' && s.winner === null;

  const roll = async () => {
    if (!isMyTurn || s.rolled) return;
    setError('');
    const value = 1 + Math.floor(Math.random() * 6);
    const res = await commitState((prev) => {
      const st: LudoState = prev.ludo ?? initialState(prev.ludoPlayers ?? 2);
      if (st.turn !== mySeat || st.rolled) return prev;
      return { ...prev, ludo: { ...st, dice: value, rolled: true } };
    });
    if (!res.ok) setError(res.error ?? 'Roll rejected.');
  };

  const moveToken = async (tokenIdx: number) => {
    if (!isMyTurn || !s.rolled) return;
    setError('');
    const res = await commitState((prev) => {
      const st: LudoState = prev.ludo ?? initialState(players.length);
      if (st.turn !== mySeat || !st.rolled || st.winner !== null) return prev;
      const dice = st.dice ?? 0;
      const tokens = st.tokens.map((t) => [...t]);
      const pos = tokens[myColor][tokenIdx];

      let newPos = pos;
      if (pos === -1) {
        if (dice !== 6) return prev; // need a 6 to leave base
        newPos = 0;
      } else if (pos >= PATH_LEN) {
        const next = pos + dice;
        if (next > DONE - 1 + 1) return prev; // exact roll needed
        newPos = Math.min(next, DONE);
      } else {
        newPos = pos + dice;
        if (newPos > PATH_LEN) {
          // enter home column
          newPos = PATH_LEN + (newPos - PATH_LEN) + HOME_COL;
          if (newPos > DONE) return prev;
        }
      }

      // capture: check ring cells against other colors
      const captures: string[] = [];
      if (newPos >= 0 && newPos <= PATH_LEN) {
        const myRing = ringCell(myColor, newPos);
        for (let other = 0; other < 4; other++) {
          if (other === myColor) continue;
          if (other >= tokens.length) continue;
          tokens[other] = tokens[other].map((op, ti) => {
            if (op >= 0 && op <= PATH_LEN && ringCell(other, op) === myRing) {
              captures.push(`${other}-${ti}`);
              return -1;
            }
            return op;
          });
        }
      }

      tokens[myColor][tokenIdx] = newPos;

      // all done?
      const allDone = tokens[myColor].every((t) => t === DONE);
      let rankings = st.rankings;
      let winner: number | null = st.winner;
      if (allDone && !rankings.includes(myColor)) {
        rankings = [...rankings, myColor];
        if (rankings.length === tokens.length - 1 || rankings.length === tokens.length) {
          winner = rankings[0];
        }
      }

      // extra roll on 6, otherwise pass
      const nextTurn = dice === 6 ? mySeat : ((mySeat + 1) % tokens.length);
      return { ...prev, ludo: { ...st, tokens, turn: nextTurn, dice: null, rolled: false, rankings, winner } };
    });
    if (!res.ok) setError(res.error ?? 'Move rejected.');
  };

  const movableTokens = s.rolled && isMyTurn
    ? s.tokens[myColor].map((pos, i) => ({ pos, i })).filter(({ pos }) => {
        if (pos === -1) return s.dice === 6;
        if (pos >= PATH_LEN) return pos + (s.dice ?? 0) <= DONE;
        return true;
      })
    : [];

  return (
    <div className="flex flex-col items-center gap-5 py-4">
      <div className="flex flex-wrap justify-center gap-3">
        {s.players.map((p) => {
          const isActive = s.turn === p.seat && s.winner === null;
          const isMe = p.seat === mySeat;
          return (
            <div key={p.seat} className={`rounded-xl px-3 py-2 text-center text-sm font-semibold ${isActive ? 'bg-sky-500/20 ring-1 ring-sky-400' : 'bg-white/5'}`}>
              <TokenMarker color={p.color} className="mr-1 inline h-5 w-5 align-middle" />
              {players[p.seat]?.nickname ?? `Seat ${p.seat + 1}`}
              {isMe && <span className="ml-1 text-xs text-sky-300">(you)</span>}
            </div>
          );
        })}
      </div>

      <p className="h-6 text-sm font-semibold text-slate-300">
        {s.winner !== null
          ? `${players[s.winner]?.nickname} wins!`
          : isMyTurn
            ? !s.rolled ? 'Roll the dice' : 'Pick a token to move'
            : "Waiting for opponent's move…"}
      </p>

      <div className="flex items-center gap-4">
        <button onClick={roll} disabled={!isMyTurn || s.rolled} className="btn-primary !px-5 !py-3">
          <Dices className={`h-5 w-5 ${s.rolled ? 'opacity-40' : ''}`} /> {s.rolled ? `Rolled ${s.dice}` : 'Roll'}
        </button>
        {s.dice !== null && <span className="text-4xl font-black text-emerald-300">{s.dice}</span>}
      </div>

      <div className="flex flex-wrap justify-center gap-3">
        {movableTokens.length > 0 ? (
          movableTokens.map(({ pos, i }) => (
            <button key={i} onClick={() => moveToken(i)} className="card p-3 text-sm transition hover:border-sky-400/50 active:scale-95">
              <TokenMarker color={COLORS[myColor]} className="mr-1 inline h-5 w-5 align-middle" />
              Token {i + 1}
              <span className="ml-2 text-xs text-slate-500">
                {pos === -1 ? 'base' : pos >= DONE ? 'home' : pos >= PATH_LEN ? `home col ${pos - PATH_LEN}/6` : `step ${pos}`}
              </span>
            </button>
          ))
        ) : (
          isMyTurn && s.rolled && <button className="btn-secondary !py-2 text-sm" onClick={() => commitState((prev) => {
            const st: LudoState = prev.ludo ?? initialState(players.length);
            if (st.turn !== mySeat || !st.rolled) return prev;
            return { ...prev, ludo: { ...st, turn: (mySeat + 1) % st.tokens.length, dice: null, rolled: false } };
          })}>No legal moves — pass turn</button>
        )}
      </div>

      {error && <p className="text-sm text-rose-300">{error}</p>}

      <button className="btn-secondary" onClick={() => commitState(() => ({ ...state, ludo: initialState(players.length) }))}>
        New game
      </button>
    </div>
  );
}
