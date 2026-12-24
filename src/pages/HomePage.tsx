import { Link } from 'react-router-dom';
import { Play, Compass, Users, Trophy, ShieldCheck, Smartphone, Dices, Star } from 'lucide-react';
import { GAMES } from '@/lib/games';
import GameCard from '@/components/GameCard';

export default function HomePage() {
  const featured = GAMES.slice(0, 3);

  return (
    <div className="flex flex-col gap-20">
      {/* Hero */}
      <section className="relative flex flex-col items-center py-14 text-center sm:py-20">
        <span className="rounded-full border border-emerald-200 bg-emerald-50 px-4 py-1.5 text-sm font-medium text-emerald-950">
          <Dices aria-hidden="true" className="mr-2 inline h-4 w-4" /> Game night starts here
        </span>
        <h1 className="mt-6 max-w-3xl text-4xl font-black leading-tight tracking-tight sm:text-6xl">
        Pick a game. Bring your people. <span className="text-sky-400">Let’s play!</span>
        </h1>
        <p className="mt-4 max-w-xl text-lg text-slate-400">Quick rounds, friendly rivalries, and plenty of rematches.</p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link to="/games" className="btn-primary">
            <Play className="h-4 w-4" /> Play now
          </Link>
          <Link to="/games" className="btn-secondary">
            <Compass className="h-4 w-4" /> Browse games
          </Link>
        </div>
      </section>

      {/* Featured */}
      <section>
        <div className="mb-6 flex items-end justify-between">
          <h2 className="section-title flex items-center gap-2"><Star aria-hidden="true" className="h-6 w-6 text-emerald-400" /> Crowd favorites</h2>
          <Link to="/games" className="text-sm text-sky-300 hover:text-sky-200">See all games →</Link>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((g) => <GameCard key={g.id} game={g} />)}
        </div>
      </section>

      {/* All games */}
      <section>
        <h2 className="section-title mb-6 flex items-center gap-2"><Dices aria-hidden="true" className="h-6 w-6 text-sky-500" /> Pick your game</h2>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {GAMES.map((g) => <GameCard key={g.id} game={g} />)}
        </div>
      </section>

      {/* Multiplayer explanation */}
      <section className="grid gap-6 rounded-3xl border border-slate-700 bg-slate-900/80 p-8 sm:grid-cols-3 sm:p-12">
        {[
          { icon: Users, title: 'Bring a friend', text: 'Start a room and share the invite code with your favorite rival.' },
          { icon: Smartphone, title: 'Play wherever', text: 'Take turns together on phones, tablets, or computers.' },
          { icon: Trophy, title: 'Earn your bragging rights', text: 'Wins, streaks, and rewards make every rematch count.' },
        ].map(({ icon: Icon, title, text }) => (
          <div key={title} className="flex flex-col items-center gap-3 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-100 text-emerald-950">
              <Icon className="h-6 w-6" />
            </span>
            <h3 className="font-bold">{title}</h3>
            <p className="text-sm text-slate-400">{text}</p>
          </div>
        ))}
      </section>

      {/* Leaderboard preview */}
      <section className="text-center">
        <h2 className="section-title flex items-center justify-center gap-2"><Trophy aria-hidden="true" className="h-7 w-7 text-emerald-400" /> Make your way to the top</h2>
        <p className="mx-auto mt-2 max-w-md text-slate-400">
          Every match adds to your story. Bring your best game and see where you land.
        </p>
        <Link to="/leaderboard" className="btn-secondary mt-6">
          <ShieldCheck className="h-4 w-4" /> Check the scoreboard
        </Link>
      </section>
    </div>
  );
}
