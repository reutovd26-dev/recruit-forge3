# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: app.spec.js >> UI: sheet trace, keyword popover, block hide/reorder, undo
- Location: tests/e2e/app.spec.js:35:1

# Error details

```
Error: expect(locator).toContainText(expected) failed

Locator: locator('.win')
Expected substring: "Кибернетика"
Error: strict mode violation: locator('.win') resolved to 2 elements:
    1) <div class="win" data-key="trace:Почему STR = 10">…</div> aka getByText('Трассировка: Почему STR = 10 – ▢ ✕ База base 4 0 Кибер-рука — рука №3 set 8 +4')
    2) <div class="win focused" data-key="kw:кибернетика">…</div> aka getByText('Кейворд: Кибернетика – ▢ ✕ Кибернетика Алиасы: Cybernetica')

Call log:
  - Expect "toContainText" locator('.win') with timeout 5000ms
  - waiting for locator('.win')

```

# Page snapshot

```yaml
- generic [ref=e1]:
  - banner [ref=e2]:
    - generic [ref=e3]: RECRUITFORGE 40k-mod
    - navigation [ref=e4]:
      - button "База" [ref=e5] [cursor=pointer]
      - button "Кейворды" [ref=e6] [cursor=pointer]
      - button "Персонаж" [ref=e7] [cursor=pointer]
      - button "Куклы" [ref=e8] [cursor=pointer]
      - button "Ростер" [ref=e9] [cursor=pointer]
      - button "Пак" [ref=e10] [cursor=pointer]
    - button "🔍 Поиск" [ref=e11] [cursor=pointer]
    - button "↶" [ref=e12] [cursor=pointer]
    - button "↷" [ref=e13] [cursor=pointer]
    - button "Экспорт" [ref=e14] [cursor=pointer]
    - button "Импорт" [ref=e15] [cursor=pointer]
  - main [ref=e16]:
    - generic [ref=e17]:
      - heading "Персонаж" [level=2] [ref=e18]
      - combobox [ref=e19]:
        - option "Магос Каль-7" [selected]
      - textbox [ref=e20]: Магос Каль-7
      - combobox [ref=e21]:
        - option "Техножрец" [selected]
        - option "Скитарий-рейнджер"
        - option "Десантник"
      - button "+ Новый" [ref=e22] [cursor=pointer]
      - button "✕ Удалить" [ref=e23] [cursor=pointer]
      - button "JSON" [ref=e24] [cursor=pointer]
      - button "PNG" [ref=e25] [cursor=pointer]
    - generic [ref=e26]:
      - generic [ref=e27]:
        - heading "Куклы-инвентари" [level=3] [ref=e28]
        - generic [ref=e29]:
          - button "Гуманоид" [ref=e30] [cursor=pointer]
          - button "Кибернетика" [ref=e31] [cursor=pointer]
          - button "Снаряжение" [ref=e32] [cursor=pointer]
          - combobox [ref=e33]:
            - option "+ кукла…" [selected]
        - generic [ref=e34]:
          - generic [ref=e35]:
            - generic [ref=e36]: Голова head#1 · 1/1
            - generic [ref=e37]:
              - generic [ref=e38] [cursor=pointer]: Шлем ауспекс
              - generic [ref=e39]: 5 очк.
              - button "✕" [ref=e40] [cursor=pointer]
          - generic [ref=e41]:
            - generic [ref=e42]: Торс torso#1 · 1/1
            - generic [ref=e43]:
              - generic [ref=e44] [cursor=pointer]: Карапакс
              - generic [ref=e45]: 4 очк.
              - button "✕" [ref=e46] [cursor=pointer]
          - generic [ref=e47]:
            - generic [ref=e48]: Рука 1 arm#1 · 1/1
            - generic [ref=e49]:
              - generic [ref=e50] [cursor=pointer]: Болтер
              - generic [ref=e51]: 0 очк.
              - button "✕" [ref=e52] [cursor=pointer]
          - generic [ref=e53]:
            - generic [ref=e54]: Рука 2 arm#2 · 0/1
            - generic [ref=e55]: "пусто · принимает: weapon, implant"
          - generic [ref=e56]:
            - generic [ref=e57]: Ноги leg#1 · 0/1
            - generic [ref=e58]: "пусто · принимает: armor, implant"
          - generic [ref=e59]:
            - generic [ref=e60]: Подсумки pouch#1 · 0/2
            - generic [ref=e61]: "пусто · принимает: gear"
      - generic [ref=e62]:
        - heading "Палитра предметов" [level=3] [ref=e63]
        - generic [ref=e64]: Перетащите в слот или кликните предмет, затем слот.
        - textbox "Фильтр…" [ref=e65]
        - generic [ref=e66]:
          - generic [ref=e67]:
            - generic [ref=e68]: ОР
            - generic [ref=e69]: Болтер
            - generic [ref=e70]: "0"
          - generic [ref=e71]:
            - generic [ref=e72]: ОР
            - generic [ref=e73]: Плазма-ган
            - generic [ref=e74]: "10"
          - generic [ref=e75]:
            - generic [ref=e76]: ОР
            - generic [ref=e77]: Силовой меч
            - generic [ref=e78]: "5"
          - generic [ref=e79]:
            - generic [ref=e80]: ОР
            - generic [ref=e81]: Двуручный молот
            - generic [ref=e82]: "15"
          - generic [ref=e83]:
            - generic [ref=e84]: ПР
            - generic [ref=e85]: Шлем ауспекс
            - generic [ref=e86]: "5"
          - generic [ref=e87]:
            - generic [ref=e88]: ПР
            - generic [ref=e89]: Капюшон
            - generic [ref=e90]: "2"
          - generic [ref=e91]:
            - generic [ref=e92]: ПР
            - generic [ref=e93]: Кибер-рука
            - generic [ref=e94]: "20"
          - generic [ref=e95]:
            - generic [ref=e96]: ПР
            - generic [ref=e97]: Миоусилитель
            - generic [ref=e98]: "8"
          - generic [ref=e99]:
            - generic [ref=e100]: ПР
            - generic [ref=e101]: Карапакс
            - generic [ref=e102]: "4"
      - generic [ref=e103]:
        - generic [ref=e104]:
          - heading "Магос Каль-7" [level=3] [ref=e105]
          - generic [ref=e106]: Техножрец
          - generic [ref=e107]: 107 очк.
          - generic [ref=e108]: пересчёт 0.3 мс
        - generic [ref=e109]:
          - generic [ref=e110]: "Блоки листа:"
          - generic [ref=e111] [cursor=pointer]:
            - checkbox "Статы" [checked] [ref=e112]
            - text: Статы
          - button "↑" [ref=e113] [cursor=pointer]
          - button "↓" [ref=e114] [cursor=pointer]
          - generic [ref=e115] [cursor=pointer]:
            - checkbox "Броски" [checked] [ref=e116]
            - text: Броски
          - button "↑" [ref=e117] [cursor=pointer]
          - button "↓" [ref=e118] [cursor=pointer]
          - generic [ref=e119] [cursor=pointer]:
            - checkbox "Оружие" [checked] [ref=e120]
            - text: Оружие
          - button "↑" [ref=e121] [cursor=pointer]
          - button "↓" [ref=e122] [cursor=pointer]
          - generic [ref=e123] [cursor=pointer]:
            - checkbox "Абилки" [checked] [ref=e124]
            - text: Абилки
          - button "↑" [ref=e125] [cursor=pointer]
          - button "↓" [ref=e126] [cursor=pointer]
          - generic [ref=e127] [cursor=pointer]:
            - checkbox "Экипировка" [checked] [ref=e128]
            - text: Экипировка
          - button "↑" [ref=e129] [cursor=pointer]
          - button "↓" [ref=e130] [cursor=pointer]
          - generic [ref=e131] [cursor=pointer]:
            - checkbox "Кейворды" [checked] [ref=e132]
            - text: Кейворды
          - button "↑" [ref=e133] [cursor=pointer]
          - button "↓" [ref=e134] [cursor=pointer]
        - generic [ref=e135]:
          - generic "Клик — почему 6" [ref=e136] [cursor=pointer]:
            - generic [ref=e137]: M
            - generic [ref=e138]: "6"
          - generic "Клик — почему 4" [ref=e139] [cursor=pointer]:
            - generic [ref=e140]: T
            - generic [ref=e141]: "4"
          - generic "Клик — почему 2" [ref=e142] [cursor=pointer]:
            - generic [ref=e143]: SV
            - generic [ref=e144]: 2+
            - generic [ref=e145]: "-1"
          - generic "Клик — почему 4" [ref=e146] [cursor=pointer]:
            - generic [ref=e147]: W
            - generic [ref=e148]: "4"
          - generic "Клик — почему 7" [ref=e149] [cursor=pointer]:
            - generic [ref=e150]: Ld
            - generic [ref=e151]: "7"
          - generic "Клик — почему 1" [ref=e152] [cursor=pointer]:
            - generic [ref=e153]: OC
            - generic [ref=e154]: "1"
          - generic "Клик — почему 4" [ref=e155] [cursor=pointer]:
            - generic [ref=e156]: WS
            - generic [ref=e157]: 4+
          - generic "Клик — почему 3" [ref=e158] [cursor=pointer]:
            - generic [ref=e159]: BS
            - generic [ref=e160]: 3+
          - generic "Клик — почему 5" [ref=e161] [cursor=pointer]:
            - generic [ref=e162]: INV
            - generic [ref=e163]: 5+
          - generic "Клик — почему 4" [ref=e164] [cursor=pointer]:
            - generic [ref=e165]: S
            - generic [ref=e166]: "4"
          - generic "Клик — почему 10" [ref=e167] [cursor=pointer]:
            - generic [ref=e168]: STR
            - generic [ref=e169]: "10"
            - generic [ref=e170]: "+6"
        - heading "Оружие" [level=3] [ref=e171]
        - table [ref=e172]:
          - rowgroup [ref=e173]:
            - row [ref=e174]:
              - columnheader "Оружие / режим" [ref=e175]
              - columnheader "Дальн." [ref=e176]
              - columnheader "BS/WS" [ref=e177]
              - columnheader "A" [ref=e178]
              - columnheader "S" [ref=e179]
              - columnheader "AP" [ref=e180]
              - columnheader "D" [ref=e181]
              - columnheader "Кейворды" [ref=e182]
            - row [ref=e183]:
              - cell "Болтер рука №1" [ref=e184]:
                - button "Болтер" [ref=e185] [cursor=pointer]
                - generic [ref=e186]: рука №1
              - cell "24" [ref=e187]
              - cell "3+" [ref=e188]
              - cell [ref=e189]:
                - button "2" [ref=e190] [cursor=pointer]
              - cell [ref=e191]:
                - button "4" [ref=e192] [cursor=pointer]
              - cell [ref=e193]:
                - button "0" [ref=e194] [cursor=pointer]
              - cell [ref=e195]:
                - button "1" [ref=e196] [cursor=pointer]
              - cell [ref=e197]:
                - button "Rapid Fire (1)" [ref=e198] [cursor=pointer]
            - row [ref=e199]:
              - cell "Силовой меч рука №3 → оружие №1" [ref=e200]:
                - button "Силовой меч" [ref=e201] [cursor=pointer]
                - generic [ref=e202]: рука №3 → оружие №1
              - cell "ББ" [ref=e203]
              - cell "3+" [ref=e204]
              - cell [ref=e205]:
                - button "3" [ref=e206] [cursor=pointer]
              - cell [ref=e207]:
                - button "5" [ref=e208] [cursor=pointer]
              - cell [ref=e209]:
                - button "-2" [ref=e210] [cursor=pointer]
              - cell [ref=e211]:
                - button "1" [ref=e212] [cursor=pointer]
              - cell [ref=e213]
        - heading "Абилки и правила" [level=3] [ref=e214]
        - generic [ref=e215]:
          - text: Пехота (Кейворд Пехота)
          - generic [ref=e216]:
            - text: Модель —
            - button "пехота" [ref=e217] [cursor=pointer]
            - text: .
        - generic [ref=e218]:
          - text: Механикус (Кейворд Механикус)
          - generic [ref=e219]:
            - text: Модель принадлежит
            - button "Механикус" [ref=e220] [cursor=pointer]
            - text: .
        - generic [ref=e221]:
          - text: Rapid Fire (1) (Кейворд Rapid Fire)
          - generic [ref=e222]: Дополнительные 1 атак на половине дистанции.
        - generic [ref=e223]:
          - text: Кибернетика (Кейворд Кибернетика)
          - generic [ref=e224]: Кибернетический компонент; принимается имплант-слотами.
        - generic [ref=e225]:
          - text: Благословение Омниссии (Кибер-рука — рука №3)
          - generic [ref=e226]: +1 к Силе носителя.
        - generic [ref=e227]:
          - text: Кибернетика (Кейворд Кибернетика)
          - generic [ref=e228]: Кибернетический компонент; принимается имплант-слотами.
        - heading "Экипировка" [level=3] [ref=e229]
        - table [ref=e230]:
          - rowgroup [ref=e231]:
            - row [ref=e232]:
              - columnheader "Предмет" [ref=e233]
              - columnheader "Кукла" [ref=e234]
              - columnheader "Слот" [ref=e235]
              - columnheader "Очки" [ref=e236]
            - row [ref=e237]:
              - cell [ref=e238]:
                - button "Шлем ауспекс" [ref=e239] [cursor=pointer]
              - cell "Гуманоид" [ref=e240]
              - cell "голова №1" [ref=e241]
              - cell "5" [ref=e242]
            - row [ref=e243]:
              - cell [ref=e244]:
                - button "Карапакс" [ref=e245] [cursor=pointer]
              - cell "Гуманоид" [ref=e246]
              - cell "торс №1" [ref=e247]
              - cell "4" [ref=e248]
            - row [ref=e249]:
              - cell [ref=e250]:
                - button "Болтер" [ref=e251] [cursor=pointer]
              - cell "Гуманоид" [ref=e252]
              - cell "рука №1" [ref=e253]
              - cell "0" [ref=e254]
            - row [ref=e255]:
              - cell [ref=e256]:
                - button "Кибер-рука" [ref=e257] [cursor=pointer]
              - cell "Кибернетика" [ref=e258]
              - cell "рука №3" [ref=e259]
              - cell "20" [ref=e260]
            - row [ref=e261]:
              - cell [ref=e262]:
                - button "Силовой меч" [ref=e263] [cursor=pointer]
              - cell "Кибернетика" [ref=e264]
              - cell "рука №3 → оружие №1" [ref=e265]
              - cell "5" [ref=e266]
            - row [ref=e267]:
              - cell [ref=e268]:
                - button "Миоусилитель" [ref=e269] [cursor=pointer]
              - cell "Кибернетика" [ref=e270]
              - cell "рука №3 → имплант №1" [ref=e271]
              - cell "8" [ref=e272]
        - heading "Кейворды" [level=3] [ref=e273]
        - generic [ref=e274]:
          - button "Пехота" [ref=e275] [cursor=pointer]
          - button "Механикус" [ref=e276] [cursor=pointer]
          - button "Rapid Fire (1)" [ref=e277] [cursor=pointer]
          - button "Кибернетика" [active] [ref=e278] [cursor=pointer]
          - button "Кибернетика" [ref=e279] [cursor=pointer]
  - contentinfo [ref=e280]:
    - generic [ref=e281]: Автосохранение включено
    - generic [ref=e282]:
      - button "▦" [ref=e283] [cursor=pointer]
      - button "✕ все" [ref=e284] [cursor=pointer]
      - 'button "Трассировка: Почему STR = 10" [ref=e285] [cursor=pointer]'
      - 'button "Кейворд: Кибернетика" [ref=e286] [cursor=pointer]'
    - generic [ref=e288]: Ctrl+K — поиск · Ctrl+Z/Y — отмена/повтор · Esc — закрыть
  - generic [ref=e289]:
    - generic [ref=e290]:
      - generic [ref=e291]: "Трассировка: Почему STR = 10"
      - button "–" [ref=e292] [cursor=pointer]
      - button "▢" [ref=e293] [cursor=pointer]
      - button "✕" [ref=e294] [cursor=pointer]
    - generic [ref=e295]:
      - generic [ref=e296]:
        - generic [ref=e297]: База
        - generic [ref=e298]: base 4
        - generic [ref=e299]: "0"
      - generic [ref=e300]:
        - button "Кибер-рука — рука №3" [ref=e302] [cursor=pointer]
        - generic [ref=e303]: set 8
        - generic [ref=e304]: "+4"
      - generic [ref=e305]:
        - button "Благословение Омниссии (от Кибер-рука — рука №3)" [ref=e307] [cursor=pointer]
        - generic [ref=e308]: add 1
        - generic [ref=e309]: "+1"
      - generic [ref=e310]:
        - button "Миоусилитель — рука №3 → имплант №1" [ref=e312] [cursor=pointer]
        - generic [ref=e313]: add 1
        - generic [ref=e314]: "+1"
  - generic [ref=e315]:
    - generic [ref=e316]:
      - generic [ref=e317]: "Кейворд: Кибернетика"
      - button "–" [ref=e318] [cursor=pointer]
      - button "▢" [ref=e319] [cursor=pointer]
      - button "✕" [ref=e320] [cursor=pointer]
    - generic [ref=e321]:
      - heading "Кибернетика" [level=4] [ref=e322]
      - generic [ref=e323]: "Алиасы: Cybernetica"
      - generic [ref=e324]: Кибернетический компонент; принимается имплант-слотами.
      - generic [ref=e325]:
        - text: "Где используется:"
        - button "Техножрец" [ref=e326] [cursor=pointer]
        - text: ","
        - button "Кибер-рука" [ref=e327] [cursor=pointer]
        - text: ","
        - button "Миоусилитель" [ref=e328] [cursor=pointer]
      - button "Открыть карточку" [ref=e330] [cursor=pointer]
```

