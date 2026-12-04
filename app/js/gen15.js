// Aufgaben-Erzeuger, Teil 15 (Version 2.5.8): Satz von Bayes – den Baum umdrehen.
// Alle Zahlen gehen mit ganzen Personen auf („natürliche Häufigkeiten“): Antworten sind exakte, gekürzte Brüche, nie gerundete Prozente.
// Falsche Antworten sind die klassischen Verwechslungen (Bedingung vertauscht, Anteil an der Gesamtheit, Gegenereignis) mit Diagnose.
import { ri, pick, shuffle } from './math.js';
import { tex } from './ui.js';
import { uniq } from './gen.js';

const T = (t, correct, why) => ({ tex: t, correct, why: correct ? undefined : why });
const A = (prompt, formula, opts, hints, explain, kind, daten) => (opts && opts.length === 4 && uniq(opts) && opts.filter((o) => o.correct).length === 1 && opts.every((o) => o.correct || o.why) ? { prompt, formula, options: shuffle(opts), hints, explain, kind, daten } : null);
const stufe = (lv) => Math.min(5, Math.max(1, lv | 0 || 3));
const bau = (formen) => (lv = 3) => { const liste = formen[stufe(lv)- 1]; for (;;) { const q = pick(liste)(); if (q) return q; } };
const wahl = (richtig, kand) => { const aus = [], da = new Set([richtig]); for (const k of kand) { if (!k || da.has(k[0]) || aus.length === 3) continue; da.add(k[0]); aus.push(T(k[0], false, k[1])); } return aus.length === 3 ? [T(richtig, true), ...aus] : null; };

const ggT = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
/** Bruch n/d gekürzt als TeX. */
const bru = (n, d) => { const g = ggT(n, d); n /= g; d /= g; return d === 1 ? `${n}` : `\\dfrac{${n}}{${d}}`; };
const pz = (x) => `${String(x).replace('.', '{,}')}\\,\\%`;
const dez = (x) => String(x).replace('.', '{,}');
const dzt = (x) => String(x).replace('.', ',');   // Komma im Fließtext (ohne TeX)
const gleichB = (n1, d1, n2, d2) => n1 * d2 === n2 * d1;

/** Medizinischer Test: N Personen, c krank; Sensitivität s %, Falsch-positiv-Rate q %. Alle Anzahlen ganzzahlig. */
function testWelt(lv) {
  for (;;) {
    const N = pick(lv >= 3 ? [1000, 2000, 5000] : [1000, 200]), c = pick(N === 200 ? [10, 20, 40] : [10, 20, 50, 100, 200]);
    const s = pick([80, 90, 95, 98, 75]), q = pick([2, 4, 5, 10, 8, 20]);
    const TP = c * s / 100, FP = (N - c) * q / 100; if (!Number.isInteger(TP) || !Number.isInteger(FP) || TP < 1 || FP < 1) continue;
    return { N, c, s, q, TP, FN: c - TP, FP, TN: N - c - FP };
  }
}
const KRANK = pick(['krank', 'infiziert']);
const worte = (w) => ({ k: w, pos: 'positiv' });

