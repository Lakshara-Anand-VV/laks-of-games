import { supabase } from './supabaseClient';

const TOKEN_KEY = 'lakhs_player_token';
const NAME_KEY = 'lakhs_player_name';
const AVATAR_KEY = 'lakhs_player_avatar';

const AVATARS = ['rocket', 'ghost', 'ninja', 'fox', 'panda', 'dragon', 'alien', 'wizard'];
export const XP_PER_LEVEL = 250;

function randomToken(): string {
  if (window.crypto?.randomUUID) return window.crypto.randomUUID();
  return `p_${Math.random().toString(36).slice(2)}${Date.now().toString(36)}`;
}

export function getAvatarList(): string[] {
  return AVATARS;
}

export function getPlayerId(): string {
  let token = localStorage.getItem(TOKEN_KEY);
  if (!token) {
    token = randomToken();
    localStorage.setItem(TOKEN_KEY, token);
  }
  return token;
}

export function getNickname(): string {
  return localStorage.getItem(NAME_KEY) ?? '';
}

export function setNickname(name: string) {
  localStorage.setItem(NAME_KEY, name);
}

export function getAvatar(): string {
  return localStorage.getItem(AVATAR_KEY) ?? AVATARS[0];
}

export function setAvatar(avatar: string) {
  localStorage.setItem(AVATAR_KEY, avatar);
}

export type Profile = {
  id: string;
  nickname: string;
  avatar: string;
  xp: number;
  coins: number;
  wins: number;
  losses: number;
  draws: number;
  games_played: number;
  current_streak: number;
  best_streak: number;
  last_active_date: string | null;
};

/** Load profile row for this browser, creating it on first visit. */
export async function loadProfile(): Promise<Profile | null> {
  const id = getPlayerId();
  const { data } = await supabase.from('profiles').select('*').eq('id', id).maybeSingle();
  if (data) return data as Profile;

  const nickname = getNickname() || 'Player';
  const { data: created, error } = await supabase
    .from('profiles')
    .insert({ id, nickname, avatar: getAvatar() })
    .select()
    .single();
  if (error) return null;
  return created as Profile;
}

export function levelFromXp(xp: number): number {
  return Math.max(1, Math.floor(xp / XP_PER_LEVEL) + 1);
}

export function xpInLevel(xp: number): number {
  return xp % XP_PER_LEVEL;
}

/** Record a finished match for this player and return the updated profile. */
export async function recordMatchForPlayer(
  result: 'win' | 'loss' | 'draw',
  xpAward: number,
  coinsAward: number
): Promise<Profile | null> {
  const id = getPlayerId();
  const current = await loadProfile();
  if (!current) return null;

  const today = new Date().toISOString().slice(0, 10);
  const streak =
    result === 'win' ? current.current_streak + 1 : result === 'loss' ? 0 : current.current_streak;

  const updates = {
    xp: current.xp + xpAward,
    coins: current.coins + coinsAward,
    wins: current.wins + (result === 'win' ? 1 : 0),
    losses: current.losses + (result === 'loss' ? 1 : 0),
    draws: current.draws + (result === 'draw' ? 1 : 0),
    games_played: current.games_played + 1,
    current_streak: streak,
    best_streak: Math.max(current.best_streak, streak),
    last_active_date: today,
  };

  const { data, error } = await supabase
    .from('profiles')
    .update(updates)
    .eq('id', id)
    .select()
    .single();
  if (error) return null;
  return data as Profile;
}
