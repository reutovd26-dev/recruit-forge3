export function findKeyword(pack, name) {
  const n = String(name || '').trim().toLowerCase();
  return (pack.keywords || []).find(k => !k.deleted && (k.name.toLowerCase() === n || (k.aliases || []).some(a => a.toLowerCase() === n)));
}
export function paramObject(def, param) {
  if (param && typeof param === 'object') return param;
  const keys = def?.params || [];
  if (Array.isArray(param)) return Object.fromEntries(keys.map((k, i) => [k, param[i]]));
  if (param == null || param === '') return {};
  const s = String(param);
  if (keys.length > 1 && s.includes(',')) { const parts = s.split(',').map(x => x.trim()); return Object.fromEntries(keys.map((k, i) => [k, parts[i]])); }
  return { [keys[0] || 'X']: s };
}
export function substParams(value, params) {
  if (typeof value !== 'string') return value;
  return value.replace(/\b([A-Za-zА-Яа-яЁё])\b/g, (m, k) => params[k] != null ? String(params[k]) : m);
}
export function subX(text, p) { return substParams(text, { X: p }); }
export function substMods(mods, p) { const params = typeof p === 'object' ? p : { X: p }; return (mods || []).map(m => ({ ...m, value: substParams(m.value, params), cond: substParams(m.cond, params) })); }
/** Escape first, then link only plain-text segments. Never rewrite HTML/tags. */
export function linkKeywordText(text, keywords, esc = defaultEsc) {
  const defs = (keywords || []).filter(k => !k.deleted);
  const names = defs.flatMap(d => [d.name, ...(d.aliases || [])]).filter(n => n.length >= 3).sort((a,b) => b.length - a.length);
  const explicit = /\[([^\[\]()]+?)(?:\s*\(([^()]+)\))?\]/g;
  const auto = names.length ? new RegExp('(?<![\\w«])(' + names.map(escapeRe).join('|') + ')(?![\\w»])', 'gi') : null;
  const raw = String(text || '');
  let out = '', last = 0;
  const link = (name, param, label) => { const d = findKeyword({ keywords: defs }, name); return `<button class="kw" data-kw="${esc(d?.name || name)}" data-param="${esc(param ?? '')}">${esc(label)}</button>`; };
  for (const m of raw.matchAll(explicit)) {
    out += autoLink(raw.slice(last, m.index));
    out += link(m[1].trim(), m[2]?.trim() || '', m[0].slice(1, -1));
    last = m.index + m[0].length;
  }
  out += autoLink(raw.slice(last));
  return out;
  function autoLink(s) {
    if (!auto) return esc(s);
    let res = '', pos = 0;
    for (const m of s.matchAll(auto)) { res += esc(s.slice(pos, m.index)) + link(m[0], '', m[0]); pos = m.index + m[0].length; }
    return res + esc(s.slice(pos));
  }
}
export function keywordUses(pack, def) {
  const names = new Set([def.name, ...(def.aliases || [])].map(x => x.toLowerCase()));
  const hit = k => names.has(String(k.name || '').toLowerCase());
  return (pack.objects || []).filter(o => !o.deleted && ((o.keywords || []).some(hit) || (o.modes || []).some(m => (m.keywords || []).some(hit)) || String(o.text || '').toLowerCase().includes(def.name.toLowerCase())));
}
const escapeRe = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const defaultEsc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]));
