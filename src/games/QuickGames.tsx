import { useEffect, useState } from 'react';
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

type NimState = { stones: number; turn: Seat; winner: Winner };
const initialNimState = (): NimState => ({ stones: 21, turn: 0, winner: null });

export function Nim({ state, commitState, players, meId, room, onMatchEnd }: GameProps) {
  const s: NimState = state.nim ?? initialNimState();
  const seat = getSeat(meId, players);
  const myTurn = isActiveTurn(room, seat, s.turn, s.winner);
  const { error, commit } = useMiniGameCommit(commitState);
  useReportMiniGameResult(s.winner, { players, onMatchEnd });

  const takeStones = (count: number) => {
    if (!myTurn || seat === null) return;
    void commit((prev) => {
      const game: NimState = prev.nim ?? initialNimState();
      if (game.turn !== seat || game.winner !== null || count > game.stones) return prev;
      const stones = game.stones - count;
      return {
        ...prev,
        nim: { stones, turn: otherSeat(seat), winner: stones === 0 ? seat : null },
      };
    });
  };

  return (
    <MiniGameFrame>
      <MiniGameStatus>
        {s.winner !== null
          ? `${players[s.winner]?.nickname ?? 'Player'} wins!`
          : myTurn ? 'Your turn — take 1, 2, or 3 stones' : "Opponent's turn"}
      </MiniGameStatus>
      <div aria-label={`${s.stones} stones remaining`} className="grid max-w-xs grid-cols-7 justify-items-center gap-3 rounded-2xl bg-white/5 p-5">
        {Array.from({ length: s.stones }, (_, index) => (
          <span key={index} className="h-5 w-5 rounded-full bg-amber-400 shadow-sm" />
        ))}
      </div>
      <div className="flex gap-3">
        {[1, 2, 3].map((count) => (
          <button key={count} className="btn-primary" onClick={() => takeStones(count)} disabled={!myTurn || count > s.stones}>
            Take {count}
          </button>
        ))}
      </div>
      <MiniGameError error={error} />
    </MiniGameFrame>
  );
}

const WORDS = ['planet', 'garden', 'bridge', 'silver', 'monkey', 'window', 'castle', 'puzzle'];
type WordScrambleState = { turn: Seat; attempts: number; winner: Winner };
const initialWordScrambleState = (): WordScrambleState => ({ turn: 0, attempts: 0, winner: null });

function scrambleWord(word: string, seed: number): string {
  const letters = word.split('');
  for (let i = letters.length - 1; i > 0; i--) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const j = seed % (i + 1);
    [letters[i], letters[j]] = [letters[j], letters[i]];
  }
  if (letters.join('') === word) letters.push(letters.shift()!);
  return letters.join('');
}

