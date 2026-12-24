import { useState } from 'react';
import { Crown } from 'lucide-react';
import type { GameProps } from '@/pages/RoomPage';

// 0 = empty, 1 = red man, 2 = red king, 3 = black man, 4 = black king
type CSState = {
  board: number[]; // 64 cells, index r*8+c
  turn: 0 | 1; // seat 0 = red (moves up), seat 1 = black (moves down)
  winner: number | null;
  chainFrom: number | null; // forced continuation after a capture
  mustCaptureFrom: number[]; // pieces that must capture
};

function initialState(): CSState {
  const board = Array(64).fill(0);
  for (let r = 0; r < 3; r++)
    for (let c = 0; c < 8; c++)
      if ((r + c) % 2 === 1) board[r * 8 + c] = 3;
  for (let r = 5; r < 8; r++)
    for (let c = 0; c < 8; c++)
      if ((r + c) % 2 === 1) board[r * 8 + c] = 1;
  return { board, turn: 0, winner: null, chainFrom: null, mustCaptureFrom: [] };
}

function pieceOwner(p: number): number | null {
  if (p === 0) return null;
  return p <= 2 ? 0 : 1;
}

function isKing(p: number): boolean {
  return p === 2 || p === 4;
}

function pieceMoves(board: number[], idx: number): { to: number; capture: boolean }[] {
  const p = board[idx];
  if (p === 0) return [];
  const owner = pieceOwner(p)!;
  const king = isKing(p);
  const r = Math.floor(idx / 8);
  const c = idx % 8;
  const dirs: [number, number][] = king
    ? [[-1, -1], [-1, 1], [1, -1], [1, 1]]
    : owner === 0
      ? [[-1, -1], [-1, 1]]
      : [[1, -1], [1, 1]];

  const moves: { to: number; capture: boolean }[] = [];
  for (const [dr, dc] of dirs) {
    const r1 = r + dr, c1 = c + dc;
    if (r1 < 0 || r1 >= 8 || c1 < 0 || c1 >= 8) continue;
    const t1 = board[r1 * 8 + c1];
    if (t1 === 0) {
      moves.push({ to: r1 * 8 + c1, capture: false });
    } else if (pieceOwner(t1) !== owner) {
      const r2 = r + dr * 2, c2 = c + dc * 2;
      if (r2 >= 0 && r2 < 8 && c2 >= 0 && c2 < 8 && board[r2 * 8 + c2] === 0) {
        moves.push({ to: r2 * 8 + c2, capture: true });
      }
    }
  }
  return moves;
}

function captures(board: number[], owner: number): number[] {
  const out: number[] = [];
  for (let i = 0; i < 64; i++) {
    if (pieceOwner(board[i]) === owner && pieceMoves(board, i).some((m) => m.capture)) out.push(i);
  }
  return out;
}

