import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Copy, Check, LogOut, Wifi, WifiOff, Crown, Swords } from 'lucide-react';
import { getGame } from '@/lib/games';
import { getRoomByCode, leaveRoom, setRoomStatus, recordMatch, type RoomPlayer } from '@/lib/rooms';
import { recordMatchForPlayer } from '@/lib/identity';
import { useRoom } from '@/lib/useRoom';
import PlayerAvatar from '@/components/PlayerAvatar';
import GameMascot from '@/components/GameMascot';
import TicTacToe from '@/games/TicTacToe';
import RockPaperScissors from '@/games/RockPaperScissors';
import ConnectFour from '@/games/ConnectFour';
import ChessGame from '@/games/ChessGame';
import Checkers from '@/games/Checkers';
import Ludo from '@/games/Ludo';
import Battleship from '@/games/Battleship';
import MemoryMatch from '@/games/MemoryMatch';
import Gomoku from '@/games/Gomoku';
import DotsAndBoxes from '@/games/DotsAndBoxes';
import { Nim, NumberGuess, QuickMath, MiniTrivia, WordScramble } from '@/games/QuickGames';
import { CoinFlip, ColorTap, HighCard, ReactionRace, SimonMemory } from '@/games/PartyMiniGames';

export type GameProps = {
  /** Shared mutable match state stored in rooms.state */
  state: any;
  /** Apply a transform to shared state (race-safe, realtime) */
  commitState: (transform: (state: any) => any) => Promise<{ ok: boolean; error?: string }>;
  /** Seats: seat 0 is first player */
  players: RoomPlayer[];
  /** This browser's player token */
  meId: string;
  room: any;
  /** When true show the victory overlay */
  onMatchEnd: (results: { playerId: string; result: 'win' | 'loss' | 'draw' }[]) => void;
};

