import { describe, it, expect } from 'vitest';
import * as C from '../../src/core/index.js';
const fresh = () => C.presetPack();
const O = (p, n) => p.objects.find(o => o.name === n);
const ch = p => ({ id: 't', name: 'T', profileId: O(p, 'Техножрец').id, dolls: p.dolls.map(d => C.instDoll(d.id, d)) });
const mod = (target, op, value, extra = {}) => ({ target, op, value, scope: 'profile', stack: 'stack', priority: 0, ...extra });

describe('Expr (existing language, no eval)', () => {
  const ctx = { stats: { S: 7, T: 4 }, keywords: new Set(['пехота']), slots: { 'arm#1': true } };
  it('precedence, parentheses, comparisons, logic', () => {
    expect(C.evalExpr('2+3*4', ctx)).toBe(14);
    expect(C.evalExpr('(2+3)*4', ctx)).toBe(20);
    expect(C.evalExpr('S >= 7 and has("Пехота")', ctx)).toBe(1);
    expect(C.evalExpr('slot("arm#1") * 2 + 1', ctx)).toBe(3);
    expect(C.evalExpr('T = 4 or false', ctx)).toBe(1);
  });
  it('rejects unknown names/functions, tails, division by zero and huge input', () => {
    for (const s of ['alert(1)', 'S.foo', '1 2', '1/0', '1+'.repeat(1100)]) expect(() => C.evalExpr(s, ctx)).toThrow();
  });
  it('and/or require token boundaries', () => { expect(() => C.evalExpr('1 and2', ctx)).toThrow(); }); // and2 is unknown? actually unknown -> throw
});

describe('MOD layers, direction, stacking, caps, trace', () => {
  it('SET -> ADD -> MUL -> CLAMP', () => {
    const r = C.applyMods(4, [mod('stat:S','mul',2), mod('stat:S','add',1), mod('stat:S','set',8)], { min: 1, max: 20 }, {});
    expect(r.value).toBe(18);
    expect(r.trace.map(x=>x.op)).toContain('set');
  });
  it('improve/worsen respect lowerBetter', () => {
    expect(C.applyMods(3, [mod('stat:SV','improve',2)], { direction:'lowerBetter', min:2 }).value).toBe(2);
    expect(C.applyMods(3, [mod('stat:SV','worsen',2)], { direction:'lowerBetter', max:7 }).value).toBe(5);
  });
  it('SET conflict keeps higher priority and warns; equal priority keeps first', () => {
    const w=[]; const r=C.applyMods(4,[mod('stat:S','set',8,{priority:1,source:'A'}),mod('stat:S','set',9,{priority:2,source:'B'}),mod('stat:S','set',10,{priority:2,source:'C'})],{}, {},w);
    expect(r.value).toBe(9); expect(w.length).toBeGreaterThanOrEqual(1); expect(r.trace.find(x=>x.source==='C').rejected).toBe(true);
  });
  it('highest chooses beneficial direction, unique deduplicates', () => {
    expect(C.applyMods(3,[mod('stat:SV','add',2,{stack:'highest'}),mod('stat:SV','improve',1,{stack:'highest'})],{direction:'lowerBetter'},{}).value).toBe(2);
    expect(C.applyMods(4,[mod('stat:S','add',1,{stack:'unique',sourceId:'x'}),mod('stat:S','add',1,{stack:'unique',sourceId:'x'})],{},{}).value).toBe(5);
  });
  it('does not mutate input mods', () => { const m=[mod('stat:S','add',1)]; C.applyMods(4,m,{},{}); expect(m[0].rejected).toBeUndefined(); });
  it('roll +2 with cap ±1 traces clamp; worsen is negative', () => {
    const r=C.applyRolls([mod('roll:hit','add',2)],1,{}); expect(r.value).toBe(1); expect(r.trace.some(x=>x.op==='clamp')).toBe(true);
    expect(C.applyRolls([mod('roll:save','worsen',2)],1,{}).value).toBe(-1);
  });
});

