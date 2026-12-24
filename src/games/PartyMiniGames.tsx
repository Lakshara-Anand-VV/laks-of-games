import { useEffect, useRef, useState } from 'react';
import type { GameProps } from '@/pages/RoomPage';
import {
  getSeat,
  isActiveTurn,
  otherSeat,
  roomKey,
  seedFor,
  useMiniGameCommit,
  useReportMiniGameResult,
  type Seat,
  type Winner,
} from '@/games/MiniGameUtils';
import { MiniGameError, MiniGameFrame, MiniGameStatus } from '@/games/MiniGameUI';

type HighCardState = { turn: Seat; cards: [number | null, number | null]; winner: Winner };
const initialHighCardState = (): HighCardState => ({ turn: 0, cards: [null, null], winner: null });

function cardName(value: number | null): string {
  if (value === null) return '—';
  return ({ 1: 'Ace', 11: 'Jack', 12: 'Queen', 13: 'King' } as Record<number, string>)[value] ?? String(value);
}

export function HighCard({ state, commitState, players, meId, room, onMatchEnd }: GameProps) {
  const s: HighCardState = state.highCard ?? initialHighCardState();
  const seat = getSeat(meId, players);
  const myTurn = isActiveTurn(room, seat, s.turn, s.winner);
  const { error, commit } = useMiniGameCommit(commitState);
  useReportMiniGameResult(s.winner, { players, onMatchEnd });

  const drawCard = () => {
    if (!myTurn || seat === null) return;
    const card = 1 + Math.floor(Math.random() * 13);
    void commit((prev) => {
      const game: HighCardState = prev.highCard ?? initialHighCardState();
      if (game.turn !== seat || game.winner !== null || game.cards[seat] !== null) return prev;
      const cards: [number | null, number | null] = [...game.cards];
      cards[seat] = card;
      const winner = seat === 1
        ? cards[0] === cards[1] ? -1 : cards[0]! > cards[1]! ? 0 : 1
        : null;
      return {
        ...prev,
        highCard: { ...game, cards, turn: winner === null ? otherSeat(seat) : seat, winner },
      };
    });
  };

  return (
    <MiniGameFrame>
      <MiniGameStatus>
        {s.winner !== null
          ? s.winner === -1 ? 'It’s a tie!' : `${players[s.winner]?.nickname} drew the high card!`
          : myTurn ? 'Your turn — draw a card' : "Opponent's turn"}
      </MiniGameStatus>
      <div className="flex gap-6">
        {s.cards.map((card, index) => (
          <div key={index} className="flex h-32 w-24 flex-col items-center justify-center rounded-2xl border border-white/15 bg-white/5">
            <p className="text-sm text-slate-400">{players[index]?.nickname ?? `Player ${index + 1}`}</p>
            <p className="mt-2 text-3xl font-black text-amber-300">{cardName(card)}</p>
          </div>
        ))}
      </div>
      <button className="btn-primary" onClick={drawCard} disabled={!myTurn}>Draw card</button>
      <MiniGameError error={error} />
    </MiniGameFrame>
  );
}

type CoinSide = 'heads' | 'tails';
type CoinFlipState = { caller: Seat; guess: CoinSide | null; result: CoinSide | null; winner: Winner };

function initialCoinFlipState(room: GameProps['room']): CoinFlipState {
  return {
    caller: (seedFor(`${roomKey(room)}:coin-caller`) % 2) as Seat,
    guess: null,
    result: null,
    winner: null,
  };
}

