import type { GameProps } from '@/pages/RoomPage';

type TTState = {
  board: (string | null)[];
  turn: 0 | 1;
  winner: string | null; // 'X' | 'O' | 'draw'
  line: number[] | null;
  round: number;
  score: [number, number];
};

function initialState(): TTState {
  return { board: Array(9).fill(null), turn: 0, winner: null, line: null, round: 1, score: [0, 0] };
}

const LINES = [
  [0,1,2],[3,4,5],[6,7,8],
  [0,3,6],[1,4,7],[2,5,8],
  [0,4,8],[2,4,6],
];

function getWinner(board: (string | null)[]): { winner: string; line: number[] } | null {
  for (const line of LINES) {
    const [a, b, c] = line;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a]!, line };
    }
  }
  return null;
}

export default function TicTacToe({ state, commitState, players, meId, room, onMatchEnd }: GameProps) {
  const s: TTState = state.tt ?? initialState();
  const seat = players.findIndex((p) => p.player_id === meId);
  const myTurn = seat === s.turn && !s.winner && room.status === 'playing';
  const myMark = seat === 0 ? 'X' : 'O';

  if (room.status === 'waiting' || room.status === 'finished') {
    const played = state.tt && state.tt.winner;
    if (played) {
      const iWon = (s.winner === 'draw') || (s.winner === myMark);
      return (
        <div className="py-16 text-center">
          <p className="text-2xl font-black">{s.winner === 'draw' ? 'Draw!' : `Winner: ${players[s.winner === 'X' ? 0 : 1]?.nickname}`}</p>
          <p className="mt-2 text-slate-400">Score — X: {s.score[0]} · O: {s.score[1]}</p>
          {iWon && <p className="mt-1 text-sm text-emerald-300">Your stats have been recorded.</p>}
        </div>
      );
    }
    return <div className="py-16 text-center text-slate-400">Starting…</div>;
  }

  const play = async (idx: number) => {
    if (!myTurn || s.board[idx]) return;
    await commitState((prev) => {
      const st: TTState = prev.tt ?? initialState();
      if (st.winner || st.board[idx] || st.turn !== seat) return prev;
      const board = [...st.board];
      board[idx] = seat === 0 ? 'X' : 'O';
      const res = getWinner(board);
      const draw = !res && board.every((c) => c);
      let score = st.score;
      let winner = null as string | null;
      let line = null as number[] | null;
      if (res) {
        winner = res.winner;
        line = res.line;
        score = res.winner === 'X' ? [score[0] + 1, score[1]] : [score[0], score[1] + 1];
      } else if (draw) {
        winner = 'draw';
      }
      return {
        ...prev,
        tt: {
          ...st,
          board,
          turn: st.turn === 0 ? 1 : 0,
          winner,
          line,
          score,
        },
      };
    });
  };

  const handleMatchEnd = () => {
    if (!s.winner || !room) return;
    const results = players.map((p, i) => ({
      playerId: p.player_id,
      result: s.winner === 'draw' ? 'draw' as const : (s.winner === 'X' ? 0 : 1) === i ? ('win' as const) : ('loss' as const),
    }));
    onMatchEnd(results);
  };

  if (s.winner && room.status === 'playing') {
    // Show victory overlay via callback once
    setTimeout(handleMatchEnd, 0);
  }

  return (
    <div className="flex flex-col items-center gap-6 py-4">
      <div className="flex items-center gap-6">
        <div className={`rounded-xl px-4 py-2 text-center ${s.turn === 0 && !s.winner ? 'bg-sky-500/20 ring-1 ring-sky-400' : 'bg-white/5'}`}>
          <p className="text-sm font-bold text-sky-300">X — {players[0]?.nickname ?? '…'}</p>
          <p className="text-2xl font-black">{s.score[0]}</p>
        </div>
        <div className={`rounded-xl px-4 py-2 text-center ${s.turn === 1 && !s.winner ? 'bg-fuchsia-500/20 ring-1 ring-fuchsia-400' : 'bg-white/5'}`}>
          <p className="text-sm font-bold text-fuchsia-300">O — {players[1]?.nickname ?? '…'}</p>
          <p className="text-2xl font-black">{s.score[1]}</p>
        </div>
      </div>

      <p className="h-6 text-sm font-semibold text-slate-300">
        {s.winner ? (s.winner === 'draw' ? "It's a draw!" : 'Match over') : myTurn ? 'Your turn' : "Opponent's turn"}
      </p>

      <div className="grid grid-cols-3 gap-2">
        {s.board.map((cell, i) => (
          <button
            key={i}
            onClick={() => play(i)}
            disabled={!myTurn || !!cell || !!s.winner}
            className={`flex h-20 w-20 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-4xl font-black transition hover:bg-white/10 disabled:hover:bg-white/5 sm:h-24 sm:w-24 ${
              s.line?.includes(i) ? 'border-emerald-400 bg-emerald-400/15' : ''
            }`}
          >
            <span className={`animate-pop ${cell === 'X' ? 'text-sky-300' : 'text-fuchsia-300'}`}>{cell}</span>
          </button>
        ))}
      </div>

      <button
        className="btn-secondary"
        onClick={() =>
          commitState((prev) => {
            const st: TTState = prev.tt ?? initialState();
            return { ...prev, tt: { ...initialState(), round: st.round + 1, score: st.score } };
          })
        }
      >
        Next round (reset board)
      </button>
    </div>
  );
}
