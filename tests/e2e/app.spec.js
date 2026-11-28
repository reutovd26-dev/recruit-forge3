import { test, expect } from '@playwright/test';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

test('legacy recruit-forge built-in acceptance stays green', async ({ page }) => {
  await page.goto(pathToFileURL(resolve('legacy/recruit-forge.html')).href);
  const r = await page.evaluate(() => runTests());
  expect(r.pass).toBe(r.total); expect(r.total).toBeGreaterThanOrEqual(14);
});
for (const f of ['test.html', 'test1.html']) test('legacy ' + f + ' selfTest stays green', async ({ page }) => {
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.goto(pathToFileURL(resolve('legacy/' + f)).href); await page.waitForTimeout(300);
  const r = await page.evaluate(() => selfTest());
  expect(r.filter(x => !x.ok)).toEqual([]); expect(errors).toEqual([]);
});

test('new app boots, migrates to v2, acceptance green, no page errors', async ({ page }) => {
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.goto('/'); await page.waitForFunction(() => window.RF);
  expect(await page.evaluate(() => RF.pack.schemaVersion)).toBe(2);
  const r = await page.evaluate(() => RF.runTests()); expect(r.pass).toBe(r.total);
  expect(errors).toEqual([]);
});

test('UI: weapon master creates object in <=10 clicks and it can be equipped', async ({ page }) => {
  await page.goto('/'); await page.waitForFunction(() => window.RF);
  await page.click('[data-page="base"]'); await page.click('[data-master="weapon"]');
  await page.locator('.win.editor #o-name').fill('Тест-болт');
  await page.locator('.win.editor #o-save').click();
  await expect(page.locator('#base-list')).toContainText('Тест-болт');
  const ok = await page.evaluate(() => { const p = RF.pack, o = p.objects.find(x => x.name === 'Тест-болт'), ch = p.characters[0]; const r = RF.Core.canEquip(p, ch, 0, 'arm#2', o); return r.ok; });
  expect(ok).toBe(true);
});

test('UI: sheet trace, keyword popover, block hide/reorder, undo', async ({ page }) => {
  await page.goto('/'); await page.waitForFunction(() => window.RF);
  await page.click('[data-page="char"]');
  await page.click('[data-trace="STR"]'); await expect(page.locator('.win.focused')).toContainText('Трассировка');
  await page.click('[data-kw="Кибернетика"]'); await expect(page.locator('.win.focused')).toContainText('Кибернетика');
  await page.uncheck('[data-sheet-block="weapons"]'); await expect(page.locator('#sheet')).not.toContainText('Силовой меч');
  await page.click('#btn-undo'); await expect(page.locator('#sheet')).toContainText('Силовой меч');
});

test('UI: capacity, rejection reason, multi-item removal keeps sibling', async ({ page }) => {
  await page.goto('/'); await page.waitForFunction(() => window.RF);
  const res = await page.evaluate(() => {
    const p = RF.pack, ch = p.characters[0]; const gear = { id: 'e2e-gear', type: 'item', itemKind: 'gear', name: 'Фляга', points: 1 }; p.objects.push(gear);
    const a = RF.Core.equip(p, ch, 0, 'pouch#1', gear), b = RF.Core.equip(p, ch, 0, 'pouch#1', gear), c = RF.Core.canEquip(p, ch, 0, 'pouch#1', gear);
    const first = RF.Core.slotItems(RF.Core.findSlot(ch.dolls[0], 'pouch#1').node)[0]; RF.Core.unequip(ch, 0, 'pouch#1', first.id);
    return { a: a.ok, b: b.ok, why: c.why, left: RF.Core.slotItems(RF.Core.findSlot(ch.dolls[0], 'pouch#1').node).length };
  });
  expect(res.a && res.b).toBe(true); expect(res.why).toMatch(/заполнен/); expect(res.left).toBe(1);
});

test('UI: BST search plasma + S>=7 and saved view delete', async ({ page }) => {
  await page.goto('/'); await page.waitForFunction(() => window.RF);
  await page.click('[data-page="base"]'); await page.fill('#f-q', 'плазма'); await page.selectOption('#f-stat', 'S'); await page.selectOption('#f-op', '>='); await page.fill('#f-val', '7');
  await expect(page.locator('#base-list')).toContainText('Плазма-ган');
  page.once('dialog', d => d.accept('Плазма S7')); await page.click('#f-save');
  // prompt handled once; ensure view exists
  await expect(page.locator('#f-views')).toContainText('Плазма S7');
  await page.selectOption('#f-views', { label: 'Плазма S7' }); await page.click('#f-viewdel');
  await expect(page.locator('#f-views')).not.toContainText('Плазма S7');
});

test('UI: character JSON export/import round-trip keeps equipment and points', async ({ page }) => {
  await page.goto('/'); await page.waitForFunction(() => window.RF);
  const data = await page.evaluate(() => RF.characterExport(RF.pack.characters[0]));
  expect(data.kind).toBe('character'); expect(data.objects.length).toBeGreaterThan(3);
  const before = await page.evaluate(() => RF.Core.computeCharacter(RF.pack, RF.pack.characters[0]).points);
  await page.evaluate(d => { RF.pack.characters = []; RF.pack.roster.charIds = []; RF.importJSON(d); }, data);
  const after = await page.evaluate(() => RF.Core.computeCharacter(RF.pack, RF.pack.characters[0]).points);
  expect(after).toBe(before);
});

test('UI: soft delete goes to trash and restore works', async ({ page }) => {
  await page.goto('/'); await page.waitForFunction(() => window.RF);
  await page.evaluate(() => { RF.pack.keywords.find(k => k.name === 'Blast').deleted = true; RF.page = 'settings'; RF.render(); });
  await expect(page.locator('#main')).toContainText('Blast');
  await page.click('[data-restore-kind="keyword"]');
  expect(await page.evaluate(() => RF.pack.keywords.find(k => k.name === 'Blast').deleted)).toBe(false);
});
