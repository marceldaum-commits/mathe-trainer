// Paket gen15 (Satz von Bayes): jede Aufgabe unabhängig nachrechnen – die Zahlen werden aus dem Aufgabentext gelesen (nicht aus den Daten des Erzeugers),
// der Anteil exakt mit ganzen Zahlen gerechnet (Brüche gekürzt verglichen), falsche Antworten dürfen nie denselben Wert haben.
globalThis.window = { katex: { renderToString: (s) => s } };
const G = await import('../../app/js/gen15.js');
let n = 0, fehler = 0; const ok = (c, m) => { n++; if (!c) { fehler++; if (fehler < 25) console.error('FEHLER:', m); } };
const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
const wert = (t) => { const m = String(t).match(/^\\dfrac\{(\d+)\}\{(\d+)\}$/); if (m) return [+m[1], +m[2]]; if (/^\d+$/.test(t)) return [+t, 1]; return null; };
const gleich = (a, b) => a[0] * b[1] === a[1] * b[0];
const zahlen = (s) => [...String(s).replace(/\{,\}/g, ',').matchAll(/\d+(?:,\d+)?/g)].map((m) => +m[0].replace(',', '.'));
const richtige = (q) => q.options.filter((o) => o.correct);
const klar = (q, m) => { ok(q && q.options.length === 4, `${m}: 4 Antworten`); ok(richtige(q).length === 1, `${m}: genau eine richtige`); ok(new Set(q.options.map((o) => o.tex)).size === 4, `${m}: verschieden`); ok(q.options.every((o) => o.correct || o.why), `${m}: Diagnose`); ok(q.hints?.length >= 1 && q.explain, `${m}: Tipp+Erklärung`); };
const kuerz = ([a, b]) => { const g = gcd(a, b); return [a / g, b / g]; };

for (let lv = 1; lv <= 5; lv++) for (let i = 0; i < 400; i++) {
  const q = G.genBayes(lv); klar(q, `bayes${lv}`); const p = q.prompt.replace(/<[^>]+>/g, '').replace(/\{,\}/g, ','), r = wert(richtige(q)[0].tex), d = q.daten;
  if (q.kind !== 'bayes-formel') ok(r, 'richtige Antwort ist ein Bruch');
  let soll = null;
  if (q.kind === 'bayes-pos') {
    let N, c, TP, FP;
    let m;
    if ((m = p.match(/Von (\d+) Personen sind (\d+) \w+\. Von den \w+ testen (\d+) positiv, von den Gesunden testen (\d+) positiv/))) { [N, c, TP, FP] = m.slice(1).map(Number); }
    else if ((m = p.match(/Stell dir (\d+) Personen vor\. (\d+) davon sind \w+\. Der Test erkennt (\d+) % der Kranken \(positiv\), und bei (\d+) % der Gesunden/))) { N = +m[1]; c = +m[2]; TP = c * +m[3] / 100; FP = (N - c) * +m[4] / 100; }
    else if ((m = p.match(/Häufigkeit ([\d,]+) %\. Der Test ist bei Kranken mit (\d+) % positiv, bei Gesunden mit (\d+) %/))) { const h = +m[1].replace(',', '.'); N = d.N; c = Math.round(N * h / 100); TP = c * +m[2] / 100; FP = (N - c) * +m[3] / 100; }
    ok(Number.isInteger(TP) && Number.isInteger(FP) && c < N, `pos: ganze Personen (${p})`);
    soll = [TP, TP + FP];
  } else if (q.kind === 'bayes-neg') {
    const m = p.match(/trifft (\d+) von (\d+) Personen\. Der Test ist bei Kranken mit (\d+) % positiv und bei Gesunden mit (\d+) % falsch positiv/); ok(m, `neg: Text gelesen (${p})`);
    const c = +m[1], N = +m[2], FN = c - c * +m[3] / 100, FP = (N - c) * +m[4] / 100, TN = N - c - FP; ok(Number.isInteger(FN) && Number.isInteger(FP), 'neg: ganze Personen');
    soll = [TN, TN + FN];
  } else if (q.kind === 'bayes-drei') {
    const m = p.match(/A (\d+) %, B (\d+) %, C (\d+) %, D (\d+) %\. Fehlerhaft sind bei A (\d+) %, bei B (\d+) %, bei C (\d+) % und bei D (\d+) % der Teile.*Maschine ([ABCD])\?/); ok(m, `drei: Text gelesen (${p})`);
    const v = m.slice(1, 9).map(Number), w = 'ABCD'.indexOf(m[9]), def = [0, 1, 2, 3].map((k) => v[k] * v[4 + k]);
    ok(v[0] + v[1] + v[2] + v[3] === 100, 'drei: Anteile 100 %'); soll = [def[w], def.reduce((a, b) => a + b, 0)];
  } else if (q.kind === 'bayes-formel') {
    const m = p.match(/Häufigkeit ([\d,]+) %\. Der Test ist bei Kranken zu (\d+) % und bei Gesunden zu (\d+) % positiv/); ok(m, 'formel: Text gelesen');
    const pa = +m[1].replace(',', '.') / 100, s = +m[2] / 100, qq = +m[3] / 100, tex = richtige(q)[0].tex, z = zahlen(tex.replace(/\\cdot|\\,/g, ' '));
    const gesamt = pa * s + (1 - pa) * qq; const [a, b, c2, d2] = z.map(Number);
    ok(z.length === 4 && Math.abs(a * b + c2 * d2 - gesamt) < 1e-9 && Math.abs(a - pa) < 1e-9 && Math.abs(b - s) < 1e-9 && Math.abs(c2 - (1 - pa)) < 1e-9 && Math.abs(d2 - qq) < 1e-9, `formel: ${tex} ≠ Gesamtwahrscheinlichkeit`);
    for (const o of q.options.filter((x) => !x.correct)) { const zz = zahlen(o.tex.replace(/\\cdot|\\,/g, ' ')); ok(!(zz.length === 4 && Math.abs(zz[0] * zz[1] + zz[2] * zz[3] - gesamt) < 1e-9 && Math.abs(zz[0] - pa) < 1e-9 && Math.abs(zz[2] - (1 - pa)) < 1e-9), 'formel: falsche Antwort ist auch richtig'); }
    continue;
  } else ok(false, `unbekannte Art ${q.kind}`);
  if (soll) { ok(gleich(r, kuerz(soll)), `${q.kind}: ${richtige(q)[0].tex} ≠ ${soll} (${p})`); for (const o of q.options.filter((x) => !x.correct)) { const w = wert(o.tex); ok(w && !gleich(w, kuerz(soll)), `${q.kind}: falsche Antwort ${o.tex} gleich der richtigen`); } }
}
for (const [k, f] of Object.entries(G.GENS15)) { ok(f.name === k, `Name ${k}`); ok(typeof f.topic === 'string' && f.topic.length > 3, `Thema ${k}`); }
console.log(`gen15: ${n} Prüfungen, ${fehler} Fehler`);
if (fehler) process.exit(1);