# Test source

```ts
  1  | import { test, expect } from '@playwright/test';
  2  | import { pathToFileURL } from 'node:url';
  3  | import { resolve } from 'node:path';
  4  | 
  5  | test('legacy recruit-forge built-in acceptance stays green', async ({ page }) => {
  6  |   await page.goto(pathToFileURL(resolve('legacy/recruit-forge.html')).href);
  7  |   const r = await page.evaluate(() => runTests());
  8  |   expect(r.pass).toBe(r.total); expect(r.total).toBeGreaterThanOrEqual(14);
  9  | });
  10 | for (const f of ['test.html', 'test1.html']) test('legacy ' + f + ' selfTest stays green', async ({ page }) => {
  11 |   const errors = []; page.on('pageerror', e => errors.push(e.message));
  12 |   await page.goto(pathToFileURL(resolve('legacy/' + f)).href); await page.waitForTimeout(300);
  13 |   const r = await page.evaluate(() => selfTest());
  14 |   expect(r.filter(x => !x.ok)).toEqual([]); expect(errors).toEqual([]);
  15 | });
  16 | 
  17 | test('new app boots, migrates to v2, acceptance green, no page errors', async ({ page }) => {
  18 |   const errors = []; page.on('pageerror', e => errors.push(e.message));
  19 |   await page.goto('/'); await page.waitForFunction(() => window.RF);
  20 |   expect(await page.evaluate(() => RF.pack.schemaVersion)).toBe(2);
  21 |   const r = await page.evaluate(() => RF.runTests()); expect(r.pass).toBe(r.total);
  22 |   expect(errors).toEqual([]);
  23 | });
  24 | 
  25 | test('UI: weapon master creates object in <=10 clicks and it can be equipped', async ({ page }) => {
  26 |   await page.goto('/'); await page.waitForFunction(() => window.RF);
  27 |   await page.click('[data-page="base"]'); await page.click('[data-master="weapon"]');
  28 |   await page.locator('.win.editor #o-name').fill('Тест-болт');
  29 |   await page.locator('.win.editor #o-save').click();
  30 |   await expect(page.locator('#base-list')).toContainText('Тест-болт');
  31 |   const ok = await page.evaluate(() => { const p = RF.pack, o = p.objects.find(x => x.name === 'Тест-болт'), ch = p.characters[0]; const r = RF.Core.canEquip(p, ch, 0, 'arm#2', o); return r.ok; });
  32 |   expect(ok).toBe(true);
  33 | });
  34 | 
  35 | test('UI: sheet trace, keyword popover, block hide/reorder, undo', async ({ page }) => {
  36 |   await page.goto('/'); await page.waitForFunction(() => window.RF);
  37 |   await page.click('[data-page="char"]');
  38 |   await page.click('[data-trace="STR"]'); await expect(page.locator('.win')).toContainText('Трассировка');
> 39 |   await page.click('[data-kw="Кибернетика"]'); await expect(page.locator('.win')).toContainText('Кибернетика');
     |                                                                                   ^ Error: expect(locator).toContainText(expected) failed
  40 |   await page.uncheck('[data-sheet-block="weapons"]'); await expect(page.locator('#sheet')).not.toContainText('Силовой меч');
  41 |   await page.click('#btn-undo'); await expect(page.locator('#sheet')).toContainText('Силовой меч');
  42 | });
  43 | 
  44 | test('UI: capacity, rejection reason, multi-item removal keeps sibling', async ({ page }) => {
  45 |   await page.goto('/'); await page.waitForFunction(() => window.RF);
  46 |   const res = await page.evaluate(() => {
  47 |     const p = RF.pack, ch = p.characters[0]; const gear = { id: 'e2e-gear', type: 'item', itemKind: 'gear', name: 'Фляга', points: 1 }; p.objects.push(gear);
  48 |     const a = RF.Core.equip(p, ch, 0, 'pouch#1', gear), b = RF.Core.equip(p, ch, 0, 'pouch#1', gear), c = RF.Core.canEquip(p, ch, 0, 'pouch#1', gear);
  49 |     const first = RF.Core.slotItems(RF.Core.findSlot(ch.dolls[0], 'pouch#1').node)[0]; RF.Core.unequip(ch, 0, 'pouch#1', first.id);
  50 |     return { a: a.ok, b: b.ok, why: c.why, left: RF.Core.slotItems(RF.Core.findSlot(ch.dolls[0], 'pouch#1').node).length };
  51 |   });
  52 |   expect(res.a && res.b).toBe(true); expect(res.why).toMatch(/заполнен/); expect(res.left).toBe(1);
  53 | });
  54 | 
  55 | test('UI: BST search plasma + S>=7 and saved view delete', async ({ page }) => {
  56 |   await page.goto('/'); await page.waitForFunction(() => window.RF);
  57 |   await page.click('[data-page="base"]'); await page.fill('#f-q', 'плазма'); await page.selectOption('#f-stat', 'S'); await page.selectOption('#f-op', '>='); await page.fill('#f-val', '7');
  58 |   await expect(page.locator('#base-list')).toContainText('Плазма-ган');
  59 |   page.once('dialog', d => d.accept('Плазма S7')); await page.click('#f-save');
  60 |   // prompt handled once; ensure view exists
  61 |   await expect(page.locator('#f-views')).toContainText('Плазма S7');
  62 |   await page.selectOption('#f-views', { label: 'Плазма S7' }); await page.click('#f-viewdel');
  63 |   await expect(page.locator('#f-views')).not.toContainText('Плазма S7');
  64 | });
  65 | 
  66 | test('UI: character JSON export/import round-trip keeps equipment and points', async ({ page }) => {
  67 |   await page.goto('/'); await page.waitForFunction(() => window.RF);
  68 |   const data = await page.evaluate(() => RF.characterExport(RF.pack.characters[0]));
  69 |   expect(data.kind).toBe('character'); expect(data.objects.length).toBeGreaterThan(3);
  70 |   const before = await page.evaluate(() => RF.Core.computeCharacter(RF.pack, RF.pack.characters[0]).points);
  71 |   await page.evaluate(d => { RF.pack.characters = []; RF.pack.roster.charIds = []; RF.importJSON(d); }, data);
  72 |   const after = await page.evaluate(() => RF.Core.computeCharacter(RF.pack, RF.pack.characters[0]).points);
  73 |   expect(after).toBe(before);
  74 | });
  75 | 
  76 | test('UI: soft delete goes to trash and restore works', async ({ page }) => {
  77 |   await page.goto('/'); await page.waitForFunction(() => window.RF);
  78 |   await page.evaluate(() => { RF.pack.keywords.find(k => k.name === 'Blast').deleted = true; RF.page = 'settings'; RF.render(); });
  79 |   await expect(page.locator('#main')).toContainText('Blast');
  80 |   await page.click('[data-restore-kind="keyword"]');
  81 |   expect(await page.evaluate(() => RF.pack.keywords.find(k => k.name === 'Blast').deleted)).toBe(false);
  82 | });
  83 | 
```