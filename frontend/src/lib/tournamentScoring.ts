import type { Game, Player } from './browserTournament';
export function eloDelta(score: number): number {
  if (score >= 1) return 800; if (score <= 0) return -800;
  return Math.max(-800, Math.min(800, -400 * Math.log10(1 / score - 1)));
}
export function eloInterval(wins: number, draws: number, losses: number): [number, number, number] {
  const n = wins + draws + losses;
  const mean = n ? (wins + draws * 0.5) / n : 0.5;
  const variance = n ? (wins * (1 - mean) ** 2 + draws * (0.5 - mean) ** 2 + losses * mean ** 2) / n : 0;
  const margin = 1.96 * Math.sqrt(variance / (n || 1));
  return [eloDelta(Math.max(0, mean - margin)), eloDelta(mean), eloDelta(Math.min(1, mean + margin))];
}
export function buildStandings(players: Player[], games: Game[]) {
  return players.map(p => {
    let wins = 0, draws = 0, losses = 0;
    for (const g of games) {
      if (g.whiteId !== p.id && g.blackId !== p.id) continue;
      if (g.result === '1/2-1/2') draws++;
      else if (g.result === '1-0' || g.result === '0-1') { if ((g.whiteId === p.id) === (g.result === '1-0')) wins++; else losses++; }
    }
    const played = wins + draws + losses, points = wins + draws * 0.5;
    return { ...p, wins, draws, losses, played, points, score: played ? points / played : 0, elo: eloInterval(wins, draws, losses) };
  }).sort((a, b) => b.points - a.points || b.wins - a.wins || (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
}
