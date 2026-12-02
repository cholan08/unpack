/**
 * The Planner's saved state (this browser) and the shapes the canvas draws.
 *
 * What the product *does* (the idea and its features) is shared with the Build door
 * (site/doors/model.ts), so planning there and here is one plan. Everything else lives here: the
 * answers, the stack picks, and any drawing or tree the learner has edited. An edited drawing keeps
 * the "key" of the plan it was drawn from, so the page can say when the plan has moved on.
 */
import { MarkerType, type Edge, type Node } from '@xyflow/react';
import { saved, isRecord } from '@/lib/saved';
import { DEFAULT_ANSWERS, type Answers } from '@/content/planner/stack';
import type { ArchBlock, ArchLink, KindId } from '@/content/planner/architecture';
import type { TreeNode } from '@/content/planner/folders';
import { ACTORS, type ActorId, type FlowDraft } from '@/content/planner/workflows';

export interface Drawing {
  /** The plan it was drawn from (see planKey in PlannerPage). */
  key: string;
  nodes: SavedNode[];
  edges: SavedEdge[];
}

export interface SavedNode {
  id: string;
  type: string;
  position: { x: number; y: number };
  data: Record<string, unknown>;
  style?: Record<string, number | string>;
  draggable?: boolean;
  selectable?: boolean;
  connectable?: boolean;
  deletable?: boolean;
  zIndex?: number;
}

export interface SavedEdge {
  id: string;
  source: string;
  target: string;
  sourceHandle?: string | null;
  targetHandle?: string | null;
  label?: string;
  async?: boolean;
}

export interface PlannerSaved {
  v: 1;
  answers: Answers;
  /** Stack options picked by hand: slot id → option id. */
  picks: Record<string, string>;
  arch?: Drawing;
  folders?: { key: string; tree: TreeNode };
  flows?: Record<string, Drawing>;
}

const isPlanner = (v: unknown): v is PlannerSaved => isRecord(v) && v.v === 1 && isRecord(v.answers) && isRecord(v.picks);
export const plannerStore = saved<PlannerSaved>('unpacked:planner:v1', { v: 1, answers: DEFAULT_ANSWERS, picks: {} }, isPlanner);
export const updatePlanner = (fn: (s: PlannerSaved) => PlannerSaved) => plannerStore.set(fn(plannerStore.get()));

/* ---------------- block and step data ---------------- */

export type BlockData = { kind: KindId; title: string; sub: string };
export type StepData = { actor: ActorId; text: string };
export type LaneData = { actor: ActorId };

/* ---------------- drafts → canvas ---------------- */

export function toEdge(e: SavedEdge): Edge {
  return {
    id: e.id,
    source: e.source,
    target: e.target,
    sourceHandle: e.sourceHandle ?? undefined,
    targetHandle: e.targetHandle ?? undefined,
    label: e.label || undefined,
    type: 'smoothstep',
    animated: !!e.async,
    markerEnd: { type: MarkerType.ArrowClosed, width: 18, height: 18 },
    className: e.async ? 'pl-edge-async' : undefined,
    data: { async: !!e.async },
  };
}

export function fromEdge(e: Edge): SavedEdge {
  return {
    id: e.id,
    source: e.source,
    target: e.target,
    sourceHandle: e.sourceHandle ?? null,
    targetHandle: e.targetHandle ?? null,
    label: typeof e.label === 'string' ? e.label : '',
    async: !!(e.data as { async?: boolean } | undefined)?.async,
  };
}

export const toNode = (n: SavedNode): Node => ({ ...n }) as Node;

export function fromNode(n: Node): SavedNode {
  const out: SavedNode = { id: n.id, type: n.type ?? 'block', position: { x: Math.round(n.position.x), y: Math.round(n.position.y) }, data: n.data as Record<string, unknown> };
  if (n.style) out.style = n.style as Record<string, number | string>;
  if (n.draggable === false) out.draggable = false;
  if (n.selectable === false) out.selectable = false;
  if (n.connectable === false) out.connectable = false;
  if (n.deletable === false) out.deletable = false;
  if (n.zIndex !== undefined) out.zIndex = n.zIndex;
  return out;
}

export function archDrawing(key: string, d: { blocks: ArchBlock[]; links: ArchLink[] }): Drawing {
  return {
    key,
    nodes: d.blocks.map((b) => ({ id: b.id, type: 'block', position: { x: b.x, y: b.y }, data: { kind: b.kind, title: b.title, sub: b.sub } satisfies BlockData })),
    edges: d.links.map((l) => ({ id: l.id, source: l.from, target: l.to, sourceHandle: l.sides?.[0] ?? 'r', targetHandle: l.sides?.[1] ?? 'l', label: l.label, async: l.async })),
  };
}

export const LANE_W = 214;
const STEP_H = 84;
const TOP = 64;

/** A flow as swimlanes: a tall lane per actor, steps going down, each joined to the next. */
export function flowDrawing(key: string, f: FlowDraft): Drawing {
  const laneX = (a: ActorId) => f.lanes.indexOf(a) * LANE_W;
  const height = TOP + f.steps.length * STEP_H + 24;
  const lanes: SavedNode[] = f.lanes.map((a) => ({
    id: `lane-${a}`,
    type: 'lane',
    position: { x: laneX(a), y: 0 },
    data: { actor: a } satisfies LaneData,
    style: { width: LANE_W - 14, height },
    draggable: false,
    selectable: false,
    connectable: false,
    deletable: false,
    zIndex: -1,
  }));
  const steps: SavedNode[] = f.steps.map(([actor, text], i) => ({
    id: `s${i + 1}`,
    type: 'step',
    position: { x: laneX(actor) + 8, y: TOP + i * STEP_H },
    data: { actor, text } satisfies StepData,
  }));
  const edges: SavedEdge[] = f.steps.slice(1).map((_, i) => ({ id: `e${i + 1}`, source: `s${i + 1}`, target: `s${i + 2}`, sourceHandle: 'b', targetHandle: 't' }));
  return { key, nodes: [...lanes, ...steps], edges };
}

/** A drawn flow back to words: its steps from top to bottom. */
export function flowSteps(d: Drawing): { actor: string; text: string }[] {
  return d.nodes
    .filter((n) => n.type === 'step')
    .sort((a, b) => a.position.y - b.position.y || a.position.x - b.position.x)
    .map((n) => {
      const data = n.data as StepData;
      return { actor: ACTORS[data.actor]?.label ?? data.actor, text: data.text };
    });
}
