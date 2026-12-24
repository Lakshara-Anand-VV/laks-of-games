import { supabase } from './supabaseClient';
import { getPlayerId, getNickname, getAvatar } from './identity';
import type { GameId } from './games';

export type RoomPlayer = {
  id: string;
  room_id: string;
  player_id: string;
  nickname: string;
  avatar: string;
  seat: number;
  status: string;
  last_seen: string;
  joined_at: string;
};

export type Room = {
  id: string;
  code: string;
  game_id: GameId;
  status: 'waiting' | 'playing' | 'finished';
  max_players: number;
  host_player_id: string;
  state: any;
  version: number;
  created_at: string;
  updated_at: string;
};

const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function randomCode(len = 6): string {
  let out = '';
  const buf = new Uint32Array(len);
  window.crypto.getRandomValues(buf);
  for (let i = 0; i < len; i++) out += CODE_CHARS[buf[i] % CODE_CHARS.length];
  return out;
}

/** Create a room for a game and seat the creator. Returns the room or an error message. */
export async function createRoom(gameId: GameId, maxPlayers: number): Promise<{ room?: Room; error?: string }> {
  const playerId = getPlayerId();
  const nickname = getNickname() || 'Player';

  for (let attempt = 0; attempt < 5; attempt++) {
    const code = randomCode();
    const { data: room, error } = await supabase
      .from('rooms')
      .insert({ code, game_id: gameId, max_players: maxPlayers, host_player_id: playerId, state: {} })
      .select()
      .single();
    if (error) {
      if ((error as any).code === '23505') continue; // duplicate code, retry
      return { error: error.message };
    }
    const seatRes = await joinRoomAsPlayer(room.id, playerId, nickname, 0);
    if (seatRes.error) return { error: seatRes.error.message };
    return { room: room as Room };
  }
  return { error: 'Could not generate a room code, please try again.' };
}

async function joinRoomAsPlayer(roomId: string, playerId: string, nickname: string, seat: number) {
  return await supabase
    .from('room_players')
    .insert({ room_id: roomId, player_id: playerId, nickname, avatar: getAvatar(), seat, status: 'joined' })
    .select()
    .single();
}

/** Join a room by its 6-character code. Validates code, capacity and duplicates. */
export async function joinRoom(code: string): Promise<{ room?: Room; error?: string }> {
  const playerId = getPlayerId();
  const nickname = getNickname() || 'Player';
  const clean = code.trim().toUpperCase();
  if (clean.length !== 6) return { error: 'Room codes are 6 characters long.' };

  const { data: room, error: roomErr } = await supabase
    .from('rooms')
    .select('*')
    .eq('code', clean)
    .maybeSingle();
  if (roomErr) return { error: roomErr.message };
  if (!room) return { error: 'No room found with that code.' };

  const { data: seats, error: seatErr } = await supabase
    .from('room_players')
    .select('*')
    .eq('room_id', room.id);
  if (seatErr) return { error: seatErr.message };

  const active = (seats ?? []).filter((s: RoomPlayer) => s.status !== 'left');
  const mine = active.find((s: RoomPlayer) => s.player_id === playerId);
  if (mine) return { room: room as Room };
  if (active.length >= room.max_players) return { error: 'This room is already full.' };

  const taken = new Set(active.map((s: RoomPlayer) => s.seat));
  let seat = 0;
  while (taken.has(seat)) seat++;

  const res = await joinRoomAsPlayer(room.id, playerId, nickname, seat);
  if (res.error) return { error: res.error.message };
  return { room: room as Room };
}

export async function getRoomByCode(code: string): Promise<Room | null> {
  const { data } = await supabase
    .from('rooms')
    .select('*')
    .eq('code', code.trim().toUpperCase())
    .maybeSingle();
  return (data as Room) ?? null;
}

export async function getRoomPlayers(roomId: string): Promise<RoomPlayer[]> {
  const { data } = await supabase.from('room_players').select('*').eq('room_id', roomId).order('seat');
  return (data as RoomPlayer[]) ?? [];
}

