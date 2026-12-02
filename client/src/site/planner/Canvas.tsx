/**
 * The Planner's drawing board (React Flow): the architecture (blocks) and the workflows (steps in
 * swimlanes) are both drawn here.
 *
 *   drag a block to move it · drag from a dot to another block to connect · click to select, then
 *   edit it in the panel · Delete / Backspace removes · scroll or pinch to zoom
 *
 * It starts from `drawing` and reports every real change (moves, edits, links — not selection or
 * measuring) through `onChange`, which the page saves. Remount it (a new `key`) to start over.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Background,
  ConnectionMode,
  Controls,
  Handle,
  Panel,
  Position,
  ReactFlow,
  ReactFlowProvider,
  addEdge,
  useEdgesState,
  useNodesState,
  useReactFlow,
  type Connection,
  type Edge,
  type Node,
  type NodeProps,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { Plus, Trash2 } from 'lucide-react';
import { KINDS, kindOf, type KindId } from '@/content/planner/architecture';
import { ACTORS, type ActorId } from '@/content/planner/workflows';
import { LANE_W, fromEdge, fromNode, toEdge, toNode, type BlockData, type Drawing, type LaneData, type SavedEdge, type SavedNode, type StepData } from './state';

/* ---------------- the nodes ---------------- */

const SIDES = [
  { id: 't', pos: Position.Top },
  { id: 'r', pos: Position.Right },
  { id: 'b', pos: Position.Bottom },
  { id: 'l', pos: Position.Left },
];

/** Four dots, one per side; any can start or end a link (ConnectionMode.Loose). */
const Dots = () => (
  <>
    {SIDES.map((s) => (
      <Handle key={s.id} id={s.id} type="source" position={s.pos} className="pl-dot" />
    ))}
  </>
);

function BlockNode({ data, selected }: NodeProps<Node<BlockData>>) {
  const k = kindOf(data.kind);
  const Icon = k.icon;
  return (
    <div className="pl-block" data-tone={k.tone} data-selected={selected || undefined}>
      <Dots />
      <span className="pl-block-ico" aria-hidden>
        <Icon size={16} strokeWidth={2.2} />
      </span>
      <span className="pl-block-text">
        <strong>{data.title || k.label}</strong>
        {data.sub && <span>{data.sub}</span>}
      </span>
    </div>
  );
}

function StepNode({ data, selected }: NodeProps<Node<StepData>>) {
  const a = ACTORS[data.actor] ?? ACTORS.api;
  return (
    <div className="pl-step" data-tone={a.tone} data-selected={selected || undefined}>
      <Dots />
      {data.text}
    </div>
  );
}

function LaneNode({ data }: NodeProps<Node<LaneData>>) {
  const a = ACTORS[data.actor] ?? ACTORS.api;
  return (
    <div className="pl-lane" data-tone={a.tone}>
      <span className="pl-lane-h">{a.label}</span>
    </div>
  );
}

const NODE_TYPES = { block: BlockNode, step: StepNode, lane: LaneNode };

/* ---------------- the board ---------------- */

export interface CanvasProps {
  drawing: Drawing;
  mode: 'arch' | 'flow';
  label: string;
  onChange: (d: { nodes: SavedNode[]; edges: SavedEdge[] }) => void;
}

export function Canvas(props: CanvasProps) {
  return (
    <ReactFlowProvider>
      <Board {...props} />
    </ReactFlowProvider>
  );
}

