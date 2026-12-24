import { useState } from 'react';
import type { GameProps } from '@/pages/RoomPage';

type CFState = {
  board: number[][]; // 6 rows x 7 cols, 0 = empty, 1 = red, 2 = yellow
  turn: 0 | 1;
  winner: number | null; // 0-based seat or null; -1 = draw
  round: number;
  score: [number, number];
};

const ROWS = 6;
const COLS = 7;

function initialState(): CFState {
  return { board: Array.from({ length: ROWS }, () => Array(COLS).fill(0)), turn: 0, winner: null, round: 1, score: [0, 0] };
}

function findWinningLine(board: number[][], player: number): number[] | null {
  const dirs = [[0, 1], [1, 0], [1, 1], [1, -1]];
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      if (board[r][c] !== player + 1) continue;
      for (const [dr, dc] of dirs) {
        const cells = [r * COLS + c];
        let ok = true;
        for (let k = 1; k < 4; k++) {
          const nr = r + dr * k;
          const nc = c + dc * k;
          if (nr < 0 || nr >= ROWS || nc < 0 || nc >= COLS || board[nr][nc] !== player + 1) {
            ok = false;
            break;
          }
          cells.push(nr * COLS + nc);
        }
        if (ok) return cells;
      }
    }
  }
  return null;
}

export default function ConnectFour({ state, commitState, players, meId, room, onMatchEnd }: GameProps) {
  const s: CFState = state.cf ?? initialState();
  const [error, setError] = useState('');
  const seat = players.findIndex((p) => p.player_id === meId);
  const myTurn = seat === s.turn && s.winner === null && room.status === 'playing';

  const drop = async (col: number) => {
    if (!myTurn) return;
    setError('');
    const res = await commitState((prev) => {
      const st: CFState = prev.cf ?? initialState();
      if (st.winner !== null || st.turn !== seat) return prev;
      // find lowest empty row in the column
      let row = -1;
      for (let r = ROWS - 1; r >= 0; r--) {
        if (st.board[r][col] === 0) {
          row = r;
          break;
        }
      }
      if (row === -1) return prev; // column full: invalid move

      const board = st.board.map((rowArr) => [...rowArr]);
      board[row][col] = seat + 1;

      const line = findWinningLine(board, seat);
      const full = board.every((rowArr) => rowArr.every((c) => c !== 0));
      let winner: number | null = st.winner;
      let score = st.score;
      if (line) {
        winner = seat;
        score = seat === 0 ? [score[0] + 1, score[1]] : [score[0], score[1] + 1];
      } else if (full) {
        winner = -1;
      }
      return { ...prev, cf: { ...st, board, turn: (seat === 0 ? 1 : 0) as 0 | 1, winner, score } };
    });
    if (!res.ok) setError(res.error ?? 'Move rejected, try again.');
  };

  const ended = s.winner !== null;
  if (ended && room.status === 'playing') {
    setTimeout(() => {
      const finalWinner = s.winner;
      const results = players.map((_, i) => ({
        playerId: players[i].player_id,
        result: finalWinner === -1 ? ('draw' as const) : finalWinner === i ? ('win' as const) : ('loss' as const),
      }));
      onMatchEnd(results);
    }, 0);
  }

  const lastCell = (r: number, c: number) => s.board[r][c];

  return (
    <div className="flex flex-col items-center gap-6 py-4">
      <div className="flex items-center gap-6">
        <div className={`rounded-xl px-4 py-2 text-center ${s.turn === 0 && !ended ? 'bg-rose-500/20 ring-1 ring-rose-400' : 'bg-white/5'}`}>
          <p className="text-sm font-bold text-rose-300">{players[0]?.nickname}</p>
          <p className="text-2xl font-black">{s.score[0]}</p>
        </div>
        <div className={`rounded-xl px-4 py-2 text-center ${s.turn === 1 && !ended ? 'bg-emerald-500/20 ring-1 ring-emerald-400' : 'bg-white/5'}`}>
        <p className="text-sm font-bold text-emerald-300">{players[1]?.nickname}</p>
          <p className="text-2xl font-black">{s.score[1]}</p>
        </div>
      </div>

      <p className="h-6 text-sm font-semibold text-slate-300">
        {ended
          ? s.winner === -1 ? "It's a draw!" : `${players[s.winner!]?.nickname} wins!`
          : myTurn ? 'Your turn — pick a column' : "Opponent's turn"}
      </p>
      {error && <p className="text-sm text-rose-300">{error}</p>}

      <div className="overflow-x-auto rounded-2xl bg-blue-600/20 p-3 ring-1 ring-blue-400/30">
        <div className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${COLS}, minmax(0, 1fr))` }}>
          {Array.from({ length: ROWS * COLS }, (_, i) => {
            const r = Math.floor(i / COLS);
            const c = i % COLS;
            const v = lastCell(r, c);
            return (
              <button
                key={i}
                onClick={() => drop(c)}
                disabled={!myTurn || !!v || ended}
                aria-label={`Column ${c + 1}${v ? ', occupied' : ''}`}
                className={`flex h-9 w-9 items-center justify-center rounded-full bg-arcade-navy/70 transition hover:bg-arcade-navy sm:h-11 sm:w-11 ${
                  myTurn && !v ? 'cursor-pointer' : ''
                }`}
                title={`Column ${c + 1}`}
              >
                {v > 0 && (
                  <span className={`animate-pop h-7 w-7 rounded-full sm:h-9 sm:w-9 ${v === 1 ? 'bg-rose-500' : 'bg-amber-400'}`} />
                )}
              </button>
            );
          })}
        </div>
      </div>

      <button
        className="btn-secondary"
        onClick={() =>
          commitState((prev) => {
            const st: CFState = prev.cf ?? initialState();
            return { ...prev, cf: { ...initialState(), round: st.round + 1, score: st.score } };
          })
        }
      >
        Reset board (keep score)
      </button>
    </div>
  );
}
