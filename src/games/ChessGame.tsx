import { useState } from 'react';
import { Chess, type Square } from 'chess.js';
import { Flag, Handshake } from 'lucide-react';
import type { GameProps } from '@/pages/RoomPage';

type ChessState = {
  fen: string;
  history: string[];
  drawOfferedBy: number | null;
};

function initialState(): ChessState {
  const chess = new Chess();
  return { fen: chess.fen(), history: [], drawOfferedBy: null };
}

const PIECE_UNICODE: Record<string, string> = {
  p: '♙', n: '♘', b: '♗', r: '♖', q: '♕', k: '♔',
  P: '♙', N: '♘', B: '♗', R: '♖', Q: '♕', K: '♔',
};

export default function ChessGame({ state, commitState, players, meId, room, onMatchEnd }: GameProps) {
  const s: ChessState = state.chess ?? initialState();
  const [selected, setSelected] = useState<Square | null>(null);
  const [error, setError] = useState('');
  const chess = new Chess();
  let valid = true;
  try {
    chess.load(s.fen);
  } catch {
    valid = false;
  }
  const seat = players.findIndex((p) => p.player_id === meId);
  // Seat 0 plays white
  const myColor = seat === 0 ? 'w' : 'b';
  const myTurn = valid && chess.turn() === myColor && !chess.isGameOver() && room.status === 'playing';
  const moves = selected && valid ? chess.moves({ square: selected, verbose: true }) : [];

  const tryMove = async (from: Square, to: Square, promotion?: string) => {
    setError('');
    await commitState((prev) => {
      const st: ChessState = prev.chess ?? initialState();
      const ch = new Chess();
      try {
        ch.load(st.fen);
      } catch {
        return prev;
      }
      if (ch.turn() !== myColor) return prev;
      try {
        ch.move({ from, to, promotion: promotion ?? 'q' });
      } catch {
        return prev;
      }
      return { ...prev, chess: { ...st, fen: ch.fen(), history: [...st.history, from + to] } };
    });
    setSelected(null);
  };

  const clickSquare = (sq: Square) => {
    if (!myTurn) return;
    if (selected) {
      const move = moves.find((m) => m.to === sq);
      if (move) {
        const needsPromo = move.piece === 'p' && (sq.endsWith('8') || sq.endsWith('1'));
        if (needsPromo) {
          const promo = window.prompt('Promote to (q, r, b or n):', 'q');
          tryMove(selected, sq, (promo ?? 'q').toLowerCase());
        } else {
          tryMove(selected, sq);
        }
        return;
      }
    }
    const piece = chess.get(sq);
    if (piece && piece.color === myColor) setSelected(sq);
    else setSelected(null);
  };

  const resign = async () => {
    if (!window.confirm('Resign the game?')) return;
    await setRoomFinished();
    const results = players.map((_, i) => ({
      playerId: players[i].player_id,
      result: i === seat ? ('loss' as const) : ('win' as const),
    }));
    onMatchEnd(results);
  };

  const offerDraw = async () => {
    await commitState((prev) => {
      const st: ChessState = prev.chess ?? initialState();
      return { ...prev, chess: { ...st, drawOfferedBy: seat } };
    });
  };

  const acceptDraw = async () => {
    await setRoomFinished();
    onMatchEnd(players.map((p) => ({ playerId: p.player_id, result: 'draw' as const })));
  };

  async function setRoomFinished() {
    await commitState((prev) => ({ ...prev, chessFinished: true }));
  }

  const gameOver = valid && chess.isGameOver();
  const inCheck = valid && chess.inCheck();
  const squares: Square[] = [];
  const files = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
  for (let rank = 8; rank >= 1; rank--) {
    for (const file of files) squares.push(`${file}${rank}` as Square);
  }

  return (
    <div className="flex flex-col items-center gap-5 py-4">
      <div className="flex items-center gap-4 text-sm">
        <span className={`rounded-full px-3 py-1.5 font-semibold ${myTurn ? 'bg-emerald-100 text-emerald-900' : 'bg-white/5 text-slate-400'}`}>
          {myTurn ? 'Your turn' : valid && !gameOver ? "Opponent's turn" : 'Game over'}
        </span>
        {inCheck && !gameOver && <span className="rounded-full bg-rose-100 px-3 py-1.5 font-semibold text-rose-900">Check!</span>}
      </div>

      <div className="grid grid-cols-8 overflow-hidden rounded-xl ring-1 ring-white/20">
        {squares.map((sq) => {
          const piece = valid ? chess.get(sq) : null;
          const file = sq[0];
          const rank = parseInt(sq[1]);
          const isDark = (files.indexOf(file) + rank) % 2 === 0;
          const isMove = moves.some((m) => m.to === sq);
          return (
            <button
              key={sq}
              onClick={() => clickSquare(sq)}
              className={`flex h-9 w-9 items-center justify-center text-3xl leading-none transition sm:h-12 sm:w-12 ${
                isDark ? 'bg-emerald-900/60' : 'bg-emerald-100/90'
              } ${selected === sq ? 'ring-2 ring-inset ring-sky-400' : ''} ${myTurn ? 'cursor-pointer' : ''}`}
            >
              <span className={`${piece && piece.color === 'w' ? 'text-white drop-shadow-[0_1px_2px_#20233d]' : 'text-arcade-navy'} ${isMove ? 'opacity-70' : ''}`}>
                {piece ? PIECE_UNICODE[piece.type] : isMove ? '•' : ''}
              </span>
            </button>
          );
        })}
      </div>

      {gameOver && valid && (
        <div className="card p-6 text-center">
          <p className="text-xl font-black">
            {chess.isCheckmate() ? 'Checkmate!' : chess.isStalemate() ? 'Stalemate' : chess.isDraw() ? 'Draw' : 'Game over'}
          </p>
          {chess.isCheckmate() && (
            <p className="mt-1 text-slate-400">{chess.turn() === 'w' ? 'Black' : 'White'} wins.</p>
          )}
        </div>
      )}

      <div className="flex flex-wrap justify-center gap-3">
        <button className="btn-secondary !px-4 !py-2 text-sm" onClick={resign} disabled={gameOver || room.status !== 'playing'}>
          <Flag className="h-4 w-4" /> Resign
        </button>
        <button className="btn-secondary !px-4 !py-2 text-sm" onClick={offerDraw} disabled={gameOver || room.status !== 'playing'}>
          <Handshake className="h-4 w-4" /> Offer draw
        </button>
        {s.drawOfferedBy !== null && s.drawOfferedBy !== seat && !gameOver && (
          <button className="btn-primary !px-4 !py-2 text-sm" onClick={acceptDraw}>
            Accept draw
          </button>
        )}
      </div>
      {error && <p className="text-sm text-rose-300">{error}</p>}
    </div>
  );
}
