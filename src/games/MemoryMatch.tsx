import { useEffect } from 'react';
import { Puzzle } from 'lucide-react';
import type { GameProps } from '@/pages/RoomPage';
import PlayerAvatar from '@/components/PlayerAvatar';

const CHARACTERS = ['rocket', 'ghost', 'ninja', 'fox', 'panda', 'dragon', 'alien', 'wizard'];
const TOTAL = CHARACTERS.length * 2; // 16 cards

type MMState = {
  deck: string[]; // shuffled character pairs, length 16
  flipped: number[]; // currently face-up indexes (0-2)
  matched: number[]; // permanently matched card indexes
  scores: [number, number];
  turn: 0 | 1;
  winner: number | null; // -1 draw
};

function newDeck(): string[] {
  const deck = [...CHARACTERS, ...CHARACTERS];
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

function initialState(): MMState {
  return { deck: newDeck(), flipped: [], matched: [], scores: [0, 0], turn: 0, winner: null };
}

export default function MemoryMatch({ state, commitState, players, meId, room, onMatchEnd }: GameProps) {
  const s: MMState = state.memory ?? initialState();
  const seat = players.findIndex((p) => p.player_id === meId);
  const myTurn = seat === s.turn && room.status === 'playing' && s.winner === null;

  // Resolve a completed pair reveal (2 flipped cards) once, from shared state.
  useEffect(() => {
    if (s.flipped.length !== 2 || !s.deck.length) return;
    const timer = setTimeout(() => {
      commitState((prev) => {
        const st: MMState = prev.memory ?? initialState();
        if (st.flipped.length !== 2) return prev;
        const [fa, fb] = st.flipped;
        const match = st.deck[fa] === st.deck[fb];
        const matched = match ? [...st.matched, fa, fb] : st.matched;
        const scores = match
          ? ([st.scores[0] + (st.turn === 0 ? 1 : 0), st.scores[1] + (st.turn === 1 ? 1 : 0)] as [number, number])
          : st.scores;
        const done = matched.length === TOTAL;
        const winner = done ? (scores[0] === scores[1] ? -1 : scores[0] > scores[1] ? 0 : 1) : null;
        return {
          ...prev,
          memory: {
            ...st,
            matched,
            scores,
            flipped: [],
            turn: match ? st.turn : ((st.turn === 0 ? 1 : 0) as 0 | 1),
            winner,
          },
        };
      });
    }, 900);
    return () => clearTimeout(timer);
  }, [s.flipped, s.deck, commitState]);

  const flip = async (idx: number) => {
    if (!myTurn || s.flipped.length >= 2 || s.matched.includes(idx) || s.flipped.includes(idx)) return;
    await commitState((prev) => {
      const st: MMState = prev.memory ?? initialState();
      if (st.flipped.length >= 2 || st.matched.includes(idx) || st.turn !== seat) return prev;
      return { ...prev, memory: { ...st, flipped: [...st.flipped, idx] } };
    });
  };

  if (s.winner !== null && room.status === 'playing') {
    setTimeout(() => {
      onMatchEnd(players.map((_, i) => ({
        playerId: players[i].player_id,
        result: s.winner === -1 ? ('draw' as const) : s.winner === i ? ('win' as const) : ('loss' as const),
      })));
    }, 0);
  }

  return (
    <div className="flex flex-col items-center gap-5 py-4">
      <div className="flex items-center gap-6">
        <div className={`rounded-xl px-4 py-2 text-center ${s.turn === 0 ? 'bg-sky-500/20 ring-1 ring-sky-400' : 'bg-white/5'}`}>
          <p className="text-sm font-bold text-sky-300">{players[0]?.nickname}</p>
          <p className="text-2xl font-black">{s.scores[0]}</p>
        </div>
        <div className={`rounded-xl px-4 py-2 text-center ${s.turn === 1 ? 'bg-fuchsia-500/20 ring-1 ring-fuchsia-400' : 'bg-white/5'}`}>
          <p className="text-sm font-bold text-fuchsia-300">{players[1]?.nickname}</p>
          <p className="text-2xl font-black">{s.scores[1]}</p>
        </div>
      </div>

      <p className="h-6 text-sm font-semibold text-slate-300">
        {s.winner !== null
          ? s.winner === -1 ? "It's a tie!" : `${players[s.winner]?.nickname} wins!`
          : myTurn ? 'Your turn — flip two cards' : "Opponent's turn"}
      </p>

      <div className="grid grid-cols-4 gap-2 sm:gap-3">
        {s.deck.map((character, i) => {
          const faceUp = s.flipped.includes(i) || s.matched.includes(i);
          return (
            <button
              key={i}
              onClick={() => flip(i)}
              disabled={!myTurn || faceUp}
              aria-label={faceUp ? `Card ${i + 1}, ${character} character` : `Reveal card ${i + 1}`}
              aria-pressed={faceUp}
              className={`flex h-14 w-14 items-center justify-center rounded-xl text-2xl transition sm:h-16 sm:w-16 ${
                faceUp
                  ? 'bg-white/15 ring-1 ring-sky-400/50'
                  : 'bg-sky-700 ring-1 ring-sky-800 hover:brightness-110 active:scale-95'
              } ${s.matched.includes(i) ? 'opacity-40' : ''}`}
            >
              {faceUp ? <PlayerAvatar avatar={character} className="h-10 w-10 animate-pop" /> : <Puzzle aria-hidden="true" className="h-7 w-7 text-white" />}
            </button>
          );
        })}
      </div>

      <button className="btn-secondary" onClick={() => commitState(() => ({ ...state, memory: initialState() }))}>
        New game
      </button>
    </div>
  );
}