/** Update the shared room state with optimistic concurrency. Retries once on conflict. */
export async function updateRoomState(roomId: string, state: any, currentVersion: number): Promise<{ ok: boolean; room?: Room }> {
  for (let attempt = 0; attempt < 3; attempt++) {
    const { data, error } = await supabase
      .from('rooms')
      .update({ state, version: currentVersion + 1, updated_at: new Date().toISOString() })
      .eq('id', roomId)
      .eq('version', currentVersion)
      .select()
      .maybeSingle();
    if (error) return { ok: false };
    if (data) return { ok: true, room: data as Room };
    // version moved: refetch and let caller decide
    const { data: fresh } = await supabase.from('rooms').select('*').eq('id', roomId).maybeSingle();
    if (fresh) return { ok: false, room: fresh as Room };
  }
  return { ok: false };
}

export async function setRoomStatus(roomId: string, status: 'waiting' | 'playing' | 'finished') {
  await supabase.from('rooms').update({ status, updated_at: new Date().toISOString() }).eq('id', roomId);
}

export async function touchPresence(roomId: string, playerId: string) {
  await supabase
    .from('room_players')
    .update({ last_seen: new Date().toISOString(), status: 'joined' })
    .eq('room_id', roomId)
    .eq('player_id', playerId);
}

export async function leaveRoom(roomId: string, playerId: string) {
  await supabase
    .from('room_players')
    .update({ status: 'left' })
    .eq('room_id', roomId)
    .eq('player_id', playerId);
}

export async function startGame(roomId: string) {
  await supabase.from('rooms').update({ status: 'playing', updated_at: new Date().toISOString() }).eq('id', roomId);
}

/** Record a finished match and per-player stat rows. */
export async function recordMatch(params: {
  roomId: string;
  gameId: string;
  players: { playerId: string; nickname: string; seat: number; result: 'win' | 'loss' | 'draw' }[];
}) {
  const winners = params.players.filter((p) => p.result === 'win').map((p) => p.playerId);
  const { data: match, error } = await supabase
    .from('matches')
    .insert({ room_id: params.roomId, game_id: params.gameId, players: params.players, winners })
    .select()
    .single();
  if (error) return;

  const rows = params.players.map((p) => ({
    match_id: match.id,
    room_id: params.roomId,
    game_id: params.gameId,
    player_id: p.playerId,
    nickname: p.nickname,
    result: p.result,
    xp_awarded: p.result === 'win' ? 60 : p.result === 'draw' ? 25 : 15,
    coins_awarded: p.result === 'win' ? 30 : p.result === 'draw' ? 10 : 5,
  }));
  await supabase.from('match_players').insert(rows);
}

/** Leaderboard: aggregate real match rows. */
export async function getLeaderboard(): Promise<
  { player_id: string; nickname: string; wins: number; games: number }[]
> {
  const { data } = await supabase.from('match_players').select('player_id, nickname, result');
  if (!data) return [];
  const agg = new Map<string, { player_id: string; nickname: string; wins: number; games: number }>();
  for (const row of data) {
    let entry = agg.get(row.player_id);
    if (!entry) {
      entry = { player_id: row.player_id, nickname: row.nickname, wins: 0, games: 0 };
      agg.set(row.player_id, entry);
    }
    entry.games++;
    if (row.result === 'win') entry.wins++;
  }
  return [...agg.values()].sort((a, b) => b.wins - a.wins || b.games - a.games);
}

/** Recent finished matches for this player (joined with match_players rows). */
export async function getMyMatchHistory(playerId: string) {
  const { data } = await supabase
    .from('match_players')
    .select('*')
    .eq('player_id', playerId)
    .order('created_at', { ascending: false })
    .limit(15);
  return data ?? [];
}

/** Subscribe to realtime changes for a room. Returns cleanup function. */
export function subscribeToRoom(
  roomId: string,
  handlers: {
    onRoom?: (room: Room) => void;
    onPlayers?: () => void;
    onStatus?: (status: string) => void;
  }
): () => void {
  const channel = supabase
    .channel(`room-${roomId}`)
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'rooms', filter: `id=eq.${roomId}` },
      (payload) => {
        if (payload.eventType === 'UPDATE' || payload.eventType === 'INSERT') {
          handlers.onRoom?.(payload.new as Room);
        }
      }
    )
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'room_players', filter: `room_id=eq.${roomId}` },
      () => handlers.onPlayers?.()
    )
    .subscribe((status) => handlers.onStatus?.(status));
  return () => {
    supabase.removeChannel(channel);
  };
}
