import { applyMods, applyRolls, round2 } from './mod.js';
import { findKeyword, paramObject, substMods, subX } from './keywords.js';
import { iterSlots, slotItems, pathLabel } from './dolls.js';
const now = () => globalThis.performance?.now?.() ?? Date.now();
const WEAPON_FIELDS = ['A', 'S', 'AP', 'D'];
const zoneKind = scope => scope.slice(5).split('.')[0].split('#')[0].toLowerCase();
function zoneMatches(path, scope) {
  if (!path || !scope?.startsWith('zone:')) return false;
  const z = scope.slice(5), kind = zoneKind(scope);
  const segs = path.toLowerCase().split('.');
  return path.toLowerCase() === z.toLowerCase() || path.toLowerCase().startsWith(z.toLowerCase() + '.') || segs.some(s => s.split('#')[0] === kind);
}
/** Deterministic full character recalculation. Context conditions see base stats,
 * collected keywords and occupied slot paths; stat formulas never feed back into
 * their own evaluation, which rules out modifier cycles by construction.
 */
export function computeCharacter(pack, ch) {
  const t0 = now();
  const warnings = [];
  const objects = new Map((pack.objects || []).filter(o => !o.deleted).map(o => [o.id, o]));
  const profile = objects.get(ch.profileId);
  if (!profile) warnings.push('Профиль персонажа не найден: ' + (ch.profileId || '—'));
  const base = {}, stats = {}, traces = {};
  for (const [k, d] of Object.entries(pack.statDefs || {})) { base[k] = profile?.stats?.[k] ?? d.min ?? 0; stats[k] = base[k]; }
  const keywords = [], kwSeen = new Set(), abilities = [], weapons = [], equipment = [], allMods = [];
  const slotFilled = {};
  const pushMods = (mods, source, sourceId, zonePath = '', priority = 0, modeName = '', objId = null) => {
    for (const m of mods || []) allMods.push({ ...m, source, sourceId: m.sourceId || sourceId, priority: m.priority ?? priority ?? 0, scope: m.scope || 'profile', zonePath, modeName, objId: objId || m.objId || null });
  };
  const addAbility = (ab, source, zonePath = '', granted = false, modeName = '') => {
    const key = ab.id + '@' + zonePath + '@' + modeName + '@' + source;
    if (abilities.some(a => a._key === key)) return;
    abilities.push({ ...ab, source, granted, zonePath, _key: key });
    pushMods(ab.mods, ab.name + (granted ? ' (от ' + source + ')' : ''), ab.id + '@' + zonePath + '@' + modeName, zonePath, ab.priority, modeName, ab.id);
  };
  const addKw = (name, param, source, zonePath = '', modeName = '') => {
    const def = findKeyword(pack, name);
    const canonical = def?.name || name;
    const params = paramObject(def, param);
    const displayParam = param && typeof param === 'object' ? Object.values(param).join(', ') : param;
    const key = canonical.toLowerCase() + '@' + zonePath + '@' + modeName + ':' + JSON.stringify(params);
    if (!kwSeen.has(key)) {
      kwSeen.add(key);
      keywords.push({ name: canonical, param: displayParam, params, source, zonePath, modeName, id: def?.id });
      if (def) {
        const grants = def.grants || [];
        const mods = grants.flatMap(g => g.mods || [g]);
        pushMods(substMods(mods, params), 'Кейворд ' + canonical + (displayParam != null && displayParam !== '' ? ' (' + displayParam + ')' : '') + ' @ ' + source, 'kw:' + (def.id || canonical) + '@' + zonePath + '@' + modeName, zonePath, 0, modeName, def.id);
        if (def.text) abilities.push({ id: def.id, name: canonical + (displayParam != null && displayParam !== '' ? ' (' + displayParam + ')' : ''), text: substParamsSafe(def.text, params), mods: [], source: 'Кейворд ' + canonical, granted: true, zonePath, _key: 'kwtext:' + key });
      }
    }
  };
  if (profile) {
    for (const k of profile.keywords || []) addKw(k.name, k.param ?? k.params, profile.name);
    for (const aid of profile.abilities || []) { const ab = objects.get(aid); if (ab?.type === 'ability') addAbility(ab, profile.name); else warnings.push('Абилка не найдена: ' + aid); }
    pushMods(profile.mods, profile.name, profile.id, '', profile.priority, '', profile.id);
  }
  const maxDepth = pack.rules?.maxDepth ?? 3;
  for (const d of ch.dolls || []) {
    const tpl = (pack.dolls || []).find(x => x.id === d.dollId && !x.deleted);
    const dollName = tpl?.name || d.dollId;
    for (const { node, path } of iterSlots(d)) {
      slotFilled[path] = slotItems(node).some(i => !i.ghost);
      const depth = path.split('.').length;
      if (depth > maxDepth + 1) { warnings.push('Превышен лимит глубины: ' + path); continue; }
      for (const it of slotItems(node)) {
        const obj = objects.get(it.itemId);
        if (!obj) { warnings.push('Потерян предмет в ' + path + ': ' + it.itemId); continue; }
        const label = obj.name + ' — ' + pathLabel(pack, path);
        equipment.push({ path, doll: dollName, obj, ghost: !!it.ghost, instanceId: it.id });
        if (it.ghost) continue;
        for (const k of obj.keywords || []) addKw(k.name, k.param ?? k.params, label, path);
        pushMods(obj.mods, label, obj.id + '@' + path + '@' + it.id, path, obj.priority, '', obj.id);
        for (const aid of obj.grantAbilities || []) { const ab = objects.get(aid); if (ab?.type === 'ability') addAbility(ab, label, path, true); else warnings.push('Абилка не найдена: ' + aid); }
        if (obj.type === 'weapon') {
          weapons.push({ obj, path, label, doll: dollName, instanceId: it.id });
          const modes = obj.modes?.length ? obj.modes : [obj];
          modes.forEach((md, mi) => { for (const k of md.keywords || []) addKw(k.name, k.param ?? k.params, label + ' · ' + (md.name || '—'), path, md.name || 'Режим ' + (mi + 1)); });
        }
      }
    }
  }
  // MOD-03 grant targets: ability:id and keyword:name. Queue is bounded and
  // de-duplicated by source/target/zone so recursive grants cannot loop forever.
  const grantSeen = new Set();
  for (let i = 0; i < allMods.length; i++) {
    if (i > 10000) { warnings.push('Слишком много цепочек выдачи кейвордов/абилок'); break; }
    const m = allMods[i];
    if (m.target?.startsWith('ability:')) {
      const id = m.target.slice(8), key = id + '@' + m.zonePath + '@' + m.modeName + '@' + m.sourceId;
      if (grantSeen.has(key)) continue; grantSeen.add(key);
      const ab = objects.get(id); if (ab?.type === 'ability') addAbility(ab, m.source, m.zonePath, true, m.modeName); else warnings.push('Абилка не найдена: ' + id);
    } else if (m.target?.startsWith('keyword:')) {
      const name = m.target.slice(8), key = name + '@' + m.zonePath + '@' + m.modeName + '@' + m.sourceId + ':' + m.value;
      if (grantSeen.has(key)) continue; grantSeen.add(key);
      addKw(name, m.value, m.source, m.zonePath, m.modeName);
    }
  }
  const kwSet = new Set(keywords.flatMap(k => [k.name.toLowerCase(), ...(findKeyword(pack, k.name)?.aliases || []).map(a => a.toLowerCase())]));
  const ctx = { stats: base, keywords: kwSet, slots: slotFilled };
  for (const k of Object.keys(pack.statDefs || {})) {
    const mods = allMods.filter(m => m.target === 'stat:' + k && m.scope !== 'weapon:self' && (m.scope === 'profile' || zoneMatches(m.zonePath, m.scope)));
    const r = applyMods(base[k], mods, pack.statDefs[k], ctx, warnings);
    stats[k] = r.value; traces[k] = r.trace;
  }
  const rolls = {};
  for (const rk of ['hit', 'wound', 'save']) {
    const mods = allMods.filter(m => m.target === 'roll:' + rk && m.scope !== 'weapon:self');
    rolls[rk] = applyRolls(mods, pack.rules?.rollCaps?.[rk] ?? 1, ctx, warnings);
  }
  const weaponRows = weapons.map(w => {
    const modes = w.obj.modes?.length ? w.obj.modes : [w.obj];
    return { ...w, modes: modes.map((mode, mi) => {
      const modeName = mode.name || 'Режим ' + (mi + 1), st = {};
      for (const f of WEAPON_FIELDS) {
        const mods = allMods.filter(m => m.target === 'stat:' + f && (!m.modeName || m.modeName === modeName) &&
          (m.scope === 'weapon:self' ? m.zonePath === w.path : zoneMatches(w.path, m.scope)));
        const def = { direction: f === 'AP' ? 'lowerBetter' : 'higherBetter', min: f === 'A' ? 1 : undefined };
        st[f] = applyMods(mode[f] ?? 0, mods, def, ctx, warnings);
      }
      return { name: modeName, range: mode.range ?? w.obj.range ?? '—', skill: mode.skill ?? w.obj.skill ?? '—', keywords: mode.keywords || w.obj.keywords || [], stats: st };
    }) };
  });
  let points = profile?.points || 0;
  for (const e of equipment) if (!e.ghost) points += e.obj.points || 0;
  return { stats, base, traces, rolls, keywords, abilities: abilities.map(({ _key, ...a }) => a), weapons: weaponRows, equipment, points: round2(points), warnings, ms: round2(now() - t0) };
}
function substParamsSafe(text, params) { return String(text || '').replace(/\b([A-Za-zА-Яа-яЁё])\b/g, (m,k) => params[k] != null ? String(params[k]) : m); }
