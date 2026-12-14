import { PlayerCard } from '@/components/cards/PlayerCard';
import { ROSTER } from '@/lib/roster';
import type { Player, Skill } from '@/types';

const mk = (name: string, skill: Skill, photo?: string): Player => ({ id: name, name, skill, photo, active: true });
const caixeta = ROSTER.find((p) => p.name === 'Caixeta')!;
const list: Player[] = [
  caixeta,
  mk('Sem Foto', 3),
  { ...caixeta, id: 'x', name: 'Foto Quebrada', photo: '/nao-existe.webp' },
  mk('Bronze', 1),
  mk('Prata', 3),
  mk('Ouro', 5),
  mk('Felipe Fidalgo', 3.5),
  mk('Paulo Bluetooth', 2),
  mk('Pedro T(Bolt) Silva Gigante', 4),
];
export default function Page() {
  return (
    <main className="flex flex-wrap gap-6 p-6">
      {(['md', 'sm'] as const).map((s) => list.map((p) => <PlayerCard key={s + p.id} player={p} size={s} />))}
    </main>
  );
}
