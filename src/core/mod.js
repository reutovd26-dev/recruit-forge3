import { evalExpr } from './expr.js';
export const round2 = v => Math.round((v + Number.EPSILON) * 100) / 100;
export const LAYER = { set: 1, add: 2, improve: 2, worsen: 2, mul: 3 };
const OPS = new Set(Object.keys(LAYER));
const cloneMod = m => ({ ...m });
/** Pure layered calculation. Never mutates supplied modifiers.
 * Layers: base -> SET -> ADD/improve/worsen -> MUL -> field clamp.
 * SET conflicts resolve by priority; equal priority keeps the first source and warns.
 * highest selects the most beneficial contribution for the field direction.
 */
export function applyMods(base, mods, def = {}, ctx = {}, warnings = []) {
  const dir = def.direction === 'lowerBetter' ? -1 : 1;
  const trace = [{ source: 'База', op: 'base', value: base, delta: 0 }];
  const entries = (mods || []).map((m, index) => ({ ...cloneMod(m), index, delta: 0 }));
  for (const m of entries) {
    if (!OPS.has(m.op)) { m.rejected = true; m.reason = 'Неизвестная операция: ' + m.op; continue; }
    try {
      if (m.cond && !evalExpr(m.cond, ctx)) { m.rejected = true; m.reason = 'Условие ложно: ' + m.cond; continue; }
      m.resolved = evalExpr(m.value, ctx);
    } catch (e) { m.rejected = true; m.reason = e.message; }
  }
  // Policies are evaluated after conditions, so a disabled source does not block a valid one.
  const unique = new Set(), highest = new Map();
  for (const m of entries) {
    if (m.rejected) continue;
    const key = m.stackKey || ((m.sourceId || m.source || '') + '|' + m.target + '|' + (m.scope || 'profile'));
    if (m.stack === 'unique') {
      if (unique.has(key)) { m.rejected = true; m.reason = 'unique: уже применён'; continue; }
      unique.add(key);
    }
    if (m.stack === 'highest') {
      const benefit = contribution(m, base, dir);
      const prev = highest.get(key);
      if (prev && benefit <= prev.benefit) { m.rejected = true; m.reason = 'highest: есть более сильный или равный'; continue; }
      if (prev) { prev.mod.rejected = true; prev.mod.reason = 'highest: заменён более сильным'; }
      highest.set(key, { mod: m, benefit });
    }
  }
  const usable = entries.filter(m => !m.rejected).sort((a,b) => LAYER[a.op] - LAYER[b.op] || (b.priority || 0) - (a.priority || 0) || a.index - b.index);
  let value = base, setDone = null;
  for (const m of usable) {
    const before = value, v = m.resolved;
    if (m.op === 'set') {
      if (setDone) {
        m.rejected = true; m.reason = 'Конфликт SET: оставлен источник «' + setDone.source + '» с приоритетом ' + (setDone.priority || 0);
        warnings.push('Конфликт SET на «' + m.target + '»: ' + m.source);
        continue;
      }
      setDone = m; value = v;
    } else if (m.op === 'add') value += v;
    else if (m.op === 'improve') value += dir * Math.abs(v);
    else if (m.op === 'worsen') value -= dir * Math.abs(v);
    else if (m.op === 'mul') value *= v;
    m.delta = round2(value - before); m.result = round2(value);
  }
  if (def.min != null && value < def.min) {
    trace.push({ source: 'Кап поля', op: 'clamp', delta: round2(def.min - value), reason: 'min ' + def.min, result: def.min }); value = def.min;
  }
  if (def.max != null && value > def.max) {
    trace.push({ source: 'Кап поля', op: 'clamp', delta: round2(def.max - value), reason: 'max ' + def.max, result: def.max }); value = def.max;
  }
  // Chronological trace: rejected entries remain visible with their rejection reason.
  for (const m of entries) { const { index, resolved, ...rest } = m; trace.push(rest); }
  return { value: round2(value), trace };
}
function contribution(m, base, dir) {
  const v = m.resolved;
  if (m.op === 'set') return (v - base) * dir;
  if (m.op === 'improve') return Math.abs(v);
  if (m.op === 'worsen') return -Math.abs(v);
  if (m.op === 'mul') return (base * v - base) * dir;
  return v * dir;
}
/** Roll modifiers use the same operations/layers and a symmetric rules cap. */
export function applyRolls(mods, cap, ctx, warnings = []) {
  const limit = Math.abs(Number(cap) || 0);
  return applyMods(0, mods, { direction: 'higherBetter', min: -limit, max: limit }, ctx, warnings);
}
