import { useEffect, useMemo, useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Trophy, LogIn, LogOut, LayoutGrid } from 'lucide-react';
import { getNickname, loadProfile, levelFromXp, type Profile } from '@/lib/identity';
import NamePrompt from '@/components/NamePrompt';

export default function Layout() {
  const navigate = useNavigate();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [needsName, setNeedsName] = useState(false);

  useEffect(() => {
    if (!getNickname()) {
      setNeedsName(true);
      return;
    }
    loadProfile().then(setProfile);
  }, []);

  const level = useMemo(() => (profile ? levelFromXp(profile.xp) : null), [profile]);

  return (
    <div className="flex min-h-screen flex-col">
      {needsName && (
        <NamePrompt
          onSave={async () => {
            await loadProfile();
            loadProfile().then(setProfile);
            setNeedsName(false);
          }}
        />
      )}
      <header className="sticky top-0 z-40 border-b border-slate-700 bg-slate-950">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <Link to="/" aria-label="Lakhs of Games home" className="flex shrink-0 items-center gap-2 text-lg font-black tracking-tight">
            <img src="/laks-of-games-emblem.png" alt="" className="h-10 w-10 shrink-0 object-contain" />
            <span className="hidden sm:inline">
            Lakhs <span className="text-sky-400">of Games</span>
            </span>
          </Link>
          <nav aria-label="Main navigation" className="flex min-w-0 items-center gap-0.5 sm:gap-2">
            <NavLink to="/games" className={({ isActive }) => `flex items-center gap-1 rounded-lg px-2 py-2 text-xs font-medium transition sm:px-3 sm:text-sm ${isActive ? 'bg-emerald-100 text-emerald-950' : 'text-slate-300 hover:bg-white/10'}`}>
              <LayoutGrid aria-hidden="true" className="h-4 w-4 sm:hidden" />
              <span>Games</span>
            </NavLink>
            <NavLink to="/leaderboard" aria-label="Leaderboard" className={({ isActive }) => `flex items-center gap-1 rounded-lg px-2 py-2 text-xs font-medium transition sm:px-3 sm:text-sm ${isActive ? 'bg-emerald-100 text-emerald-950' : 'text-slate-300 hover:bg-white/10'}`}>
              <Trophy aria-hidden="true" className="h-4 w-4" /> <span className="hidden sm:inline">Leaderboard</span>
            </NavLink>
            {profile ? (
              <>
                <NavLink to="/profile" aria-label={`Profile: ${profile.nickname}`} className={({ isActive }) => `flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-medium transition sm:gap-2 sm:px-3 sm:text-sm ${isActive ? 'bg-emerald-100 text-emerald-950' : 'text-slate-300 hover:bg-white/10'}`}>
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-100 text-xs font-bold text-emerald-950">
                    {profile.nickname.slice(0, 1).toUpperCase()}
                  </span>
                  <span className="hidden sm:inline">{profile.nickname}</span>
                  <span className="hidden rounded-full bg-emerald-100 px-2 py-0.5 text-xs text-emerald-950 md:inline">Lv {level}</span>
                </NavLink>
                <button
                  onClick={() => {
                    localStorage.removeItem('lakhs_player_name');
                    setProfile(null);
                    setNeedsName(true);
                    navigate('/');
                  }}
                  className="rounded-lg p-2 text-slate-400 transition hover:bg-white/10 hover:text-slate-200"
                  title="Reset player"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </>
            ) : (
              <NavLink to="/profile" className="btn-secondary !px-4 !py-2 text-sm">
                <LogIn className="h-4 w-4" /> Set name
              </NavLink>
            )}
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6">
        <Outlet />
      </main>

      <footer className="border-t border-slate-700 bg-slate-900">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-8 text-sm text-slate-400 sm:flex-row sm:px-6">
          <div className="flex items-center gap-2">
            <img src="/laks-of-games-emblem.png" alt="" className="h-6 w-6 shrink-0 object-contain" />
            <span className="font-semibold text-slate-200">Lakhs of Games</span>
            <span>— Good games, great company.</span>
          </div>
          <div className="flex items-center gap-4">
            <Link to="/games" className="hover:text-slate-200">Games</Link>
            <Link to="/leaderboard" className="hover:text-slate-200">Leaderboard</Link>
            <Link to="/profile" className="hover:text-slate-200">Profile</Link>
            <Link to="/developer" className="hover:text-slate-200">Developer</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
