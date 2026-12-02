/**
 * The Planner's folder tree (step 4): the project's folders and files, each with a note on what
 * belongs there. Rename, add, delete, fold. Changes go to `onChange`; the page saves them.
 */
import { useState, type CSSProperties } from 'react';
import { ChevronRight, File, FilePlus, Folder, FolderOpen, FolderPlus, Pencil, Trash2 } from 'lucide-react';
import type { TreeNode } from '@/content/planner/folders';

/** A copy of the tree with `fn` applied to the node with this id. */
function edit(root: TreeNode, id: string, fn: (n: TreeNode) => TreeNode | null): TreeNode {
  const walk = (n: TreeNode): TreeNode | null => {
    if (n.id === id) return fn(n);
    if (!n.children) return n;
    return { ...n, children: n.children.map(walk).filter((c): c is TreeNode => !!c) };
  };
  return walk(root) ?? root;
}

// folders are shown as "name/", so a trailing slash is expected — drop it rather than turn it into "-"
const cleanName = (s: string) => s.trim().replace(/[\\/]+$/, '').replace(/[\\/:*?"<>|]+/g, '-');

interface Ctx {
  closed: Set<string>;
  toggle: (id: string) => void;
  renaming: string | null;
  setRenaming: (id: string | null) => void;
  add: (parent: TreeNode, dir: boolean) => void;
  rename: (n: TreeNode, name: string) => void;
  remove: (n: TreeNode) => void;
}

export function FolderTree({ tree, onChange }: { tree: TreeNode; onChange: (t: TreeNode) => void }) {
  const [closed, setClosed] = useState<Set<string>>(new Set());
  const [renaming, setRenaming] = useState<string | null>(null);

  const toggle = (id: string) =>
    setClosed((s) => {
      const next = new Set(s);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const add = (parent: TreeNode, dir: boolean) => {
    const base = dir ? 'new-folder' : 'new-file.js';
    let name = base;
    let i = 2;
    while (parent.children?.some((c) => c.name === name)) name = dir ? `${base}-${i++}` : base.replace('.js', `-${i++}.js`);
    const node: TreeNode = { id: `${parent.id}/${name}-${Date.now().toString(36)}`, name, dir, ...(dir ? { children: [] } : {}) };
    onChange(edit(tree, parent.id, (p) => ({ ...p, children: [...(p.children ?? []), node] })));
    setClosed((s) => {
      const next = new Set(s);
      next.delete(parent.id);
      return next;
    });
    setRenaming(node.id);
  };

  const rename = (n: TreeNode, name: string) => {
    const clean = cleanName(name);
    setRenaming(null);
    if (clean && clean !== n.name) onChange(edit(tree, n.id, (x) => ({ ...x, name: clean })));
  };

  return (
    <ul className="pl-tree" aria-label="Folder structure">
      <Row n={tree} depth={0} ctx={{ closed, toggle, renaming, setRenaming, add, rename, remove: (n) => onChange(edit(tree, n.id, () => null)) }} />
    </ul>
  );
}

function Row({ n, depth, ctx }: { n: TreeNode; depth: number; ctx: Ctx }) {
  const { closed, toggle, renaming, setRenaming, add, rename, remove } = ctx;
  const open = n.dir && !closed.has(n.id);
  const Icon = n.dir ? (open ? FolderOpen : Folder) : File;
  return (
    <li className="pl-tree-li">
      <div className="pl-tree-row" style={{ '--depth': depth } as CSSProperties} data-dir={n.dir || undefined}>
        {n.dir ? (
          <button className="pl-tree-fold" onClick={() => toggle(n.id)} aria-expanded={open} aria-label={`${open ? 'Fold' : 'Unfold'} ${n.name}`}>
            <ChevronRight size={13} data-open={open || undefined} />
          </button>
        ) : (
          <span className="pl-tree-fold" />
        )}
        <Icon size={15} className="pl-tree-ico" aria-hidden />
        {renaming === n.id ? (
          <input
            className="pl-tree-input"
            defaultValue={n.name}
            autoFocus
            aria-label={`New name for ${n.name}`}
            onFocus={(e) => e.target.select()}
            onBlur={(e) => rename(n, e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') rename(n, e.currentTarget.value);
              if (e.key === 'Escape') setRenaming(null);
            }}
          />
        ) : (
          <span className="pl-tree-name" onDoubleClick={() => depth > 0 && setRenaming(n.id)}>
            {n.name}
            {n.dir ? '/' : ''}
          </span>
        )}
        {n.note && <span className="pl-tree-note">{n.note}</span>}
        <span className="pl-tree-acts">
          {n.dir && (
            <>
              <button onClick={() => add(n, false)} title={`Add a file in ${n.name}`} aria-label={`Add a file in ${n.name}`}>
                <FilePlus size={13} />
              </button>
              <button onClick={() => add(n, true)} title={`Add a folder in ${n.name}`} aria-label={`Add a folder in ${n.name}`}>
                <FolderPlus size={13} />
              </button>
            </>
          )}
          <button onClick={() => setRenaming(n.id)} title="Rename" aria-label={`Rename ${n.name}`}>
            <Pencil size={13} />
          </button>
          {depth > 0 && (
            <button onClick={() => remove(n)} title="Delete" aria-label={`Delete ${n.name}`}>
              <Trash2 size={13} />
            </button>
          )}
        </span>
      </div>
      {open && n.children && n.children.length > 0 && (
        <ul>
          {n.children.map((c) => (
            <Row key={c.id} n={c} depth={depth + 1} ctx={ctx} />
          ))}
        </ul>
      )}
    </li>
  );
}