export default function Checkers({ state, commitState, players, meId, room, onMatchEnd }: GameProps) {
  const s: CSState = state.checkers ?? initialState();
  const [selected, setSelected] = useState<number | null>(null);
  const seat = players.findIndex((p) => p.player_id === meId);
  const ended = s.winner !== null;
  const myTurn = seat === s.turn && !ended && room.status === 'playing';

  const mustFrom = s.chainFrom !== null ? [s.chainFrom] : captures(s.board, s.turn);
  const movable = myTurn
    ? selected !== null
      ? [selected]
      : mustFrom.length > 0
        ? mustFrom
        : Array.from({ length: 64 }, (_, i) => i).filter((i) => pieceOwner(s.board[i]) === seat && pieceMoves(s.board, i).length > 0)
    : [];

  const legalTargets = selected !== null && myTurn ? pieceMoves(s.board, selected) : [];

  const movePiece = async (to: number, capture: boolean) => {
    if (selected === null) return;
    await commitState((prev) => {
      const st: CSState = prev.checkers ?? initialState();
      if (st.turn !== seat || st.winner !== null) return prev;
      const board = [...st.board];
      const piece = board[selected];
      if (!piece) return prev;
      const isCap = capture;
      board[selected] = 0;
      // capture: remove jumped piece
      if (isCap) {
        const mid = (selected + to) / 2;
        board[mid] = 0;
      }
      // promotion
      const toRow = Math.floor(to / 8);
      let placed = piece;
      if (piece === 1 && toRow === 0) placed = 2;
      if (piece === 3 && toRow === 7) placed = 4;
      board[to] = placed;

      // continue chain if more captures available from the landing square
      const moreCaptures = isCap && pieceMoves(board, to).some((m) => m.capture);
      const opponent = seat === 0 ? 1 : 0;
      const oppPieces = board.filter((p) => pieceOwner(p) === opponent).length;
      const oppMoves = captures(board, opponent).length > 0 || board.some((p, i) => pieceOwner(p) === opponent && pieceMoves(board, i).some((m) => !m.capture));
      let winner: number | null = st.winner;
      if (oppPieces === 0 || !oppMoves) winner = seat;

      return {
        ...prev,
        checkers: {
          ...st,
          board,
          turn: moreCaptures ? seat : ((seat === 0 ? 1 : 0) as 0 | 1),
          chainFrom: moreCaptures ? to : null,
          winner,
        },
      };
    });
    setSelected(null);
  };

  if (ended && room.status === 'playing') {
    setTimeout(() => {
      onMatchEnd(players.map((_, i) => ({
        playerId: players[i].player_id,
        result: s.winner === i ? ('win' as const) : ('loss' as const),
      })));
    }, 0);
  }

  return (
    <div className="flex flex-col items-center gap-5 py-4">
      <div className="flex items-center gap-4 text-sm">
        <span className={`rounded-full px-3 py-1.5 font-semibold ${s.turn === 0 && !ended ? 'bg-rose-100 text-rose-900' : 'bg-white/5 text-slate-400'}`}>
          <span aria-hidden="true" className="mr-1 inline-block h-3 w-3 rounded-full bg-rose-600 align-middle" />
          {players[0]?.nickname}
        </span>
        <span className={`rounded-full px-3 py-1.5 font-semibold ${s.turn === 1 && !ended ? 'bg-slate-500/20 text-slate-300' : 'bg-white/5 text-slate-400'}`}>
          <span aria-hidden="true" className="mr-1 inline-block h-3 w-3 rounded-full bg-slate-100 align-middle ring-1 ring-slate-400" />
          {players[1]?.nickname}
        </span>
      </div>

      <p className="h-6 text-sm font-semibold text-slate-300">
        {ended
          ? `${players[s.winner!]?.nickname} wins!`
          : myTurn
            ? mustFrom.length > 0
              ? 'Capture available — you must capture'
              : 'Your turn'
            : "Opponent's turn"}
      </p>

      <div className="grid grid-cols-8 overflow-hidden rounded-xl ring-1 ring-white/20">
        {s.board.map((p, i) => {
          const r = Math.floor(i / 8);
          const c = i % 8;
          const dark = (r + c) % 2 === 1;
          const isMovable = movable.includes(i);
          const isTarget = legalTargets.some((m) => m.to === i);
          return (
            <button
              key={i}
              onClick={() => {
                if (!myTurn) return;
                if (isTarget) {
                  movePiece(i, legalTargets.find((m) => m.to === i)!.capture);
                } else if (isMovable) {
                  setSelected(selected === i ? null : i);
                } else {
                  setSelected(null);
                }
              }}
              aria-label={`Row ${r + 1}, column ${c + 1}, ${p > 0 ? `${pieceOwner(p) === 0 ? 'coral' : 'navy'} ${isKing(p) ? 'king' : 'checker'}` : 'empty square'}${isMovable ? ', movable' : ''}${isTarget ? ', legal destination' : ''}`}
              aria-pressed={selected === i}
              className={`flex h-10 w-10 items-center justify-center sm:h-12 sm:w-12 ${dark ? 'bg-emerald-900/70' : 'bg-emerald-100/85'} ${isTarget ? 'ring-2 ring-inset ring-emerald-400' : ''} ${selected === i ? 'ring-2 ring-inset ring-sky-400' : ''}`}
            >
              {p > 0 && (
                <span
                  className={`animate-pop flex h-7 w-7 items-center justify-center rounded-full text-sm sm:h-9 sm:w-9 ${
                    pieceOwner(p) === 0 ? 'bg-rose-500' : 'bg-arcade-navy ring-1 ring-slate-600'
                  } ${isMovable ? 'animate-turn-ring' : ''}`}
                >
                  {isKing(p) && <Crown aria-label="King" className="h-4 w-4 text-emerald-700" />}
                </span>
              )}
              {isTarget && p === 0 && <span className="absolute h-3 w-3 rounded-full bg-emerald-400/70" />}
            </button>
          );
        })}
      </div>

      <button className="btn-secondary" onClick={() => commitState(() => ({ ...state, checkers: initialState() }))}>
        New game
      </button>
    </div>
  );
}
