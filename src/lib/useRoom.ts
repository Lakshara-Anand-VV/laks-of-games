import { useCallback, useEffect, useRef, useState } from 'react';
import { supabase } from './supabaseClient';
import { getPlayerId } from './identity';
import {
  subscribeToRoom,
  touchPresence,
  updateRoomState,
  type Room,
  type RoomPlayer,
} from './rooms';

/**
 * Core realtime room hook. Loads room + players, subscribes to changes,
 * manages presence heartbeat and exposes a race-safe state update helper.
 */
export function useRoom(roomId: string) {
  const [room, setRoom] = useState<Room | null>(null);
  const [players, setPlayers] = useState<RoomPlayer[]>([]);
  const [connected, setConnected] = useState(false);
  const roomRef = useRef<Room | null>(null);
  const meId = getPlayerId();

  const refreshPlayers = useCallback(async () => {
    const { data } = await supabase.from('room_players').select('*').eq('room_id', roomId).order('seat');
    setPlayers((data as RoomPlayer[]) ?? []);
  }, [roomId]);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      const { data: r } = await supabase.from('rooms').select('*').eq('id', roomId).maybeSingle();
      if (cancelled) return;
      setRoom((r as Room) ?? null);
      roomRef.current = (r as Room) ?? null;
      await refreshPlayers();
    }
    load();

    const unsub = subscribeToRoom(roomId, {
      onRoom: (r) => {
        roomRef.current = r;
        setRoom(r);
      },
      onPlayers: refreshPlayers,
      onStatus: (status) => setConnected(status === 'SUBSCRIBED'),
    });

    const heartbeat = setInterval(() => touchPresence(roomId, meId), 15000);
    touchPresence(roomId, meId);

    return () => {
      cancelled = true;
      unsub();
      clearInterval(heartbeat);
    };
  }, [roomId, refreshPlayers, meId]);

  /** Race-safe state update: applies transform to latest known state and writes with version check. */
  const commitState = useCallback(
    async (transform: (state: any) => any) => {
      const current = roomRef.current;
      if (!current) return { ok: false, error: 'Room not loaded yet.' };
      const nextState = transform(current.state ?? {});
      if (nextState === current.state) return { ok: true };

      const optimisticRoom = {
        ...current,
        state: nextState,
        version: current.version + 1,
      };
      roomRef.current = optimisticRoom;
      setRoom(optimisticRoom);

      const res = await updateRoomState(roomId, nextState, current.version);
      if (!res.ok) {
        const latest = roomRef.current;
        if (res.room && (!latest || latest.version <= res.room.version)) {
          roomRef.current = res.room;
          setRoom(res.room);
        } else if (latest === optimisticRoom) {
          roomRef.current = current;
          setRoom(current);
        }
        return { ok: false, error: 'Someone moved first — try again.' };
      }

      if (res.room && roomRef.current === optimisticRoom) {
        roomRef.current = res.room;
        setRoom(res.room);
      }
      return { ok: true };
    },
    [roomId]
  );

  const onlineStatus = useCallback(
    (playerId: string) => {
      const p = players.find((pl) => pl.player_id === playerId);
      if (!p) return 'left' as const;
      const seen = new Date(p.last_seen).getTime();
      return Date.now() - seen < 45000 ? ('online' as const) : ('away' as const);
    },
    [players]
  );

  return { room, players, meId, connected, commitState, onlineStatus, refreshPlayers };
}