const shape = (nodes: SavedNode[], edges: SavedEdge[]) => JSON.stringify([nodes, edges]);
const uid = (p: string) => `${p}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;

function Board({ drawing, mode, label, onChange }: CanvasProps) {
  const rf = useReactFlow();
  const wrap = useRef<HTMLDivElement>(null);
  const [nodes, setNodes, onNodesChange] = useNodesState<Node>(drawing.nodes.map(toNode));
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>(drawing.edges.map(toEdge));
  // what was last saved, in the saved shape: only a real difference is reported
  const last = useRef(shape(drawing.nodes.map(toNode).map(fromNode), drawing.edges.map(toEdge).map(fromEdge)));
  const report = useRef(onChange);
  report.current = onChange;

  useEffect(() => {
    const t = setTimeout(() => {
      const ns = nodes.map(fromNode);
      const es = edges.map(fromEdge);
      const s = shape(ns, es);
      if (s !== last.current) {
        last.current = s;
        report.current({ nodes: ns, edges: es });
      }
    }, 250);
    return () => clearTimeout(t);
  }, [nodes, edges]);

  const onConnect = useCallback(
    (c: Connection) =>
      setEdges((es) => addEdge(toEdge({ id: uid('link'), source: c.source, target: c.target, sourceHandle: c.sourceHandle, targetHandle: c.targetHandle, label: '' }), es)),
    [setEdges],
  );

  // Long left-to-right arrows bend just before their target (in the gap between columns) instead of
  // halfway, where the bend would land inside whatever block sits in the middle.
  const routed = edges.map((e) => {
    if (e.sourceHandle !== 'r' || e.targetHandle !== 'l') return e;
    const s = nodes.find((n) => n.id === e.source);
    const t = nodes.find((n) => n.id === e.target);
    if (!s || !t || s.type !== 'block' || t.type !== 'block') return e;
    const from = s.position.x + (s.measured?.width ?? 216);
    const run = t.position.x - from;
    if (run < 400) return e;
    return { ...e, pathOptions: { stepPosition: Math.min(0.95, (run - 52) / run) } };
  });

  const selectedNode = nodes.find((n) => n.selected && n.type !== 'lane');
  const selectedEdge = selectedNode ? undefined : edges.find((e) => e.selected);

  const patchNode = (id: string, patch: Partial<Node>, data?: Record<string, unknown>) =>
    setNodes((ns) => ns.map((n) => (n.id === id ? { ...n, ...patch, data: data ? { ...n.data, ...data } : n.data } : n)));
  const patchEdge = (id: string, patch: Partial<Edge>) => setEdges((es) => es.map((e) => (e.id === id ? { ...e, ...patch } : e)));
  const remove = () => {
    if (selectedNode) void rf.deleteElements({ nodes: [{ id: selectedNode.id }] });
    else if (selectedEdge) void rf.deleteElements({ edges: [{ id: selectedEdge.id }] });
  };

  /** The middle of what's on screen, in drawing coordinates. */
  const center = () => {
    const r = wrap.current?.getBoundingClientRect();
    return r ? rf.screenToFlowPosition({ x: r.left + r.width / 2, y: r.top + r.height / 2 }) : { x: 0, y: 0 };
  };

  const addBlock = (kind: KindId) => {
    const p = center();
    const id = uid('block');
    setNodes((ns) => [
      ...ns.map((n) => ({ ...n, selected: false })),
      { id, type: 'block', position: { x: Math.round(p.x - 100), y: Math.round(p.y - 28) }, data: { kind, title: KINDS[kind].label, sub: '' } satisfies BlockData, selected: true },
    ]);
  };

  const lanes = nodes.filter((n) => n.type === 'lane');
  const laneOf = (actor: ActorId) => lanes.find((l) => (l.data as LaneData).actor === actor);

  const addStep = (actor: ActorId) => {
    const steps = nodes.filter((n) => n.type === 'step');
    const lastStep = [...steps].sort((a, b) => b.position.y - a.position.y)[0];
    const y = lastStep ? lastStep.position.y + 84 : 64;
    const id = uid('step');
    setNodes((ns) => {
      const out: Node[] = ns.map((n) => ({ ...n, selected: false }));
      let lane: Node | undefined = out.find((n) => n.type === 'lane' && (n.data as LaneData).actor === actor);
      if (!lane) {
        const ls = out.filter((n) => n.type === 'lane');
        lane = {
          id: `lane-${actor}`,
          type: 'lane',
          position: { x: ls.length ? Math.max(...ls.map((l) => l.position.x)) + LANE_W : 0, y: 0 },
          data: { actor } satisfies LaneData,
          style: { width: LANE_W - 14, height: y + 108 },
          draggable: false,
          selectable: false,
          connectable: false,
          deletable: false,
          zIndex: -1,
        };
        out.push(lane);
      }
      out.push({ id, type: 'step', position: { x: lane.position.x + 8, y }, data: { actor, text: 'New step' } satisfies StepData, selected: true });
      // every lane grows to hold the new step
      return out.map((n) => (n.type === 'lane' ? { ...n, style: { ...n.style, height: Math.max(Number(n.style?.height ?? 0), y + 108) } } : n));
    });
    if (lastStep) setEdges((es) => addEdge(toEdge({ id: uid('link'), source: lastStep.id, target: id, sourceHandle: 'b', targetHandle: 't' }), es));
  };

  const moveToLane = (n: Node, actor: ActorId) => {
    const lane = laneOf(actor);
    patchNode(n.id, lane ? { position: { x: lane.position.x + 8, y: n.position.y } } : {}, { actor });
  };

  return (
    <div className="pl-board" role="group" aria-label={label}>
      <div className="pl-bar">
        {mode === 'arch' ? (
          <label className="pl-add">
            <Plus size={14} aria-hidden />
            <select
              value=""
              onChange={(e) => {
                if (e.target.value) addBlock(e.target.value as KindId);
              }}
              aria-label="Add a block"
            >
              <option value="">Add a block…</option>
              {(Object.keys(KINDS) as KindId[]).map((k) => (
                <option key={k} value={k}>
                  {KINDS[k].label} — {KINDS[k].help}
                </option>
              ))}
            </select>
          </label>
        ) : (
          <label className="pl-add">
            <Plus size={14} aria-hidden />
            <select
              value=""
              onChange={(e) => {
                if (e.target.value) addStep(e.target.value as ActorId);
              }}
              aria-label="Add a step"
            >
              <option value="">Add a step…</option>
              {(Object.keys(ACTORS) as ActorId[]).map((a) => (
                <option key={a} value={a}>
                  {ACTORS[a].label}
                </option>
              ))}
            </select>
          </label>
        )}
        <span className="pl-help">Drag to move · drag from a dot to connect · click to edit · Delete removes</span>
      </div>
      <div className="pl-canvas" ref={wrap}>
        <ReactFlow
          nodes={nodes}
          edges={routed}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          nodeTypes={NODE_TYPES}
          connectionMode={ConnectionMode.Loose}
          defaultEdgeOptions={{ type: 'smoothstep' }}
          fitView
          fitViewOptions={{ padding: '10%', maxZoom: 1 }} /* a bare number would mean pixels (React Flow 13) */
          minZoom={0.25}
          maxZoom={1.8}
          snapToGrid
          snapGrid={[4, 4]}
        >
          <Background gap={20} size={1.2} />
          <Controls showInteractive={false} />

          {(selectedNode || selectedEdge) && (
            <Panel position="top-right" className="pl-inspect" aria-label="Edit the selected item">
              {selectedNode?.type === 'block' && <BlockFields n={selectedNode} patch={(d) => patchNode(selectedNode.id, {}, d)} />}
              {selectedNode?.type === 'step' && (
                <>
                  <label>
                    What happens
                    <textarea rows={3} value={(selectedNode.data as StepData).text} onChange={(e) => patchNode(selectedNode.id, {}, { text: e.target.value })} />
                  </label>
                  <label>
                    Who does it
                    <select value={(selectedNode.data as StepData).actor} onChange={(e) => moveToLane(selectedNode, e.target.value as ActorId)}>
                      {lanes.map((l) => {
                        const a = (l.data as LaneData).actor;
                        return (
                          <option key={a} value={a}>
                            {ACTORS[a].label}
                          </option>
                        );
                      })}
                    </select>
                  </label>
                </>
              )}
              {selectedEdge && (
                <>
                  <label>
                    Label
                    <input value={typeof selectedEdge.label === 'string' ? selectedEdge.label : ''} onChange={(e) => patchEdge(selectedEdge.id, { label: e.target.value || undefined })} placeholder="what travels along it" />
                  </label>
                  <label className="pl-check">
                    <input
                      type="checkbox"
                      checked={!!(selectedEdge.data as { async?: boolean } | undefined)?.async}
                      onChange={(e) => {
                        const t = toEdge({ ...fromEdge(selectedEdge), async: e.target.checked });
                        patchEdge(selectedEdge.id, { animated: t.animated, className: t.className, data: t.data });
                      }}
                    />
                    Comes back later (a webhook, an event)
                  </label>
                </>
              )}
              <button className="btn btn--sm pl-remove" onClick={remove}>
                <Trash2 size={13} /> Delete
              </button>
            </Panel>
          )}

        </ReactFlow>
      </div>
    </div>
  );
}

function BlockFields({ n, patch }: { n: Node; patch: (d: Partial<BlockData>) => void }) {
  const d = n.data as BlockData;
  return (
    <>
      <label>
        Name
        <input value={d.title} onChange={(e) => patch({ title: e.target.value })} />
      </label>
      <label>
        Detail
        <input value={d.sub} onChange={(e) => patch({ sub: e.target.value })} placeholder="e.g. Express on Render" />
      </label>
      <label>
        Kind
        <select value={d.kind} onChange={(e) => patch({ kind: e.target.value as KindId })}>
          {(Object.keys(KINDS) as KindId[]).map((k) => (
            <option key={k} value={k}>
              {KINDS[k].label}
            </option>
          ))}
        </select>
      </label>
    </>
  );
}

/** Keeps a remounted canvas from flashing the old drawing: a small hook for the page. */
export function useCanvasKey(parts: (string | number | undefined)[]) {
  const [n, setN] = useState(0);
  return { key: [...parts, n].join('|'), bump: () => setN((x) => x + 1) };
}
