import type { GameProps } from '@/pages/RoomPage';

type GomokuState = {
  board: number[]; // 225 cells, 0 empty, 1 = seat 0, 2 = seat 1
  turn: 0 | 1;
  winner: number | null; // null = ongoing, -1 = draw, 0/1 = seat
  lastMove: number | null;
};

const N = 15;

function initialState(): GomokuState {
  return { board: Array(N * N).fill(0), turn: 0, winner: null, lastMove: null };
}

function checkWin(board: number[], idx: number, player: number): number[] | null {
  const r = Math.floor(idx / N);
  const c = idx % N;
  const dirs = [[0, 1], [1, 0], [1, 1], [1, -1]];
  for (const [dr, dc] of dirs) {
    const cells = [idx];
    for (const sign of [1, -1]) {
      let k = 1;
      while (true) {
        const nr = r + dr * k * sign;
        const nc = c + dc * k * sign;
        if (nr < 0 || nr >= N || nc < 0 || nc >= N || board[nr * N + nc] !== player) break;
        cells.push(nr * N + nc);
        k++;
      }
    }
    if (cells.length >= 5) return cells;
  }
  return null;
}

export default function Gomoku({ state, commitState, players, meId, room, onMatchEnd }: GameProps) {
  const s: GomokuState = state.gomoku ?? initialState();
  const seat = players.findIndex((p) => p.player_id === meId);
  const myTurn = seat === s.turn && s.winner === null && room.status === 'playing';
  const ended = s.winner !== null;

  const place = async (idx: number) => {
    if (!myTurn || s.board[idx] !== 0) return;
    await commitState((prev) => {
      const st: GomokuState = prev.gomoku ?? initialState();
      if (st.winner !== null || st.turn !== seat || st.board[idx] !== 0) return prev;
      const board = [...st.board];
      board[idx] = seat + 1;
      const win = checkWin(board, idx, seat + 1);
      const full = board.every((c) => c !== 0);
      return { ...prev, gomoku: { ...st, board, turn: (seat === 0 ? 1 : 0) as 0 | 1, winner: win ? seat : full ? -1 : null, lastMove: idx } };
    });
  };

  if (ended && room.status === 'playing') {
    setTimeout(() => {
      onMatchEnd(players.map((_, i) => ({
        playerId: players[i].player_id,
        result: s.winner === -1 ? ('draw' as const) : s.winner === i ? ('win' as const) : ('loss' as const),
      })));
    }, 0);
  }

  return (
    <div className="flex flex-col items-center gap-5 py-4">
      <div className="flex items-center gap-4 text-sm">
        <span className={`rounded-full px-3 py-1.5 font-semibold ${s.turn === 0 && !ended ? 'bg-sky-100 text-sky-900' : 'bg-white/5 text-slate-400'}`}>
          <span aria-hidden="true" className="mr-1 inline-block h-3 w-3 rounded-full bg-arcade-navy align-middle" />
          {players[0]?.nickname}
        </span>
        <span className={`rounded-full px-3 py-1.5 font-semibold ${s.turn === 1 && !ended ? 'bg-emerald-100 text-emerald-900' : 'bg-white/5 text-slate-400'}`}>
          <span aria-hidden="true" className="mr-1 inline-block h-3 w-3 rounded-full bg-white align-middle ring-1 ring-slate-500" />
          {players[1]?.nickname}
        </span>
      </div>

      <p className="h-6 text-sm font-semibold text-slate-300">
        {ended ? (s.winner === -1 ? "Board full — it's a draw!" : `${players[s.winner!]?.nickname} wins!`) : myTurn ? 'Your turn — place a stone' : "Opponent's turn"}
      </p>

      <div className="overflow-x-auto rounded-xl bg-amber-100/90 p-2 ring-1 ring-amber-900/30">
        <div className="grid" style={{ gridTemplateColumns: `repeat(${N}, 1.35rem)` }}>
          {s.board.map((cell, i) => (
            <button
              key={i}
              onClick={() => place(i)}
              disabled={!myTurn || cell !== 0 || ended}
              className="flex h-[1.35rem] w-[1.35rem] items-center justify-center border border-amber-900/25 hover:bg-amber-900/10"
            >
              {cell > 0 && (
                <span className={`animate-pop h-3.5 w-3.5 rounded-full ${cell === 1 ? 'bg-arcade-navy' : 'bg-white ring-1 ring-slate-300'}`} />
              )}
              {i === s.lastMove && cell > 0 && (
                <span className={`absolute h-1.5 w-1.5 rounded-full ${cell === 1 ? 'bg-amber-400' : 'bg-rose-500'}`} />
              )}
            </button>
          ))}
        </div>
      </div>

      <button
        className="btn-secondary"
        onClick={() => commitState(() => ({ ...state, gomoku: initialState() }))}
      >
        New game
      </button>
    </div>
  );
}
