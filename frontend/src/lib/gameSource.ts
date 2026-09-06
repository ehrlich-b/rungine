import { writable } from 'svelte/store';
import { navigate } from './router';

export type GameDestination = { tournamentId: string; gameNumber: number; ply: number };
export const pendingGame = writable<GameDestination | null>(null);

export function returnToGame(source: string) {
  const [tournamentId, number, position] = source.split('/');
  const gameNumber = Number(number);
  const ply = Number(position);
  if (!tournamentId || !Number.isInteger(gameNumber) || gameNumber < 1 || !Number.isInteger(ply) || ply < 0) return;
  pendingGame.set({ tournamentId, gameNumber, ply });
  navigate('tournaments');
}
