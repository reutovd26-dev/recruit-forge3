import Ajv from 'ajv';
/** Permissive pack schema: validates known containers, preserves extensions. */
export const packSchema = {
  $id: 'https://recruit-forge.local/schemas/pack-v2.json',
  type: 'object', required: ['schemaVersion', 'statDefs', 'rules', 'keywords', 'schemas', 'dolls', 'objects'],
  properties: {
    schemaVersion: { type: 'integer', minimum: 1, maximum: 2 },
    statDefs: { type: 'object', additionalProperties: { type: 'object', properties: { direction: { enum: ['higherBetter', 'lowerBetter'] }, min: { type: 'number' }, max: { type: 'number' } } } },
    rules: { type: 'object', required: ['rollCaps', 'maxDepth'], properties: { maxDepth: { type: 'integer', minimum: 1 }, rollCaps: { type: 'object', properties: { hit: { type: 'number' }, wound: { type: 'number' }, save: { type: 'number' } } } } },
    keywords: { type: 'array', items: { type: 'object', required: ['id', 'name'], properties: { id: { type: 'string' }, name: { type: 'string' }, aliases: { type: 'array', items: { type: 'string' } }, params: { type: 'array', items: { type: 'string' } }, grants: { type: 'array' } } } },
    schemas: { type: 'array' }, dolls: { type: 'array', items: { type: 'object', required: ['id', 'name', 'zones'] } },
    objects: { type: 'array', items: { type: 'object', required: ['id', 'type', 'name'], properties: { id: { type: 'string' }, type: { enum: ['profile', 'weapon', 'ability', 'item'] }, name: { type: 'string' }, mods: { type: 'array' }, keywords: { type: 'array' } } } },
    characters: { type: 'array' }, roster: { type: 'object' }
  }, additionalProperties: true
};
const ajv = new Ajv({ allErrors: true, strict: false });
const validate = ajv.compile(packSchema);
export function validatePack(pack) { const ok = validate(pack); return { ok: !!ok, errors: ok ? [] : validate.errors.map(e => `${e.instancePath || '/'} ${e.message}`) }; }
