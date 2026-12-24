import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Flame, Star, Coins, Target, Award, History, Medal, Gamepad2, Trophy, Handshake, Crown } from 'lucide-react';
import { getPlayerId, loadProfile, levelFromXp, xpInLevel, XP_PER_LEVEL, type Profile } from '@/lib/identity';
import { getMyMatchHistory } from '@/lib/rooms';
import { getGame } from '@/lib/games';
import PlayerAvatar from '@/components/PlayerAvatar';
import GameMascot from '@/components/GameMascot';

const ACHIEVEMENTS = [
  { id: 'first-win', label: 'First win', desc: 'Win your first match', test: (p: Profile) => p.wins >= 1, icon: Medal, color: 'text-emerald-400' },
  { id: 'streak-3', label: 'Hat trick', desc: 'Win 3 in a row', test: (p: Profile) => p.best_streak >= 3, icon: Flame, color: 'text-rose-300' },
  { id: 'veteran', label: 'Regular player', desc: 'Play 10 matches', test: (p: Profile) => p.games_played >= 10, icon: Gamepad2, color: 'text-violet-300' },
  { id: 'win-10', label: 'Match champion', desc: 'Win 10 matches', test: (p: Profile) => p.wins >= 10, icon: Crown, color: 'text-emerald-400' },
  { id: 'xp-500', label: 'XP collector', desc: 'Earn 500 XP', test: (p: Profile) => p.xp >= 500, icon: Star, color: 'text-sky-300' },
  { id: 'rich', label: 'Coin keeper', desc: 'Hold 200 coins', test: (p: Profile) => p.coins >= 200, icon: Coins, color: 'text-emerald-400' },
];

export default function ProfilePage() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProfile().then(async (p) => {
      setProfile(p);
      const h = await getMyMatchHistory(getPlayerId());
      setHistory(h);
      setLoading(false);
    });
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center py-24">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-sky-400 border-t-transparent" />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="py-20 text-center">
        <p className="text-lg text-slate-300">Could not load your profile. Check your connection and refresh.</p>
      </div>
    );
  }

  const level = levelFromXp(profile.xp);
  const currentLevelXp = xpInLevel(profile.xp);
  const winPct = profile.games_played > 0 ? Math.round((profile.wins / profile.games_played) * 100) : 0;

  return (
    <div className="mx-auto max-w-4xl">
      <div className="card flex flex-col items-center gap-5 p-8 sm:flex-row sm:items-center">
        <span className="flex h-20 w-20 items-center justify-center rounded-2xl bg-emerald-100 text-4xl text-emerald-950">
          <PlayerAvatar avatar={profile.avatar} className="h-16 w-16" />
        </span>
        <div className="flex-1 text-center sm:text-left">
          <h1 className="text-2xl font-black">{profile.nickname}</h1>
          <p className="text-sm text-slate-400">Level {level} · {profile.xp} XP earned</p>
          <div className="mt-2 flex w-full max-w-xs justify-between text-xs text-slate-400">
            <span>{currentLevelXp} / {XP_PER_LEVEL} XP</span>
            <span>Level {level + 1}</span>
          </div>
          <div
            role="progressbar"
            aria-label={`Progress to level ${level + 1}`}
            aria-valuenow={currentLevelXp}
            aria-valuemin={0}
            aria-valuemax={XP_PER_LEVEL}
            className="mt-1 h-2 w-full max-w-xs overflow-hidden rounded-full bg-slate-700"
          >
            <div className="h-full rounded-full bg-sky-500" style={{ width: `${(currentLevelXp / XP_PER_LEVEL) * 100}%` }} />
          </div>
        </div>
        <div className="flex gap-4 text-center">
          <div>
            <p className="flex items-center gap-1 font-bold text-emerald-300"><Star aria-hidden="true" className="h-4 w-4" /> {profile.xp}</p>
            <p className="text-xs text-slate-500">XP</p>
          </div>
          <div>
            <p className="flex items-center gap-1 font-bold text-emerald-300"><Coins aria-hidden="true" className="h-4 w-4" /> {profile.coins}</p>
            <p className="text-xs text-slate-500">Coins</p>
          </div>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-5">
        {[
          { label: 'Games', value: profile.games_played, icon: Gamepad2 },
          { label: 'Wins', value: profile.wins, icon: Trophy },
          { label: 'Losses', value: profile.losses, icon: Target },
          { label: 'Draws', value: profile.draws, icon: Handshake },
          { label: 'Win %', value: `${winPct}%`, icon: Star },
        ].map((s) => (
          <div key={s.label} className="card p-4 text-center">
            <p className="text-2xl font-black">{s.value}</p>
            <p className="mt-1 flex items-center justify-center gap-1 text-xs text-slate-500"><s.icon aria-hidden="true" className="h-3.5 w-3.5" />{s.label}</p>
          </div>
        ))}
      </div>

      {profile.current_streak > 0 && (
        <div className="card mt-6 flex items-center gap-3 border-orange-400/30 bg-orange-500/10 p-4">
          <Flame className="h-5 w-5 text-orange-400" />
          <p className="text-sm font-semibold text-slate-100">
            You're on a {profile.current_streak}-win streak (best: {profile.best_streak}).
          </p>
        </div>
      )}

      <h2 className="section-title mt-10 flex items-center gap-2"><Award className="h-6 w-6 text-emerald-400" /> Achievements</h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {ACHIEVEMENTS.map((a) => {
          const earned = a.test(profile);
          const Icon = a.icon;
          return (
            <div key={a.id} className={`card flex items-center gap-3 p-4 ${earned ? 'border-emerald-400/60 bg-emerald-500/10' : 'opacity-75'}`}>
              <Icon aria-hidden="true" className={`h-8 w-8 shrink-0 ${a.color}`} />
              <div>
                <p className="font-bold">{a.label}</p>
                <p className="text-xs text-slate-400">{a.desc}</p>
              </div>
            </div>
          );
        })}
      </div>

      <h2 className="section-title mt-10 flex items-center gap-2"><History className="h-6 w-6 text-sky-300" /> Recent matches</h2>
      <div className="card mt-4 divide-y divide-white/5">
        {history.length === 0 && (
          <p className="p-6 text-sm text-slate-400">
          No matches yet. <Link to="/games" className="text-sky-300 hover:underline">Play your first game</Link> to start your history.
          </p>
        )}
        {history.map((h) => {
          const game = getGame(h.game_id);
          return (
            <div key={h.id} className="flex items-center justify-between p-4">
              <div className="flex items-center gap-3">
                {game && <GameMascot gameId={game.id} className="h-10 w-10 shrink-0 rounded-lg bg-slate-800 p-1" />}
                <div>
                  <p className="text-sm font-semibold">{game?.name ?? h.game_id}</p>
                  <p className="text-xs text-slate-500">{new Date(h.created_at).toLocaleDateString()} · +{h.xp_awarded} XP · +{h.coins_awarded} coins</p>
                </div>
              </div>
              <span className={`rounded-full px-3 py-1 text-xs font-bold ${
                  h.result === 'win' ? 'bg-emerald-100 text-emerald-900' : h.result === 'loss' ? 'bg-rose-100 text-rose-900' : 'bg-slate-800 text-slate-300'
              }`}>
                {h.result === 'win' ? 'Win' : h.result === 'loss' ? 'Loss' : 'Draw'}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
