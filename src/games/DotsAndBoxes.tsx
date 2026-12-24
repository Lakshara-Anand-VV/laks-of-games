import { useMemo, useState } from 'react';
import type { GameProps } from '@/pages/RoomPage';

type DBState = {
  h: number[][]; // h[row][col] line above row `row`, cols 0..3; 0 none, 1/2 owner seat+1
  v: number[][]; // v[row][col] line left of col in row; rows 0..3, cols 0..4
  boxes: number[][]; // 4x4 box owners: 0 none, 1/2 seat+1
  turn: 0 | 1;
  winner: number | null; // null ongoing, -1 draw, 0/1 seat
};

const DOTS = 5; // 5x5 dots → 4x4 boxes

function initialState(): DBState {
  return {
    h: Array.from({ length: DOTS }, () => Array(DOTS - 1).fill(0)),
    v: Array.from({ length: DOTS - 1 }, () => Array(DOTS).fill(0)),
    boxes: Array.from({ length: DOTS - 1 }, () => Array(DOTS - 1).fill(0)),
    turn: 0,
    winner: null,
  };
}

function normalizeState(state?: Partial<DBState>): DBState {
  const initial = initialState();
  return {
    ...initial,
    ...state,
    h: state?.h ?? initial.h,
    v: Array.from({ length: DOTS - 1 }, (_, r) =>
      Array.from({ length: DOTS }, (_, c) => state?.v?.[r]?.[c] ?? 0)
    ),
    boxes: state?.boxes ?? initial.boxes,
  };
}

function boxComplete(h: number[][], v: number[][], r: number, c: number): boolean {
  return h[r][c] !== 0 && h[r + 1][c] !== 0 && v[r][c] !== 0 && v[r][c + 1] !== 0;
}

export default function DotsAndBoxes({ state, commitState, players, meId, room, onMatchEnd }: GameProps) {
  const s = normalizeState(state.db);
  const [error, setError] = useState('');
  const seat = players.findIndex((p) => p.player_id === meId);
  const ended = s.boxes.flat().every((b) => b !== 0);
  const scores = useMemo(() => {
    let p0 = 0, p1 = 0;
    for (const row of s.boxes) for (const b of row) {
      if (b === 1) p0++;
      else if (b === 2) p1++;
    }
    return [p0, p1] as [number, number];
  }, [s.boxes]);

  const myTurn = seat === s.turn && !ended && room.status === 'playing';

  const drawLine = async (kind: 'h' | 'v', r: number, c: number) => {
    if (!myTurn) return;
    setError('');
    const res = await commitState((prev) => {
      const st = normalizeState(prev.db);
      if (st.turn !== seat) return prev;
      const h = st.h.map((x) => [...x]);
      const v = st.v.map((x) => [...x]);
      const boxes = st.boxes.map((x) => [...x]);
      if (kind === 'h') {
        if (h[r][c] !== 0) return prev;
        h[r][c] = seat + 1;
      } else {
        if (v[r][c] !== 0) return prev;
        v[r][c] = seat + 1;
      }

      // count newly completed boxes
      let completed = 0;
      for (let br = 0; br < DOTS - 1; br++) {
        for (let bc = 0; bc < DOTS - 1; bc++) {
          if (boxes[br][bc] === 0 && boxComplete(h, v, br, bc)) {
            boxes[br][bc] = seat + 1;
            completed++;
          }
        }
      }

      const full = boxes.flat().every((b) => b !== 0);
      const nextTurn = completed > 0 && !full ? seat : (seat === 0 ? 1 : 0);
      return { ...prev, db: { ...st, h, v, boxes, turn: nextTurn as 0 | 1 } };
    });
    if (!res.ok) setError(res.error ?? 'Move rejected, try again.');
  };

  if (ended && room.status === 'playing') {
    setTimeout(() => {
      const winner = scores[0] === scores[1] ? -1 : scores[0] > scores[1] ? 0 : 1;
      onMatchEnd(players.map((_, i) => ({
        playerId: players[i].player_id,
        result: winner === -1 ? ('draw' as const) : winner === i ? ('win' as const) : ('loss' as const),
      })));
    }, 0);
  }

  const lineCls = (owner: number) =>
    owner === 0
      ? 'bg-slate-700/40 hover:bg-sky-400/60'
      : owner === 1
        ? 'bg-sky-400'
        : 'bg-fuchsia-400';

  return (
    <div className="flex flex-col items-center gap-5 py-4">
      <div className="flex items-center gap-6">
        <div className={`rounded-xl px-4 py-2 text-center ${s.turn === 0 && !ended ? 'bg-sky-500/20 ring-1 ring-sky-400' : 'bg-white/5'}`}>
          <p className="text-sm font-bold text-sky-300">{players[0]?.nickname}</p>
          <p className="text-2xl font-black">{scores[0]}</p>
        </div>
        <div className={`rounded-xl px-4 py-2 text-center ${s.turn === 1 && !ended ? 'bg-fuchsia-500/20 ring-1 ring-fuchsia-400' : 'bg-white/5'}`}>
          <p className="text-sm font-bold text-fuchsia-300">{players[1]?.nickname}</p>
          <p className="text-2xl font-black">{scores[1]}</p>
        </div>
      </div>

      <p className="h-6 text-sm font-semibold text-slate-300">
        {ended
          ? scores[0] === scores[1] ? "It's a tie!" : `${players[scores[0] > scores[1] ? 0 : 1]?.nickname} wins!`
          : myTurn ? 'Your turn — draw a line' : "Opponent's turn"}
      </p>
      {error && <p className="text-sm text-rose-300">{error}</p>}

      {/* Board: rows of dots and lines */}
      <div className="rounded-xl bg-white/5 p-4">
        <div className="flex flex-col gap-0">
          {Array.from({ length: DOTS }, (_, r) => (
            <div key={`row-${r}`} className="flex flex-col">
              {/* horizontal line row */}
              <div className="flex">
                {Array.from({ length: DOTS }, (_, c) => (
                  <div key={`d-${r}-${c}`} className="flex items-center">
                    <span className="h-3 w-3 rounded-full bg-slate-300" />
                    {c < DOTS - 1 && (
                      <button
                        onClick={() => drawLine('h', r, c)}
                        disabled={!myTurn || s.h[r][c] !== 0}
                        className={`h-3 w-10 transition ${lineCls(s.h[r][c])} ${myTurn && s.h[r][c] === 0 ? 'cursor-pointer' : ''}`}
                      />
                    )}
                  </div>
                ))}
              </div>
              {/* vertical lines + boxes row */}
              {r < DOTS - 1 && (
                <div className="flex">
                  {Array.from({ length: DOTS }, (_, c) => (
                    <div key={`v-${r}-${c}`} className="flex items-center">
                      <button
                        onClick={() => drawLine('v', r, c)}
                        disabled={!myTurn || s.v[r][c] !== 0}
                        className={`h-10 w-3 shrink-0 transition ${lineCls(s.v[r][c])} ${myTurn && s.v[r][c] === 0 ? 'cursor-pointer' : ''}`}
                      />
                      {c < DOTS - 1 && (
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center">
                          {s.boxes[r][c] !== 0 && (
                            <span className={`text-lg font-black ${s.boxes[r][c] === 1 ? 'text-sky-300' : 'text-fuchsia-300'}`}>
                              {s.boxes[r][c] === 1 ? 'A' : 'B'}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      <button className="btn-secondary" onClick={() => commitState(() => ({ ...state, db: initialState() }))}>
        New game
      </button>
    </div>
  );
}
