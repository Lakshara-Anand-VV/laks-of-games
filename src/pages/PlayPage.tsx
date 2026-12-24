import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Users, Plus, LogIn } from 'lucide-react';
import { getGame } from '@/lib/games';
import { createRoom, joinRoom, getRoomByCode } from '@/lib/rooms';
import { getNickname } from '@/lib/identity';
import NamePrompt from '@/components/NamePrompt';
import GameMascot from '@/components/GameMascot';

export default function PlayPage() {
  const { gameId } = useParams();
  const navigate = useNavigate();
  const game = getGame(gameId ?? '');
  const [mode, setMode] = useState<'menu' | 'create' | 'join'>('menu');
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [needsName, setNeedsName] = useState(false);

  if (!game) {
    return (
      <div className="py-20 text-center">
        <p className="text-xl font-semibold">Game not found.</p>
        <Link to="/games" className="btn-primary mt-6">Back to Games</Link>
      </div>
    );
  }

  const requireName = () => {
    if (!getNickname()) {
      setNeedsName(true);
      return false;
    }
    return true;
  };

  const handleCreate = async () => {
    if (!requireName()) return;
    setBusy(true);
    setError('');
    const res = await createRoom(game.id, game.maxPlayers);
    setBusy(false);
    if (res.error || !res.room) {
      setError(res.error ?? 'Could not create the room.');
      return;
    }
    navigate(`/room/${res.room.code}`);
  };

  const handleJoin = async () => {
    if (!requireName()) return;
    setBusy(true);
    setError('');
    if (code.trim().length !== 6) {
      setError('Enter the 6-character room code your friend shared.');
      setBusy(false);
      return;
    }
    const existing = await getRoomByCode(code);
    if (!existing) {
      setError('No room found with that code.');
      setBusy(false);
      return;
    }
    if (existing.game_id !== game.id) {
      setError(`That room is for ${existing.game_id.replace(/-/g, ' ')}, not this game.`);
      setBusy(false);
      return;
    }
    const res = await joinRoom(code);
    setBusy(false);
    if (res.error || !res.room) {
      setError(res.error ?? 'Could not join the room.');
      return;
    }
    navigate(`/room/${res.room.code}`);
  };

  return (
    <div className="mx-auto max-w-2xl py-6">
      {needsName && <NamePrompt onSave={() => setNeedsName(false)} />}
      <Link to="/games" className="mb-6 inline-flex items-center gap-2 text-sm text-slate-400 hover:text-slate-200">
        <ArrowLeft className="h-4 w-4" /> All games
      </Link>

      <div className={`card overflow-hidden`}>
        <div className={`flex items-center gap-4 ${game.color} p-6`}>
          <GameMascot gameId={game.id} className="h-20 w-20 shrink-0" />
          <div>
            <h1 className="text-2xl font-black">{game.name}</h1>
            <p className="text-sm opacity-80">{game.tagline}</p>
          </div>
        </div>

        <div className="p-6">
          <div className="mb-5 rounded-xl border border-slate-700 bg-slate-800/70 p-4">
            <h2 className="font-semibold text-slate-100">How to play</h2>
            <p className="mt-1 text-sm leading-relaxed text-slate-300">{game.howToPlay}</p>
          </div>

          {mode === 'menu' && (
            <div className="flex flex-col gap-4">
              <div className="flex items-center gap-2 text-sm text-slate-400">
                <Users className="h-4 w-4" /> {game.players} · online multiplayer
              </div>
              <button
                className="btn-primary"
                disabled={busy}
                onClick={() => {
                  if (!requireName()) return;
                  setMode('create');
                  handleCreate();
                }}
              >
                <Plus className="h-4 w-4" /> Create Room
              </button>
              <button className="btn-secondary" onClick={() => setMode('join')}>
                <LogIn className="h-4 w-4" /> Join Room
              </button>
              {error && <p className="text-sm text-rose-300">{error}</p>}
            </div>
          )}

          {mode === 'join' && (
            <div className="flex flex-col gap-4">
              <input
                className="input text-center text-2xl font-bold uppercase tracking-[0.4em]"
                placeholder="ABC123"
                maxLength={6}
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                onKeyDown={(e) => e.key === 'Enter' && handleJoin()}
                autoFocus
              />
              <button className="btn-primary" onClick={handleJoin} disabled={busy}>
                {busy ? 'Joining…' : 'Join Room'}
              </button>
              <button className="text-sm text-slate-400 hover:text-slate-200" onClick={() => setMode('menu')}>
                Back
              </button>
              {error && <p className="text-sm text-rose-300">{error}</p>}
            </div>
          )}

          {mode === 'create' && (
            <div className="py-8 text-center text-slate-300">
              <div className="mx-auto h-10 w-10 animate-spin rounded-full border-2 border-sky-400 border-t-transparent" />
              <p className="mt-4">Setting up your room…</p>
            </div>
          )}
        </div>
      </div>

      <div className="card mt-6 p-5 text-sm leading-relaxed text-slate-400">
        <h3 className="font-semibold text-slate-200">How multiplayer works</h3>
        <p className="mt-2">
          Create a room and share the 6-character code with a friend. They pick the same game, choose
          Join Room and enter the code. The match then syncs live between your devices — no installs
          needed.
        </p>
      </div>
    </div>
  );
}
