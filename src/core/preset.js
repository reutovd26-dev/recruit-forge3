import { uid, instDoll, equip } from './dolls.js';
import { migrate } from './migrations.js';
/** Editable 40k-mod preset. */
export function presetPack() {
  const statDefs = {
    M:  { label: 'Движение', direction: 'higherBetter', min: 0, max: 24 },
    T:  { label: 'Стойкость', direction: 'higherBetter', min: 1, max: 12 },
    SV: { label: 'Броня', direction: 'lowerBetter', min: 2, max: 7 },
    W:  { label: 'Раны', direction: 'higherBetter', min: 1, max: 30 },
    Ld: { label: 'Лидерство', direction: 'lowerBetter', min: 4, max: 10 },
    OC: { label: 'Контроль', direction: 'higherBetter', min: 0, max: 20 },
    WS: { label: 'Ближ. бой', direction: 'lowerBetter', min: 2, max: 6 },
    BS: { label: 'Стрельба', direction: 'lowerBetter', min: 2, max: 6 },
    INV:{ label: 'Инвул.', direction: 'lowerBetter', min: 2, max: 7 },
    S:  { label: 'Сила', direction: 'higherBetter', min: 1, max: 20 },
    STR:{ label: 'Сила (мод)', direction: 'higherBetter', min: 1, max: 20 },
  };
  const kw = (name, aliases, params, text, grants) => ({ id: uid(), name, aliases, params, text, grants: grants || [] });
  const keywords = [
    kw('Feel No Pain', ['FNP', 'Не чувствовать боль'], ['X'], 'Каждый раз, когда модель теряет рану, бросьте D6: при результате X+ рана игнорируется.', []),
    kw('Sustained Hits', ['Sustained', 'Продолжительные попадания'], ['X'], 'Критическое попадание даёт X дополнительных попаданий.', []),
    kw('Lethal Hits', ['Смертельные попадания'], [], 'Критическое попадание автоматически ранит цель.', []),
    kw('Devastating Wounds', ['Разрушительные раны'], [], 'Критическая рана наносит смертельные раны, минуя броски брони.', []),
    kw('Twin-linked', ['Спаренное'], [], 'Перебрасывайте броски раны этим оружием.', []),
    kw('Rapid Fire', ['Шквальный огонь'], ['X'], 'Дополнительные X атак на половине дистанции.', []),
    kw('Blast', ['Взрывное'], [], '+1 атака за каждые 5 моделей в целевом отряде.', []),
    kw('Torrent', ['Поток'], [], 'Оружие попадает автоматически.', []),
    kw('Hazardous', ['Опасное'], [], 'После стрельбы бросьте D6 за каждое такое оружие: на 1 носитель уничтожается.', []),
    kw('Anti-X', ['Anti', 'Против'], ['X', 'Y'], 'Критическая рана против целей с кейвордом X при броске Y+.', []),
    kw('Пробитие', ['Penetration'], ['X'], 'Улучшите пробитие (AP) этого оружия на X.', [{ target: 'stat:AP', op: 'improve', value: 'X', scope: 'weapon:self', stack: 'stack' }]),
    kw('Пехота', ['Infantry'], [], 'Модель — пехота.', []),
    kw('Механикус', ['Adeptus Mechanicus'], [], 'Модель принадлежит Механикус.', []),
    kw('Кибернетика', ['Cybernetica'], [], 'Кибернетический компонент; принимается имплант-слотами.', []),
  ];
  const mkMod = (target, op, value, scope, cond) => ({ target, op, value, scope: scope || 'profile', cond: cond || '', stack: 'stack', priority: 0 });
  const obj = (type, name, extra) => Object.assign({ id: uid(), type, name, folder: '', keywords: [], mods: [], points: 0, text: '', deleted: false }, extra);
  const objects = [];
  // профили
  const pTech = obj('profile', 'Техножрец', { folder: 'Механикус', points: 65, stats: { M: 6, T: 4, SV: 3, W: 4, Ld: 7, OC: 1, WS: 4, BS: 3, INV: 5, S: 4, STR: 4 }, keywords: [{ name: 'Пехота' }, { name: 'Механикус' }], text: 'Служитель Омниссии. Носитель [Кибернетика] и священных имплантов.' });
  const pSkit = obj('profile', 'Скитарий-рейнджер', { folder: 'Механикус', points: 8, stats: { M: 6, T: 3, SV: 4, W: 1, Ld: 7, OC: 2, WS: 4, BS: 3, INV: 6, S: 3, STR: 3 }, keywords: [{ name: 'Пехота' }] });
  const pMarine = obj('profile', 'Десантник', { folder: 'Адептус Астартес', points: 18, stats: { M: 6, T: 4, SV: 3, W: 2, Ld: 6, OC: 1, WS: 3, BS: 3, INV: 6, S: 4, STR: 4 }, keywords: [{ name: 'Пехота' }] });
  objects.push(pTech, pSkit, pMarine);
  // оружие
  const wBolt = obj('weapon', 'Болтер', { points: 0, range: 24, skill: '3+', modes: [{ name: 'Стандарт', A: 2, S: 4, AP: 0, D: 1, range: 24, skill: '3+', keywords: [{ name: 'Rapid Fire', param: 1 }] }] });
  const wPlasma = obj('weapon', 'Плазма-ган', { points: 10, range: 24, skill: '3+', modes: [
    { name: 'Стандарт', A: 1, S: 7, AP: -2, D: 1, range: 24, skill: '3+', keywords: [{ name: 'Rapid Fire', param: 1 }] },
    { name: 'Перегрев', A: 1, S: 8, AP: -3, D: 2, range: 24, skill: '3+', keywords: [{ name: 'Hazardous' }, { name: 'Пробитие', param: 1 }] } ] });
  const wSword = obj('weapon', 'Силовой меч', { points: 5, range: 'ББ', skill: '3+', modes: [{ name: 'Стандарт', A: 3, S: 5, AP: -2, D: 1, skill: '3+', keywords: [] }] });
  const wHammer = obj('weapon', 'Двуручный молот', { points: 15, twoHanded: true, range: 'ББ', skill: '4+', modes: [{ name: 'Стандарт', A: 2, S: 8, AP: -1, D: 3, skill: '4+', keywords: [{ name: 'Devastating Wounds' }] }] });
  objects.push(wBolt, wPlasma, wSword, wHammer);
  // абилки
  const aStr = obj('ability', 'Благословение Омниссии', { text: '+1 к Силе носителя.', mods: [mkMod('stat:STR', 'add', 1)], tags: ['любая'] });
  const aHit = obj('ability', 'Наводчик', { text: '+2 к броску попадания (кап применяется).', mods: [mkMod('roll:hit', 'add', 2)] });
  objects.push(aStr, aHit);
  // предметы
  const iHelmet = obj('item', 'Шлем ауспекс', { itemKind: 'armor', points: 5, excludeGroup: 'head', text: '+2 к Броне (SV), только зона головы.', mods: [mkMod('stat:SV', 'add', 2, 'zone:head')] });
  // Броня: SV меньше=лучше; «+2 Броня» = improve на 2
  iHelmet.mods = [mkMod('stat:SV', 'improve', 2, 'zone:head')];
  const iHood = obj('item', 'Капюшон', { itemKind: 'armor', points: 2, excludeGroup: 'head', text: 'Альтернатива шлему (та же группа «head»).', mods: [mkMod('stat:SV', 'improve', 1, 'zone:head')] });
  const iArm = obj('item', 'Кибер-рука', { itemKind: 'implant', points: 20, keywords: [{ name: 'Кибернетика' }], text: 'SET Сила (мод) = 8. Порождает слот оружия и имплант-слоты этой руки.', mods: [mkMod('stat:STR', 'set', 8)], grantAbilities: [aStr.id],
    grantsSlots: [ { kind: 'weapon', label: 'Оружие руки', accepts: ['weapon'], capacity: 1 }, { kind: 'implant', label: 'Имплант руки', accepts: ['implant'], capacity: 1 } ] });
  const iImplant = obj('item', 'Миоусилитель', { itemKind: 'implant', points: 8, keywords: [{ name: 'Кибернетика' }], text: '+1 Сила (мод), только в имплант-слот руки.', mods: [mkMod('stat:STR', 'add', 1, 'zone:arm')] });
  const iArmor = obj('item', 'Карапакс', { itemKind: 'armor', points: 4, text: 'Улучшает броню на 1.', mods: [mkMod('stat:SV', 'improve', 1)] });
  objects.push(iHelmet, iHood, iArm, iImplant, iArmor);
  // куклы (DOLL-02)
  const dolls = [
    { id: 'doll-humanoid', name: 'Гуманоид', zones: [
      { id: 'head#1', label: 'Голова', accepts: ['armor'], capacity: 1, excludeGroup: 'head' },
      { id: 'torso#1', label: 'Торс', accepts: ['armor'], capacity: 1 },
      { id: 'arm#1', label: 'Рука 1', accepts: ['weapon', 'implant'], capacity: 1 },
      { id: 'arm#2', label: 'Рука 2', accepts: ['weapon', 'implant'], capacity: 1 },
      { id: 'leg#1', label: 'Ноги', accepts: ['armor', 'implant'], capacity: 1 },
      { id: 'pouch#1', label: 'Подсумки', accepts: ['gear'], capacity: 2 } ] },
    { id: 'doll-cyber', name: 'Кибернетика', zones: [
      { id: 'arm#3', label: 'Рука 3 (доп.)', accepts: ['implant'], capacity: 1 },
      { id: 'implant#1', label: 'Корпусный имплант', accepts: ['implant'], capacity: 1 },
      { id: 'implant#2', label: 'Нейроимплант', accepts: ['implant'], capacity: 1 } ] },
    { id: 'doll-gear', name: 'Снаряжение', zones: [
      { id: 'gear#1', label: 'Подвес', accepts: ['gear'], capacity: 2 },
      { id: 'gear#2', label: 'Рюкзак', accepts: ['gear', 'weapon'], capacity: 1 } ] },
  ];
  // демо-персонаж: техножрец с кибер-рукой №3
  const ch = { id: uid(), name: 'Магос Каль-7', profileId: pTech.id, dolls: dolls.map(d => instDoll(d.id, d)) };
  equip({ rules: { maxDepth: 3 } }, ch, 0, 'head#1', iHelmet);
  equip({ rules: { maxDepth: 3 } }, ch, 0, 'arm#1', wBolt);
  equip({ rules: { maxDepth: 3 } }, ch, 0, 'torso#1', iArmor);
  equip({ rules: { maxDepth: 3 } }, ch, 1, 'arm#3', iArm);
  equip({ rules: { maxDepth: 3 } }, ch, 1, 'arm#3.weapon#1', wSword);
  equip({ rules: { maxDepth: 3 } }, ch, 1, 'arm#3.implant#1', iImplant);
  return migrate({ schemaVersion: 1, name: '40k-mod', statDefs, rules: { rollCaps: { hit: 1, wound: 1, save: 1 }, maxDepth: 3 }, keywords, objects, dolls, characters: [ch], roster: { charIds: [ch.id], limits: { points: 200, maxChars: 5, maxDup: 3 } }, savedViews: [] });
}
