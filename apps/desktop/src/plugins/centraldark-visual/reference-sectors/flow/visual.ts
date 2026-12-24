// Adapted from DeskcommCRM visual.ts. MIT attribution: ./NOTICE.md.
import { Bot, Check, Clock, Code, Hammer, ShieldCheck, Sparkles, Target, type LucideIcon } from 'lucide-react'

export interface VisualDaCaixa {
  icon: LucideIcon
  chipClassName: string
  borderClassName: string
  paleta: string
}

const ACCENT = { chipClassName: 'cr-flow-chip gold', borderClassName: 'cr-flow-border-gold' }
const INFO = { chipClassName: 'cr-flow-chip blue', borderClassName: 'cr-flow-border-blue' }
const SUCCESS = { chipClassName: 'cr-flow-chip green', borderClassName: 'cr-flow-border-green' }
const COORDINATION = { chipClassName: 'cr-flow-chip violet', borderClassName: 'cr-flow-border-violet' }

export const VISUAL_DO_BLOCO: Record<string, VisualDaCaixa> = {
  intent: { icon: Target, paleta: 'Intenção', ...ACCENT },
  task: { icon: Bot, paleta: 'Tarefa solicitada', ...INFO },
  criterion: { icon: Check, paleta: 'Critério de aceite', ...COORDINATION },
  CHEFE: { icon: Target, paleta: 'CHEFE', ...ACCENT },
  SOL: { icon: Sparkles, paleta: 'SOL', ...COORDINATION },
  Hermes: { icon: Bot, paleta: 'Hermes', ...INFO },
  Codex: { icon: Code, paleta: 'Codex', ...INFO },
  Dot: { icon: Clock, paleta: 'Dot', ...COORDINATION },
  Forja: { icon: Hammer, paleta: 'Forja', ...INFO },
  Revisor: { icon: ShieldCheck, paleta: 'Revisor', ...COORDINATION }
}

export const visualDoBloco = (kind: string): VisualDaCaixa => VISUAL_DO_BLOCO[kind] ?? VISUAL_DO_BLOCO.task!
