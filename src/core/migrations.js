import { normalizeDolls } from './dolls.js';
export const SCHEMA_VERSION = 2;
const arr = v => Array.isArray(v) ? v : [];
/** Non-destructive migration. Unknown fields are preserved. v1 -> v2 adds
 * schemas[], multi-item slot arrays and per-entity soft-delete flags.
 * @returns {object} migrated pack (input is not mutated)
 */
export function migrate(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new Error('Не JSON-пак');
  const pack = JSON.parse(JSON.stringify(input));
  const from = Number(pack.schemaVersion || 1);
  if (!Number.isInteger(from) || from < 1 || from > SCHEMA_VERSION) throw new Error('Неподдерживаемая schemaVersion: ' + pack.schemaVersion);
  pack.schemaVersion = SCHEMA_VERSION;
  pack.statDefs ||= {};
  pack.rules = { rollCaps: { hit: 1, wound: 1, save: 1 }, maxDepth: 3, ...pack.rules };
  pack.rules.rollCaps = { hit: 1, wound: 1, save: 1, ...pack.rules.rollCaps };
  pack.rules.maxDepth = Math.max(1, Number(pack.rules.maxDepth) || 3);
  for (const k of ['keywords', 'objects', 'dolls', 'characters', 'schemas', 'savedViews']) pack[k] = arr(pack[k]);
  pack.roster = { charIds: [], limits: { points: 1000, maxChars: 10, maxDup: 3 }, ...pack.roster };
  pack.roster.charIds = arr(pack.roster.charIds);
  pack.roster.limits = { points: 1000, maxChars: 10, maxDup: 3, ...pack.roster.limits };
  for (const o of pack.objects) { o.mods = arr(o.mods); o.keywords = arr(o.keywords); o.deleted = !!o.deleted; }
  for (const list of [pack.keywords, pack.dolls, pack.characters]) for (const x of list) x.deleted = !!x.deleted;
  for (const d of pack.dolls) d.zones = arr(d.zones);
  for (const ch of pack.characters) { ch.dolls = arr(ch.dolls); normalizeDolls(ch); ch.sheet ||= { order: ['stats', 'rolls', 'weapons', 'abilities', 'equipment', 'keywords'], hidden: [] }; }
  pack.migrations = arr(pack.migrations);
  if (from < 2) pack.migrations.push({ from, to: 2, at: 'v2', note: 'schemas, slot.items, soft-delete' });
  return pack;
}