describe('DOLL acceptance and invariants', () => {
  it('two-handed occupies both arms, second blocked with reason', () => {
    const p=fresh(), c=ch(p); expect(C.equip(p,c,0,'arm#1',O(p,'Двуручный молот')).ok).toBe(true);
    const v=C.canEquip(p,c,0,'arm#2',O(p,'Болтер')); expect(v.ok).toBe(false); expect(v.why).toMatch(/двуручным/);
  });
  it('excludeGroup blocks hood after helmet', () => {
    const p=fresh(), c=ch(p); C.equip(p,c,0,'head#1',O(p,'Шлем ауспекс'));
    c.dolls[0].slots.push(C.instSlot({id:'head#2',label:'H2',accepts:['armor'],excludeGroup:'head'}));
    expect(C.canEquip(p,c,0,'head#2',O(p,'Капюшон')).why).toMatch(/Группа/);
  });
  it('cyber arm grants slots, weapon label, implant applies, removal cleans subtree', () => {
    const p=fresh(), c=ch(p); C.equip(p,c,1,'arm#3',O(p,'Кибер-рука'));
    expect(C.equip(p,c,1,'arm#3.weapon#1',O(p,'Силовой меч')).ok).toBe(true);
    expect(C.equip(p,c,1,'arm#3.implant#1',O(p,'Миоусилитель')).ok).toBe(true);
    let r=C.computeCharacter(p,c); expect(r.stats.STR).toBe(10); expect(r.weapons[0].label).toMatch(/рука №3/);
    expect(C.unequip(c,1,'arm#3')).toBe(3); r=C.computeCharacter(p,c); expect(r.weapons).toHaveLength(0); expect(r.stats.STR).toBe(4); expect(r.equipment).toHaveLength(0);
  });
  it('capacity allows two pouches then rejects third; removing one keeps other', () => {
    const p=fresh(), c=ch(p), gear={id:'g',type:'item',itemKind:'gear',name:'Фляга',points:1}; p.objects.push(gear);
    expect(C.equip(p,c,0,'pouch#1',gear).ok).toBe(true); expect(C.equip(p,c,0,'pouch#1',gear).ok).toBe(true);
    expect(C.canEquip(p,c,0,'pouch#1',gear).why).toMatch(/заполнен/);
    const first=C.slotItems(C.findSlot(c.dolls[0],'pouch#1').node)[0];
    expect(C.unequip(c,0,'pouch#1',first.id)).toBe(1); expect(C.computeCharacter(p,c).equipment).toHaveLength(1);
  });
  it('depth limit and transitive grant cycle rejected', () => {
    const p=fresh(), c=ch(p); const a={id:'a',type:'item',name:'A',grantsSlots:[{kind:'x',accepts:['id:b']}]}; const b={id:'b',type:'item',name:'B',grantsSlots:[{kind:'y',accepts:['id:a']}]}; p.objects.push(a,b);
    expect(C.canEquip(p,c,0,'pouch#1',a).why).toMatch(/Цикл/);
    const deep={id:'d',type:'item',name:'D'}; p.objects.push(deep);
    c.dolls[0].slots.push(C.instSlot({id:'x#1',accepts:['item']})); const n=C.findSlot(c.dolls[0],'x#1').node; n.children=[C.instSlot({id:'y#1',accepts:['item']})]; n.children[0].children=[C.instSlot({id:'z#1',accepts:['item']})]; n.children[0].children[0].children=[C.instSlot({id:'w#1',accepts:['item']})];
    expect(C.canEquip(p,c,0,'x#1.y#1.z#1.w#1',deep).why).toMatch(/глубины/);
  });
  it('removing ghost removes original and both reservations', () => {
    const p=fresh(), c=ch(p); C.equip(p,c,0,'arm#1',O(p,'Двуручный молот'));
    const ghost=C.slotItems(C.findSlot(c.dolls[0],'arm#2').node)[0]; C.unequip(c,0,'arm#2',ghost.id);
    expect(C.slotItems(C.findSlot(c.dolls[0],'arm#1').node)).toHaveLength(0); expect(C.slotItems(C.findSlot(c.dolls[0],'arm#2').node)).toHaveLength(0);
  });
});

