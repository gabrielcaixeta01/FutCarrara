'use client';

import { useState } from 'react';
import { ClipboardList, Link2, UserPlus, type LucideIcon } from 'lucide-react';
import type { DrawRules, Player, Skill } from '@/types';
import { cn } from '@/lib/utils';
import { GuestAdder } from '@/components/sorteio/GuestAdder';
import { PasteList } from '@/components/sorteio/PasteList';
import { RulesEditor } from '@/components/sorteio/RulesEditor';

type Tool = 'paste' | 'guest' | 'rules';

interface Props {
  roster: readonly Player[];
  /** Quem está marcado hoje (elenco + visitantes): base das regras. */
  players: readonly Player[];
  sizes: readonly number[] | null;
  rules: DrawRules;
  onRules: (rules: DrawRules) => void;
  onApplyList: (ids: string[]) => void;
  onAddGuest: (name: string, skill?: Skill, overall?: number) => void;
}

const TOOLS: { id: Tool; label: string; Icon: LucideIcon }[] = [
  { id: 'paste', label: 'Colar lista', Icon: ClipboardList },
  { id: 'guest', label: 'Adicionar visitante', Icon: UserPlus },
  { id: 'rules', label: 'Regras do sorteio', Icon: Link2 },
];

/**
 * Três ferramentas do sorteio numa barra de ícones, lado a lado. Um toque abre
 * o painel da ferramenta logo abaixo; outro toque no mesmo ícone (ou o X do
 * painel) fecha. Só um painel por vez, pra não empurrar a lista de jogadores.
 */
export function SorteioTools({
  roster,
  players,
  sizes,
  rules,
  onRules,
  onApplyList,
  onAddGuest,
}: Props) {
  const [tool, setTool] = useState<Tool | null>(null);
  const rulesCount = rules.together.length + rules.apart.length;

  function toggle(id: Tool) {
    setTool((prev) => (prev === id ? null : id));
  }

  return (
    <div className="space-y-3">
      <div
        role="toolbar"
        aria-label="Ferramentas do sorteio"
        className="grid grid-cols-3 gap-2"
      >
        {TOOLS.map(({ id, label, Icon }) => {
          const active = tool === id || (id === 'rules' && rulesCount > 0);
          return (
            <button
              key={id}
              type="button"
              aria-label={label}
              title={label}
              aria-expanded={tool === id}
              onClick={() => toggle(id)}
              className={cn(
                'relative flex h-12 items-center justify-center rounded-xl border transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-field',
                active
                  ? 'border-field bg-field/10 text-field'
                  : 'border-line bg-paper-soft text-ink-soft hover:border-field hover:text-field',
              )}
            >
              <Icon className="size-5" />
              {id === 'rules' && rulesCount > 0 && (
                <span className="absolute -right-1 -top-1 grid size-5 place-items-center rounded-full bg-field text-[0.65rem] font-bold leading-none text-paper">
                  {rulesCount}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <PasteList
        open={tool === 'paste'}
        onClose={() => setTool(null)}
        roster={roster}
        onApply={onApplyList}
        onAddGuest={onAddGuest}
      />
      <GuestAdder
        open={tool === 'guest'}
        onClose={() => setTool(null)}
        onAdd={onAddGuest}
      />
      <RulesEditor
        open={tool === 'rules'}
        onClose={() => setTool(null)}
        players={players}
        sizes={sizes}
        rules={rules}
        onChange={onRules}
      />
    </div>
  );
}