export function CoinFlip({ state, commitState, players, meId, room, onMatchEnd }: GameProps) {
  const s: CoinFlipState = state.coinFlip ?? initialCoinFlipState(room);
  const seat = getSeat(meId, players);
  const flipper = otherSeat(s.caller);
  const canGuess = seat === s.caller && s.guess === null && s.winner === null && room.status === 'playing';
  const canFlip = seat === flipper && s.guess !== null && s.winner === null && room.status === 'playing';
  const { error, commit } = useMiniGameCommit(commitState);
  useReportMiniGameResult(s.winner, { players, onMatchEnd });

  const chooseSide = (guess: CoinSide) => {
    if (!canGuess) return;
    void commit((prev) => {
      const game: CoinFlipState = prev.coinFlip ?? initialCoinFlipState(room);
      if (game.caller !== seat || game.guess !== null || game.winner !== null) return prev;
      return { ...prev, coinFlip: { ...game, guess } };
    });
  };

  const flipCoin = () => {
    if (!canFlip || seat === null) return;
    const result: CoinSide = Math.random() < 0.5 ? 'heads' : 'tails';
    void commit((prev) => {
      const game: CoinFlipState = prev.coinFlip ?? initialCoinFlipState(room);
      if (game.guess === null || game.winner !== null || otherSeat(game.caller) !== seat) return prev;
      return {
        ...prev,
        coinFlip: {
          ...game,
          result,
          winner: game.guess === result ? game.caller : seat,
        },
      };
    });
  };

  return (
    <MiniGameFrame>
      <MiniGameStatus>
        {s.winner !== null
          ? `${players[s.winner]?.nickname} wins the coin toss!`
          : canGuess ? 'Call heads or tails'
            : canFlip ? 'Your opponent called — flip the coin'
              : `${players[s.caller]?.nickname ?? 'Player'} is choosing`}
      </MiniGameStatus>
      <div className="flex h-28 w-28 items-center justify-center rounded-full border-4 border-amber-300 bg-amber-400 text-2xl font-black uppercase text-arcade-navy shadow-lg">
        {s.result ?? s.guess ?? '?'}
      </div>
      {canGuess && (
        <div className="flex gap-3">
          {(['heads', 'tails'] as CoinSide[]).map((side) => (
            <button key={side} className="btn-primary capitalize" onClick={() => chooseSide(side)}>{side}</button>
          ))}
        </div>
      )}
      {canFlip && <button className="btn-primary" onClick={flipCoin}>Flip coin</button>}
      {s.winner !== null && <p className="text-sm text-slate-400">The coin landed on {s.result}.</p>}
      <MiniGameError error={error} />
    </MiniGameFrame>
  );
}

type ReactionState = { turn: Seat; times: [number | null, number | null]; winner: Winner };
const initialReactionState = (): ReactionState => ({ turn: 0, times: [null, null], winner: null });
type ReactionPhase = 'idle' | 'waiting' | 'go' | 'submitted';

export function ReactionRace({ state, commitState, players, meId, room, onMatchEnd }: GameProps) {
  const s: ReactionState = state.reactionRace ?? initialReactionState();
  const seat = getSeat(meId, players);
  const myTurn = isActiveTurn(room, seat, s.turn, s.winner);
  const { error, commit } = useMiniGameCommit(commitState);
  const [phase, setPhase] = useState<ReactionPhase>('idle');
  const timer = useRef<number | null>(null);
  const startedAt = useRef(0);
  useReportMiniGameResult(s.winner, { players, onMatchEnd });

  useEffect(() => {
    if (timer.current !== null) window.clearTimeout(timer.current);
    timer.current = null;
    setPhase('idle');
    return () => {
      if (timer.current !== null) window.clearTimeout(timer.current);
    };
  }, [s.turn]);

  const saveTime = (time: number) => {
    if (seat === null) return;
    setPhase('submitted');
    void commit((prev) => {
      const game: ReactionState = prev.reactionRace ?? initialReactionState();
      if (game.turn !== seat || game.winner !== null || game.times[seat] !== null) return prev;
      const times: [number | null, number | null] = [...game.times];
      times[seat] = time;
      const opponentTime = times[otherSeat(seat)];
      const winner: Winner = opponentTime === null
        ? null
        : times[0] === times[1] ? -1 : times[0]! < times[1]! ? 0 : 1;
      return {
        ...prev,
        reactionRace: { ...game, times, turn: winner === null ? otherSeat(seat) : seat, winner },
      };
    }).then((saved) => {
      if (!saved) setPhase('idle');
    });
  };

  const startTest = () => {
    if (!myTurn) return;
    setPhase('waiting');
    timer.current = window.setTimeout(() => {
      startedAt.current = performance.now();
      setPhase('go');
    }, 1500 + Math.random() * 2500);
  };

  const tap = () => {
    if (phase === 'waiting') {
      if (timer.current !== null) window.clearTimeout(timer.current);
      timer.current = null;
      saveTime(9999);
    } else if (phase === 'go') {
      saveTime(Math.round(performance.now() - startedAt.current));
    }
  };

  return (
    <MiniGameFrame>
      <MiniGameStatus>
        {s.winner !== null
          ? s.winner === -1 ? 'It’s a tie!' : `${players[s.winner]?.nickname} reacted faster!`
          : myTurn ? phase === 'waiting' ? 'Wait for GO…' : phase === 'go' ? 'GO!' : 'Your turn — start when ready'
            : "Opponent's turn"}
      </MiniGameStatus>
      <div className="flex gap-5 text-sm text-slate-400">
        {s.times.map((time, index) => (
          <span key={index}>{players[index]?.nickname}: {time === null ? '—' : time >= 9999 ? 'False start' : `${time} ms`}</span>
        ))}
      </div>
      <button
        className={`btn-primary min-w-48 justify-center py-5 text-xl ${phase === 'go' ? '!bg-emerald-400' : ''}`}
        onClick={() => phase === 'idle' ? startTest() : tap()}
        disabled={!myTurn || phase === 'submitted'}
      >
        {phase === 'idle' ? 'Start reaction test' : phase === 'waiting' ? 'Wait…' : phase === 'submitted' ? 'Time recorded' : 'TAP!'}
      </button>
      <MiniGameError error={error} />
    </MiniGameFrame>
  );
}