describe('KW / MOD integration', () => {
  it('helmet zone improves SV and trace links source', () => {
    const p=fresh(), c=ch(p); C.equip(p,c,0,'head#1',O(p,'Шлем ауспекс')); const r=C.computeCharacter(p,c);
    expect(r.stats.SV).toBe(2); expect(r.traces.SV.some(x=>x.source.includes('Шлем') && x.objId===O(p,'Шлем ауспекс').id)).toBe(true);
  });
  it('parametric penetration X improves only its weapon mode AP', () => {
    const p=fresh(), c=ch(p), w=C.clone(O(p,'Плазма-ган')); w.id='pl'; w.modes[1].keywords=[{name:'Пробитие',param:2}]; p.objects.push(w); C.equip(p,c,0,'arm#1',w);
    const r=C.computeCharacter(p,c); expect(r.weapons[0].modes[1].stats.AP.value).toBe(-5); expect(r.weapons[0].modes[0].stats.AP.value).toBe(-2);
  });
  it('weapon:self does not leak to other weapons or profile', () => {
    const p=fresh(), c=ch(p), w=C.clone(O(p,'Болтер')); w.id='b1'; w.mods=[mod('stat:S','add',3,{scope:'weapon:self'})]; p.objects.push(w); C.equip(p,c,0,'arm#1',w); C.equip(p,c,0,'arm#2',O(p,'Болтер'));
    const r=C.computeCharacter(p,c); expect(r.weapons.find(x=>x.path==='arm#1').modes[0].stats.S.value).toBe(7); expect(r.weapons.find(x=>x.path==='arm#2').modes[0].stats.S.value).toBe(4); expect(r.stats.S).toBe(4);
  });
  it('keyword can grant ability and ability modifiers apply once', () => {
    const p=fresh(), c=ch(p); const ab=O(p,'Благословение Омниссии'); p.keywords.push({id:'k',name:'Баф',params:[],text:'',grants:[{target:'ability:'+ab.id,op:'set',value:1}]});
    c.dolls=[]; const prof=O(p,'Техножрец'); prof.keywords.push({name:'Баф'}); const r=C.computeCharacter(p,c); expect(r.stats.STR).toBe(5);
  });
  it('autolink escapes HTML and does not link inside tags', () => {
    const html=C.linkKeywordText('<img onerror=alert(1)> [Пробитие (2)] Пробитие', fresh().keywords);
    expect(html).toContain('&lt;img'); expect(html).toContain('data-param="2"'); expect(html.match(/data-kw="Пробитие"/g).length).toBe(2);
  });
  it('backlinks find carriers by alias and mode', () => {
    const p=fresh(); const uses=C.keywordUses(p,p.keywords.find(k=>k.name==='Rapid Fire')); expect(uses.some(o=>o.name==='Болтер')).toBe(true);
  });
});

describe('DATA / BST / ROST / NFR', () => {
  it('v1 migrates losslessly to v2 and validates', () => {
    const old={schemaVersion:1,objects:[{id:'x',type:'weapon',name:'Старое',custom:42}],characters:[{id:'c',name:'C',dolls:[{dollId:'d',slots:[{id:'arm#1',item:{itemId:'x'},children:[]}]}]}]};
    const p=C.migrate(old); expect(p.schemaVersion).toBe(2); expect(p.objects[0].custom).toBe(42); expect(p.characters[0].dolls[0].slots[0].items).toHaveLength(1); expect(C.validatePack(p).ok).toBe(true); expect(old.schemaVersion).toBe(1);
  });
  it('rejects unsupported future version', () => { expect(()=>C.migrate({schemaVersion:99})).toThrow(); });
  it('roster sums points and warns on limit', () => {
    const p=fresh(); const prof=O(p,'Скитарий-рейнджер'); for(let i=0;i<3;i++){const c={id:'r'+i,name:'R'+i,profileId:prof.id,dolls:[]};p.characters.push(c);p.roster.charIds.push(c.id);} p.roster.limits.points=20;
    const r=C.rosterInfo(p); expect(r.total).toBeGreaterThanOrEqual(24); expect(r.issues.some(x=>/лимит очков/i.test(x))).toBe(true);
  });
  it('full recalculation with 200 extra objects is deterministic and <50ms', () => {
    const p=fresh(); const base=O(p,'Миоусилитель'); for(let i=0;i<200;i++){const o=C.clone(base);o.id='perf'+i;p.objects.push(o);} const c=p.characters[0];
    const a=C.computeCharacter(p,c); const t0=performance.now(); for(let i=0;i<10;i++) C.computeCharacter(p,c); const ms=(performance.now()-t0)/10;
    const b=C.computeCharacter(p,c); expect(a.stats).toEqual(b.stats); expect(a.points).toBe(b.points); expect(ms).toBeLessThan(50);
  });
});
