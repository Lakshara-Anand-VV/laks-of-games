import { useEffect, useRef, useState } from 'react';
import type { GameProps } from '@/pages/RoomPage';

export type Seat = 0 | 1;
export type Winner = Seat | -1 | null;
export type StateTransform = Parameters<GameProps['commitState']>[0];

export function getSeat(playerId: string, players: GameProps['players']): Seat | null {
  const index = players.findIndex((player) => player.player_id === playerId);
  return index === 0 || index === 1 ? index : null;
}

export function otherSeat(seat: Seat): Seat {
  return seat === 0 ? 1 : 0;
}

export function roomKey(room: GameProps['room']): string {
  return String(room.code ?? room.id ?? 'mini-game');
}

export function seedFor(value: string): number {
  let seed = 2166136261;
  for (let i = 0; i < value.length; i++) {
    seed ^= value.charCodeAt(i);
    seed = Math.imul(seed, 16777619);
  }
  return seed >>> 0;
}

export function isActiveTurn(room: GameProps['room'], seat: Seat | null, turn: Seat, winner: Winner): boolean {
  return seat !== null && seat === turn && room.status === 'playing' && winner === null;
}

export function useMiniGameCommit(commitState: GameProps['commitState']) {
  const [error, setError] = useState('');

  const commit = async (transform: StateTransform): Promise<boolean> => {
    setError('');
    const result = await commitState(transform);
    if (!result.ok) setError(result.error ?? 'Move rejected. Please try again.');
    return result.ok;
  };

  return { error, commit };
}

export function useReportMiniGameResult(
  winner: Winner,
  { players, onMatchEnd }: Pick<GameProps, 'players' | 'onMatchEnd'>
) {
  const reported = useRef(false);

  useEffect(() => {
    if (winner === null) {
      reported.current = false;
      return;
    }
    if (reported.current) return;
    reported.current = true;

    onMatchEnd(
      players.map((player, seat) => ({
        playerId: player.player_id,
        result: winner === -1 ? 'draw' as const : winner === seat ? 'win' as const : 'loss' as const,
      }))
    );
  }, [winner, players, onMatchEnd]);
}
