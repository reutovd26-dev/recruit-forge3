/** Recursive inventory dolls. Slots keep `items[]`; `item` mirrors the first
 * item for legacy consumers. Every equipped instance has a stable id, and
 * generated child slots carry `ownerId` so removal never orphaned content.
 */
export const clone = o => JSON.parse(JSON.stringify(o));
let seq = 0;
export const uid = () => (globalThis.crypto?.randomUUID?.() || ('id-' + Date.now().toString(36) + '-' + (++seq).toString(36)));
export function itemKind(o) { return o.type === 'weapon' ? 'weapon' : (o.itemKind || 'gear'); }
export function instSlot(z, ownerId = null) {
  return { id: z.id, label: z.label || z.id, accepts: [...(z.accepts || [])], capacity: Math.max(1, z.capacity ?? 1), excludeGroup: z.excludeGroup || '', item: null, items: [], children: (z.children || []).map(c => instSlot(c, ownerId)), ownerId, _def: z.id };
}
export function instDoll(dollId, tpl) { return { dollId, slots: (tpl.zones || []).map(z => instSlot(z)) }; }
export function slotItems(node) {
  if (!node) return [];
  if (Array.isArray(node.items)) return node.items;
  return node.item ? [node.item] : [];
}
export function syncSlot(node) {
  node.items = slotItems(node).filter(Boolean);
  node.item = node.items[0] || null;
  return node;
}
export function findSlot(d, path) {
  const segs = String(path || '').split('.');
  let node = d?.slots?.find(s => s.id === segs[0]) || null, parent = null;
  for (let i = 1; i < segs.length && node; i++) { parent = node; node = (node.children || []).find(s => s.id === segs[i]) || null; }
  return { node, parent };
}
export function* iterSlots(d) {
  const walk = function* (n, path) { yield { node: n, path }; for (const c of n.children || []) yield* walk(c, path + '.' + c.id); };
  for (const s of d?.slots || []) yield* walk(s, s.id);
}
export function* iterItems(d) {
  for (const { node, path } of iterSlots(d)) for (const it of slotItems(node)) if (!it.ghost) yield { node, path, item: it };
}
export function countItems(node) {
  let n = slotItems(node).filter(i => !i.ghost).length;
  for (const c of node?.children || []) n += countItems(c);
  return n;
}
export function pathLabel(pack, path) {
  const names = { arm: 'рука', leg: 'нога', head: 'голова', torso: 'торс', pouch: 'подсумок', implant: 'имплант', weapon: 'оружие', gear: 'снаряжение' };
  return String(path || '').split('.').map(seg => { const m = /^([\wа-яё]+)#(\d+)$/i.exec(seg); return m ? (names[m[1].toLowerCase()] || m[1]) + ' №' + m[2] : seg; }).join(' → ');
}
function acceptsObject(node, obj, pack) {
  const acc = node.accepts || [];
  if (!acc.length) return true;
  const kinds = [itemKind(obj), obj.type, obj.schema].filter(Boolean);
  return acc.some(a => kinds.includes(a) || a === 'id:' + obj.id || a === 'schema:' + obj.schema ||
    (a.startsWith('kw:') && (obj.keywords || []).some(k => k.name.toLowerCase() === a.slice(3).toLowerCase())));
}
/** Detect explicit self/id cycles. Kind-based recursion (implant in implant)
 * is allowed by the preset and bounded by maxDepth, per legacy acceptance.
 */
export function hasGrantCycle(pack, obj, seen = new Set()) {
  if (seen.has(obj.id)) return true;
  seen.add(obj.id);
  for (const g of obj.grantsSlots || []) {
    const acc = g.accepts || [];
    if (acc.includes('self') || acc.includes('id:' + obj.id)) return true;
    for (const a of acc) {
      if (!a.startsWith('id:')) continue;
      const other = (pack.objects || []).find(o => o.id === a.slice(3) && !o.deleted);
      if (other && (other.grantsSlots || []).length && hasGrantCycle(pack, other, new Set(seen))) return true;
    }
  }
  return false;
}
export function canEquip(pack, ch, dollIdx, slotPath, obj) {
  const d = ch?.dolls?.[dollIdx];
  if (!d) return { ok: false, why: 'Кукла не найдена' };
  if (!obj || obj.deleted) return { ok: false, why: 'Предмет не найден или удалён' };
  const { node, parent } = findSlot(d, slotPath);
  if (!node) return { ok: false, why: 'Слот не найден' };
  const items = slotItems(node);
  const ghost = items.find(i => i.ghost);
  if (ghost) return { ok: false, why: 'Слот занят двуручным оружием (' + ghost.ghost + ')' };
  if (items.length >= (node.capacity ?? 1)) return { ok: false, why: 'Слот заполнен: ' + items.length + ' / ' + (node.capacity ?? 1) };
  if (!acceptsObject(node, obj, pack)) return { ok: false, why: 'Слот принимает: ' + (node.accepts || []).join(', ') + '; предмет: ' + itemKind(obj) };
  const groups = new Set([node.excludeGroup, obj.excludeGroup].filter(Boolean));
  if (groups.size) {
    for (const e of iterItems(d)) {
      const eo = pack.objects.find(o => o.id === e.item.itemId && !o.deleted);
      if (eo && e.path !== slotPath && [eo.excludeGroup, e.node.excludeGroup].some(g => g && groups.has(g)))
        return { ok: false, why: 'Группа «' + [...groups].join(', ') + '» уже занята: ' + eo.name };
    }
  }
  const depth = slotPath.split('.').length;
  if (depth > (pack.rules?.maxDepth ?? 3)) return { ok: false, why: 'Лимит глубины ' + (pack.rules?.maxDepth ?? 3) };
  if (hasGrantCycle(pack, obj)) return { ok: false, why: 'Цикл: предмет породил бы слоты, принимающие сам себя' };
  if (obj.twoHanded) {
    const sib = (parent ? parent.children : d.slots).filter(s => /^arm#\d+$/i.test(s.id) && s !== node);
    const free = sib.find(s => slotItems(s).length < (s.capacity ?? 1) && !slotItems(s).some(i => i.ghost));
    if (!sib.length || !free) return { ok: false, why: 'Двуручное: нужна вторая свободная рука' };
  }
  return { ok: true };
}
export function equip(pack, ch, dollIdx, slotPath, obj) {
  const v = canEquip(pack, ch, dollIdx, slotPath, obj);
  if (!v.ok) return v;
  const d = ch.dolls[dollIdx];
  const { node, parent } = findSlot(d, slotPath);
  const instance = { id: uid(), itemId: obj.id };
  node.items = [...slotItems(node), instance]; syncSlot(node);
  const kindCount = {};
  for (const { node: n } of iterSlots(d)) for (const c of n.children || []) { const k = c.id.split('#')[0]; kindCount[k] = Math.max(kindCount[k] || 0, Number(c.id.split('#')[1]) || 0); }
  const children = (obj.grantsSlots || []).map(g => { const k = g.kind || 'slot'; kindCount[k] = (kindCount[k] || 0) + 1; return instSlot({ ...g, id: k + '#' + kindCount[k] }, instance.id); });
  node.children = [...(node.children || []), ...children];
  if (obj.twoHanded) {
    const sib = (parent ? parent.children : d.slots).filter(s => /^arm#\d+$/i.test(s.id) && s !== node);
    const free = sib.find(s => slotItems(s).length < (s.capacity ?? 1) && !slotItems(s).some(i => i.ghost));
    free.items = [...slotItems(free), { id: uid(), itemId: obj.id, ghost: slotPath, ghostOwner: instance.id }]; syncSlot(free);
  }
  return { ok: true, instanceId: instance.id };
}
/** Remove one instance (or all instances when instanceId is omitted).
 * Removing a ghost removes its original. Generated subtrees are removed with it.
 * @returns {number} removed real items, including nested content.
 */
export function unequip(ch, dollIdx, slotPath, instanceId = null) {
  const d = ch?.dolls?.[dollIdx]; if (!d) return 0;
  const { node } = findSlot(d, slotPath); if (!node) return 0;
  let items = slotItems(node);
  let targets = instanceId ? items.filter(i => i.id === instanceId || i.itemId === instanceId) : items;
  if (!targets.length) return 0;
  const ghost = targets.find(i => i.ghost);
  if (ghost) return unequip(ch, dollIdx, ghost.ghost, ghost.ghostOwner || null);
  const targetIds = new Set(targets.map(i => i.id || i.itemId));
  let removed = 0;
  const removeChildren = (n) => {
    const keep = [];
    for (const c of n.children || []) {
      if (!c.ownerId || targetIds.has(c.ownerId)) { removed += countItems(c); removeChildren(c); }
      else keep.push(c);
    }
    n.children = keep;
  };
  removeChildren(node);
  removed += targets.filter(i => !i.ghost).length;
  node.items = items.filter(i => !targetIds.has(i.id || i.itemId)); syncSlot(node);
  // Remove ghost reservations pointing at removed originals anywhere in this doll.
  for (const { node: n } of iterSlots(d)) {
    const before = slotItems(n);
    const after = before.filter(i => !(i.ghost === slotPath && (!i.ghostOwner || targetIds.has(i.ghostOwner))));
    if (after.length !== before.length) { n.items = after; syncSlot(n); }
  }
  return removed;
}
export function normalizeDolls(ch) {
  for (const d of ch?.dolls || []) for (const { node } of iterSlots(d)) {
    const items = slotItems(node).map(i => ({ ...i, id: i.id || uid() }));
    node.items = items; syncSlot(node);
    for (const c of node.children || []) if (!c.ownerId && items[0]) c.ownerId = items[0].id;
  }
  return ch;
}