/** Anteil der Kranken unter den positiv Getesteten. mode: 'haeufig' (Anzahlen), 'prozent' (Prozentwerte), 'prob' (Wahrscheinlichkeiten). */
const bayesPos = (mode) => () => {
  const w = testWelt(mode === 'haeufig' ? 1 : mode === 'prozent' ? 2 : 3), { N, c, s, q, TP, FN, FP, TN } = w;
  const richtig = bru(TP, TP + FP);
  const falsch = [[bru(TP, c), `Das ist ${tex('P(\\text{positiv}\\mid\\text{krank})')} – die Sensitivität des Tests. Gefragt ist die Umkehrung: Wie viele der <b>positiv Getesteten</b> sind krank?`],
    [bru(c, N), 'Das ist der Anteil der Kranken an <b>allen</b> Personen, noch ohne das Testergebnis zu berücksichtigen.'],
    [bru(FP, TP + FP), 'Das ist der Anteil der <b>Gesunden</b> unter den Positiven – das Gegenereignis.'],
    [bru(TP, N), `Hier wurde durch alle ${N} Personen geteilt statt nur durch die Positiven (${TP + FP}).`],
    [bru(TP, FP), 'Das ist ein Verhältnis (Kranke zu Gesunden unter den Positiven), kein Anteil: Im Nenner steht die Zahl <b>aller</b> Positiven.']].filter(([t]) => t !== richtig);
  const o = wahl(richtig, falsch.map(([t, why]) => [t, why])); if (!o) return null;
  const text = mode === 'haeufig'
    ? `Von ${N} Personen sind ${c} ${KRANK}. Von den ${KRANK}en testen ${TP} positiv, von den Gesunden testen ${FP} positiv.`
    : mode === 'prozent'
      ? `Stell dir ${N} Personen vor. ${c} davon sind ${KRANK}. Der Test erkennt ${s} % der Kranken (positiv), und bei ${q} % der Gesunden schlägt er fälschlich an.`
      : `Eine Krankheit hat die Häufigkeit ${dzt(c / N * 100)} %. Der Test ist bei Kranken mit ${s} % positiv, bei Gesunden mit ${q} % (falsch positiv).`;
  const rechnung = mode === 'prob'
    ? `Rechne mit ${N} Personen: ${c} krank, ${N - c} gesund. Kranke und positiv: ${tex(`${c}\\cdot ${dez(s / 100)}=${TP}`)}. Gesunde und positiv: ${tex(`${N - c}\\cdot ${dez(q / 100)}=${FP}`)}.`
    : mode === 'prozent' ? `Kranke und positiv: ${tex(`${c}\\cdot ${dez(s / 100)}=${TP}`)}. Gesunde und positiv: ${tex(`${N - c}\\cdot ${dez(q / 100)}=${FP}`)}.` : `Positiv sind ${tex(`${TP}+${FP}=${TP + FP}`)} Personen.`;
  return A(`${text} Wie groß ist der Anteil der Kranken unter den positiv Getesteten? Gib den Bruch an.`, '', o,
    ['Schreibe die Vierfeldertafel mit Anzahlen auf. Nur die Spalte „positiv“ zählt.', `Anteil = Kranke und positiv geteilt durch alle Positiven.`],
    `${rechnung} Alle Positiven: ${tex(`${TP}+${FP}=${TP + FP}`)}. Anteil: ${tex(`\\dfrac{${TP}}{${TP + FP}}=${richtig}`)}.${mode === 'haeufig' ? '' : ` Das ist ${tex('P(\\text{krank}\\mid\\text{positiv})')} – der „umgedrehte Baum“.`}`,
    'bayes-pos', { N, c, TP, FP, FN, TN, ant: [TP, TP + FP] });
};
/** Negativ getestet und trotzdem krank bzw. gesund: Anteil der Gesunden unter den negativ Getesteten (Baum umdrehen, Gegenfall). */
const bayesNeg = () => {
  const { N, c, s, q, TP, FN, FP, TN } = testWelt(4), richtig = bru(TN, TN + FN);
  const falsch = [[bru(FN, TN + FN), 'Das ist der Anteil der <b>Kranken</b> unter den negativ Getesteten – das Gegenereignis.'], [bru(TN, N - c), `Das ist ${tex('P(\\text{negativ}\\mid\\text{gesund})')} (Spezifität): Die Bedingung ist vertauscht.`], [bru(N - c, N), 'Das ist der Anteil der Gesunden an allen Personen, ohne das Testergebnis zu beachten.'], [bru(TN, N), `Hier wurde durch alle ${N} statt durch die negativ Getesteten (${TN + FN}) geteilt.`]].filter(([t]) => t !== richtig);
  const o = wahl(richtig, falsch); if (!o) return null;
  return A(`Eine Krankheit trifft ${c} von ${N} Personen. Der Test ist bei Kranken mit ${s} % positiv und bei Gesunden mit ${q} % falsch positiv. Wie groß ist der Anteil der Gesunden unter den negativ Getesteten? Gib den Bruch an.`, '', o,
    ['Baue die Vierfeldertafel mit Anzahlen: Kranke/Gesunde mal positiv/negativ.', 'Nur die Spalte „negativ“ zählt: Gesunde und negativ geteilt durch alle Negativen.'],
    `Kranke: ${c}, davon negativ ${tex(`${c}-${TP}=${FN}`)}. Gesunde: ${N - c}, davon positiv ${tex(`${N - c}\\cdot ${dez(q / 100)}=${FP}`)}, also negativ ${tex(`${N - c}-${FP}=${TN}`)}. Alle Negativen: ${tex(`${TN}+${FN}=${TN + FN}`)}. Anteil: ${tex(`\\dfrac{${TN}}{${TN + FN}}=${richtig}`)}.`,
    'bayes-neg', { N, c, TP, FP, FN, TN, ant: [TN, TN + FN] });
};
/** Satz von Bayes mit vier Ursachen (Maschinen A bis D): Wer hat ein fehlerhaftes Teil gefertigt? */
const bayesDrei = () => {
  for (;;) {
    const a = pick([10, 15, 20, 25, 30]), b = pick([15, 20, 25, 30]), cc = pick([10, 15, 20, 25]), d = 100 - a - b - cc; if (d < 5 || new Set([a, b, cc, d]).size < 4) continue;
    const f = [pick([1, 2, 3, 4]), pick([2, 3, 5, 6]), pick([1, 2, 4, 5, 8]), pick([3, 4, 6, 10])], N = 10000, anteile = [a, b, cc, d], defekt = anteile.map((x, i) => x * f[i]);
    const gesamt = defekt.reduce((x, y) => x + y, 0), w = pick([0, 1, 2, 3]), NAME = ['A', 'B', 'C', 'D'];
    const richtig = bru(defekt[w], gesamt);
    const falsch = [[bru(anteile[w], 100), `Das ist der Produktionsanteil der Maschine ${NAME[w]} ohne die Fehlerquoten zu beachten.`], [bru(f[w], 100), `Das ist ${tex('P(\\text{defekt}\\mid ' + NAME[w] + ')')}: die Bedingung ist vertauscht.`], [bru(defekt[w], N / 100), 'Das ist der Anteil an <b>allen</b> Teilen, nicht an den fehlerhaften.'], [bru(gesamt - defekt[w], gesamt), 'Das ist der Anteil der <b>anderen</b> Maschinen unter den fehlerhaften Teilen.']].filter(([t]) => t !== richtig);
    const o = wahl(richtig, falsch); if (!o) continue;
    const zeile = anteile.map((x, i) => `${NAME[i]} ${tex(`${x * 100}\\cdot ${dez(f[i] / 100)}=${x * f[i]}`)}`).join(', ');
    return A(`Vier Maschinen fertigen Teile: A ${a} %, B ${b} %, C ${cc} %, D ${d} %. Fehlerhaft sind bei A ${f[0]} %, bei B ${f[1]} %, bei C ${f[2]} % und bei D ${f[3]} % der Teile. Ein zufällig gewähltes Teil ist fehlerhaft. Mit welcher Wahrscheinlichkeit stammt es von Maschine ${NAME[w]}? Gib den Bruch an.`, '', o,
      ['Rechne mit 10 000 Teilen: Wie viele fehlerhafte Teile liefert jede Maschine?', 'Bayes: Anteil der Maschine unter allen fehlerhaften Teilen.'],
      `Bei 10 000 Teilen fertigt A ${a * 100}, B ${b * 100}, C ${cc * 100}, D ${d * 100}. Fehlerhaft sind ${zeile}; zusammen ${tex(`${defekt.join('+')}=${gesamt}`)}. Anteil von ${NAME[w]}: ${tex(`P(${NAME[w]}\\mid\\text{defekt})=\\dfrac{${defekt[w]}}{${gesamt}}=${richtig}`)}.`,
      'bayes-drei', { anteile, f, defekt, w, ant: [defekt[w], gesamt] });
  }
};
/** Formel: P(A|B) = P(A)·P(B|A) / (P(A)·P(B|A) + P(¬A)·P(B|¬A)) – welche Zahl gehört in den Nenner? */
const bayesFormel = () => {
  const { N, c, s, q, TP, FP } = testWelt(2), pa = c / N, pb = TP + FP;
  const richtig = `${dez(pa)}\\cdot ${dez(s / 100)}+${dez(Math.round((1 - pa) * 1000) / 1000)}\\cdot ${dez(q / 100)}`;
  const o = wahl(richtig, [[`${dez(pa)}\\cdot ${dez(s / 100)}`, 'Das ist nur der Zähler (Kranke und positiv). Der Nenner enthält <b>alle</b> Wege zu „positiv“: auch die Gesunden mit falsch positivem Ergebnis.'], [`${dez(s / 100)}+${dez(q / 100)}`, 'Wahrscheinlichkeiten entlang der Pfade werden <b>multipliziert</b> (mit den Anteilen der Gruppen), nicht einfach addiert.'], [`${dez(pa)}\\cdot ${dez(s / 100)}+${dez(pa)}\\cdot ${dez(q / 100)}`, `Der falsch positive Pfad gehört zu den <b>Gesunden</b>: Anteil ${tex(dez(Math.round((1 - pa) * 1000) / 1000))}, nicht ${tex(dez(pa))}.`], [`${dez(Math.round((1 - pa) * 1000) / 1000)}\\cdot ${dez(q / 100)}`, 'Das ist nur der falsch positive Pfad; der Pfad „krank und positiv“ fehlt.']]);
  if (!o) return null;
  return A(`Eine Krankheit hat die Häufigkeit ${dzt(pa * 100)} %. Der Test ist bei Kranken zu ${s} % und bei Gesunden zu ${q} % positiv. Beim Satz von Bayes für ${tex('P(\\text{krank}\\mid\\text{positiv})')} steht im Nenner die Gesamtwahrscheinlichkeit für „positiv“. Welcher Term ist das?`, '', o,
    ['Wege zu „positiv“ im Baum: über „krank“ und über „gesund“.', 'Pfadregel: entlang des Pfades multiplizieren, die Pfade addieren.'],
    `${tex('P(\\text{positiv})')} ergibt sich aus zwei Pfaden: krank und positiv ${tex(`${dez(pa)}\\cdot ${dez(s / 100)}`)}, gesund und positiv ${tex(`${dez(Math.round((1 - pa) * 1000) / 1000)}\\cdot ${dez(q / 100)}`)}. Beide addieren.`,
    'bayes-formel', { N, c, s, q });
};
export const genBayes = bau([[bayesPos('haeufig'), bayesFormel], [bayesPos('prob')], [bayesPos('prozent')], [bayesNeg], [bayesDrei]]);

for (const [fn, name, topic] of [[genBayes, 'genBayes', 'Satz von Bayes']]) { Object.defineProperty(fn, 'name', { value: name }); fn.topic = topic; }
export const GENS15 = { genBayes };