const SIMON_COLORS = [
  { name: 'Coral', className: 'bg-rose-500' },
  { name: 'Blue', className: 'bg-sky-500' },
  { name: 'Green', className: 'bg-emerald-500' },
  { name: 'Gold', className: 'bg-amber-400' },
];

type SimonState = { turn: Seat; results: [boolean | null, boolean | null]; winner: Winner };
const initialSimonState = (): SimonState => ({ turn: 0, results: [null, null], winner: null });

function makeSimonSequence(key: string): number[] {
  return Array.from({ length: 5 }, (_, index) => seedFor(`${key}:simon:${index}`) % SIMON_COLORS.length);
}

export function SimonMemory({ state, commitState, players, meId, room, onMatchEnd }: GameProps) {
  const s: SimonState = state.simonMemory ?? initialSimonState();
  const seat = getSeat(meId, players);
  const myTurn = isActiveTurn(room, seat, s.turn, s.winner) && seat !== null && s.results[seat] === null;
  const { error, commit } = useMiniGameCommit(commitState);
  const [hiddenTurn, setHiddenTurn] = useState<Seat | null>(null);
  const [input, setInput] = useState<{ turn: Seat; values: number[] } | null>(null);
  const key = roomKey(room);
  const sequence = makeSimonSequence(key);
  const progress = input?.turn === s.turn ? input.values : [];
  const sequenceVisible = myTurn && hiddenTurn !== s.turn;
  useReportMiniGameResult(s.winner, { players, onMatchEnd });

  useEffect(() => {
    if (s.winner !== null) {
      setHiddenTurn(null);
      return;
    }
    if (!myTurn) return;
    const turn = s.turn;
    const timer = window.setTimeout(() => setHiddenTurn(turn), 1800);
    return () => window.clearTimeout(timer);
  }, [myTurn, s.turn, s.winner, key]);

  const submitResult = (success: boolean) => {
    if (seat === null) return;
    void commit((prev) => {
      const game: SimonState = prev.simonMemory ?? initialSimonState();
      if (game.turn !== seat || game.results[seat] !== null || game.winner !== null) return prev;
      const results: [boolean | null, boolean | null] = [...game.results];
      results[seat] = success;
      const opponentResult = results[otherSeat(seat)];
      const winner: Winner = opponentResult === null
        ? null
        : results[seat] === opponentResult ? -1 : results[seat] ? seat : otherSeat(seat);
      return {
        ...prev,
        simonMemory: { ...game, results, turn: winner === null ? otherSeat(seat) : seat, winner },
      };
    });
  };

  const pressColor = (color: number) => {
    if (!myTurn || sequenceVisible || seat === null) return;
    if (sequence[progress.length] !== color) {
      setInput(null);
      submitResult(false);
      return;
    }
    const values = [...progress, color];
    if (values.length === sequence.length) {
      setInput(null);
      submitResult(true);
    } else {
      setInput({ turn: s.turn, values });
    }
  };

  const progressText = s.winner !== null
    ? 'Challenge complete.'
    : sequenceVisible
      ? 'Watch the sequence…'
      : `Repeat the pattern: ${progress.length} / ${sequence.length}`;

  return (
    <MiniGameFrame>
      <MiniGameStatus>
        {s.winner !== null
          ? s.winner === -1 ? 'It’s a tie — you matched each other!' : `${players[s.winner]?.nickname} remembered the pattern!`
          : myTurn ? progressText : "Opponent's turn"}
      </MiniGameStatus>
      <div className="flex min-h-14 items-center justify-center gap-2">
        {(sequenceVisible ? sequence : progress).map((color, index) => (
          <span key={index} aria-label={SIMON_COLORS[color].name} className={`h-8 w-8 rounded-full ${SIMON_COLORS[color].className}`} />
        ))}
        {!sequenceVisible && progress.length === 0 && <span className="text-sm text-slate-500">Ready?</span>}
      </div>
      <div className="grid grid-cols-2 gap-3">
        {SIMON_COLORS.map((color, index) => (
          <button
            key={color.name}
            aria-label={color.name}
            className={`h-16 w-24 rounded-xl transition hover:brightness-110 active:scale-95 ${color.className}`}
            onClick={() => pressColor(index)}
            disabled={!myTurn || sequenceVisible}
          />
        ))}
      </div>
      <MiniGameError error={error} />
    </MiniGameFrame>
  );
}

