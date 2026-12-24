import { useState } from 'react';
import type { GameProps } from '@/pages/RoomPage';
import HandMascot from '@/components/HandMascot';

type Choice = 'rock' | 'paper' | 'scissors';

type RPSState = {
  choices: { 0: Choice | null; 1: Choice | null };
  round: number;
  score: [number, number];
  target: number; // wins needed (2 for best of 3, 3 for best of 5)
  revealed: boolean;
  matchWinner: number | null;
};

function initialState(): RPSState {
  return { choices: { 0: null, 1: null }, round: 1, score: [0, 0], target: 2, revealed: false, matchWinner: null };
}

function beats(a: Choice, b: Choice): boolean {
  return (
    (a === 'rock' && b === 'scissors') ||
    (a === 'paper' && b === 'rock') ||
    (a === 'scissors' && b === 'paper')
  );
}

const LABEL: Record<Choice, string> = { rock: 'Rock', paper: 'Paper', scissors: 'Scissors' };

export default function RockPaperScissors({ state, commitState, players, meId, room }: GameProps) {
  const s: RPSState = state.rps ?? initialState();
  const [error, setError] = useState('');
  const seat = players.findIndex((p) => p.player_id === meId);
  const myChoice = s.choices[seat as 0 | 1];
  const bothChosen = !!s.choices[0] && !!s.choices[1];

  const choose = async (choice: Choice) => {
    if (myChoice || s.matchWinner !== null) return;
    setError('');
    const res = await commitState((prev) => {
      const st: RPSState = prev.rps ?? initialState();
      if (st.choices[seat as 0 | 1] || st.matchWinner !== null) return prev;
      const choices = { ...st.choices, [seat]: choice } as RPSState['choices'];
      let updated: RPSState = { ...st, choices };

      if (choices[0] && choices[1]) {
        const c0 = choices[0]!;
        const c1 = choices[1]!;
        let score = st.score;
        if (beats(c0, c1)) score = [score[0] + 1, score[1]];
        else if (beats(c1, c0)) score = [score[0], score[1] + 1];
        const matchWinner =
          score[0] >= st.target ? 0 : score[1] >= st.target ? 1 : null;
        updated = { ...st, choices, score, revealed: true, matchWinner };
      }
      return { ...prev, rps: updated };
    });
    if (!res.ok) setError(res.error ?? 'Move rejected, try again.');
  };

  const nextRound = () =>
    commitState((prev) => {
      const st: RPSState = prev.rps ?? initialState();
      return { ...prev, rps: { ...st, choices: { 0: null, 1: null }, revealed: false, round: st.round + 1 } };
    });

  const resetMatch = (target: number) =>
    commitState(() => ({ ...state, rps: { ...initialState(), target } }));

  if (room.status !== 'playing') {
    return <div className="py-16 text-center text-slate-400">Waiting for the match to start…</div>;
  }

  return (
    <div className="mx-auto flex max-w-xl flex-col items-center gap-6 py-4">
      <div className="flex gap-2">
        {[2, 3].map((t) => (
          <button
            key={t}
            onClick={() => resetMatch(t)}
            className={`rounded-full px-4 py-1.5 text-sm font-medium ${s.target === t ? 'bg-arcade-coral text-arcade-navy' : 'bg-white/5 text-slate-300 hover:bg-white/10'}`}
          >
            Best of {t === 2 ? 3 : 5}
          </button>
        ))}
      </div>

      <div className="flex w-full items-center justify-between gap-4">
        <div className="flex-1 rounded-xl bg-white/5 p-4 text-center">
          <p className="truncate text-sm text-sky-300">{players[0]?.nickname}</p>
          <p className="text-3xl font-black">{s.score[0]}</p>
        </div>
        <p className="text-sm font-bold text-slate-400">Round {s.round}</p>
        <div className="flex-1 rounded-xl bg-white/5 p-4 text-center">
          <p className="truncate text-sm text-fuchsia-300">{players[1]?.nickname}</p>
          <p className="text-3xl font-black">{s.score[1]}</p>
        </div>
      </div>

      {s.matchWinner !== null ? (
        <div className="card w-full p-8 text-center">
          <div className="flex items-center justify-center gap-8">
            <HandMascot choice={s.choices[0]!} className="h-16 w-16" />
            <span className="text-sm font-bold text-slate-500">vs</span>
            <HandMascot choice={s.choices[1]!} className="h-16 w-16" />
          </div>
          <h2 className="mt-4 text-2xl font-black">{players[s.matchWinner]?.nickname} wins the match!</h2>
          <button className="btn-primary mt-6" onClick={() => resetMatch(s.target)}>Rematch</button>
        </div>
      ) : bothChosen ? (
        <div className="card w-full p-8 text-center">
          <div className="flex items-center justify-center gap-8">
            <div>
              <HandMascot choice={s.choices[0]!} className="mx-auto h-20 w-20 animate-pop" />
              <p className="mt-1 text-sm text-slate-400">{players[0]?.nickname}: {LABEL[s.choices[0]!]}</p>
            </div>
            <span className="text-2xl font-black text-slate-500">vs</span>
            <div>
              <HandMascot choice={s.choices[1]!} className="mx-auto h-20 w-20 animate-pop" />
              <p className="mt-1 text-sm text-slate-400">{players[1]?.nickname}: {LABEL[s.choices[1]!]}</p>
            </div>
          </div>
          <button className="btn-primary mt-6" onClick={nextRound}>Next round</button>
        </div>
      ) : (
        <div className="w-full">
          {myChoice ? (
            <div className="card p-8 text-center">
              <HandMascot choice={myChoice} className="mx-auto h-20 w-20" />
              <p className="mt-3 text-slate-300">You picked {LABEL[myChoice]}. Waiting for your opponent…</p>
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-3">
              {(['rock', 'paper', 'scissors'] as Choice[]).map((c) => (
                <button key={c} onClick={() => choose(c)} aria-label={`Choose ${LABEL[c]}`} className="card flex flex-col items-center gap-2 p-6 transition hover:border-sky-400/50 hover:bg-white/10 active:scale-95">
                  <HandMascot choice={c} className="h-16 w-16" />
                  <span className="text-sm font-semibold">{LABEL[c]}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
      {error && <p className="text-sm text-rose-300">{error}</p>}
    </div>
  );
}