export function WordScramble({ state, commitState, players, meId, room, onMatchEnd }: GameProps) {
  const s: WordScrambleState = state.wordScramble ?? initialWordScrambleState();
  const seat = getSeat(meId, players);
  const myTurn = isActiveTurn(room, seat, s.turn, s.winner);
  const { error, commit } = useMiniGameCommit(commitState);
  const [guess, setGuess] = useState('');
  const key = roomKey(room);
  const word = WORDS[seedFor(`${key}:word`) % WORDS.length];
  const puzzle = scrambleWord(word, seedFor(`${key}:scramble`));
  useReportMiniGameResult(s.winner, { players, onMatchEnd });

  useEffect(() => setGuess(''), [s.turn]);

  const submitGuess = () => {
    const answer = guess.trim().toLowerCase().replace(/[^a-z]/g, '');
    if (!myTurn || seat === null || !answer) return;
    void commit((prev) => {
      const game: WordScrambleState = prev.wordScramble ?? initialWordScrambleState();
      if (game.turn !== seat || game.winner !== null) return prev;
      if (answer === word) return { ...prev, wordScramble: { ...game, winner: seat } };
      const attempts = game.attempts + 1;
      return {
        ...prev,
        wordScramble: {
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
          ? s.winner === -1 ? `Draw — the word was ${word}.` : `${players[s.winner]?.nickname} solved it: ${word}!`
          : myTurn ? 'Your turn — unscramble the word' : "Opponent's turn"}
      </MiniGameStatus>
      <p className="rounded-xl bg-white/5 px-8 py-5 font-mono text-4xl font-black tracking-[0.25em] text-sky-300">{puzzle.toUpperCase()}</p>
      <p className="text-sm text-slate-400">Wrong guesses: {s.attempts} / 6</p>
      <div className="flex w-full max-w-sm gap-2">
        <input
          aria-label="Your word guess"
          className="input min-w-0 flex-1"
          value={guess}
          onChange={(event) => setGuess(event.target.value)}
          onKeyDown={(event) => event.key === 'Enter' && submitGuess()}
          disabled={!myTurn}
          maxLength={12}
        />
        <button className="btn-primary" onClick={submitGuess} disabled={!myTurn || !guess.trim()}>Guess</button>
      </div>
      <MiniGameError error={error} />
    </MiniGameFrame>
  );
}

type NumberGuessState = {
  turn: Seat;
  attempts: number;
  hint: 'higher' | 'lower' | null;
  hintFor: Seat | null;
  winner: Winner;
};
const initialNumberGuessState = (): NumberGuessState => ({
  turn: 0,
  attempts: 0,
  hint: null,
  hintFor: null,
  winner: null,
});

export function NumberGuess({ state, commitState, players, meId, room, onMatchEnd }: GameProps) {
  const s: NumberGuessState = state.numberGuess ?? initialNumberGuessState();
  const seat = getSeat(meId, players);
  const myTurn = isActiveTurn(room, seat, s.turn, s.winner);
  const { error, commit } = useMiniGameCommit(commitState);
  const [guess, setGuess] = useState('');
  const target = seedFor(`${roomKey(room)}:number`) % 20 + 1;
  useReportMiniGameResult(s.winner, { players, onMatchEnd });

  useEffect(() => setGuess(''), [s.turn]);

  const submitGuess = () => {
    const number = Number(guess);
    if (!myTurn || seat === null || !guess || !Number.isInteger(number) || number < 1 || number > 20) return;
    void commit((prev) => {
      const game: NumberGuessState = prev.numberGuess ?? initialNumberGuessState();
      if (game.turn !== seat || game.winner !== null) return prev;
      if (number === target) return { ...prev, numberGuess: { ...game, winner: seat } };
      const attempts = game.attempts + 1;
      return {
        ...prev,
        numberGuess: {
          ...game,
          attempts,
          hint: number < target ? 'higher' : 'lower',
          hintFor: seat,
          turn: otherSeat(seat),
          winner: attempts >= 10 ? -1 : null,
        },
      };
    });
  };

  const hintText = s.hint === null
    ? 'No guesses yet.'
    : s.hintFor === seat
      ? `Your last guess was too ${s.hint}.`
      : "Your opponent made a guess.";

  return (
    <MiniGameFrame>
      <MiniGameStatus>
        {s.winner !== null
          ? s.winner === -1 ? `Draw — the number was ${target}.` : `${players[s.winner]?.nickname} guessed correctly!`
          : myTurn ? 'Your turn — guess a number from 1 to 20' : "Opponent's turn"}
      </MiniGameStatus>
      <p className="text-slate-400">{hintText} Guesses: {s.attempts} / 10</p>
      <div className="flex w-full max-w-xs gap-2">
        <input
          aria-label="Guess a number from 1 to 20"
          className="input min-w-0 flex-1 text-center text-xl"
          type="number"
          min={1}
          max={20}
          value={guess}
          onChange={(event) => setGuess(event.target.value)}
          onKeyDown={(event) => event.key === 'Enter' && submitGuess()}
          disabled={!myTurn}
        />
        <button className="btn-primary" onClick={submitGuess} disabled={!myTurn || !guess}>Guess</button>
      </div>
      <MiniGameError error={error} />
    </MiniGameFrame>
  );
}

type MathProblem = { prompt: string; answer: number };
function getMathProblem(key: string): MathProblem {
  const seed = seedFor(`${key}:quick-math`);
  const first = 2 + seed % 11;
  const second = 2 + (seed >>> 5) % 11;
  if (seed % 3 === 0) return { prompt: `${first} + ${second}`, answer: first + second };
  if (seed % 3 === 1) {
    const high = Math.max(first, second);
    const low = Math.min(first, second);
    return { prompt: `${high} − ${low}`, answer: high - low };
  }
  return { prompt: `${first} × ${second}`, answer: first * second };
}

type QuickMathState = { turn: Seat; attempts: number; winner: Winner };
const initialQuickMathState = (): QuickMathState => ({ turn: 0, attempts: 0, winner: null });

export function QuickMath({ state, commitState, players, meId, room, onMatchEnd }: GameProps) {
  const s: QuickMathState = state.quickMath ?? initialQuickMathState();
  const seat = getSeat(meId, players);
  const myTurn = isActiveTurn(room, seat, s.turn, s.winner);
  const { error, commit } = useMiniGameCommit(commitState);
  const [answer, setAnswer] = useState('');
  const problem = getMathProblem(roomKey(room));
  useReportMiniGameResult(s.winner, { players, onMatchEnd });

  useEffect(() => setAnswer(''), [s.turn]);

  const submitAnswer = () => {
    const value = Number(answer);
    if (!myTurn || seat === null || !answer || !Number.isInteger(value)) return;
    void commit((prev) => {
      const game: QuickMathState = prev.quickMath ?? initialQuickMathState();
      if (game.turn !== seat || game.winner !== null) return prev;
      if (value === problem.answer) return { ...prev, quickMath: { ...game, winner: seat } };
      const attempts = game.attempts + 1;
      return {
        ...prev,
        quickMath: {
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
          ? s.winner === -1 ? `Draw — the answer was ${problem.answer}.` : `${players[s.winner]?.nickname} solved it!`
          : myTurn ? 'Your turn — solve this' : "Opponent's turn"}
      </MiniGameStatus>
      <p className="rounded-xl bg-white/5 px-8 py-5 text-4xl font-black text-sky-300">{problem.prompt} = ?</p>
      <p className="text-sm text-slate-400">Attempts: {s.attempts} / 6</p>
      <div className="flex w-full max-w-xs gap-2">
        <input
          aria-label="Math answer"
          className="input min-w-0 flex-1 text-center text-xl"
          type="number"
          value={answer}
          onChange={(event) => setAnswer(event.target.value)}
          onKeyDown={(event) => event.key === 'Enter' && submitAnswer()}
          disabled={!myTurn}
        />
        <button className="btn-primary" onClick={submitAnswer} disabled={!myTurn || !answer}>Submit</button>
      </div>
      <MiniGameError error={error} />
    </MiniGameFrame>
  );
}

const TRIVIA = [
  { question: 'Which planet is known as the Red Planet?', choices: ['Venus', 'Mars', 'Jupiter', 'Mercury'], answer: 1 },
  { question: 'How many sides does a hexagon have?', choices: ['Five', 'Six', 'Seven', 'Eight'], answer: 1 },
  { question: 'Which animal is the largest mammal?', choices: ['Elephant', 'Blue whale', 'Giraffe', 'Hippo'], answer: 1 },
  { question: 'What is the opposite of “ancient”?', choices: ['Modern', 'Old', 'Historic', 'Early'], answer: 0 },
  { question: 'How many minutes are in one hour?', choices: ['30', '45', '60', '90'], answer: 2 },
  { question: 'Which shape has three sides?', choices: ['Square', 'Triangle', 'Circle', 'Pentagon'], answer: 1 },
  { question: 'What is the freezing point of water in Celsius?', choices: ['0°', '10°', '32°', '100°'], answer: 0 },
  { question: 'Which is a primary color of light?', choices: ['Green', 'Orange', 'Purple', 'Brown'], answer: 0 },
];

type TriviaState = { turn: Seat; attempts: number; winner: Winner };
const initialTriviaState = (): TriviaState => ({ turn: 0, attempts: 0, winner: null });

export function MiniTrivia({ state, commitState, players, meId, room, onMatchEnd }: GameProps) {
  const s: TriviaState = state.miniTrivia ?? initialTriviaState();
  const seat = getSeat(meId, players);
  const myTurn = isActiveTurn(room, seat, s.turn, s.winner);
  const { error, commit } = useMiniGameCommit(commitState);
  const question = TRIVIA[seedFor(`${roomKey(room)}:trivia`) % TRIVIA.length];
  useReportMiniGameResult(s.winner, { players, onMatchEnd });

  const chooseAnswer = (choice: number) => {
    if (!myTurn || seat === null) return;
    void commit((prev) => {
      const game: TriviaState = prev.miniTrivia ?? initialTriviaState();
      if (game.turn !== seat || game.winner !== null) return prev;
      if (choice === question.answer) return { ...prev, miniTrivia: { ...game, winner: seat } };
      const attempts = game.attempts + 1;
      return {
        ...prev,
        miniTrivia: {
          ...game,
          attempts,
          turn: otherSeat(seat),
          winner: attempts >= 2 ? -1 : null,
        },
      };
    });
  };

  return (
    <MiniGameFrame>
      <MiniGameStatus>
        {s.winner !== null
          ? s.winner === -1 ? `Draw — answer: ${question.choices[question.answer]}.` : `${players[s.winner]?.nickname} is correct!`
          : myTurn ? 'Your turn — choose an answer' : "Opponent's turn"}
      </MiniGameStatus>
      <p className="max-w-lg text-center text-lg font-bold text-slate-100">{question.question}</p>
      <div className="grid w-full max-w-lg grid-cols-1 gap-2 sm:grid-cols-2">
        {question.choices.map((choice, index) => (
          <button
            key={choice}
            className="btn-secondary justify-center"
            onClick={() => chooseAnswer(index)}
            disabled={!myTurn}
          >
            {choice}
          </button>
        ))}
      </div>
      <p className="text-sm text-slate-500">Wrong answers: {s.attempts} / 2</p>
      <MiniGameError error={error} />
    </MiniGameFrame>
  );
}