const TAP_COLORS = [
  { name: 'Coral', className: 'bg-rose-500' },
  { name: 'Blue', className: 'bg-sky-500' },
  { name: 'Green', className: 'bg-emerald-500' },
  { name: 'Gold', className: 'bg-amber-400' },
];

type ColorTapState = { turn: Seat; attempts: number; winner: Winner };
const initialColorTapState = (): ColorTapState => ({ turn: 0, attempts: 0, winner: null });

export function ColorTap({ state, commitState, players, meId, room, onMatchEnd }: GameProps) {
  const s: ColorTapState = state.colorTap ?? initialColorTapState();
  const seat = getSeat(meId, players);
  const myTurn = isActiveTurn(room, seat, s.turn, s.winner);
  const { error, commit } = useMiniGameCommit(commitState);
  const [feedback, setFeedback] = useState('');
  const target = seedFor(`${roomKey(room)}:color-tap`) % TAP_COLORS.length;
  useReportMiniGameResult(s.winner, { players, onMatchEnd });

  useEffect(() => setFeedback(''), [s.turn]);

  const tapColor = (color: number) => {
    if (!myTurn || seat === null) return;
    setFeedback(color === target ? 'Correct!' : 'Wrong color — turn passed.');
    void commit((prev) => {
      const game: ColorTapState = prev.colorTap ?? initialColorTapState();
      if (game.turn !== seat || game.winner !== null) return prev;
      if (color === target) return { ...prev, colorTap: { ...game, winner: seat } };
      const attempts = game.attempts + 1;
      return {
        ...prev,
        colorTap: {
          ...game,
          attempts,
          turn: otherSeat(seat),
          winner: attempts >= 6 ? -1 : null,
        },
      };
    });
  };

  return (
    <MiniGameFrame>
      <MiniGameStatus>
        {s.winner !== null
          ? s.winner === -1 ? 'Draw — no one found the color.' : `${players[s.winner]?.nickname} found it!`
          : myTurn ? `Your turn — tap ${TAP_COLORS[target].name}` : "Opponent's turn"}
      </MiniGameStatus>
      {s.winner === null && <p className="text-sm text-slate-400">Wrong taps: {s.attempts} / 6</p>}
      <div className="grid grid-cols-2 gap-3">
        {TAP_COLORS.map((color, index) => (
          <button
            key={color.name}
            aria-label={`Tap ${color.name}`}
            className={`h-20 w-28 rounded-xl text-sm font-bold text-arcade-navy transition hover:brightness-110 active:scale-95 ${color.className}`}
            onClick={() => tapColor(index)}
            disabled={!myTurn}
          >
            {color.name}
          </button>
        ))}
      </div>
      {feedback && <p aria-live="polite" className="text-sm text-slate-300">{feedback}</p>}
      <MiniGameError error={error} />
    </MiniGameFrame>
  );
}