export default function RoomPage() {
  const { code = '' } = useParams();
  const navigate = useNavigate();
  const [room, setRoom] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState<'code' | 'link' | null>(null);
  const [showRematchBanner, setShowRematchBanner] = useState(false);
  const recordedRef = useRef(false);

  const roomHook = useRoom(room?.id ?? '');

  useEffect(() => {
    getRoomByCode(code).then((r) => {
      setRoom(r);
      setLoading(false);
    });
  }, [code]);

  useEffect(() => {
    if (roomHook.room) setRoom(roomHook.room);
  }, [roomHook.room]);
  const roomId = room?.id;

  useEffect(() => {
    if (room?.status === 'playing') {
      recordedRef.current = false;
      setShowRematchBanner(false);
    }
  }, [room?.status]);

  const game = getGame(room?.game_id ?? '');
  const players = roomHook.players;
  const me = players.find((p) => p.player_id === roomHook.meId);
  const opponents = players.filter((p) => p.player_id !== roomHook.meId);

  const matchOver = room?.status === 'finished';
  const state = room?.state ?? {};

  useEffect(() => {
    if (!roomId) return;
    const cleanup = leaveRoomOnUnload(roomId, roomHook.meId);
    return cleanup;
  }, [roomId, roomHook.meId]);

  // Start the match automatically once enough players are seated
  useEffect(() => {
    if (room && roomHook.players.length >= 2 && room.status === 'waiting') {
      setRoomStatus(room.id, 'playing');
    }
  }, [room, roomHook.players.length]);

  function copy(text: string, kind: 'code' | 'link') {
    navigator.clipboard?.writeText(text);
    setCopied(kind);
    setTimeout(() => setCopied(null), 1500);
  }

  async function handleMatchEnd(results: { playerId: string; result: 'win' | 'loss' | 'draw' }[]) {
    if (!room || recordedRef.current) return;
    recordedRef.current = true;
    setRoomStatus(room.id, 'finished');
    const rows = results.map((r) => {
      const idx = players.findIndex((p) => p.player_id === r.playerId);
      return {
        playerId: r.playerId,
        nickname: players[idx]?.nickname ?? 'Player',
        seat: idx,
        result: r.result,
      };
    });
    if (room.host_player_id === roomHook.meId) {
      await recordMatch({ roomId: room.id, gameId: room.game_id, players: rows });
    }
    const mine = results.find((r) => r.playerId === roomHook.meId);
    if (mine) {
      const xp = mine.result === 'win' ? 60 : mine.result === 'draw' ? 25 : 15;
      const coins = mine.result === 'win' ? 30 : mine.result === 'draw' ? 10 : 5;
      await recordMatchForPlayer(mine.result, xp, coins);
    }
    setShowRematchBanner(true);
  }

  if (loading) {
    return (
      <div className="flex justify-center py-24">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-sky-400 border-t-transparent" />
      </div>
    );
  }

  if (!room || !game) {
    return (
      <div className="py-20 text-center">
        <p className="text-xl font-semibold">Room not found.</p>
        <button className="btn-primary mt-6" onClick={() => navigate('/games')}>Back to games</button>
      </div>
    );
  }

  const inviteLink = `${window.location.origin}/room/${room.code}`;

  function renderGame() {
    const props: GameProps = {
      state,
      commitState: roomHook.commitState,
      players,
      meId: roomHook.meId,
      room,
      onMatchEnd: handleMatchEnd,
    };
    switch (game!.id) {
      case 'tic-tac-toe': return <TicTacToe {...props} />;
      case 'rock-paper-scissors': return <RockPaperScissors {...props} />;
      case 'connect-four': return <ConnectFour {...props} />;
      case 'chess': return <ChessGame {...props} />;
      case 'checkers': return <Checkers {...props} />;
      case 'ludo': return <Ludo {...props} />;
      case 'battleship': return <Battleship {...props} />;
      case 'memory-match': return <MemoryMatch {...props} />;
      case 'gomoku': return <Gomoku {...props} />;
      case 'dots-and-boxes': return <DotsAndBoxes {...props} />;
      case 'nim': return <Nim {...props} />;
      case 'word-scramble': return <WordScramble {...props} />;
      case 'number-guess': return <NumberGuess {...props} />;
      case 'quick-math': return <QuickMath {...props} />;
      case 'mini-trivia': return <MiniTrivia {...props} />;
      case 'high-card': return <HighCard {...props} />;
      case 'coin-flip': return <CoinFlip {...props} />;
      case 'reaction-race': return <ReactionRace {...props} />;
      case 'simon-memory': return <SimonMemory {...props} />;
      case 'color-tap': return <ColorTap {...props} />;
      default: return <p>Unknown game.</p>;
    }
  }

  return (
    <div className="mx-auto max-w-5xl py-6">
      <div className="card mb-6 flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <span className={`flex h-14 w-14 items-center justify-center rounded-xl ${game.color}`}>
            <GameMascot gameId={game.id} className="h-12 w-12" />
          </span>
          <div>
            <h1 className="text-lg font-bold leading-tight">{game.name}</h1>
            <div className="flex items-center gap-2 text-sm text-slate-400">
              <span className="font-mono font-bold tracking-widest text-sky-300">{room.code}</span>
              <button onClick={() => copy(room.code, 'code')} className="p-1 hover:text-slate-200" title="Copy code">
                {copied === 'code' ? <Check className="h-3.5 w-3.5 text-emerald-800" /> : <Copy className="h-3.5 w-3.5" />}
              </button>
              <button onClick={() => copy(inviteLink, 'link')} className="text-xs underline hover:text-slate-200">
                {copied === 'link' ? 'Link copied!' : 'Copy invite link'}
              </button>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${roomHook.connected ? 'bg-emerald-100 text-emerald-900' : 'bg-rose-100 text-rose-900'}`}>
            {roomHook.connected ? <Wifi className="h-3.5 w-3.5" /> : <WifiOff className="h-3.5 w-3.5" />}
            {roomHook.connected ? 'Live' : 'Offline'}
          </span>
          <button
            onClick={async () => {
              await leaveRoom(room.id, roomHook.meId);
              navigate('/games');
            }}
            className="btn-secondary !px-4 !py-2 text-sm"
          >
            <LogOut className="h-4 w-4" /> Exit
          </button>
        </div>
      </div>

      <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {players.slice(0, 4).map((p) => (
          <div key={p.id} className={`card flex items-center gap-3 p-3 ${players.indexOf(p) % 2 === 0 ? '' : ''}`}>
            <span className="relative flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-xl">
              <PlayerAvatar avatar={p.avatar} className="h-9 w-9" />
              <span
                className={`absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-slate-950 ${
                  roomHook.onlineStatus(p.player_id) === 'online' ? 'bg-emerald-400' : 'bg-slate-500'
                }`}
              />
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">
                {p.nickname} {p.player_id === room?.host_player_id && <Crown className="inline h-3.5 w-3.5 text-emerald-300" />}
                {p.player_id === roomHook.meId && <span className="ml-1 text-xs text-sky-300">(you)</span>}
              </p>
              <p className="text-xs text-slate-500">Seat {p.seat + 1}</p>
            </div>
          </div>
        ))}
        {players.length < room.max_players && (
          <div className="card flex items-center justify-center border-dashed p-3 text-sm text-slate-500">
            <Swords className="mr-2 h-4 w-4" /> Waiting for opponent…
          </div>
        )}
      </div>

      <div className="card mb-6 p-4 sm:p-5">
        <h2 className="font-semibold text-slate-100">How to play {game.name}</h2>
        <p className="mt-1 text-sm leading-relaxed text-slate-300">{game.howToPlay}</p>
      </div>

      {players.length < 2 ? (
        <div className="card flex flex-col items-center gap-4 p-12 text-center">
          <GameMascot gameId={game.id} className="h-24 w-24" />
          <h2 className="text-xl font-bold">Waiting for players</h2>
          <p className="max-w-sm text-sm text-slate-400">
            Share the room code <span className="font-mono font-bold text-sky-300">{room.code}</span> with your
            friend. The match starts as soon as they join.
          </p>
        </div>
      ) : (
        <>
          {renderGame()}
          {matchOver && showRematchBanner && (
            <div className="card mt-6 flex flex-col items-center gap-3 p-6 text-center">
              <p className="font-semibold text-slate-200">Match finished</p>
              <p className="text-sm text-slate-400">Your result and XP have been saved to your profile.</p>
              <button
                className="btn-primary"
                onClick={async () => {
                  await roomHook.commitState(() => ({}));
                  await setRoomStatus(room.id, 'playing');
                }}
              >
                Rematch — new round
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function leaveRoomOnUnload(roomId: string, meId: string) {
  const handler = () => {
    navigator.sendBeacon?.(
      `${import.meta.env.VITE_SUPABASE_URL}/rest/v1/room_players?room_id=eq.${roomId}&player_id=eq.${meId}`,
      new Blob([], { type: 'application/json' })
    );
  };
  window.addEventListener('beforeunload', handler);
  return () => window.removeEventListener('beforeunload', handler);
}
