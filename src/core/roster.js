import { computeCharacter } from './compute.js';
export function rosterInfo(pack) {
  const chars = (pack.roster?.charIds || []).map(id => (pack.characters || []).find(c => c.id === id && !c.deleted)).filter(Boolean);
  const rows = chars.map(ch => ({ ch, calc: computeCharacter(pack, ch) }));
  const total = rows.reduce((s, r) => s + r.calc.points, 0);
  const issues = [], L = pack.roster?.limits || {};
  if (L.points && total > L.points) issues.push('Превышен лимит очков: ' + total + ' / ' + L.points);
  if (L.maxChars && chars.length > L.maxChars) issues.push('Слишком много персонажей: ' + chars.length + ' / ' + L.maxChars);
  const cnt = new Map();
  for (const c of chars) cnt.set(c.profileId, (cnt.get(c.profileId) || 0) + 1);
  for (const [pid, n] of cnt) if (L.maxDup && n > L.maxDup) issues.push('Дубликаты «' + (pack.objects.find(o => o.id === pid)?.name || pid) + '»: ' + n + ' / ' + L.maxDup);
  return { rows, total, issues };
}
