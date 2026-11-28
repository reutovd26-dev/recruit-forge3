/** Safe numeric expression language used by RECRUIT FORGE.
 * Grammar: number | stat | true | false | has("Keyword") | slot("arm#1")
 *          | unary - | * / | + - | comparisons | and/or | parentheses.
 * No eval, no property access, no host globals.
 * @param {string|number|null|undefined} src
 * @param {{stats?:Object<string,number>, keywords?:Set<string>|string[], slots?:Object<string,boolean>}} ctx
 * @returns {number}
 */
export function evalExpr(src, ctx = {}) {
  if (typeof src === 'number') {
    if (!Number.isFinite(src)) throw new Error('Expr: не число');
    return src;
  }
  if (src == null || String(src).trim() === '') return 0;
  const s = String(src);
  if (s.length > 2000) throw new Error('Expr: формула длиннее 2000 символов');
  const tokens = tokenize(s);
  let i = 0, depth = 0;
  const peek = () => tokens[i];
  const eat = t => { if (peek() === t) { i++; return true; } return false; };
  const kwSet = ctx.keywords instanceof Set
    ? new Set([...ctx.keywords].map(x => String(x).toLowerCase()))
    : new Set((ctx.keywords || []).map(x => String(x).toLowerCase()));
  function guarded(fn) {
    if (++depth > 64) throw new Error('Expr: слишком глубокая формула');
    try { return fn(); } finally { depth--; }
  }
  function primary() { return guarded(() => {
    if (eat('(')) { const v = orExpr(); if (!eat(')')) throw new Error('Expr: нет )'); return v; }
    if (eat('-')) return -primary();
    if (eat('+')) return primary();
    const t = peek();
    if (t == null) throw new Error('Expr: неожиданный конец');
    if (/^(?:\d+(?:\.\d+)?|\.\d+)$/.test(t)) { i++; return Number(t); }
    if (/^(?:and|or|true|false|[A-Za-zА-Яа-яЁё_][\wА-Яа-яЁё#.-]*)$/.test(t)) {
      i++;
      if (eat('(')) {
        let arg = '';
        const a = peek();
        if (a != null && a !== ')') { arg = String(a); i++; }
        if (!eat(')')) throw new Error('Expr: нет )');
        if (/^['"]/.test(arg)) arg = arg.slice(1, -1);
        if (t.toLowerCase() === 'has') return kwSet.has(arg.toLowerCase()) ? 1 : 0;
        if (t.toLowerCase() === 'slot') return ctx.slots?.[arg] ? 1 : 0;
        throw new Error('Expr: неизвестная функция ' + t);
      }
      if (t === 'true') return 1;
      if (t === 'false') return 0;
      if (Object.prototype.hasOwnProperty.call(ctx.stats || {}, t)) {
        const v = ctx.stats[t];
        if (typeof v !== 'number' || !Number.isFinite(v)) throw new Error('Expr: стат не число: ' + t);
        return v;
      }
      throw new Error('Expr: неизвестное имя ' + t);
    }
    throw new Error('Expr: неожиданный токен «' + t + '»');
  }); }
  function mul() { let v = primary(); for (;;) { if (eat('*')) v *= primary(); else if (eat('/')) { const d = primary(); if (d === 0) throw new Error('Expr: деление на ноль'); v /= d; } else return v; } }
  function add() { let v = mul(); for (;;) { if (eat('+')) v += mul(); else if (eat('-')) v -= mul(); else return v; } }
  function cmp() {
    const v = add();
    for (const [t, f] of [['>=', (a,b)=>a>=b], ['<=', (a,b)=>a<=b], ['!=', (a,b)=>a!==b], ['>', (a,b)=>a>b], ['<', (a,b)=>a<b], ['=', (a,b)=>a===b], ['==', (a,b)=>a===b]])
      if (eat(t)) return f(v, add()) ? 1 : 0;
    return v;
  }
  function andExpr() { let v = cmp(); while (eat('and') || eat('&&')) { const r = cmp(); v = (v && r) ? 1 : 0; } return v; }
  function orExpr() { let v = andExpr(); while (eat('or') || eat('||')) { const r = andExpr(); v = (v || r) ? 1 : 0; } return v; }
  const v = orExpr();
  if (i < tokens.length) throw new Error('Expr: хвост «' + tokens.slice(i).join(' ') + '»');
  if (!Number.isFinite(v)) throw new Error('Expr: результат не число');
  return v;
}
function tokenize(s) {
  const out = []; let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (/\s/.test(c)) { i++; continue; }
    if (c === '"' || c === "'") {
      const q = c; let j = i + 1, v = '';
      while (j < s.length && s[j] !== q) { if (s[j] === '\\' && j + 1 < s.length) j++; v += s[j++]; }
      if (j >= s.length) throw new Error('Expr: незакрытая строка');
      out.push(q + v + q); i = j + 1; continue;
    }
    const two = s.slice(i, i + 2);
    if (['>=','<=','!=','==','&&','||'].includes(two)) { out.push(two); i += 2; continue; }
    if ('+-*/()=<>,'.includes(c)) { out.push(c); i++; continue; }
    const m = /^(?:\d+(?:\.\d+)?|\.\d+|[A-Za-zА-Яа-яЁё_][\wА-Яа-яЁё#.-]*)/.exec(s.slice(i));
    if (!m) throw new Error('Expr: неожиданный символ «' + c + '»');
    out.push(m[0]); i += m[0].length;
  }
  return out;
}
export function numOf(v, ctx) { return evalExpr(v, ctx); }
