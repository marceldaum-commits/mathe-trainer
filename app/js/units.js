// Lernpfad. Jede Einheit folgt dem Bauplan: entdecken → benennen → Brücke zur Prüfungs-Schreibweise → festigen.
import { tex } from './ui.js';
import { store } from './store.js';
import { quiz, info } from './quiz.js';
import { murmelbahn } from './games/murmelbahn.js';
import { tangente } from './games/tangente.js';
import { zeichnen } from './games/zeichnen.js';
import { paare } from './games/paare.js';
import { flaeche } from './games/flaeche.js';
import { labor } from './games/labor.js';
import { lotse } from './games/lotse.js';
import { boss } from './games/boss.js';
import { flug } from './games/flug.js';
import { werkstatt } from './games/werkstatt.js';
import { raum } from './games/raum.js';
import { tafel } from './games/tafel.js';
import { mixOf } from './a/gen.js';
import { MITTEL, MITTEL_AREAS, MITTEL_BALD } from './units-m.js';
import {
  genBruch, genKlammer, genLinGl, genQuadGl, genPotenz, genSteigung, genHaeufigkeit, genProzent, genKennwerte, genLaplace, genGegen,
  genPythagoras, genTrig, genFlaeche, genMittelpunkt, genVektorRechnen,
} from './a/gen3.js';
import {
  genPolstelle, genAsymptote, genQuotient, genTrigAbl, genTrigInt, genRotation, genUneigentlich, genUnabhaengig, genVarianz, genHyper, genKugel, genAbstandPG, genEbenenLage,
} from './a/gen4.js';
import { genBegrenzt, genBegrenztRate, genLogistisch, genWachstumArt, genSpurpunkt, genNormalenform, genParamPunkt } from './a/gen5.js';
import { genUmkehr, genWurzelAbl, genIntegralfunktion, genNewton, genOrtskurve, genHesse, genSchnittgerade, genWindschief, genSpiegelung, genBewegung, genZweiseitig, genHistogramm, genRueckwaerts, genStetig, genMengen, genBinomVerteilung } from './a/gen8.js';
import { genIntegralE, genIntegralLn, genKurveE, genKurveLn, genAbleitenSteil, genIntegrierenSteil, genKurveSteil, leiter } from './a/gen9.js';
/* Steile Leitern (Marcel, 16.11.2026: „Stufe 1 bis 5 muss ordentlich ansteigen“): ab Stufe 3 zunehmend, auf Stufe 5 nur noch die schweren Aufgaben. */
const AB = (g) => leiter(g, genAbleitenSteil), IN = (g) => leiter(g, genIntegrierenSteil), KU = (g) => leiter(g, genKurveSteil);
import {
  genWendestelle, genMonotonie, genSymmetrie, genGrenzwert, genTangente, genSteckbrief, genSchar, genExtremwert, genLn, genWachstum, genFlaecheZwischen,
  genVierfelder, genBedingt, genKumuliert, genSigma, genHypothese, genNormal, genKombinatorik,
  genGeradePunkt, genEbene, genLage, genSchnittpunkt, genAbstand, genWinkel, genKreuz, genOperator,
} from './a/gen2.js';
import {
  genScheitel, genPotenzLuecke, genPolynom, genKette, genExp, genProdukt, genMix,
  genExtremstellen, genHochTief, genExtremaMix, genStammfunktion, genIntegral, genIntegralMix,
  genErwartung, genBinomial, genBaum, genStochastikMix, genVektorAB, genBetrag, genSkalar, genGeometrieMix,
} from './a/gen.js';
import { haerter as H } from './a/gen10.js';
import { genKoordPunkt, genKoordSpiegel, genParallelogramm, genGeradeGleich, genKollinear } from './a/gen11.js';
import { genMittelwertFkt, genBestand, genBestandExtrem } from './a/gen12.js';
import { genGauss } from './a/gen13.js';
import { genNullAuskl, genNullSubst, genNullPoly } from './a/gen14.js';
import { genBayes } from './a/gen15.js';

const T = (s) => `<div class="big">${tex(s, true)}</div>`;

/**
 * Lehrplan-Abgleich (docs/LEHRPLAN.md): Diese Aufgaben-Arten sind im hessischen Grundkurs kein Prüfungsstoff.
 * Bayern und Hessen-Leistungskurs: alles gilt.
 */
const NICHT = {
  'HE-GK': [genLn, genSigma, genNormal, genKreuz, genHypothese, genPolstelle, genAsymptote, genQuotient, genRotation, genUneigentlich, genKugel, genAbstandPG, genEbenenLage, genLogistisch, genNormalenform],
  'HE-LK': [genPolstelle, genAsymptote, genQuotient, genKugel],
};
export const NICHT_TEXT = { 'HE-GK': 'nicht im Grundkurs', 'HE-LK': 'in Hessen kein Prüfungsstoff' };
/** Gilt die Aufgaben-Art im gewählten Land/Kurs? */
export const landOk = (fn, land = store.land) => !(NICHT[land] || []).some((g) => g === fn || g === fn.basis);
/** Liste nach Land filtern – bleibt nichts übrig, gilt die ganze Liste (die Einheit ist dann ohnehin als Zusatz markiert). */
export const landList = (fns, land = store.land) => { const ok = fns.filter((f) => landOk(f, land)); return ok.length ? ok : fns; };
/** Gemischte Runde, die sich nach dem gewählten Land richtet. */
const mixLand = (fns) => (lv = 3) => mixOf([landList(fns)])(lv);
/** Ist ein Schritt bzw. eine ganze Einheit im gewählten Land/Kurs kein Prüfungsstoff? */
export const stepExtra = (s, land = store.land) => !!s.nicht?.includes(land);
export const unitExtra = (u, land = store.land) => !!u.nicht?.includes(land);

/** Grundlagen-Aufgaben je Gebiet (für die Grundlagen-Einheiten und das freie Üben). */
export const GRUND = {
  analysis: [H(genBruch), H(genKlammer), H(genPotenz), H(genLinGl), H(genQuadGl), H(genSteigung)],
  stochastik: [H(genProzent), genHaeufigkeit, H(genKennwerte), H(genLaplace), H(genGegen), H(genVierfelder)],
  geometrie: [H(genPythagoras), genTrig, genFlaeche, genMittelpunkt, genVektorRechnen],
};

const OBER = [
  {
    id: 'formen', area: 'analysis', title: 'Funktionen formen', sub: 'Was Parameter mit einem Graphen machen',
    steps: [
      { id: 'murmelbahn', kind: 'Entdecken', title: 'Murmelbahn', run: murmelbahn },
      { id: 'flug', kind: 'Entdecken', title: 'Sinus-Slalom', run: flug },
      { id: 'sinus', kind: 'Benennen', title: 'Was a, b und d beim Sinus tun', run: info([
        { title: 'Die allgemeine Sinusfunktion', html: `${T('f(x)=a\\cdot\\sin(b\\,x)+d')}<p>${tex('a')} ist die <b>Amplitude</b>: so weit schwingt die Kurve nach oben und unten. ${tex('d')} verschiebt die Mittellinie.</p>` },
        { title: 'Die Periode', html: `${T('p=\\dfrac{2\\pi}{b}')}<p>${tex('b')} staucht oder streckt die Kurve in x-Richtung. Bei ${tex('b=2')} ist eine Welle nur noch halb so lang.</p>` },
      ]) },
      { id: 'regel', kind: 'Benennen', title: 'Was die Parameter tun', run: info([
        { title: 'Du hast gerade Parameter gesteuert.', html: `<p>Bei der Geraden bestimmt ${tex('m')} die Steigung und ${tex('b')} die Höhe an der y-Achse.</p>${T('f(x)=m\\,x+b')}<p class="muted">Negatives ${tex('m')}: Die Gerade fällt – nur dann rollt die Murmel los.</p>` },
        { title: 'Die Scheitelform der Parabel', html: `${T('f(x)=a\\,(x-d)^2+e')}<p>${tex('d')} verschiebt nach <b>rechts</b>, ${tex('e')} nach <b>oben</b>. Der Scheitel liegt bei ${tex('S(d\\mid e)')}.</p><p class="muted">Vorsicht: In der Klammer steht ein Minus. ${tex('(x+1)^2')} heißt also: Scheitel bei ${tex('x=-1')}.</p>` },
        { title: 'Was a bewirkt', html: `<p>${tex('|a|>1')}: schmaler (gestreckt). ${tex('|a|<1')}: breiter (gestaucht).</p><p>${tex('a<0')}: nach unten geöffnet – die Murmel wäre herausgefallen.</p>${T('a=0{,}25:\\ \\text{breit}\\qquad a=2:\\ \\text{schmal}')}` },
      ]) },
      { id: 'bruecke', kind: 'Brücke', title: 'Graph und Gleichung', run: quiz([genScheitel, genScheitel, genScheitel, genScheitel]) },
    ],
  },
  {
    id: 'steigung', area: 'analysis', title: 'Steigung entdecken', sub: 'Von der Tangente zur Ableitung',
    steps: [
      { id: 'surfer', kind: 'Entdecken', title: 'Tangenten-Surfer', run: tangente },
      { id: 'regel', kind: 'Benennen', title: 'Was die Ableitung ist', run: info([
        { title: 'Die Ableitung ist die Steigung.', html: `<p>An jeder Stelle hat der Graph eine Tangente. Ihre Steigung heißt Ableitung an dieser Stelle:</p>${T("f'(x_0)=\\text{Steigung der Tangente bei }x_0")}<p class="muted">Deine Spur im Spiel war genau der Graph von ${tex("f'")}.</p>` },
        { title: 'Waagerechte Tangente', html: `${T("f'(x_0)=0")}<p>An Hoch- und Tiefpunkten liegt die Tangente waagerecht. Deshalb sucht man Extremstellen über die Nullstellen der Ableitung.</p>` },
        { title: 'Vorzeichen lesen', html: `<p>${tex("f'(x)>0")}: Der Graph steigt.<br>${tex("f'(x)<0")}: Der Graph fällt.</p><p>Wo ${tex("f'")} am größten oder kleinsten ist, ist ${tex('f')} am steilsten – das ist eine Wendestelle.</p>` },
      ]) },
      { id: 'paare', kind: 'Festigen', title: 'Graphen-Paare', run: paare },
    ],
  },
  {
    id: 'zeichnen', area: 'analysis', title: 'Ableitung zeichnen', sub: 'Vom Graphen zur Ableitung – mit dem Finger',
    steps: [
      { id: 'skizze', kind: 'Entdecken', title: 'Ableitung skizzieren', run: zeichnen },
      { id: 'regel', kind: 'Benennen', title: 'So gehst du vor', run: info([
        { eyebrow: 'In drei Schritten', title: 'Grafisch ableiten', html: `<p><b>1.</b> Hoch- und Tiefpunkte von ${tex('f')} markieren – dort hat ${tex("f'")} Nullstellen.</p><p><b>2.</b> Dazwischen: steigt ${tex('f')}, liegt ${tex("f'")} oberhalb der x-Achse, sonst unterhalb.</p><p><b>3.</b> Die steilste Stelle von ${tex('f')} (Wendestelle) wird zum Extrempunkt von ${tex("f'")}.</p>` },
        { title: 'Der Grad sinkt um 1', html: `${T("f\\ \\text{Grad }3\\ \\Rightarrow\\ f'\\ \\text{Grad }2")}<p>Aus einer Parabel wird eine Gerade, aus einer Funktion dritten Grades eine Parabel. Das ist die Potenzregel – die kommt als Nächstes.</p>` },
      ]) },
    ],
  },
  {
    id: 'regeln', area: 'analysis', title: 'Ableitungsregeln', sub: 'In Prüfungs-Schreibweise sicher ableiten',
    steps: [
      { id: 'potenz', kind: 'Brücke', title: 'Potenzregel mit Lücken', run: quiz([genPotenzLuecke, genPotenzLuecke, AB(genPolynom), AB(genPolynom)]) },
      { id: 'regel', kind: 'Benennen', title: 'Die Regeln auf einen Blick', run: info([
        { eyebrow: 'Merken', title: 'Potenz- und Summenregel', html: `${T("(x^n)'=n\\,x^{n-1}")}<p>Summen werden Summand für Summand abgeleitet, Zahlen ohne ${tex('x')} fallen weg.</p>${T("(3x^4-2x+5)'=12x^3-2")}` },
        { eyebrow: 'Merken', title: 'Kettenregel', html: `${T("\\bigl(u(v(x))\\bigr)'=u'(v(x))\\cdot v'(x)")}<p>Äußere Ableitung mal innere Ableitung.</p>${T("\\bigl((2x+1)^3\\bigr)'=3(2x+1)^2\\cdot 2")}` },
        { eyebrow: 'Merken', title: 'e-Funktion', html: `${T("(e^x)'=e^x\\qquad (e^{kx})'=k\\,e^{kx}")}<p>Die e-Funktion ist ihre eigene Ableitung. Steht im Exponenten mehr als ${tex('x')}, kommt nach der Kettenregel die innere Ableitung als Faktor davor – bei ${tex('e^{kx}')} ist das ${tex('k')}.</p>${T("\\bigl(3e^{-2x}\\bigr)'=3\\cdot(-2)\\,e^{-2x}=-6e^{-2x}")}` },
        { eyebrow: 'Merken', title: 'Produktregel', html: `${T("(u\\cdot v)'=u'\\cdot v+u\\cdot v'")}<p>${tex('u')} und ${tex('v')} sind die beiden Faktoren, die beide ${tex('x')} enthalten. Erst ${tex('u')} ableiten und ${tex('v')} stehen lassen, dann umgekehrt, beides addieren.</p>${T("\\bigl(x\\,e^{2x}\\bigr)'=1\\cdot e^{2x}+x\\cdot 2e^{2x}=(1+2x)\\,e^{2x}")}` },
      ]) },
      { id: 'kette', kind: 'Brücke', title: 'Kettenregel und e-Funktion', run: quiz([AB(genKette), AB(genKette), AB(genExp), AB(genExp)]) },
      { id: 'produkt', kind: 'Brücke', title: 'Produktregel', run: quiz([AB(genProdukt), AB(genProdukt), AB(genProdukt), AB(genProdukt)]) },
      { id: 'mix', kind: 'Festigen', title: 'Gemischte Runde', run: quiz([genMix, genMix, genMix, genMix, genMix]) },
    ],
  },
  {
    id: 'extrema', area: 'analysis', title: 'Extrempunkte', sub: 'Hoch- und Tiefpunkte berechnen',
    steps: [
      { id: 'regel', kind: 'Benennen', title: 'So findest du Extrempunkte', run: info([
        { eyebrow: 'In zwei Schritten', title: 'Notwendige Bedingung', html: `${T("f'(x)=0")}<p>Im Tangenten-Surfer lagen Hügel und Täler genau dort, wo die Steigung 0 war. Rechnerisch heißt das: Ableitung null setzen und nach ${tex('x')} auflösen.</p>` },
        { title: 'Hoch oder tief?', html: `<p>Die zweite Ableitung entscheidet:</p>${T("f''(x_0)<0\\ \\Rightarrow\\ \\text{Hochpunkt}\\qquad f''(x_0)>0\\ \\Rightarrow\\ \\text{Tiefpunkt}")}<p class="muted">Merkhilfe: negativ wie ein trauriger Mund (Hügel), positiv wie ein lachender Mund (Tal).</p>` },
        { title: 'Der Punkt selbst', html: `<p>Die Stelle ${tex('x_0')} in ${tex('f')} einsetzen – nicht in ${tex("f'")}. So bekommst du die y-Koordinate:</p>${T('E\\bigl(x_0\\mid f(x_0)\\bigr)')}` },
      ]) },
      { id: 'stellen', kind: 'Brücke', title: 'Extremstellen finden', run: quiz([KU(genExtremstellen), KU(genExtremstellen), KU(genExtremstellen)]) },
      { id: 'art', kind: 'Brücke', title: 'Hochpunkt oder Tiefpunkt?', run: quiz([KU(genHochTief), KU(genHochTief), KU(genHochTief)]) },
      { id: 'mix', kind: 'Festigen', title: 'Gemischte Runde', run: quiz([genExtremaMix, genExtremaMix, genExtremaMix, genExtremaMix]) },
    ],
  },
  {
    id: 'integral', area: 'analysis', title: 'Fläche und Integral', sub: 'Von Streifen zur Stammfunktion',
    steps: [
      { id: 'flaeche', kind: 'Entdecken', title: 'Fläche füllen', run: flaeche },
      { id: 'regel', kind: 'Benennen', title: 'Was das Integral ist', run: info([
        { title: 'Unendlich viele Streifen', html: `<p>Je schmaler die Streifen, desto näher rücken Unter- und Obersumme zusammen. Ihr gemeinsamer Grenzwert ist das Integral:</p>${T('\\int_a^b f(x)\\,dx')}` },
        { title: 'Der Hauptsatz', html: `${T('\\int_a^b f(x)\\,dx=F(b)-F(a)')}<p>${tex('F')} ist eine Stammfunktion von ${tex('f')}, also ${tex("F'=f")}. Statt Streifen zu zählen, leitest du „rückwärts" ab. ${tex('a')} und ${tex('b')} sind die Grenzen.</p>${T('\\int_1^3 2x\\,dx=\\Bigl[x^2\\Bigr]_1^3=9-1=8')}` },
        { eyebrow: 'Merken', title: 'Aufleiten', html: `${T('\\int x^n\\,dx=\\tfrac{1}{n+1}\\,x^{n+1}+C')}<p>Exponent um 1 erhöhen, durch den neuen Exponenten teilen. Probe: Ableiten muss wieder ${tex('f')} ergeben.</p>` },
        { title: 'e-Funktion und ln integrieren', html: `${T('\\displaystyle\\int e^{kx}\\,dx=\\dfrac1k\\,e^{kx}\\qquad\\int\\dfrac1x\\,dx=\\ln|x|')}<p>Die e-Funktion bleibt beim Aufleiten erhalten – geteilt wird durch die innere Ableitung. Bei ${tex('\\tfrac1x')} versagt die Potenzregel, hier entsteht der Logarithmus. Steht im Zähler die Ableitung des Nenners, gilt ${tex("\\int\\tfrac{f'(x)}{f(x)}\\,dx=\\ln|f(x)|")}.</p><p class="muted">Produkte wie ${tex('x\\cdot e^x')} brauchen partielle Integration: ${tex("\\int u\\,v'=u\\,v-\\int u'\\,v")}.</p>${T("\\int_0^1 e^{2x}\\,dx=\\Bigl[\\tfrac12e^{2x}\\Bigr]_0^1=\\tfrac12(e^2-1)\\approx 3{,}19")}` },
        { title: 'Fläche zwischen zwei Graphen', html: `${T('A=\\int_{x_1}^{x_2}\\bigl(g(x)-f(x)\\bigr)\\,dx')}<p>${tex('x_1')} und ${tex('x_2')} sind die Schnittstellen (aus ${tex('f(x)=g(x)')}), ${tex('g')} ist der obere, ${tex('f')} der untere Graph.</p><p>Beispiel: ${tex('f(x)=x^2')}, ${tex('g(x)=2x')} schneiden sich bei 0 und 2.</p>${T('A=\\int_0^2(2x-x^2)\\,dx=\\Bigl[x^2-\\tfrac13x^3\\Bigr]_0^2=4-\\tfrac83=\\tfrac43')}` },
      ]) },
      { id: 'stamm', kind: 'Brücke', title: 'Stammfunktionen', run: quiz([IN(genStammfunktion), IN(genStammfunktion), IN(genStammfunktion)]) },
      { id: 'bestimmt', kind: 'Brücke', title: 'Integrale berechnen', run: quiz([IN(genIntegral), IN(genIntegral), IN(genIntegral)]) },
      { id: 'zwischen', kind: 'Brücke', title: 'Fläche zwischen zwei Graphen', run: quiz([genFlaecheZwischen, genFlaecheZwischen, genFlaecheZwischen]) },
      { id: 'efkt', kind: 'Brücke', title: 'Integrale mit e-Funktion', run: quiz([genIntegralE, genIntegralE, genIntegralE, genIntegralE]) },
      { id: 'lnint', kind: 'Brücke', nicht: ['HE-GK'], title: 'Integrale mit ln', run: quiz([genIntegralLn, genIntegralLn, genIntegralLn, genIntegralLn]) },
      { id: 'mix', kind: 'Festigen', title: 'Gemischte Runde', run: quiz([genIntegralMix, genIntegralE, genIntegralMix, genIntegralE, genIntegralMix]) },
    ],
  },
  {
    id: 's-labor', area: 'stochastik', title: 'Zufall sichtbar machen', sub: 'Binomialverteilung und Erwartungswert',
    steps: [
      { id: 'labor', kind: 'Entdecken', title: 'Zufalls-Labor', run: labor },
      { id: 'regel', kind: 'Benennen', title: 'Binomialverteilung', run: info([
        { title: 'Immer dasselbe Experiment', html: `<p>Ein Versuch mit nur zwei Ausgängen (Treffer oder nicht) wird ${tex('n')}-mal unabhängig wiederholt. Die Trefferzahl ${tex('X')} heißt dann binomialverteilt.</p>${T('\\mu=n\\cdot p')}<p class="muted">Der Berg im Labor lag immer bei ${tex('n\\cdot p')}.</p>` },
        { title: 'Genau k Treffer', html: `${T('P(X=k)=\\binom{n}{k}\\,p^k\\,(1-p)^{n-k}')}<p>${tex('p^k(1-p)^{n-k}')} ist ein Pfad mit ${tex('k')} Treffern. ${tex('\\binom{n}{k}')} zählt, wie viele solche Pfade es gibt.</p>` },
        { title: 'Wie breit ist der Berg?', html: `${T('\\sigma=\\sqrt{n\\cdot p\\cdot(1-p)}')}<p>Die Standardabweichung sagt, wie stark die Trefferzahlen um den Erwartungswert streuen.</p>` },
      ]) },
      { id: 'kenn', kind: 'Brücke', title: 'Erwartungswert und Streuung', run: quiz([H(genErwartung), H(genErwartung), H(genErwartung)]) },
      { id: 'formel', kind: 'Brücke', title: 'Die richtige Rechnung', run: quiz([H(genBinomial), H(genBinomial), H(genBinomial)]) },
    ],
  },
  {
    id: 's-baum', area: 'stochastik', title: 'Baumdiagramme', sub: 'Pfadregeln sicher anwenden',
    steps: [
      { id: 'regel', kind: 'Benennen', title: 'Die zwei Pfadregeln', run: info([
        { eyebrow: 'Merken', title: 'Entlang eines Pfades: mal', html: `<p>Die Wahrscheinlichkeit eines Pfades ist das Produkt der Wahrscheinlichkeiten an seinen Ästen.</p>${T('P(\\text{rot, rot})=\\tfrac{3}{7}\\cdot\\tfrac{2}{6}')}` },
        { eyebrow: 'Merken', title: 'Mehrere Pfade: plus', html: `<p>Gehören mehrere Pfade zum Ereignis, werden ihre Wahrscheinlichkeiten addiert.</p><p class="muted">„Verschiedene Farben" heißt: rot–blau <b>oder</b> blau–rot.</p>` },
        { title: 'Mit oder ohne Zurücklegen', html: `<p><b>Mit</b> Zurücklegen bleibt die Urne gleich. <b>Ohne</b> Zurücklegen fehlt beim zweiten Zug eine Kugel – Zähler und Nenner ändern sich.</p>` },
      ]) },
      { id: 'pfad', kind: 'Brücke', title: 'Ziehen aus der Urne', run: quiz([H(genBaum), H(genBaum), H(genBaum), H(genBaum)]) },
      { id: 'mix', kind: 'Festigen', title: 'Stochastik gemischt', run: quiz([genStochastikMix, genStochastikMix, genStochastikMix, genStochastikMix, genStochastikMix]) },
    ],
  },
  {
    id: 'g-vektor', area: 'geometrie', title: 'Vektoren steuern', sub: 'Verbindungsvektor, Linearkombination, Länge',
    steps: [
      { id: 'lotse', kind: 'Entdecken', title: 'Vektor-Kompass', run: lotse },
      { id: 'regel', kind: 'Benennen', title: 'Was ein Vektor ist', run: info([
        { title: 'Ein Vektor ist eine Verschiebung.', html: `<p>Er sagt, wie weit es in jede Richtung geht. Vom Punkt ${tex('A')} zum Punkt ${tex('B')}:</p>${T('\\overrightarrow{AB}=B-A')}<p class="muted">Merke: Spitze minus Fuß.</p>` },
        { title: 'Linearkombination', html: `${T('r\\cdot\\vec u+s\\cdot\\vec v')}<p>Vektoren lassen sich strecken und aneinanderhängen. Ein negativer Faktor dreht die Richtung um – so hast du auch Ziele „hinter" dir erreicht.</p>` },
        { title: 'Im Raum kommt eine Zeile dazu', html: `${T('|\\vec v|=\\sqrt{v_1^2+v_2^2+v_3^2}')}<p>Alles funktioniert genauso mit drei Koordinaten. Die Länge eines Vektors ist Pythagoras im Raum.</p>` },
      ]) },
      { id: 'ab', kind: 'Brücke', title: 'Verbindungsvektoren', run: quiz([H(genVektorAB), H(genVektorAB), H(genVektorAB)]) },
      { id: 'betrag', kind: 'Brücke', title: 'Länge eines Vektors', run: quiz([H(genBetrag), H(genBetrag), H(genBetrag)]) },
      { id: 'punkte', kind: 'Brücke', title: 'Punkte im Raum und Spiegeln', run: quiz([genKoordPunkt, genKoordPunkt, genKoordSpiegel, genKoordSpiegel]) },
      { id: 'viereck', kind: 'Brücke', title: 'Parallelogramm und Raute', run: quiz([genParallelogramm, genParallelogramm, genParallelogramm]) },
    ],
  },
  {
    id: 'g-skalar', area: 'geometrie', title: 'Skalarprodukt', sub: 'Rechnen und Orthogonalität erkennen',
    steps: [
      { id: 'regel', kind: 'Benennen', title: 'Das Skalarprodukt', run: info([
        { eyebrow: 'Merken', title: 'Zeile mal Zeile, dann addieren', html: `${T('\\vec u\\cdot\\vec v=u_1v_1+u_2v_2+u_3v_3')}<p>Das Ergebnis ist eine Zahl, kein Vektor.</p>${T('\\begin{pmatrix}2\\\\1\\\\3\\end{pmatrix}\\cdot\\begin{pmatrix}4\\\\-2\\\\1\\end{pmatrix}=8-2+3=9')}` },
        { title: 'Senkrecht?', html: `${T('\\vec u\\cdot\\vec v=0\\ \\Longleftrightarrow\\ \\vec u\\perp\\vec v')}<p>Ist das Skalarprodukt 0, stehen die Vektoren senkrecht aufeinander. Das ist die häufigste Anwendung im Abitur.</p>` },
        { title: 'Winkel zwischen Vektoren', html: `${T('\\cos\\alpha=\\dfrac{\\vec a\\cdot\\vec b}{|\\vec a|\\cdot|\\vec b|}')}<p>Oben das Skalarprodukt, unten das Produkt der Längen ${tex('|\\vec a|=\\sqrt{a_1^2+a_2^2+a_3^2}')}.</p><p>Beispiel: ${tex('\\vec a=(1\\mid 2\\mid 2)')}, ${tex('\\vec b=(2\\mid 0\\mid 1)')}: ${tex('\\cos\\alpha=\\tfrac{4}{3\\cdot\\sqrt5}\\approx 0{,}596')}, also ${tex('\\alpha\\approx 53{,}4^\\circ')}.</p>` },
      ]) },
      { id: 'rechnen', kind: 'Brücke', title: 'Skalarprodukt berechnen', run: quiz([H(genSkalar), H(genSkalar), H(genSkalar), H(genSkalar)]) },
      { id: 'mix', kind: 'Festigen', title: 'Geometrie gemischt', run: quiz([genGeometrieMix, genGeometrieMix, genGeometrieMix, genGeometrieMix, genGeometrieMix]) },
    ],
  },
  {
    id: 'kurve', area: 'analysis', title: 'Kurvendiskussion', sub: 'Wendepunkte, Monotonie, Symmetrie, Verhalten im Unendlichen',
    steps: [
      { id: 'regel', kind: 'Benennen', title: 'Der Fahrplan', run: info([
        { eyebrow: 'Fahrplan', title: 'Eine Kurvendiskussion in sechs Schritten', html: `<p><b>1.</b> Symmetrie · <b>2.</b> Verhalten für große ${tex('x')} · <b>3.</b> Nullstellen · <b>4.</b> Extrempunkte · <b>5.</b> Wendepunkte · <b>6.</b> Skizze</p><p class="muted">Extrempunkte kennst du schon. Hier kommen die übrigen Bausteine.</p>` },
        { title: 'Wendepunkte', html: `${T("f''(x_0)=0\\quad\\text{und}\\quad f'''(x_0)\\neq 0")}<p>Am Wendepunkt wechselt der Graph die Krümmung – von einer Links- in eine Rechtskurve oder umgekehrt. Dort ist die Steigung am größten oder am kleinsten.</p>` },
        { title: 'Monotonie und Symmetrie', html: `<p>${tex("f'(x)>0")}: steigend, ${tex("f'(x)<0")}: fallend.</p><p>Nur gerade Exponenten: achsensymmetrisch zur y-Achse. Nur ungerade: punktsymmetrisch zum Ursprung.</p>${T('f(-x)=f(x)\\qquad f(-x)=-f(x)')}` },
        { title: 'Verhalten im Unendlichen', html: `<p>Bei Brüchen aus Polynomen entscheidet der höchste Exponent:</p><p>Nenner höher: Grenzwert 0. Gleich hoch: Verhältnis der Leitkoeffizienten. Zähler höher: unendlich.</p>` },
        { title: 'e-Funktion und ln untersuchen', html: `${T("f(x)=(x-2)\\,e^x\\ \\Rightarrow\\ f'(x)=(x-1)\\,e^x")}<p>Bei Produkten mit ${tex('e^x')} klammert man nach der Produktregel ${tex('e^x')} aus – es wird nie null, entscheidend ist die Klammer. Für ${tex('x\\to\\infty')} gewinnt die e-Funktion gegen jede Potenz, der Logarithmus verliert gegen jede.</p><p class="muted">Bei ln-Funktionen zuerst den Definitionsbereich klären: Im Logarithmus muss etwas Positives stehen.</p>` },
      ]) },
      { id: 'wende', kind: 'Brücke', title: 'Wendepunkte und Monotonie', run: quiz([KU(genWendestelle), KU(genWendestelle), KU(genMonotonie), KU(genMonotonie)]) },
      { id: 'sym', kind: 'Brücke', title: 'Symmetrie und Grenzwerte', run: quiz([genSymmetrie, genSymmetrie, genGrenzwert, genGrenzwert]) },
      { id: 'efkt', kind: 'Brücke', title: 'Kurvendiskussion mit e-Funktion', run: quiz([genKurveE, genKurveE, genKurveE, genKurveE]) },
      { id: 'lnkurve', kind: 'Brücke', nicht: ['HE-GK'], title: 'Kurvendiskussion mit ln', run: quiz([genKurveLn, genKurveLn, genKurveLn, genKurveLn]) },
      { id: 'mix', kind: 'Festigen', title: 'Kurvendiskussion am Stück', run: quiz(Array(6).fill(mixLand([genSymmetrie, genGrenzwert, genExtremstellen, genHochTief, genWendestelle, genMonotonie, genKurveE]))) },
    ],
  },
  {
    id: 'extremwert', area: 'analysis', title: 'Extremwertaufgaben', sub: 'Die beste Lösung finden',
    steps: [
      { id: 'werkstatt', kind: 'Entdecken', title: 'Extremwert-Werkstatt', run: werkstatt },
      { id: 'regel', kind: 'Benennen', title: 'So gehst du vor', run: info([
        { eyebrow: 'In vier Schritten', title: 'Von der Aufgabe zur Zielfunktion', html: `<p><b>1.</b> Was soll möglichst groß oder klein werden? Das ist die Zielgröße.</p><p><b>2.</b> Nebenbedingung nutzen, bis nur noch eine Variable übrig ist.</p><p><b>3.</b> Zielfunktion ableiten und null setzen.</p><p><b>4.</b> Prüfen: Liegt die Lösung im sinnvollen Bereich? Was passiert am Rand?</p>` },
        { title: 'Beispiel Zaun an der Mauer', html: `${T("A(x)=x\\cdot(20-2x)=20x-2x^2")}${T("A'(x)=20-4x=0\\ \\Rightarrow\\ x=5")}<p>Genau das hast du in der Werkstatt mit dem Regler gefunden.</p>` },
      ]) },
      { id: 'aufgaben', kind: 'Brücke', title: 'Optimale Abmessungen', run: quiz([genExtremwert, genExtremwert, genExtremwert, genExtremwert]) },
    ],
  },
  {
    id: 'anwenden', area: 'analysis', title: 'Tangente, Steckbrief, Scharen', sub: 'Typische Abi-Aufgaben',
    steps: [
      { id: 'regel', kind: 'Benennen', title: 'Drei Werkzeuge', run: info([
        { title: 'Tangente', html: `${T("t(x)=f'(x_0)\\cdot(x-x_0)+f(x_0)")}<p>Steigung aus der Ableitung, dann den Berührpunkt einsetzen. Die Normale steht senkrecht dazu: ${tex("m_n=-\\tfrac{1}{m_t}")}.</p>` },
        { title: 'Steckbrief', html: `<p>Jede Angabe wird zu einer Gleichung:</p><p>Punkt ${tex('P(a\\mid b)')}: ${tex('f(a)=b')} · Extrempunkt bei ${tex('a')}: ${tex("f'(a)=0")} · Wendepunkt bei ${tex('a')}: ${tex("f''(a)=0")} · Steigung ${tex('m')} bei ${tex('a')}: ${tex("f'(a)=m")}</p>` },
        { title: 'Funktionenscharen', html: `<p>Der Parameter ${tex('k')} ist eine feste, aber unbekannte Zahl. Abgeleitet wird nach ${tex('x')} – ${tex('k')} bleibt wie eine Zahl stehen.</p>${T("f_k(x)=x^2-2kx\\ \\Rightarrow\\ f_k'(x)=2x-2k")}` },
      ]) },
      { id: 'tangente', kind: 'Brücke', title: 'Tangentengleichung', run: quiz([genTangente, genTangente, genTangente]) },
      { id: 'steckbrief', kind: 'Brücke', title: 'Bedingungen aufstellen', run: quiz([genSteckbrief, genSteckbrief, genSteckbrief]) },
      { id: 'schar', kind: 'Brücke', title: 'Scharen untersuchen', run: quiz([genSchar, genSchar, genSchar]) },
    ],
  },
  {
    id: 'expln', area: 'analysis', title: 'ln-Funktion und Wachstum', sub: 'Logarithmus ableiten, Wachstum beschreiben',
    steps: [
      { id: 'regel', kind: 'Benennen', title: 'ln und Wachstum', run: info([
        { eyebrow: 'Merken', title: 'Die ln-Funktion', html: `${T("(\\ln x)'=\\dfrac1x\\qquad \\bigl(\\ln(ax+b)\\bigr)'=\\dfrac{a}{ax+b}")}<p>${tex('\\ln')} ist die Umkehrung von ${tex('e^x')}: Aus ${tex('e^{kt}=2')} wird ${tex('kt=\\ln(2)')}. Bei ${tex('\\ln(ax+b)')} kommt nach der Kettenregel die innere Ableitung ${tex('a')} in den Zähler.</p>${T("\\bigl(5\\ln(3x+7)\\bigr)'=5\\cdot\\dfrac{3}{3x+7}=\\dfrac{15}{3x+7}")}` },
        { eyebrow: 'Merken', title: 'Die e-Funktion', html: `${T("(e^x)'=e^x\\qquad (e^{kx})'=k\\,e^{kx}\\qquad a^x=e^{x\\ln a}")}<p>Die e-Funktion ist ihre eigene Ableitung; mit innerer Funktion gilt die Kettenregel (innere Ableitung ${tex('k')} als Faktor). Jede Basis ${tex('a>0')} lässt sich über ${tex('a=e^{\\ln a}')} auf ${tex('e')} umschreiben.</p>${T("\\bigl(4e^{0{,}5x}\\bigr)'=2e^{0{,}5x}\\qquad 2^x=e^{x\\ln 2}\\approx e^{0{,}693x}")}` },
        { title: 'Exponentielles Wachstum', html: `${T('N(t)=N_0\\cdot a^t=N_0\\cdot e^{kt}\\qquad k=\\ln a')}<p>${tex('N_0')} ist der Anfangsbestand, ${tex('a')} der Wachstumsfaktor pro Zeitschritt, ${tex('k')} die Wachstumskonstante (${tex('k>0')}: Wachstum, ${tex('k<0')}: Zerfall). Bei ${tex('p\\,\\%')} Zunahme ist ${tex('a=1+\\tfrac{p}{100}')}, bei Abnahme ${tex('a=1-\\tfrac{p}{100}')}.</p><p>Beispiel: 500 Tiere, jedes Jahr 20 % mehr:</p>${T('N(t)=500\\cdot 1{,}2^t=500\\cdot e^{0{,}182\\,t}\\qquad(k=\\ln 1{,}2\\approx 0{,}182)')}` },
        { title: 'Verdopplungs- und Halbwertszeit', html: `${T('T_2=\\dfrac{\\ln 2}{k}\\qquad T_{1/2}=\\dfrac{\\ln 2}{|k|}')}<p>Nach ${tex('T_2')} hat sich der Bestand verdoppelt, nach ${tex('T_{1/2}')} halbiert – egal, wie groß er am Anfang war. Umgekehrt: Aus der Halbwertszeit bekommt man ${tex('k=-\\tfrac{\\ln 2}{T_{1/2}}')}.</p><p>Beispiel: Halbwertszeit 5 Jahre. Wann sind nur noch 10 % übrig?</p>${T('k=-\\dfrac{\\ln 2}{5}\\approx-0{,}139\\qquad e^{-0{,}139\\,t}=0{,}1\\ \\Rightarrow\\ t=\\dfrac{\\ln 0{,}1}{-0{,}139}\\approx 16{,}6')}` },
      ]) },
      { id: 'ln', nicht: ['HE-GK'], kind: 'Brücke', title: 'ln ableiten', run: quiz([genLn, genLn, genLn]) },
      { id: 'wachstum', kind: 'Brücke', title: 'Wachstum und Zerfall', run: quiz([genWachstum, genWachstum, genWachstum]) },
    ],
  },
  {
    id: 's-bedingt', area: 'stochastik', title: 'Bedingte Wahrscheinlichkeit', sub: 'Vierfeldertafel und „rückwärts" schließen',
    steps: [
      { id: 'regel', kind: 'Benennen', title: 'Die Grundmenge wechselt', run: info([
        { title: 'Bedingte Wahrscheinlichkeit', html: `${T('P_B(A)=\\dfrac{P(A\\cap B)}{P(B)}')}<p>„Unter der Bedingung ${tex('B')}" heißt: Wir schauen nur noch auf die Fälle, in denen ${tex('B')} zutrifft. Die Grundmenge wird kleiner.</p>` },
        { title: 'Vierfeldertafel', html: `<p>In den vier inneren Feldern stehen die Schnittmengen, am Rand die Summen. Für ${tex('P_B(A)')} teilst du das Feld ${tex('A\\cap B')} durch die <b>Spaltensumme</b> von ${tex('B')}.</p>` },
        { title: 'Vorsicht, Umkehrung', html: `<p>${tex('P_B(A)')} und ${tex('P_A(B)')} sind verschieden. „Kranke werden zu 90 % erkannt" heißt nicht, dass 90 % der positiv Getesteten krank sind.</p>` },
      ]) },
      { id: 'tafel', kind: 'Brücke', title: 'Vierfeldertafel lesen', run: quiz([H(genVierfelder), H(genVierfelder), H(genVierfelder)]) },
      { id: 'test', kind: 'Brücke', title: 'Vom Testergebnis zurückschließen', run: quiz([H(genBedingt), H(genBedingt), H(genBedingt)]) },
    ],
  },
  {
    id: 's-verteilung', area: 'stochastik', title: 'Verteilungen', sub: 'Kumuliert rechnen, Sigma-Regeln, Normalverteilung',
    steps: [
      { id: 'regel', kind: 'Benennen', title: 'Höchstens, mindestens, zwischen', run: info([
        { title: 'Kumulierte Wahrscheinlichkeit', html: `${T('P(X\\le k)=P(X=0)+\\dots+P(X=k)')}<p>Tabellen und Taschenrechner liefern ${tex('P(X\\le k)')}. Alles andere wird darauf zurückgeführt:</p><p>${tex('P(X\\ge k)=1-P(X\\le k-1)')}<br>${tex('P(a\\le X\\le b)=P(X\\le b)-P(X\\le a-1)')}</p>` },
        { eyebrow: 'Merken', title: 'Sigma-Regeln', html: `<p>Um den Erwartungswert ${tex('\\mu')} liegen</p><p>in ${tex('\\mu\\pm\\sigma')} etwa 68,3 %, in ${tex('\\mu\\pm2\\sigma')} etwa 95,4 %, in ${tex('\\mu\\pm3\\sigma')} etwa 99,7 % der Werte.</p>` },
        { title: 'Normalverteilung', html: `${T('z=\\dfrac{x-\\mu}{\\sigma}')}<p>Mit ${tex('z')} misst man, wie viele Standardabweichungen ein Wert vom Erwartungswert entfernt liegt. So wird jede Normalverteilung vergleichbar.</p>` },
      ]) },
      { id: 'kumuliert', kind: 'Brücke', title: 'Die richtige Übersetzung', run: quiz([genKumuliert, genKumuliert, genKumuliert]) },
      { id: 'sigma', nicht: ['HE-GK'], kind: 'Brücke', title: 'Sigma-Regeln und Normalverteilung', run: quiz([genSigma, genSigma, genNormal, genNormal]) },
    ],
  },
  {
    id: 's-test', area: 'stochastik', nicht: ['HE-GK'], title: 'Hypothesentests', sub: 'Begriffe und Ablehnungsbereich',
    steps: [
      { id: 'regel', kind: 'Benennen', title: 'So funktioniert ein Test', run: info([
        { title: 'Die Idee', html: `<p>Man nimmt eine Behauptung an (Nullhypothese ${tex('H_0')}) und prüft, ob das Ergebnis der Stichprobe dazu passt. Ist es unter ${tex('H_0')} sehr unwahrscheinlich, wird ${tex('H_0')} abgelehnt.</p>` },
        { title: 'Zwei mögliche Fehler', html: `<p><b>Fehler 1. Art:</b> ${tex('H_0')} wird abgelehnt, obwohl sie stimmt. Seine Wahrscheinlichkeit ist höchstens das Signifikanzniveau ${tex('\\alpha')}.</p><p><b>Fehler 2. Art:</b> ${tex('H_0')} wird beibehalten, obwohl sie falsch ist.</p>` },
        { title: 'Ablehnungsbereich (rechtsseitig)', html: `<p>Vermutet man ${tex('p>p_0')}, sprechen große Trefferzahlen gegen ${tex('H_0')}. Gesucht ist das kleinste ${tex('k')} mit</p>${T('P(X\\ge k)\\le\\alpha')}` },
      ]) },
      { id: 'test', kind: 'Brücke', title: 'Tests verstehen und auswerten', run: quiz([genHypothese, genHypothese, genHypothese, genHypothese]) },
    ],
  },
  {
    id: 's-kombi', area: 'stochastik', title: 'Kombinatorik', sub: 'Geschickt zählen',
    steps: [
      { id: 'regel', kind: 'Benennen', title: 'Zwei Fragen entscheiden', run: info([
        { title: 'Reihenfolge? Wiederholung?', html: `<p>Mit Wiederholung, Reihenfolge wichtig: ${tex('n^k')}</p><p>Ohne Wiederholung, Reihenfolge wichtig: ${tex('\\dfrac{n!}{(n-k)!}')}</p><p>Ohne Wiederholung, Reihenfolge egal: ${tex('\\binom{n}{k}')}</p><p>Alle anordnen: ${tex('n!')}</p><p>${tex('n')} ist die Zahl der Möglichkeiten, aus denen gewählt wird, ${tex('k')} die Zahl der Auswahlen.</p><p>Beispiel: 3 aus 5 Personen. Als Siegertreppchen (Reihenfolge wichtig): ${tex('\\tfrac{5!}{2!}=60')}. Als Team (Reihenfolge egal): ${tex('\\binom53=10')}. Eine 4-stellige PIN: ${tex('10^4')}.</p>` },
      ]) },
      { id: 'zaehlen', kind: 'Brücke', title: 'Das passende Zählmodell', run: quiz([H(genKombinatorik), H(genKombinatorik), H(genKombinatorik), H(genKombinatorik)]) },
      { id: 'mix', kind: 'Festigen', title: 'Stochastik – alles gemischt', run: quiz(Array(6).fill(mixLand([H(genErwartung), H(genBinomial), H(genBaum), H(genVierfelder), H(genBedingt), genKumuliert, genSigma, genHypothese, genNormal, H(genKombinatorik)]))) },
    ],
  },
  {
    id: 'g-gerade', area: 'geometrie', title: 'Geraden im Raum', sub: '3D-Ansicht, Punktprobe, Lagebeziehungen',
    steps: [
      { id: 'raum', kind: 'Entdecken', title: 'Geraden-Drehbühne', run: raum },
      { id: 'regel', kind: 'Benennen', title: 'Geraden beschreiben', run: info([
        { title: 'Stützpunkt und Richtung', html: `${T('g\\colon\\ \\vec x=\\vec p+t\\cdot\\vec u')}<p>${tex('\\vec p')} sagt, wo die Gerade liegt, ${tex('\\vec u')}, wohin sie läuft. Für jedes ${tex('t')} entsteht ein Punkt der Geraden.</p>` },
        { title: 'Punktprobe', html: `<p>Liegt ${tex('Q')} auf ${tex('g')}? Aus einer Zeile ${tex('t')} bestimmen, dann die anderen beiden Zeilen prüfen. Alle drei müssen mit demselben ${tex('t')} stimmen.</p>` },
        { title: 'Vier mögliche Lagen', html: `<p><b>Richtungen Vielfache?</b> Ja: parallel oder identisch (Punktprobe entscheidet).</p><p>Nein: Gleichsetzen. Lösbar: Schnittpunkt. Widerspruch: windschief.</p>` },
      ]) },
      { id: 'punkt', kind: 'Brücke', title: 'Punktprobe', run: quiz([H(genGeradePunkt), H(genGeradePunkt), H(genGeradePunkt)]) },
      { id: 'lage', kind: 'Brücke', title: 'Lage zweier Geraden', run: quiz([genLage, genLage, genLage, genLage]) },
      { id: 'gleich', kind: 'Brücke', title: 'Dieselbe Gerade – drei Punkte auf einer Geraden', run: quiz([genGeradeGleich, genGeradeGleich, genKollinear, genKollinear]) },
    ],
  },
  {
    id: 'g-ebene', area: 'geometrie', title: 'Ebenen', sub: 'Koordinatenform, Schnittpunkte, Kreuzprodukt',
    steps: [
      { id: 'regel', kind: 'Benennen', title: 'Ebenen beschreiben', run: info([
        { title: 'Koordinatenform', html: `${T('E\\colon\\ n_1x_1+n_2x_2+n_3x_3=d')}<p>Die Zahlen vor ${tex('x_1,x_2,x_3')} bilden den Normalenvektor ${tex('\\vec n')}: Er steht senkrecht auf der Ebene. Ein Punkt liegt in ${tex('E')}, wenn seine Koordinaten die Gleichung erfüllen.</p>` },
        { title: 'Gerade trifft Ebene', html: `<p>Die drei Zeilen der Geraden in die Ebenengleichung einsetzen. Es bleibt eine Gleichung für ${tex('t')}. Dieses ${tex('t')} in die Gerade einsetzen – fertig ist der Schnittpunkt.</p>` },
        { eyebrow: 'Merken', title: 'Kreuzprodukt', html: `${T('\\vec u\\times\\vec v=\\begin{pmatrix}u_2v_3-u_3v_2\\\\u_3v_1-u_1v_3\\\\u_1v_2-u_2v_1\\end{pmatrix}')}<p>Das Ergebnis steht senkrecht auf beiden Vektoren. So bekommt man aus zwei Spannvektoren den Normalenvektor.</p>` },
      ]) },
      { id: 'punkt', kind: 'Brücke', title: 'Punkte in der Ebene', run: quiz([H(genEbene), H(genEbene), H(genEbene)]) },
      { id: 'schnitt', kind: 'Brücke', title: 'Schnittpunkt Gerade–Ebene', run: quiz([H(genSchnittpunkt), H(genSchnittpunkt), H(genSchnittpunkt)]) },
      { id: 'kreuz', nicht: ['HE-GK'], kind: 'Brücke', title: 'Kreuzprodukt', run: quiz([H(genKreuz), H(genKreuz), H(genKreuz)]) },
    ],
  },
  {
    id: 'g-mass', area: 'geometrie', title: 'Abstände und Winkel', sub: 'Messen im Raum',
    steps: [
      { id: 'regel', kind: 'Benennen', title: 'Messen im Raum', run: info([
        { title: 'Abstand Punkt–Ebene', html: `${T('d(P;E)=\\dfrac{|n_1p_1+n_2p_2+n_3p_3-d|}{|\\vec n|}')}<p>Die Ebene steht in Koordinatenform ${tex('n_1x_1+n_2x_2+n_3x_3=d')} da, ${tex('p_1,p_2,p_3')} sind die Koordinaten von ${tex('P')}, ${tex('|\\vec n|')} ist die Länge des Normalenvektors. Punkt einsetzen, die rechte Seite abziehen, Betrag bilden, durch ${tex('|\\vec n|')} teilen.</p><p>Beispiel: ${tex('E:\\ 2x_1-x_2+2x_3=6')}, ${tex('P(3\\mid 1\\mid 4)')}, ${tex('|\\vec n|=\\sqrt{4+1+4}=3')}.</p>${T('d=\\dfrac{|6-1+8-6|}{3}=\\dfrac73\\approx 2{,}33')}` },
        { title: 'Abstand bei parallelen Objekten', html: `${T('d(E_1;E_2)=\\dfrac{|d_2-d_1|}{|\\vec n|}')}<p><b>Ebene–Ebene:</b> Haben beide Ebenen dieselbe linke Seite ${tex('n_1x_1+n_2x_2+n_3x_3')} (gleicher Normalenvektor), zählt nur der Unterschied der rechten Seiten ${tex('d_1')} und ${tex('d_2')}. Sonst: einen Punkt der einen Ebene in die Abstandsformel der anderen einsetzen.</p><p><b>Gerade–Ebene:</b> Die Gerade ist parallel, wenn ${tex('\\vec n\\cdot\\vec u=0')}. Dann haben alle ihre Punkte denselben Abstand – man nimmt den Stützpunkt.</p><p>Beispiel: ${tex('E:\\ 2x_1-x_2+2x_3=6')} und ${tex('g:\\ \\vec x=(1\\mid 0\\mid 5)+t\\,(1\\mid 2\\mid 0)')}. ${tex('\\vec n\\cdot\\vec u=2-2+0=0')}, also parallel. Stützpunkt einsetzen: ${tex('d=\\tfrac{|2+10-6|}{3}=2')}. Zur Ebene ${tex('2x_1-x_2+2x_3=15')} hat ${tex('E')} den Abstand ${tex('\\tfrac{|15-6|}{3}=3')}.</p>` },
        { title: 'Winkel zwischen Vektoren', html: `${T('\\cos\\varphi=\\dfrac{\\vec u\\cdot\\vec v}{|\\vec u|\\cdot|\\vec v|}')}<p>Oben das Skalarprodukt, unten das Produkt der beiden Längen. Bei ${tex('\\vec u\\cdot\\vec v=0')} ist der Winkel 90°.</p><p>Beispiel: ${tex('\\vec u=(1\\mid 2\\mid 2)')}, ${tex('\\vec v=(2\\mid 0\\mid 1)')}.</p>${T('\\cos\\varphi=\\dfrac{2+0+2}{3\\cdot\\sqrt5}\\approx 0{,}596\\quad\\Rightarrow\\quad\\varphi\\approx 53{,}4^\\circ')}` },
        { title: 'Schnittwinkel von Geraden und Ebenen', html: `${T('\\cos\\varphi=\\dfrac{|\\vec u\\cdot\\vec v|}{|\\vec u|\\cdot|\\vec v|}\\qquad\\sin\\varphi=\\dfrac{|\\vec u\\cdot\\vec n|}{|\\vec u|\\cdot|\\vec n|}')}<p><b>Gerade–Gerade:</b> links mit den Richtungsvektoren ${tex('\\vec u,\\vec v')}. <b>Ebene–Ebene:</b> links mit den Normalenvektoren ${tex('\\vec n_1,\\vec n_2')}. <b>Gerade–Ebene:</b> rechts mit Richtungsvektor ${tex('\\vec u')} und Normalenvektor ${tex('\\vec n')} – Sinus, weil ${tex('\\vec n')} senkrecht zur Ebene steht. Der Betrag sorgt für einen Winkel bis 90°.</p><p>Beispiel Gerade–Gerade: ${tex('\\vec u=(1\\mid 0\\mid 1)')}, ${tex('\\vec v=(0\\mid 1\\mid 1)')}: ${tex('\\cos\\varphi=\\tfrac{1}{\\sqrt2\\cdot\\sqrt2}=\\tfrac12')}, also ${tex('\\varphi=60^\\circ')}.</p><p>Beispiel Gerade–Ebene: ${tex('\\vec u=(1\\mid 2\\mid 2)')}, ${tex('\\vec n=(2\\mid -1\\mid 2)')}: ${tex('\\sin\\varphi=\\tfrac{|2-2+4|}{3\\cdot 3}=\\tfrac49')}, also ${tex('\\varphi\\approx 26{,}4^\\circ')}.</p><p>Beispiel Ebene–Ebene: ${tex('\\vec n_1=(1\\mid 0\\mid 0)')}, ${tex('\\vec n_2=(1\\mid 1\\mid 0)')}: ${tex('\\cos\\varphi=\\tfrac{1}{1\\cdot\\sqrt2}')}, also ${tex('\\varphi=45^\\circ')}.</p>` },
      ]) },
      { id: 'abstand', kind: 'Brücke', title: 'Abstände', run: quiz([genAbstand, genAbstand, genAbstand]) },
      { id: 'winkel', kind: 'Brücke', title: 'Winkel', run: quiz([genWinkel, genWinkel, genWinkel]) },
      { id: 'mix', kind: 'Festigen', title: 'Geometrie – alles gemischt', run: quiz(Array(6).fill(mixLand([H(genVektorAB), H(genBetrag), H(genSkalar), H(genGeradePunkt), H(genEbene), genLage, H(genSchnittpunkt), genAbstand, genWinkel, H(genKreuz)]))) },
    ],
  },
  {
    id: 'operatoren', area: 'pruefung', title: 'Operatoren', sub: 'Was die Aufgabe wirklich verlangt',
    steps: [
      { id: 'regel', kind: 'Benennen', title: 'Warum Operatoren Punkte kosten', run: info([
        { title: 'Das Verb entscheidet', html: `<p>„Geben Sie an" und „Zeigen Sie" verlangen ganz verschiedene Dinge. Wer nur das Ergebnis hinschreibt, wo ein Nachweis verlangt ist, verschenkt Punkte – und wer alles begründet, wo „angeben" steht, verliert Zeit.</p>` },
        { title: 'Drei Stufen', html: `<p><b>Nur Ergebnis:</b> angeben, nennen.</p><p><b>Mit Weg:</b> berechnen, bestimmen, ermitteln, zeichnen.</p><p><b>Mit Begründung:</b> zeigen, nachweisen, begründen, beurteilen.</p><p class="muted">Die Formulierungen lehnen sich an die Operatorenlisten der Länder an; im Detail unterscheiden sie sich leicht.</p>` },
      ]) },
      { id: 'training', kind: 'Festigen', title: 'Operatoren-Training', run: quiz([genOperator, genOperator, genOperator, genOperator, genOperator, genOperator]) },
    ],
  },
  /* ───────────── Grundlagen (Mittelstufen-Wissen, das die Oberstufe voraussetzt) ───────────── */
  {
    id: 'a-grund', area: 'analysis', grund: true, title: 'Grundlagen: Rechnen und Gleichungen', sub: 'Brüche, Klammern, Potenzen, Gleichungen, Geraden',
    steps: [
      { id: 'terme', kind: 'Benennen', title: 'Rechnen mit Termen', run: info([
        { title: 'Brüche', html: `${T('\\dfrac ab+\\dfrac cd=\\dfrac{ad+cb}{bd}\\qquad \\dfrac ab\\cdot\\dfrac cd=\\dfrac{ac}{bd}')}<p>Addieren geht nur mit <b>gleichem Nenner</b>. Multiplizieren: Zähler mal Zähler, Nenner mal Nenner. Dividieren: mit dem Kehrwert multiplizieren.</p>` },
        { title: 'Klammern und binomische Formeln', html: `${T('(a\\pm b)^2=a^2\\pm 2ab+b^2\\qquad (a+b)(a-b)=a^2-b^2')}<p>Jedes Glied der einen Klammer wird mit jedem Glied der anderen multipliziert.</p><p class="muted">Der häufigste Fehler: ${tex('(a+b)^2=a^2+b^2')} – das mittlere Glied fehlt.</p>` },
        { title: 'Potenzgesetze', html: `${T('x^a\\cdot x^b=x^{a+b}\\qquad (x^a)^b=x^{ab}\\qquad x^{-n}=\\dfrac1{x^n}\\qquad \\sqrt[n]{x^m}=x^{\\frac mn}')}<p>Diese vier Regeln brauchst du bei jeder Ableitung und jedem Integral.</p>` },
      ]) },
      { id: 'bruch', kind: 'Brücke', title: 'Brüche und Klammern', run: quiz([H(genBruch), H(genBruch), H(genKlammer), H(genKlammer)]) },
      { id: 'potenz', kind: 'Brücke', title: 'Potenzgesetze', run: quiz([H(genPotenz), H(genPotenz), H(genPotenz)]) },
      { id: 'gleichung', kind: 'Benennen', title: 'Gleichungen lösen', run: info([
        { title: 'Lineare Gleichung', html: `<p>Alles mit ${tex('x')} auf eine Seite, alle Zahlen auf die andere. Was die Seite wechselt, wechselt das Vorzeichen.</p>${T('3x+4=x-6\\ \\Rightarrow\\ 2x=-10\\ \\Rightarrow\\ x=-5')}` },
        { title: 'Quadratische Gleichung', html: `${T('x^2+px+q=0\\ \\Rightarrow\\ x_{1,2}=-\\dfrac p2\\pm\\sqrt{\\left(\\dfrac p2\\right)^2-q}')}<p>Vorher durch die Zahl vor ${tex('x^2')} teilen. Probe: Die Lösungen ergeben als Summe ${tex('-p')} und als Produkt ${tex('q')}.</p>` },
        { title: 'Gerade durch zwei Punkte', html: `${T('m=\\dfrac{y_2-y_1}{x_2-x_1}\\qquad y=m\\,x+b')}<p>Erst die Steigung, dann einen Punkt einsetzen und ${tex('b')} ausrechnen.</p>` },
      ]) },
      { id: 'loesen', kind: 'Brücke', title: 'Gleichungen', run: quiz([H(genLinGl), H(genLinGl), H(genQuadGl), H(genQuadGl)]) },
      { id: 'gerade', kind: 'Brücke', title: 'Geraden durch zwei Punkte', run: quiz([H(genSteigung), H(genSteigung), H(genSteigung)]) },
      { id: 'mix', kind: 'Festigen', title: 'Grundlagen gemischt', run: quiz(Array(6).fill(mixOf([GRUND.analysis]))) },
    ],
  },
  {
    id: 's-grund', area: 'stochastik', grund: true, title: 'Grundlagen: Daten und Zufall', sub: 'Prozent, Häufigkeit, Laplace, Vierfeldertafel',
    steps: [
      { id: 'daten', kind: 'Benennen', title: 'Anteile und Kennwerte', run: info([
        { title: 'Prozent', html: `${T('W=G\\cdot\\dfrac{p}{100}')}<p>${tex('G')} ist das Ganze (100 %), ${tex('W')} der Anteil, ${tex('p')} der Prozentsatz. „Um 20 % erhöht" heißt: mal ${tex('1{,}2')}.</p>` },
        { title: 'Absolute und relative Häufigkeit', html: `${T('h=\\dfrac{\\text{Anzahl der Treffer}}{\\text{Anzahl der Versuche}}')}<p>Die absolute Häufigkeit zählt. Die relative Häufigkeit gibt den <b>Anteil</b> an – und ist bei vielen Versuchen ein Schätzwert für die Wahrscheinlichkeit.</p>` },
        { title: 'Mittelwert und Median', html: `<p><b>Arithmetisches Mittel:</b> alle Werte addieren, durch die Anzahl teilen.</p><p><b>Median:</b> der mittlere Wert der sortierten Liste. Er bleibt ruhig, wenn ein einzelner Wert extrem ausreißt.</p>` },
      ]) },
      { id: 'prozent', kind: 'Brücke', title: 'Prozent und Häufigkeit', run: quiz([H(genProzent), H(genProzent), genHaeufigkeit, genHaeufigkeit]) },
      { id: 'kennwerte', kind: 'Brücke', title: 'Mittelwert, Median, Spannweite', run: quiz([H(genKennwerte), H(genKennwerte), H(genKennwerte)]) },
      { id: 'zufall', kind: 'Benennen', title: 'Wahrscheinlichkeit', run: info([
        { title: 'Laplace-Regel', html: `${T('P(E)=\\dfrac{\\text{günstige Ergebnisse}}{\\text{mögliche Ergebnisse}}')}<p>Gilt, wenn alle Ergebnisse gleich wahrscheinlich sind: Würfel, Münze, Urne, Glücksrad mit gleich großen Feldern.</p>` },
        { title: 'Gegenereignis', html: `${T('P(\\overline{E})=1-P(E)')}<p>„Mindestens einmal" rechnet man fast immer über das Gegenteil „kein einziges Mal".</p>` },
        { title: 'Vierfeldertafel', html: `<p>Zwei Merkmale mit je zwei Ausprägungen. Innen stehen die vier Kombinationen, am Rand die Summen, unten rechts die Gesamtzahl.</p><p class="muted">Jede Zeile und jede Spalte ergibt ihre Summe – damit lässt sich aus vier passenden Angaben die ganze Tafel füllen.</p>` },
      ]) },
      { id: 'laplace', kind: 'Brücke', title: 'Laplace und Gegenereignis', run: quiz([H(genLaplace), H(genLaplace), H(genGegen), H(genGegen)]) },
      { id: 'tafel', kind: 'Entdecken', title: 'Vierfeldertafel füllen', run: tafel },
      { id: 'mix', kind: 'Festigen', title: 'Grundlagen gemischt', run: quiz(Array(6).fill(mixOf([GRUND.stochastik]))) },
    ],
  },
  {
    id: 'g-grund', area: 'geometrie', grund: true, title: 'Grundlagen: Dreiecke, Flächen, Vektoren', sub: 'Pythagoras, Sinus und Kosinus, Volumen, Mittelpunkt',
    steps: [
      { id: 'dreieck', kind: 'Benennen', title: 'Das rechtwinklige Dreieck', run: info([
        { title: 'Satz des Pythagoras', html: `${T('a^2+b^2=c^2')}<p>${tex('c')} ist die <b>Hypotenuse</b> – die längste Seite, gegenüber dem rechten Winkel. Genau so entsteht später die Länge eines Vektors.</p>` },
        { title: 'Sinus, Kosinus, Tangens', html: `${T('\\sin\\alpha=\\dfrac{\\text{Gegenkathete}}{\\text{Hypotenuse}}\\qquad \\cos\\alpha=\\dfrac{\\text{Ankathete}}{\\text{Hypotenuse}}\\qquad \\tan\\alpha=\\dfrac{\\text{Gegenkathete}}{\\text{Ankathete}}')}<p>Erst klären, welche zwei Seiten vorkommen – dann die passende Funktion wählen und umstellen.</p>` },
        { title: 'Flächen und Volumen', html: `${T('A_{\\triangle}=\\tfrac12\\,g\\,h\\qquad A_{\\circ}=\\pi r^2\\qquad V_{\\text{Zyl}}=\\pi r^2h\\qquad V_{\\text{Pyr}}=\\tfrac13\\,G\\,h')}<p>Spitze Körper (Pyramide, Kegel) haben ein Drittel des Volumens des passenden Prismas oder Zylinders.</p>` },
      ]) },
      { id: 'pythagoras', kind: 'Brücke', title: 'Satz des Pythagoras', run: quiz([H(genPythagoras), H(genPythagoras), H(genPythagoras)]) },
      { id: 'trig', kind: 'Brücke', title: 'Sinus, Kosinus, Tangens', run: quiz([genTrig, genTrig, genTrig]) },
      { id: 'flaeche', kind: 'Brücke', title: 'Flächen und Volumen', run: quiz([genFlaeche, genFlaeche, genFlaeche]) },
      { id: 'punkte', kind: 'Benennen', title: 'Punkte und Vektoren', run: info([
        { title: 'Mittelpunkt', html: `${T('M=\\tfrac12\\,(A+B)')}<p>In jeder Koordinate den Mittelwert der beiden Punkte bilden.</p>` },
        { title: 'Mit Vektoren rechnen', html: `${T('\\begin{pmatrix}u_1\\\\u_2\\end{pmatrix}+\\begin{pmatrix}v_1\\\\v_2\\end{pmatrix}=\\begin{pmatrix}u_1+v_1\\\\u_2+v_2\\end{pmatrix}\\qquad k\\cdot\\begin{pmatrix}u_1\\\\u_2\\end{pmatrix}=\\begin{pmatrix}k\\,u_1\\\\k\\,u_2\\end{pmatrix}')}<p>Immer Zeile für Zeile. Ein Faktor vor dem Vektor gilt für jede Zeile.</p>` },
      ]) },
      { id: 'vektor', kind: 'Brücke', title: 'Mittelpunkt und Vektoren', run: quiz([genMittelpunkt, genMittelpunkt, genVektorRechnen, genVektorRechnen]) },
      { id: 'mix', kind: 'Festigen', title: 'Grundlagen gemischt', run: quiz(Array(6).fill(mixOf([GRUND.geometrie]))) },
    ],
  },
  /* ───────────── Lehrplan-Ergänzungen (docs/LEHRPLAN.md, „Was noch fehlt") ───────────── */
  {
    id: 'a-gebrochen', area: 'analysis', nicht: ['HE-GK', 'HE-LK'], title: 'Gebrochen-rationale Funktionen', sub: 'Polstellen, Asymptoten, Quotientenregel',
    steps: [
      { id: 'regel', kind: 'Benennen', title: 'Brüche mit x im Nenner', run: info([
        { title: 'Polstelle und Lücke', html: `${T('f(x)=\\dfrac{z(x)}{n(x)}')}<p>Wo der <b>Nenner null</b> wird, ist die Funktion nicht definiert. Ist der Zähler dort nicht null, schießt der Graph ins Unendliche: eine <b>Polstelle</b> mit senkrechter Asymptote.</p><p class="muted">Werden Zähler und Nenner an derselben Stelle null, lässt sich kürzen – dann bleibt nur eine Lücke.</p>` },
        { title: 'Verhalten für große x', html: `<p>Vergleiche die Grade: <b>Nennergrad größer</b> → der Graph nähert sich der x-Achse. <b>Gleicher Grad</b> → waagerechte Asymptote beim Verhältnis der Vorfaktoren. <b>Zählergrad um 1 größer</b> → schräge Asymptote (Polynomdivision).</p>${T('\\dfrac{6x+1}{2x+4}\\ \\to\\ 3')}` },
        { title: 'Quotientenregel', html: `${T("\\left(\\dfrac uv\\right)'=\\dfrac{u'v-uv'}{v^2}")}<p>Reihenfolge und Minus im Zähler beachten, der Nenner wird quadriert.</p>` },
      ]) },
      { id: 'pol', kind: 'Brücke', title: 'Polstellen finden', run: quiz([genPolstelle, genPolstelle, genPolstelle]) },
      { id: 'asym', kind: 'Brücke', title: 'Asymptoten', run: quiz([genAsymptote, genAsymptote, genAsymptote]) },
      { id: 'quot', kind: 'Brücke', title: 'Quotientenregel', run: quiz([genQuotient, genQuotient, genQuotient]) },
    ],
  },
  {
    id: 'a-trig', area: 'analysis', title: 'Sinus und Kosinus', sub: 'Ableiten und integrieren',
    steps: [
      { id: 'regel', kind: 'Benennen', title: 'Der Kreis der Ableitungen', run: info([
        { title: 'Ableiten', html: `${T("\\sin x\\ \\to\\ \\cos x\\ \\to\\ -\\sin x\\ \\to\\ -\\cos x\\ \\to\\ \\sin x")}<p>Jeder Pfeil ist eine Ableitung. Nach vier Schritten ist man wieder am Anfang.</p><p class="muted">Mit innerer Funktion gilt die Kettenregel: ${tex("(\\sin(bx))'=b\\cos(bx)")}.</p>${T("\\bigl(4\\cos(3x)\\bigr)'=4\\cdot(-\\sin(3x))\\cdot 3=-12\\sin(3x)")}` },
        { title: 'Aufleiten', html: `${T('\\int\\sin x\\,dx=-\\cos x+C\\qquad\\int\\cos x\\,dx=\\sin x+C')}<p>Der Kreis rückwärts. Bei ${tex('\\sin(bx)')} wird durch ${tex('b')} geteilt: ${tex('\\int\\cos(bx)\\,dx=\\tfrac1b\\sin(bx)+C')}.</p>${T('\\int_0^{\\pi/4}6\\cos(2x)\\,dx=\\Bigl[3\\sin(2x)\\Bigr]_0^{\\pi/4}=3-0=3')}<p class="muted">Steht ein Produkt wie ${tex('x\\cdot\\sin x')} im Integral, hilft partielle Integration ${tex("\\int u\\,v'=u\\,v-\\int u'\\,v")} mit ${tex('u=x')}: ${tex('\\int x\\sin x\\,dx=-x\\cos x+\\sin x+C')}.</p>` },
        { title: 'Ein Bogen', html: `${T('\\int_0^{\\pi}\\sin x\\,dx=2')}<p>Die Fläche unter einem Sinus-Bogen ist genau 2 – ein Wert zum Merken.</p>` },
      ]) },
      { id: 'abl', kind: 'Brücke', title: 'Sinus und Kosinus ableiten', run: quiz([genTrigAbl, genTrigAbl, genTrigAbl, genTrigAbl]) },
      { id: 'int', kind: 'Brücke', title: 'Integrale mit Sinus und Kosinus', run: quiz([genTrigInt, genTrigInt, genTrigInt]) },
    ],
  },
  {
    id: 'a-rotation', area: 'analysis', nicht: ['HE-GK'], title: 'Rotationskörper und Flächen ins Unendliche', sub: 'Rotationsvolumen, uneigentliche Integrale',
    steps: [
      { id: 'regel', kind: 'Benennen', title: 'Drehen und ins Unendliche gehen', run: info([
        { title: 'Rotationsvolumen', html: `${T('V=\\pi\\int_a^b f(x)^2\\,dx')}<p>Dreht sich der Graph um die x-Achse, entsteht ein Körper aus lauter dünnen Kreisscheiben mit Radius ${tex('f(x)')}. Jede hat die Fläche ${tex('\\pi\\,f(x)^2')}. ${tex('a')} und ${tex('b')} begrenzen das Stück, das sich dreht.</p>${T('f(x)=x+1,\\ [0;\\,2]:\\quad V=\\pi\\int_0^2(x+1)^2\\,dx=\\pi\\Bigl[\\tfrac13(x+1)^3\\Bigr]_0^2=\\tfrac{26}{3}\\pi')}` },
        { title: 'Uneigentliches Integral', html: `${T('\\int_1^{\\infty}\\dfrac{1}{x^2}\\,dx=\\lim_{b\\to\\infty}\\left[-\\dfrac1x\\right]_1^b=1')}<p>Eine Fläche, die unendlich weit reicht, kann trotzdem endlich groß sein – wenn die Funktion schnell genug fällt.</p><p>So geht man vor: erst bis zu einer Grenze ${tex('b')} integrieren, dann ${tex('b\\to\\infty')}. Bei Produkten wie ${tex('x\\cdot e^{-cx}')} hilft partielle Integration ${tex("\\int u\\,v'=u\\,v-\\int u'\\,v")} mit ${tex('u=x')}; es ergibt sich ${tex('\\int_0^{\\infty}x\\,e^{-cx}\\,dx=\\tfrac{1}{c^2}')}, zum Beispiel ${tex('\\tfrac{1}{0{,}25^2}=16')} für ${tex('c=0{,}25')}.</p>` },
      ]) },
      { id: 'rot', kind: 'Brücke', title: 'Rotationsvolumen', run: quiz([genRotation, genRotation, genRotation]) },
      { id: 'uneig', kind: 'Brücke', title: 'Uneigentliche Integrale', run: quiz([genUneigentlich, genUneigentlich, genUneigentlich]) },
    ],
  },
  {
    id: 's-zufall', area: 'stochastik', title: 'Zufallsgrößen und Unabhängigkeit', sub: 'Erwartungswert, Varianz, Ziehen ohne Zurücklegen',
    steps: [
      { id: 'regel', kind: 'Benennen', title: 'Drei Werkzeuge', run: info([
        { title: 'Unabhängigkeit', html: `${T('P(A\\cap B)=P(A)\\cdot P(B)')}<p>Gilt das, beeinflussen sich ${tex('A')} und ${tex('B')} nicht. Gilt es nicht, sind sie abhängig.</p><p class="muted">Nicht verwechseln mit „unvereinbar" – das heißt, beide können nicht zugleich eintreten.</p>` },
        { title: 'Erwartungswert und Varianz', html: `${T('\\mu=\\sum x_i\\,p_i\\qquad V(X)=\\sum x_i^2\\,p_i-\\mu^2\\qquad\\sigma=\\sqrt{V(X)}')}<p>Der Erwartungswert ist der Durchschnitt auf lange Sicht, die Standardabweichung die typische Abweichung davon.</p>` },
        { title: 'Ziehen ohne Zurücklegen', html: `${T('P(X=k)=\\dfrac{\\binom{K}{k}\\binom{N-K}{n-k}}{\\binom{N}{n}}')}<p>Günstige durch mögliche Auswahlen. So rechnet man Lotto – die Bernoulli-Formel gilt hier nicht, weil sich die Wahrscheinlichkeit mit jedem Zug ändert.</p>` },
      ]) },
      { id: 'unab', kind: 'Brücke', title: 'Unabhängig oder nicht?', run: quiz([genUnabhaengig, genUnabhaengig, genUnabhaengig]) },
      { id: 'var', kind: 'Brücke', title: 'Erwartungswert und Varianz', run: quiz([genVarianz, genVarianz, genVarianz]) },
      { id: 'hyper', kind: 'Brücke', title: 'Ziehen ohne Zurücklegen', run: quiz([genHyper, genHyper, genHyper]) },
    ],
  },
  {
    id: 'g-kugel', area: 'geometrie', nicht: ['HE-GK'], title: 'Kugeln, Abstände, Ebenen', sub: 'Kugelgleichung, Abstand Punkt–Gerade, Lage zweier Ebenen',
    steps: [
      { id: 'regel', kind: 'Benennen', title: 'Weiter messen im Raum', run: info([
        { title: 'Kugel', html: `${T('(x_1-m_1)^2+(x_2-m_2)^2+(x_3-m_3)^2=r^2')}<p>Alle Punkte mit Abstand ${tex('r')} vom Mittelpunkt ${tex('M')}. Punkt einsetzen: kleiner als ${tex('r^2')} → innerhalb, größer → außerhalb.</p><p>Beispiel: ${tex('M(1\\mid 2\\mid 0)')}, ${tex('r=3')}, ${tex('P(3\\mid 4\\mid 1)')}: ${tex('2^2+2^2+1^2=9=r^2')} – ${tex('P')} liegt auf der Kugel.</p>` },
        { title: 'Abstand Punkt–Gerade', html: `<p>Gesucht ist der <b>Lotfußpunkt</b> ${tex('F')} auf der Geraden: Der Vektor von ${tex('F')} zum Punkt steht senkrecht auf dem Richtungsvektor ${tex('\\vec u')}. Der Abstand ist dann die Länge ${tex('|\\overrightarrow{FP}|')}.</p>${T('\\overrightarrow{FP}\\cdot\\vec u=0\\qquad d(P;g)=|\\overrightarrow{FP}|')}<p>Beispiel: ${tex('g:\\ \\vec x=(1\\mid 0\\mid 2)+t\\,(1\\mid 2\\mid 2)')}, ${tex('P(4\\mid 3\\mid 2)')}. Allgemeiner Geradenpunkt ${tex('F(1+t\\mid 2t\\mid 2+2t)')}, also ${tex('\\overrightarrow{FP}=(3-t\\mid 3-2t\\mid -2t)')}.</p>${T('(3-t)+2(3-2t)+2(-2t)=0\\ \\Rightarrow\\ 9-9t=0\\ \\Rightarrow\\ t=1')}<p>${tex('F(2\\mid 2\\mid 4)')}, ${tex('\\overrightarrow{FP}=(2\\mid 1\\mid -2)')}, Abstand ${tex('\\sqrt{4+1+4}=3')}.</p>` },
        { title: 'Abstand paralleler Geraden', html: `<p>Zwei Geraden sind parallel, wenn ihre Richtungsvektoren Vielfache sind. Dann ist ihr Abstand überall gleich: Man nimmt den Stützpunkt ${tex('Q')} der einen Geraden und berechnet seinen Abstand zur anderen – genau wie beim Abstand Punkt–Gerade.</p>${T('d(g;h)=d(Q;g)\\quad\\text{für einen Punkt }Q\\text{ von }h')}<p>Beispiel: ${tex('h:\\ \\vec x=(4\\mid 3\\mid 2)+s\\,(2\\mid 4\\mid 4)')} ist parallel zur Geraden ${tex('g')} oben, denn ${tex('(2\\mid 4\\mid 4)=2\\cdot(1\\mid 2\\mid 2)')}. Mit ${tex('Q(4\\mid 3\\mid 2)')} ergibt sich wie oben der Abstand 3.</p>` },
        { title: 'Zwei Ebenen', html: `<p>Vergleiche die <b>Normalenvektoren</b>: keine Vielfachen → die Ebenen schneiden sich in einer Geraden. Vielfache → parallel oder sogar identisch (dann passt auch die rechte Seite).</p><p>Beispiel: ${tex('E_1:\\ x_1+2x_2+x_3=6')} und ${tex('E_2:\\ 2x_1+4x_2+2x_3=5')}. ${tex('\\vec n_2=2\\vec n_1')}, aber ${tex('2\\cdot 6=12\\neq 5')}: parallel, nicht identisch.</p>` },
      ]) },
      { id: 'kugel', kind: 'Brücke', nicht: ['HE-GK', 'HE-LK'], title: 'Kugeln', run: quiz([genKugel, genKugel, genKugel]) },
      { id: 'pg', kind: 'Brücke', title: 'Abstand Punkt–Gerade', run: quiz([genAbstandPG, genAbstandPG, genAbstandPG]) },
      { id: 'lage', kind: 'Brücke', title: 'Lage zweier Ebenen', run: quiz([genEbenenLage, genEbenenLage, genEbenenLage]) },
    ],
  },
  {
    id: 'a-wachstum', area: 'analysis', title: 'Wachstum mit Grenze', sub: 'Begrenztes und logistisches Wachstum',
    steps: [
      { id: 'regel', kind: 'Benennen', title: 'Vier Arten zu wachsen', run: info([
        { title: 'Begrenztes Wachstum', html: `${T('f(t)=S-a\\,e^{-kt}')}<p>Der Bestand nähert sich der <b>Grenze</b> ${tex('S')}. Am Anfang (${tex('t=0')}) ist er ${tex('S-a')}. Er wächst am Anfang am schnellsten und dann immer langsamer. ${tex('k>0')} bestimmt, wie schnell die Grenze näher kommt.</p>${T('f(t)=100-60\\,e^{-0{,}5t}:\\quad f(0)=100-60=40,\\quad S=100')}<p class="muted">Beispiele: ein Akku lädt, ein Getränk kühlt ab, jemand lernt Vokabeln.</p>` },
        { title: 'Die Änderungsrate', html: `${T("f'(t)=k\\cdot\\bigl(S-f(t)\\bigr)")}<p>Je größer der <b>Abstand zur Grenze</b>, desto schneller wächst der Bestand. Ist die Grenze fast erreicht, tut sich kaum noch etwas.</p><p>Beispiel: ${tex('k=0{,}1')}, ${tex('S=100')}, Bestand 70: ${tex("f'=0{,}1\\cdot(100-70)=3")} pro Zeiteinheit. Den Wert ${tex('k')} aus einer Messung bekommt man mit dem ln: ${tex('500-450\\,e^{-6k}=250')} gibt ${tex('e^{-6k}=\\tfrac59')}, also ${tex('k=\\tfrac{\\ln 1{,}8}{6}\\approx 0{,}098')}.</p>` },
        { title: 'Logistisches Wachstum', html: `${T('f(t)=\\dfrac{S}{1+a\\,e^{-kt}}')}<p>Eine <b>S-Kurve</b>: erst langsam (es sind wenige da), dann schnell, dann wieder langsam (die Grenze ${tex('S')} bremst). Am schnellsten wächst der Bestand bei der halben Grenze ${tex('\\tfrac{S}{2}')} – dort liegt der Wendepunkt, zur Zeit ${tex('t_W=\\tfrac{\\ln a}{k}')}.</p><p>Beispiel: ${tex('f(t)=\\tfrac{800}{1+19\\,e^{-0{,}3t}}')} hat die Grenze 800, wächst am schnellsten beim Bestand 400, und zwar bei ${tex('t_W=\\tfrac{\\ln 19}{0{,}3}\\approx 9{,}8')}.</p><p class="muted">Beispiele: ein Gerücht, eine Ansteckung, ein neues Produkt.</p>` },
        { title: 'So unterscheidest du sie', html: `<p><b>Linear:</b> in gleichen Zeiten gleich viel dazu.<br><b>Exponentiell:</b> in gleichen Zeiten derselbe Faktor, keine Grenze.<br><b>Begrenzt:</b> am Anfang am schnellsten, dann langsamer bis zur Grenze.<br><b>Logistisch:</b> S-Kurve mit Grenze.</p>` },
      ]) },
      { id: 'modelle', kind: 'Brücke', title: 'Welches Wachstum ist das?', run: quiz([genWachstumArt, genWachstumArt, genWachstumArt, genWachstumArt]) },
      { id: 'begrenzt', kind: 'Brücke', title: 'Begrenztes Wachstum lesen und ableiten', run: quiz([genBegrenzt, genBegrenzt, genBegrenztRate, genBegrenztRate]) },
      { id: 'logistisch', kind: 'Festigen', nicht: ['HE-GK'], title: 'Logistisches Wachstum', run: quiz([genLogistisch, genLogistisch, genLogistisch]) },
    ],
  },
  {
    id: 'g-ebene2', area: 'geometrie', title: 'Ebenen genauer', sub: 'Parameterform, Normalenform, Spurpunkte',
    steps: [
      { id: 'regel', kind: 'Benennen', title: 'Drei Blicke auf eine Ebene', run: info([
        { title: 'Parameterform', html: `${T('E:\\ \\vec x=\\vec a+r\\cdot\\vec u+s\\cdot\\vec v')}<p>Vom <b>Stützpunkt</b> aus läuft man ${tex('r')}-mal den ersten und ${tex('s')}-mal den zweiten <b>Richtungsvektor</b>. Jedes Paar ${tex('(r,s)')} gibt genau einen Punkt der Ebene.</p>` },
        { title: 'Normalenform', html: `${T('E:\\ \\bigl[\\vec x-\\vec p\\bigr]\\cdot\\vec n=0')}<p>Der Normalenvektor ${tex('\\vec n')} steht senkrecht auf der Ebene. Ausmultipliziert wird daraus die Koordinatenform ${tex('n_1x_1+n_2x_2+n_3x_3=d')} mit ${tex('d=\\vec n\\cdot\\vec p')}.</p>` },
        { title: 'Spurpunkte', html: `<p>Die <b>Spurpunkte</b> sind die Schnittpunkte mit den Koordinatenachsen. Für die ${tex('x_1')}-Achse setzt man ${tex('x_2=0')} und ${tex('x_3=0')}.</p>${T('2x_1+3x_2+4x_3=12\\ \\Rightarrow\\ S_1(6\\mid0\\mid0)')}<p class="muted">Mit den drei Spurpunkten lässt sich die Ebene gut zeichnen.</p>` },
      ]) },
      { id: 'param', kind: 'Brücke', title: 'Punkte in der Parameterform', run: quiz([genParamPunkt, genParamPunkt, genParamPunkt, genParamPunkt]) },
      { id: 'normal', kind: 'Brücke', nicht: ['HE-GK'], title: 'Von der Normalenform zur Koordinatenform', run: quiz([genNormalenform, genNormalenform, genNormalenform]) },
      { id: 'spur', kind: 'Festigen', title: 'Spurpunkte', run: quiz([genSpurpunkt, genSpurpunkt, genSpurpunkt, genSpurpunkt]) },
    ],
  },
  {
    id: 'a-umkehr', area: 'analysis', title: 'Wurzel- und Umkehrfunktion', sub: 'Umkehren, Definitionsbereich, Wurzeln ableiten',
    steps: [
      { id: 'regel', kind: 'Benennen', title: 'Rückwärts rechnen', run: info([
        { title: 'Was eine Umkehrfunktion tut', html: `${T('f(x)=2x+6\\ \\Rightarrow\\ f^{-1}(x)=\\dfrac{x-6}{2}')}<p>Die Umkehrfunktion macht rückgängig, was ${tex('f')} tut. Rezept: ${tex('y=f(x)')} nach ${tex('x')} auflösen, dann ${tex('x')} und ${tex('y')} vertauschen. Die Graphen liegen spiegelbildlich zur Winkelhalbierenden ${tex('y=x')}.</p>` },
        { title: 'Wurzel und Quadrat, ln und e', html: `${T('f(x)=x^2\\ (x\\ge 0)\\ \\Rightarrow\\ f^{-1}(x)=\\sqrt x')}<p>Umkehrbar ist eine Funktion nur, wenn jeder y-Wert genau einmal vorkommt. Bei ${tex('x^2')} muss man sich deshalb auf einen Ast beschränken. ${tex('\\ln')} ist die Umkehrung von ${tex('e^x')}.</p>` },
        { title: 'Wurzeln ableiten', html: `${T("\\left(\\sqrt x\\right)'=\\dfrac{1}{2\\sqrt x}")}<p>Schreibe ${tex('\\sqrt x=x^{1/2}')} – dann gilt die Potenzregel wie immer. Unter der Wurzel darf nichts Negatives stehen: Das legt den Definitionsbereich fest.</p>` },
      ]) },
      { id: 'umkehr', kind: 'Brücke', title: 'Umkehrfunktionen bestimmen', run: quiz([genUmkehr, genUmkehr, genUmkehr, genUmkehr]) },
      { id: 'wurzel', kind: 'Brücke', title: 'Wurzelfunktionen ableiten', run: quiz([genWurzelAbl, genWurzelAbl, genWurzelAbl, genWurzelAbl]) },
      { id: 'mix', kind: 'Festigen', title: 'Umkehren und Ableiten gemischt', run: quiz([genUmkehr, genWurzelAbl, genUmkehr, genWurzelAbl, genUmkehr]) },
    ],
  },
  {
    id: 'a-numerik', area: 'analysis', title: 'Integralfunktion, Newton, Ortskurve', sub: 'Drei Werkzeuge für die Prüfung',
    steps: [
      { id: 'regel', kind: 'Benennen', title: 'Drei Werkzeuge', run: info([
        { title: 'Integralfunktion', html: `${T("J_a(x)=\\displaystyle\\int_a^x f(t)\\,dt\\qquad J_a'(x)=f(x)")}<p>Die obere Grenze ist beweglich. Die Integralfunktion ist die Stammfunktion von ${tex('f')}, die bei ${tex('x=a')} den Wert 0 hat. Wo ${tex('f')} das Vorzeichen wechselt, hat ${tex('J_a')} ein Extremum.</p>` },
        { title: 'Newton-Verfahren', html: `${T("x_{n+1}=x_n-\\dfrac{f(x_n)}{f'(x_n)}")}<p>Man ersetzt die Kurve durch ihre Tangente und nimmt deren Nullstelle als nächsten Näherungswert. Meist reichen wenige Schritte. Bei waagerechter Tangente bricht das Verfahren ab.</p>` },
        { title: 'Ortskurve', html: `<p>Hängen die Extrempunkte einer Schar von ${tex('k')} ab, etwa ${tex('E_k(k\\mid -k^2+3)')}, liegen sie alle auf einer Kurve. Man findet sie, indem man ${tex('x=k')} nach ${tex('k')} auflöst und in ${tex('y')} einsetzt: ${tex('y=-x^2+3')}.</p>` },
      ]) },
      { id: 'intfkt', kind: 'Brücke', title: 'Integralfunktionen', run: quiz([genIntegralfunktion, genIntegralfunktion, genIntegralfunktion, genIntegralfunktion]) },
      { id: 'newton', kind: 'Brücke', nicht: ['HE-GK'], title: 'Newton-Schritte', run: quiz([genNewton, genNewton, genNewton, genNewton]) },
      { id: 'ort', kind: 'Festigen', title: 'Ortskurven', run: quiz([genOrtskurve, genOrtskurve, genOrtskurve, genIntegralfunktion]) },
    ],
  },
  {
    id: 'a-integral2', area: 'analysis', title: 'Integral anwenden', sub: 'Mittelwert, Bestand aus der Änderungsrate',
    steps: [
      { id: 'regel', kind: 'Benennen', title: 'Mittelwert einer Funktion', run: info([
        { title: 'Mittelwert einer Funktion', html: `${T('m=\\dfrac{1}{b-a}\\displaystyle\\int_a^b f(x)\\,dx')}<p>${tex('m')} ist der <b>mittlere Funktionswert</b> von ${tex('f')} auf dem Intervall ${tex('[a;\\,b]')}: ${tex('a')} ist die linke, ${tex('b')} die rechte Grenze, ${tex('b-a')} die Breite des Intervalls. Das Integral liefert die Flächenbilanz, das Teilen durch die Breite macht daraus eine Höhe: Ein Rechteck über ${tex('[a;\\,b]')} mit der Höhe ${tex('m')} hat dieselbe Flächenbilanz wie der Graph.</p><p>Beispiel: ${tex('f(x)=3x^2')} auf ${tex('[0;\\,2]')}.</p>${T('m=\\dfrac{1}{2-0}\\int_0^2 3x^2\\,dx=\\dfrac12\\Bigl[x^3\\Bigr]_0^2=\\dfrac12\\cdot(8-0)=4')}<p class="muted">Nicht verwechseln: Das Mittel der Randwerte ${tex('\\tfrac12\\bigl(f(0)+f(2)\\bigr)=\\tfrac12\\,(0+12)=6')} ist hier falsch – es stimmt nur bei Geraden.</p>` },
        { title: 'Mit e-Funktion und Sinus', html: `<p>Der Rechenweg bleibt gleich: Stammfunktion, Hauptsatz, durch die Breite teilen. Bei ${tex('e^{kx}')} wird durch die innere Ableitung ${tex('k')} geteilt.</p><p>Beispiel: ${tex('f(x)=2e^{0{,}5x}')} auf ${tex('[0;\\,2]')}, Stammfunktion ${tex('F(x)=\\dfrac{2}{0{,}5}\\,e^{0{,}5x}=4e^{0{,}5x}')}.</p>${T('m=\\dfrac12\\Bigl[4e^{0{,}5x}\\Bigr]_0^2=\\dfrac12\\,\\bigl(4e^{1}-4e^{0}\\bigr)=2\\,(e-1)\\approx 3{,}44')}<p>Beispiel: ${tex('f(x)=\\sin(x)')} auf ${tex('[0;\\,\\pi]')}, Stammfunktion ${tex('F(x)=-\\cos(x)')}.</p>${T('m=\\dfrac{1}{\\pi}\\Bigl[-\\cos(x)\\Bigr]_0^{\\pi}=\\dfrac{1}{\\pi}\\,\\bigl(1-(-1)\\bigr)=\\dfrac{2}{\\pi}\\approx 0{,}64')}` },
        { eyebrow: 'Merken', title: 'Rückwärts: die Grenze gesucht', html: `<p>Ist der Mittelwert vorgegeben und eine Grenze gesucht, stellt man dieselbe Formel als Gleichung auf.</p><p>Beispiel: Für welches ${tex('b>0')} hat ${tex('f(x)=x^2')} auf ${tex('[0;\\,b]')} den Mittelwert 3?</p>${T('\\dfrac{1}{b}\\int_0^b x^2\\,dx=\\dfrac1b\\cdot\\dfrac{b^3}{3}=\\dfrac{b^2}{3}=3\\ \\Rightarrow\\ b^2=9\\ \\Rightarrow\\ b=3')}<p>Die Lösung ${tex('b=-3')} entfällt, weil die rechte Grenze positiv sein soll.</p>` },
      ]) },
      { id: 'mittel', kind: 'Brücke', title: 'Mittelwerte berechnen', run: quiz([genMittelwertFkt, genMittelwertFkt, genMittelwertFkt, genMittelwertFkt]) },
      { id: 'rate', kind: 'Benennen', title: 'Vom Zufluss zum Bestand', run: info([
        { title: 'Bestand aus der Änderungsrate', html: `${T('B(t)=B(0)+\\displaystyle\\int_0^t r(s)\\,ds')}<p>${tex('B(t)')} ist der <b>Bestand</b> zum Zeitpunkt ${tex('t')} (Wassermenge, Besucherzahl, Bakterien …), ${tex('B(0)')} der Anfangsbestand. ${tex('r')} ist die <b>Änderungsrate</b>: Bestand pro Zeiteinheit, zum Beispiel ${tex('\\text{m}^3')} pro Stunde. ${tex('s')} heißt die Integrationsvariable, weil ${tex('t')} schon die obere Grenze ist. Es gilt ${tex("B'(t)=r(t)")}.</p>${T('\\int_{t_1}^{t_2}r(t)\\,dt=B(t_2)-B(t_1)')}<p>Das Integral der Rate ist die <b>Gesamtänderung</b> zwischen ${tex('t_1')} und ${tex('t_2')}. Positiv heißt Zunahme, negativ Abnahme. Einheit: ${tex('\\tfrac{\\text{m}^3}{\\text{h}}\\cdot\\text{h}=\\text{m}^3')}.</p><p>Beispiel: In ein Becken mit ${tex('B(0)=10\\,\\text{m}^3')} fließt Wasser mit ${tex('r(t)=6t+2')} (in ${tex('\\text{m}^3')} pro Stunde).</p>${T('B(3)=10+\\int_0^3(6t+2)\\,dt=10+\\Bigl[3t^2+2t\\Bigr]_0^3=10+33=43')}<p>Nach 3 Stunden sind ${tex('43\\,\\text{m}^3')} im Becken.</p>` },
        { title: 'Wann ist der Bestand am größten?', html: `<p>Wegen ${tex("B'(t)=r(t)")} nimmt der Bestand zu, solange ${tex('r(t)>0')} ist, und ab, solange ${tex('r(t)<0')} ist.</p>${T('r:\\ +\\ \\to\\ -\\ \\Rightarrow\\ \\text{größter Bestand}\\qquad r:\\ -\\ \\to\\ +\\ \\Rightarrow\\ \\text{kleinster Bestand}')}<p>Danach die <b>Ränder</b> vergleichen: Den Unterschied zum Anfang liefert ${tex('B(t)-B(0)=\\int_0^t r(s)\\,ds')}.</p><p>Beispiel: ${tex('r(t)=8-2t')} auf ${tex('[0;\\,6]')}. Nullstelle ${tex('t=4')}, davor ${tex('r>0')}, danach ${tex('r<0')}: größter Bestand bei ${tex('t=4')}.</p>${T('B(4)-B(0)=\\int_0^4(8-2t)\\,dt=\\Bigl[8t-t^2\\Bigr]_0^4=32-16=16')}<p class="muted">Wo die Rate am größten ist, wächst der Bestand nur am schnellsten – der größte Bestand kommt erst, wenn die Rate auf null gefallen ist.</p>` },
      ]) },
      { id: 'bestand', kind: 'Brücke', title: 'Bestand aus der Änderungsrate', run: quiz([genBestand, genBestand, genBestand, genBestand]) },
      { id: 'extrem', kind: 'Brücke', title: 'Wann ist am meisten da?', run: quiz([genBestandExtrem, genBestandExtrem, genBestandExtrem, genBestandExtrem]) },
      { id: 'mix', kind: 'Festigen', title: 'Integral anwenden gemischt', run: quiz([genMittelwertFkt, genBestand, genBestandExtrem, genBestand, genMittelwertFkt, genBestandExtrem]) },
    ],
  },
  {
    id: 's-test2', area: 'stochastik', title: 'Binomialverteilung genauer, zweiseitig testen', sub: 'Einzeln und kumuliert, Histogramm, rückwärts fragen, stetige Größen',
    steps: [
      { id: 'regel', kind: 'Benennen', title: 'Vier Blickwinkel', run: info([
        { title: 'Ereignisse als Mengen', html: `${T('A\\cap B\\ (\\text{und})\\qquad A\\cup B\\ (\\text{oder})\\qquad\\overline{A}\\ (\\text{nicht})')}<p>Ein Ereignis ist eine Menge von Ergebnissen. Für die Vereinigung gilt ${tex('P(A\\cup B)=P(A)+P(B)-P(A\\cap B)')} – was in beiden liegt, darf nicht doppelt zählen.</p>` },
        { title: 'Einzeln und kumuliert', html: `${T('P(X=k)=\\binom{n}{k}p^k(1-p)^{n-k}\\qquad P(X\\le k)=\\sum_{i=0}^{k}P(X=i)')}<p>Die <b>Einzelwahrscheinlichkeit</b> gilt für genau ${tex('k')} Treffer. <b>Kumuliert</b> heißt aufsummiert: höchstens ${tex('k')} Treffer. Tabellen und Taschenrechner liefern meist ${tex('P(X\\le k)')} – „mindestens“ und „mehr als“ rechnet man über das Gegenereignis.</p>` },
        { title: 'Histogramm', html: `${T('\\mu=n\\cdot p\\qquad\\sigma=\\sqrt{n\\cdot p\\cdot(1-p)}')}<p>Die höchste Säule steht beim Erwartungswert, ${tex('\\sigma')} bestimmt die Breite. Nur für ${tex('p=0{,}5')} ist das Bild symmetrisch. Die Gesamtfläche ist immer 1.</p>` },
        { title: 'Zweiseitiger Test', html: `${T('\\text{Annahmebereich}\\approx[\\mu-1{,}96\\sigma;\\ \\mu+1{,}96\\sigma]')}<p>Sind Abweichungen nach oben <b>und</b> nach unten verdächtig, wird der Ablehnungsbereich auf beide Ränder verteilt – bei 5 % je 2,5 %.</p>` },
        { title: 'Stetige Zufallsgrößen', html: `<p>Bei Längen, Zeiten oder Gewichten hat jeder einzelne Wert die Wahrscheinlichkeit 0. Wahrscheinlichkeiten sind dort <b>Flächen</b> unter einer Dichtefunktion: ${tex('P(a\\le X\\le b)=\\displaystyle\\int_a^b f(x)\\,dx')}.</p>${T('\\int f(x)\\,dx=1\\qquad E(X)=\\int x\\cdot f(x)\\,dx')}<p>Die Gesamtfläche unter der Dichte ist 1, der Erwartungswert ist das Integral über ${tex('x\\cdot f(x)')}. Bei der <b>Gleichverteilung</b> auf ${tex('[a;\\,b]')} ist ${tex('f(x)=\\tfrac1{b-a}')} und ${tex('E(X)=\\tfrac{a+b}2')}.</p><p>Beispiel: ${tex('f(x)=k\\,x^2')} auf ${tex('[0;\\,3]')}. Aus ${tex('k\\cdot\\tfrac{27}{3}=1')} folgt ${tex('k=\\tfrac19')}, und ${tex('E(X)=\\int_0^3\\tfrac19x^3\\,dx=\\tfrac{81}{36}=2{,}25')}.</p>` },
      ]) },
      { id: 'mengen', kind: 'Brücke', title: 'Mengenschreibweise', run: quiz([genMengen, genMengen, genMengen, genMengen]) },
      { id: 'binom', kind: 'Brücke', title: 'Einzeln und kumuliert', run: quiz([genBinomVerteilung, genBinomVerteilung, genBinomVerteilung, genBinomVerteilung, genBinomVerteilung]) },
      { id: 'hist', kind: 'Brücke', title: 'Histogramme lesen', run: quiz([genHistogramm, genHistogramm, genHistogramm, genHistogramm]) },
      { id: 'rueck', kind: 'Brücke', title: 'Rückwärts nach n und p', run: quiz([genRueckwaerts, genRueckwaerts, genRueckwaerts, genRueckwaerts]) },
      { id: 'zwei', kind: 'Brücke', title: 'Zweiseitig testen', run: quiz([genZweiseitig, genZweiseitig, genZweiseitig, genZweiseitig]) },
      { id: 'stetig', kind: 'Festigen', nicht: ['HE-GK'], title: 'Stetige Zufallsgrößen', run: quiz([genStetig, genStetig, genStetig, genStetig]) },
    ],
  },
  {
    id: 'g-abstand2', area: 'geometrie', title: 'Hesse-Form, Schnittgerade, Spiegelung', sub: 'Abstände, windschiefe Geraden, Bewegungen',
    steps: [
      { id: 'regel', kind: 'Benennen', title: 'Senkrecht ist der Schlüssel', run: info([
        { title: 'Hessesche Normalform', html: `${T('E:\\ \\dfrac{n_1x_1+n_2x_2+n_3x_3-d}{|\\vec n|}=0\\qquad\\text{bzw.}\\qquad(\\vec x-\\vec p)\\cdot\\vec n_0=0')}<p>Die Koordinatenform ${tex('n_1x_1+n_2x_2+n_3x_3=d')} wird nach 0 umgestellt und durch die Länge ${tex('|\\vec n|')} des Normalenvektors geteilt. ${tex('\\vec n_0=\\tfrac{\\vec n}{|\\vec n|}')} ist der Normalenvektor mit Länge 1, ${tex('\\vec p')} ein Punkt der Ebene.</p>${T('d(P;E)=\\dfrac{|n_1p_1+n_2p_2+n_3p_3-d|}{|\\vec n|}')}<p>Setzt man einen Punkt ${tex('P(p_1\\mid p_2\\mid p_3)')} ein, kommt sein Abstand heraus. Ohne Betrag verrät das Vorzeichen die Seite.</p><p>Beispiel: ${tex('E:\\ 2x_1+x_2+2x_3=-9')}, ${tex('|\\vec n|=\\sqrt{4+1+4}=3')}.</p>${T('E:\\ \\dfrac{2x_1+x_2+2x_3+9}{3}=0\\qquad P(1\\mid 1\\mid 1):\\ d=\\dfrac{|2+1+2+9|}{3}=\\dfrac{14}{3}')}<p class="muted">Parallele Ebene ${tex('2x_1+x_2+2x_3=6')}: Abstand ${tex('\\tfrac{|6-(-9)|}{3}=5')}.</p>` },
        { title: 'Schnittgerade zweier Ebenen', html: `${T('\\vec u=\\vec n_1\\times\\vec n_2')}<p>Die Schnittgerade liegt in beiden Ebenen, also steht ihr Richtungsvektor senkrecht auf beiden Normalenvektoren. Als Stützpunkt taugt jeder Punkt, der beide Gleichungen erfüllt.</p>` },
        { title: 'Windschiefe Geraden', html: `${T('d=\\dfrac{|(\\vec q-\\vec p)\\cdot\\vec n|}{|\\vec n|}\\quad\\text{mit}\\quad\\vec n=\\vec u\\times\\vec v')}<p>Windschief heißt: nicht parallel und trotzdem ohne Schnittpunkt – wie eine Brücke über einer Straße. Der kürzeste Abstand liegt auf der gemeinsamen Senkrechten. ${tex('\\vec p,\\vec q')} sind die Stützpunkte, ${tex('\\vec u,\\vec v')} die Richtungsvektoren; ${tex('\\vec n')} steht auf beiden senkrecht.</p><p>Beispiel: ${tex('g:\\ \\vec x=(0\\mid 0\\mid 0)+r\\,(1\\mid 0\\mid 2)')}, ${tex('h:\\ \\vec x=(3\\mid 3\\mid 0)+s\\,(0\\mid 1\\mid 2)')}. ${tex('\\vec n=\\vec u\\times\\vec v=(-2\\mid -2\\mid 1)')}, ${tex('|\\vec n|=3')}.</p>${T('d=\\dfrac{|3\\cdot(-2)+3\\cdot(-2)+0\\cdot 1|}{3}=\\dfrac{12}{3}=4')}` },
        { title: 'Spiegeln und Bewegen', html: `${T("\\vec{p'}=\\vec p+2\\cdot\\overrightarrow{PF}")}<p>Beim Spiegeln an einer Ebene geht man vom Punkt zum Lotfußpunkt ${tex('F')} und genauso weit weiter. Bei Bewegungen ${tex('\\vec x(t)=\\vec a+t\\cdot\\vec v')} ist ${tex('|\\vec v|')} die Geschwindigkeit.</p><p>Beispiel: ${tex('P(4\\mid -1\\mid 3)')} an ${tex('E:\\ 2x_1+x_2+2x_3=4')}. Lotgerade ${tex('\\vec x=\\vec p+r\\,\\vec n')} einsetzen: ${tex('13+9r=4')}, also ${tex('r=-1')} und ${tex('F(2\\mid -2\\mid 1)')}. Mit ${tex('2r=-2')}: ${tex("P'(0\\mid -3\\mid -1)")}.</p>` },
      ]) },
      { id: 'hesse', kind: 'Brücke', nicht: ['HE-GK'], title: 'Abstand mit der Hesse-Form', run: quiz([genHesse, genHesse, genHesse, genHesse]) },
      { id: 'schnitt', kind: 'Brücke', title: 'Schnittgeraden', run: quiz([genSchnittgerade, genSchnittgerade, genSchnittgerade, genSchnittgerade]) },
      { id: 'schief', kind: 'Brücke', nicht: ['HE-GK'], title: 'Windschiefe Geraden', run: quiz([genWindschief, genWindschief, genWindschief, genWindschief]) },
      { id: 'spiegel', kind: 'Brücke', title: 'Spiegelungen', run: quiz([genSpiegelung, genSpiegelung, genSpiegelung, genSpiegelung]) },
      { id: 'flug', kind: 'Festigen', title: 'Bewegungen im Raum', run: quiz([genBewegung, genBewegung, genBewegung, genBewegung]) },
    ],
  },
  {
    id: 'a-gauss', area: 'analysis', title: 'Gauß-Verfahren', sub: 'Drei Gleichungen, drei Unbekannte',
    steps: [
      { id: 'regel', kind: 'Benennen', title: 'Von oben nach unten aufräumen', run: info([
        { title: 'Die Idee: Dreiecksform', html: `${T('\\begin{array}{ll}\\text{I}: & x+y+z=6\\\\\\text{II}: & \\phantom{x+{}}\\,y-z=-1\\\\\\text{III}: & \\phantom{x+y+{}}\\,2z=6\\end{array}')}<p>Wenn in der letzten Gleichung nur noch ${tex('z')} steht, in der mittleren nur noch ${tex('y')} und ${tex('z')}, ist das System in <b>Dreiecksform</b>. Dann rechnest du von unten nach oben: ${tex('z=3')}, dann ${tex('y=2')}, dann ${tex('x=1')}.</p><p>Das Gauß-Verfahren macht aus jedem System eine solche Dreiecksform.</p>` },
        { title: 'Zeilen erlaubt umformen', html: `<p>Erlaubt (die Lösung bleibt gleich):</p><ul><li>eine Gleichung mit einer Zahl ${tex('\\neq 0')} malnehmen,</li><li>ein Vielfaches einer Gleichung zu einer anderen addieren oder abziehen,</li><li>zwei Gleichungen vertauschen.</li></ul><p>Immer die <b>ganze</b> Gleichung umformen – links und rechts.</p>` },
        { title: 'Beispiel: Schritt für Schritt', html: `${T('\\begin{array}{ll}\\text{I}: & x+y+z=6\\\\\\text{II}: & 2x+y-z=1\\\\\\text{III}: & x-y+2z=5\\end{array}')}<p>${tex('\\text{II}-2\\cdot\\text{I}')}: ${tex('-y-3z=-11')}. ${tex('\\text{III}-\\text{I}')}: ${tex('-2y+z=-1')}. Jetzt fehlt noch ${tex('y')} in der dritten Zeile: ${tex('\\text{III}-2\\cdot\\text{II}')} ergibt ${tex('7z=21')}, also ${tex('z=3')}. Rückwärts: ${tex('y=2')}, ${tex('x=1')}.</p><p class="muted">Probe in allen drei Gleichungen – eine reicht nicht!</p>` },
      ]) },
      { id: 'dreieck', kind: 'Brücke', title: 'Dreiecksform auflösen', run: quiz([genGauss, genGauss, genGauss, genGauss]) },
      { id: 'schritte', kind: 'Brücke', title: 'Eliminieren', run: quiz([genGauss, genGauss, genGauss, genGauss, genGauss]) },
      { id: 'anzahl', kind: 'Benennen', title: 'Keine, eine oder unendlich viele Lösungen', run: info([
        { title: 'Was am Ende stehen kann', html: `${T('\\begin{array}{ll}0=1&\\Rightarrow\\ \\text{keine Lösung}\\\\0=0&\\Rightarrow\\ \\text{unendlich viele Lösungen}\\\\z=3\\ \\text{usw.}&\\Rightarrow\\ \\text{genau eine Lösung}\\end{array}')}<p>Entsteht beim Eliminieren eine <b>falsche Aussage</b> wie ${tex('0=1')}, widersprechen sich die Gleichungen: keine Lösung. Entsteht ${tex('0=0')}, war eine Gleichung überflüssig: Eine Unbekannte bleibt frei, es gibt unendlich viele Lösungen. Genau zwei Lösungen gibt es nie.</p>` },
        { title: 'Bildlich im Raum', html: `<p>Jede Gleichung ist eine Ebene. Drei Ebenen schneiden sich in einem Punkt (eine Lösung), in einer Geraden (unendlich viele) oder haben keinen gemeinsamen Punkt (keine Lösung).</p>` },
      ]) },
      { id: 'mix', kind: 'Festigen', title: 'Gauß-Verfahren gemischt', run: quiz([genGauss, genGauss, genGauss, genGauss, genGauss, genGauss]) },
    ],
  },
  {
    id: 'a-nullst', area: 'analysis', title: 'Nullstellen finden', sub: 'Ausklammern, Substitution, Polynomdivision',
    steps: [
      { id: 'auskl', kind: 'Benennen', title: 'Ausklammern', run: info([
        { title: 'Ein Produkt ist null, wenn ein Faktor null ist', html: `${T('x^3-4x^2+3x=x\\,(x-1)(x-3)=0')}<p>Der <b>Satz vom Nullprodukt</b>: ${tex('a\\cdot b=0')} heißt ${tex('a=0')} oder ${tex('b=0')}. Fehlt im Term das Absolutglied, kannst du ${tex('x')} ausklammern. Dann sind ${tex('x=0')}, ${tex('x=1')} und ${tex('x=3')} die Nullstellen.</p>` },
        { title: 'Nie durch x teilen', html: `<p>Wer ${tex('x^2=3x')} durch ${tex('x')} teilt, verliert die Lösung ${tex('x=0')}. Richtig: alles auf eine Seite, ausklammern.</p>${T('x^2-3x=x\\,(x-3)=0\\ \\Rightarrow\\ x=0\\ \\text{oder}\\ x=3')}` },
      ]) },
      { id: 'ausklu', kind: 'Brücke', title: 'Ausklammern üben', run: quiz([genNullAuskl, genNullAuskl, genNullAuskl, genNullAuskl]) },
      { id: 'subst', kind: 'Benennen', title: 'Substitution', run: info([
        { title: 'Aus x⁴ wird z²', html: `${T('x^4-5x^2+4=0\\ \\xrightarrow{z=x^2}\\ z^2-5z+4=0')}<p>Kommen nur ${tex('x^4')}, ${tex('x^2')} und eine Zahl vor, ersetzt du ${tex('x^2')} durch ${tex('z')}. Dann löst du die quadratische Gleichung: ${tex('z_1=1')}, ${tex('z_2=4')}.</p>` },
        { title: 'Zurück zu x', html: `<p>${tex('x^2=1\\ \\Rightarrow\\ x=\\pm 1')} und ${tex('x^2=4\\ \\Rightarrow\\ x=\\pm 2')}. Vier Nullstellen. Ist ${tex('z')} <b>negativ</b>, gibt es dazu keine Nullstelle: Ein Quadrat ist nie negativ.</p>` },
      ]) },
      { id: 'substu', kind: 'Brücke', title: 'Substitution üben', run: quiz([genNullSubst, genNullSubst, genNullSubst, genNullSubst]) },
      { id: 'poly', kind: 'Benennen', title: 'Polynomdivision', run: info([
        { title: 'Eine Nullstelle erraten, dann teilen', html: `<p>Bei ${tex('x^3-6x^2+11x-6')} probierst du die Teiler des Absolutglieds ${tex('-6')}: ${tex('f(1)=0')} ✓. Dann teilst du durch ${tex('(x-1)')}.</p>${T('\\left(x^3-6x^2+11x-6\\right):(x-1)=x^2-5x+6')}<p>Aus ${tex('x^2-5x+6=0')} folgen ${tex('x=2')} und ${tex('x=3')}. Alle Nullstellen: ${tex('1;\\ 2;\\ 3')}.</p>` },
        { title: 'Schnell mit dem Horner-Schema', html: `<p>Zahl links, Koeffizienten oben: Die erste Zahl herunterziehen, mit der Nullstelle malnehmen, zur nächsten addieren. Ganz rechts muss <b>Rest 0</b> stehen – sonst war die Nullstelle falsch.</p>` },
      ]) },
      { id: 'polyu', kind: 'Brücke', title: 'Polynomdivision üben', run: quiz([genNullPoly, genNullPoly, genNullPoly, genNullPoly]) },
      { id: 'mix', kind: 'Festigen', title: 'Nullstellen gemischt', run: quiz([genNullAuskl, genNullSubst, genNullPoly, genNullAuskl, genNullSubst, genNullPoly]) },
    ],
  },
  {
    id: 's-bayes', area: 'stochastik', title: 'Satz von Bayes', sub: 'Den Baum umdrehen: von der Wirkung zurück auf die Ursache',
    steps: [
      { id: 'regel', kind: 'Benennen', title: 'Den Baum umdrehen', run: info([
        { title: 'Positiv getestet – und jetzt?', html: `<p>Eine Krankheit trifft 20 von 1000 Personen. Der Test erkennt 95 % der Kranken und schlägt bei 5 % der Gesunden fälschlich an.</p>${T('\\text{krank und positiv: }19\\qquad\\text{gesund und positiv: }49')}<p>Von allen <b>68</b> Positiven sind nur <b>19</b> wirklich krank: ${tex('\\dfrac{19}{68}')}. Das ist weniger, als man denkt, weil es viel mehr Gesunde als Kranke gibt.</p>` },
        { title: 'Die Formel', html: `${T('P(A\\mid B)=\\dfrac{P(A)\\cdot P(B\\mid A)}{P(A)\\cdot P(B\\mid A)+P(\\overline A)\\cdot P(B\\mid\\overline A)}')}<p>Im Zähler steht der Pfad „${tex('A')} und ${tex('B')}“, im Nenner die Summe aller Pfade zu ${tex('B')}. Man dreht die Bedingung um: Aus ${tex('P(B\\mid A)')} wird ${tex('P(A\\mid B)')}.</p>` },
      ]) },
      { id: 'zaehlen', kind: 'Brücke', title: 'Mit Anzahlen rechnen', run: quiz([genBayes, genBayes, genBayes, genBayes]) },
      { id: 'vertiefen', kind: 'Benennen', title: 'Negativ getestet, mehrere Ursachen', run: info([
        { title: 'Gegenfall: negativ getestet', html: `<p>Genauso fragt man: Wie viele der <b>negativ</b> Getesteten sind gesund? ${tex('\\dfrac{\\text{gesund und negativ}}{\\text{alle Negativen}}')}. Immer nur die Spalte betrachten, nach der gefragt ist.</p>` },
        { title: 'Mehrere Ursachen', html: `<p>Fertigen mehrere Maschinen dasselbe Teil, zählst du erst, wie viele fehlerhafte Teile jede liefert. Der Anteil einer Maschine an <b>allen fehlerhaften</b> Teilen ist die gesuchte Wahrscheinlichkeit.</p>` },
      ]) },
      { id: 'mehr', kind: 'Brücke', title: 'Bayes in allen Varianten', run: quiz([genBayes, genBayes, genBayes, genBayes, genBayes]) },
      { id: 'mix', kind: 'Festigen', title: 'Satz von Bayes gemischt', run: quiz([genBayes, genBayes, genBayes, genBayes, genBayes, genBayes]) },
    ],
  },
];
const OBER_AREAS = [
  { id: 'analysis', title: 'Analysis', soon: ['Abi-Pflichtteil ohne Taschenrechner', 'Stetigkeit und Differenzierbarkeit', 'Wachstum und Differentialgleichungen', 'Integrationsverfahren'] },
  { id: 'stochastik', title: 'Stochastik', soon: ['Normalverteilung rückwärts', 'Dichtefunktion: Wahrscheinlichkeit als Fläche', 'Prognose- und Konfidenzintervalle', 'Gütefunktion', 'Warten auf den ersten Treffer', 'Übergangsprozesse mit Matrizen'] },
  { id: 'geometrie', title: 'Analytische Geometrie', soon: ['Kreuzprodukt: Fläche und Volumen', 'Linear abhängig oder unabhängig?', 'Beweisen mit Vektoren', 'Matrizen und Abbildungen'] },
  { id: 'pruefung', title: 'Prüfung', soon: ['Musterlösungen lesen', 'Zeit einteilen'] },
];

/* ───────────── Zusatz je Einheit: Boss, „Wo brauche ich das?", Formelkarten ───────────── */
const META = {
  formen: { boss: ['Parabel-Golem', 'x²', [genScheitel]], why: 'Parabeln beschreiben Wurfbahnen, Brückenbögen und Satellitenschüsseln. Sinus-Kurven beschreiben Töne, Wechselstrom und Gezeiten.',
    formeln: [['Geradengleichung', 'f(x)=m\\,x+b'], ['Scheitelform', 'f(x)=a\\,(x-d)^2+e,\\quad S(d\\mid e)'], ['Sinusfunktion', 'f(x)=a\\sin(b\\,x)+d,\\quad p=\\tfrac{2\\pi}{b}']] },
  steigung: { boss: ['Tangenten-Titan', 'm', [genPolynom, genTangente]], why: 'Die Steigung ist eine Änderungsrate: Geschwindigkeit ist die Änderungsrate des Weges, Inflation die der Preise.',
    formeln: [['Ableitung', "f'(x_0)=\\text{Steigung der Tangente bei }x_0"], ['Waagerechte Tangente', "f'(x_0)=0"]] },
  zeichnen: { boss: ['Skizzen-Schatten', "f′", [genMonotonie, genHochTief, genPolynom]], why: 'Ärzte lesen aus einer Fieberkurve, ob es besser oder schlechter wird – das ist grafisches Ableiten.',
    formeln: [['Vorzeichen der Ableitung', "f'(x)>0:\\ \\text{steigend}\\qquad f'(x)<0:\\ \\text{fallend}"]] },
  regeln: { boss: ['Regel-Rex', 'd/dx', [AB(genPolynom), AB(genKette), AB(genExp), AB(genProdukt)]], why: 'KI-Modelle lernen, indem ein Computer Millionen Ableitungen mit der Kettenregel berechnet. Ohne Ableitungsregeln gäbe es keine Bild- oder Spracherkennung.',
    formeln: [['Potenzregel', "(x^n)'=n\\,x^{n-1}"], ['Kettenregel', "\\bigl(u(v(x))\\bigr)'=u'(v(x))\\cdot v'(x)"], ['Produktregel', "(u\\cdot v)'=u'v+uv'"], ['e-Funktion', "(e^{kx})'=k\\,e^{kx}"]] },
  extrema: { boss: ['Extrem-Drache', 'H|T', [KU(genExtremstellen), KU(genHochTief)]], why: 'Firmen suchen den Preis mit dem höchsten Gewinn, Ingenieure die Form mit dem geringsten Luftwiderstand. Beides sind Extrempunkte.',
    formeln: [['Extrempunkt', "f'(x_0)=0\\qquad f''(x_0)<0:\\text{ Hochpunkt}\\qquad f''(x_0)>0:\\text{ Tiefpunkt}"]] },
  integral: { boss: ['Integral-Riese', '∫', [IN(genStammfunktion), IN(genIntegral), genFlaecheZwischen, genIntegralE]], why: 'Aus der Geschwindigkeit eines Autos wird per Integral der gefahrene Weg, aus dem Stromverbrauch pro Stunde die Stromrechnung.',
    formeln: [['Hauptsatz', '\\int_a^b f(x)\\,dx=F(b)-F(a)'], ['Aufleiten', '\\int x^n\\,dx=\\tfrac{1}{n+1}x^{n+1}+C'], ['Fläche zwischen Graphen', 'A=\\int_{x_1}^{x_2}\\bigl(g(x)-f(x)\\bigr)dx']] },
  kurve: { boss: ['Kurven-Krake', '∿', [KU(genWendestelle), KU(genMonotonie), genSymmetrie, genGrenzwert, genKurveE]], why: 'Bei einer Epidemie ist der Wendepunkt der Moment, ab dem die Zahlen langsamer steigen.',
    formeln: [['Wendepunkt', "f''(x_0)=0,\\quad f'''(x_0)\\neq 0"], ['Symmetrie', 'f(-x)=f(x):\\text{ Achse}\\qquad f(-x)=-f(x):\\text{ Punkt}']] },
  extremwert: { boss: ['Optimus Maximus', 'max', [genExtremwert]], why: 'Welche Dose braucht bei festem Inhalt am wenigsten Blech? Eine Extremwertaufgabe liefert die Antwort: Die Höhe muss so groß sein wie der Durchmesser.',
    formeln: [['Extremwertaufgabe', "\\begin{array}{l}\\text{Zielfunktion aufstellen}\\ \\to\\ \\text{ableiten}\\\\\\to\\ \\text{null setzen}\\ \\to\\ \\text{Rand prüfen}\\end{array}"]] },
  anwenden: { boss: ['Steckbrief-Sheriff', '?', [genTangente, genSteckbrief, genSchar]], why: 'Straßen und Achterbahnen werden aus Kurvenstücken gebaut, die am Übergang in Höhe und Steigung zusammenpassen müssen. Das sind Steckbriefaufgaben.',
    formeln: [['Tangente', "t(x)=f'(x_0)\\cdot(x-x_0)+f(x_0)"], ['Steckbrief', "f(a)=b\\quad f'(a)=m\\quad f''(a)=0"]] },
  expln: { boss: ['Graf Logarithmus', 'ln', [genLn, genWachstum]], why: 'Zinseszins, radioaktiver Zerfall und abkühlender Kaffee folgen Exponentialfunktionen. Mit dem ln berechnet man die Zeit – so wird das Alter von Funden bestimmt.',
    formeln: [['ln ableiten', "(\\ln x)'=\\dfrac1x"], ['Wachstum', 'N(t)=N_0\\cdot a^t=N_0\\cdot e^{kt}'], ['Verdopplungszeit', 't=\\dfrac{\\ln 2}{k}'], ['Halbwertszeit', 'T_{1/2}=\\dfrac{\\ln 2}{|k|}'], ['e-Funktion ableiten', "(e^{kx})'=k\\,e^{kx}"], ['Wachstumskonstante', 'k=\\ln a']] },
  's-labor': { boss: ['Würfel-Baron', 'μ', [H(genErwartung), H(genBinomial)]], why: 'Versicherungen und Qualitätsprüfer rechnen mit dem Erwartungswert: Wie viele von 1000 Teilen sind vermutlich defekt?',
    formeln: [['Erwartungswert', '\\mu=n\\cdot p'], ['Standardabweichung', '\\sigma=\\sqrt{n\\,p\\,(1-p)}'], ['Bernoulli-Formel', 'P(X=k)=\\binom{n}{k}p^k(1-p)^{n-k}']] },
  's-baum': { boss: ['Urnen-Geist', '⑂', [H(genBaum)]], why: 'Jede mehrstufige Entscheidung unter Unsicherheit ist ein Baum – vom Elfmeterschießen bis zur Lieferkette.',
    formeln: [['Pfadregeln', '\\text{entlang eines Pfades: mal}\\qquad\\text{mehrere Pfade: plus}']] },
  's-bedingt': { boss: ['Doktor Bedingt', 'P|B', [H(genVierfelder), H(genBedingt)]], why: 'Bei seltenen Krankheiten heißt ein positiver Test oft trotzdem „wahrscheinlich gesund". Das versteht man nur mit bedingter Wahrscheinlichkeit.',
    formeln: [['Bedingte Wahrscheinlichkeit', 'P_B(A)=\\dfrac{P(A\\cap B)}{P(B)}']] },
  's-verteilung': { boss: ['Die Glocke', 'σ', [genKumuliert, genSigma, genNormal]], why: 'Körpergrößen, Messfehler, Prüfungsergebnisse: Vieles ist ungefähr normalverteilt. Die Sigma-Regeln sagen, was üblich und was auffällig ist.',
    formeln: [['Mindestens', 'P(X\\ge k)=1-P(X\\le k-1)'], ['Standardisieren', 'z=\\dfrac{x-\\mu}{\\sigma}'], ['Sigma-Regeln', '1\\sigma:68{,}3\\,\\%\\quad 2\\sigma:95{,}4\\,\\%\\quad 3\\sigma:99{,}7\\,\\%']] },
  's-test': { boss: ['Hypo-These', 'H₀', [genHypothese]], why: 'Ob ein neues Medikament wirkt oder eine Münze gezinkt ist, entscheidet man mit Hypothesentests.',
    formeln: [['Ablehnungsbereich (rechtsseitig)', '\\text{kleinstes }k\\text{ mit }P(X\\ge k)\\le\\alpha']] },
  's-kombi': { boss: ['Zähl-Zyklop', 'n!', [H(genKombinatorik)]], why: 'Passwörter, Lotto, Turnierpläne: Kombinatorik sagt, wie viele Möglichkeiten es gibt – und wie sicher ein Passwort ist.',
    formeln: [['Zählmodelle', 'n^k\\qquad \\dfrac{n!}{(n-k)!}\\qquad \\binom{n}{k}\\qquad n!']] },
  'g-vektor': { boss: ['Vektor-Wächter', '→', [H(genVektorAB), H(genBetrag), genParallelogramm, genKoordSpiegel]], why: 'Navigationsgeräte, Computerspiele und Roboterarme berechnen jede Bewegung mit Vektoren.',
    formeln: [['Verbindungsvektor', '\\overrightarrow{AB}=B-A'], ['Betrag', '|\\vec v|=\\sqrt{v_1^2+v_2^2+v_3^2}']] },
  'g-skalar': { boss: ['Skalar-Sphinx', '·', [H(genSkalar)]], why: 'Solarzellen liefern am meisten, wenn die Sonne senkrecht auftrifft. Wie viel Licht ankommt, berechnet man mit dem Skalarprodukt.',
    formeln: [['Skalarprodukt', '\\vec u\\cdot\\vec v=u_1v_1+u_2v_2+u_3v_3'], ['Senkrecht', '\\vec u\\cdot\\vec v=0\\iff\\vec u\\perp\\vec v']] },
  'g-gerade': { boss: ['Linien-Lord', 'g', [H(genGeradePunkt), genLage, genGeradeGleich, genKollinear]], why: 'Zwei Flugrouten können sich auf der Karte kreuzen und trotzdem aneinander vorbeiführen – in verschiedenen Höhen. Das ist „windschief".',
    formeln: [['Gerade', 'g\\colon\\ \\vec x=\\vec p+t\\cdot\\vec u']] },
  'g-ebene': { boss: ['Ebenen-Eminenz', 'E', [H(genEbene), H(genSchnittpunkt), H(genKreuz)]], why: 'In 3D-Grafik besteht alles aus ebenen Flächen. Ob ein Lichtstrahl eine Fläche trifft, ist genau die Aufgabe „Gerade schneidet Ebene".',
    formeln: [['Koordinatenform', 'E\\colon\\ n_1x_1+n_2x_2+n_3x_3=d'], ['Kreuzprodukt', '\\vec u\\times\\vec v=\\begin{pmatrix}u_2v_3-u_3v_2\\\\u_3v_1-u_1v_3\\\\u_1v_2-u_2v_1\\end{pmatrix}']] },
  'g-mass': { boss: ['Maßmeister', '∠', [genAbstand, genWinkel]], why: 'Abstände und Winkel braucht man beim Vermessen von Grundstücken, in der Architektur und für Sicherheitsabstände von Drohnen.',
    formeln: [['Abstand Punkt–Ebene', 'd(P;E)=\\dfrac{|\\vec n\\cdot\\vec p-d|}{|\\vec n|}'], ['Abstand paralleler Ebenen', 'd=\\dfrac{|d_2-d_1|}{|\\vec n|}'], ['Winkel zwischen Vektoren', '\\cos\\varphi=\\dfrac{\\vec u\\cdot\\vec v}{|\\vec u|\\cdot|\\vec v|}'], ['Winkel Gerade–Gerade, Ebene–Ebene', '\\cos\\varphi=\\dfrac{|\\vec u\\cdot\\vec v|}{|\\vec u|\\cdot|\\vec v|}'], ['Winkel Gerade–Ebene', '\\sin\\varphi=\\dfrac{|\\vec u\\cdot\\vec n|}{|\\vec u|\\cdot|\\vec n|}']] },
  'a-grund': { boss: ['Term-Troll', 'x', GRUND.analysis], why: 'Wer in der Oberstufe Punkte verliert, verliert sie selten an der neuen Idee – meist an einem Vorzeichen, einem Bruch oder einer Klammer. Sichere Grundlagen sind die schnellsten Punkte im Abi.',
    formeln: [['Binomische Formeln', '(a\\pm b)^2=a^2\\pm 2ab+b^2,\\quad (a+b)(a-b)=a^2-b^2'], ['Potenzgesetze', 'x^a\\cdot x^b=x^{a+b},\\quad (x^a)^b=x^{ab},\\quad x^{-n}=\\tfrac1{x^n}'], ['pq-Formel', 'x_{1,2}=-\\tfrac p2\\pm\\sqrt{\\left(\\tfrac p2\\right)^2-q}'], ['Steigung', 'm=\\dfrac{y_2-y_1}{x_2-x_1}']] },
  's-grund': { boss: ['Prozent-Pirat', '%', GRUND.stochastik], why: 'Rabatte, Umfragen, Wahlergebnisse, Testergebnisse beim Arzt: Wer Anteile und Vierfeldertafeln lesen kann, lässt sich von Zahlen nicht täuschen.',
    formeln: [['Prozentwert', 'W=G\\cdot\\dfrac{p}{100}'], ['Laplace', 'P(E)=\\dfrac{\\text{günstige}}{\\text{mögliche}}'], ['Gegenereignis', 'P(\\overline{E})=1-P(E)']] },
  'g-grund': { boss: ['Pythagoras-Phantom', '△', GRUND.geometrie], why: 'Handwerker prüfen rechte Winkel mit dem 3-4-5-Dreieck, Vermesser bestimmen Höhen mit dem Tangens. Dieselben Ideen stecken später in Vektorlänge und Winkel.',
    formeln: [['Pythagoras', 'a^2+b^2=c^2'], ['Sinus, Kosinus, Tangens', '\\sin\\alpha=\\tfrac GH,\\quad \\cos\\alpha=\\tfrac AH,\\quad \\tan\\alpha=\\tfrac GA'], ['Volumen', 'V_{\\text{Zyl}}=\\pi r^2h,\\quad V_{\\text{Pyr}}=\\tfrac13\\,G\\,h'], ['Mittelpunkt', 'M=\\tfrac12\\,(A+B)']] },
  'a-gebrochen': { boss: ['Bruch-Basilisk', '÷', [genPolstelle, genAsymptote, genQuotient]], why: 'Kosten pro Stück, Konzentration eines Medikaments im Blut, Linsengleichung in der Physik: Überall, wo durch eine veränderliche Größe geteilt wird, entstehen gebrochen-rationale Funktionen.',
    formeln: [['Polstelle', 'n(x_0)=0\\ \\text{und}\\ z(x_0)\\neq 0'], ['Quotientenregel', "\\left(\\dfrac uv\\right)'=\\dfrac{u'v-uv'}{v^2}"]] },
  'a-trig': { boss: ['Wellen-Wächter', '∿', [genTrigAbl, genTrigInt]], why: 'Wechselstrom, Schall, Gezeiten, Pendel: Schwingungen sind Sinus-Kurven. Ihre Ableitung sagt, wie schnell sich etwas gerade ändert.',
    formeln: [['Ableitungen', "(\\sin x)'=\\cos x,\\quad(\\cos x)'=-\\sin x"], ['Stammfunktionen', '\\int\\sin x\\,dx=-\\cos x,\\quad\\int\\cos x\\,dx=\\sin x']] },
  'a-rotation': { boss: ['Dreh-Dämon', '↻', [genRotation, genUneigentlich]], why: 'Vasen, Flaschen, Düsen und Tanks sind Rotationskörper – ihr Volumen berechnet man genau so. Uneigentliche Integrale braucht man für alles, was „nie ganz aufhört", etwa radioaktiven Zerfall.',
    formeln: [['Rotationsvolumen', 'V=\\pi\\int_a^b f(x)^2\\,dx'], ['Uneigentliches Integral', '\\int_a^{\\infty}f(x)\\,dx=\\lim_{b\\to\\infty}\\int_a^b f(x)\\,dx']] },
  's-zufall': { boss: ['Los-Lord', 'σ²', [genUnabhaengig, genVarianz, genHyper]], why: 'Ob ein Glücksspiel fair ist, sagt der Erwartungswert. Wie riskant es ist, sagt die Varianz. Und Lotto ist nichts anderes als Ziehen ohne Zurücklegen.',
    formeln: [['Unabhängigkeit', 'P(A\\cap B)=P(A)\\cdot P(B)'], ['Varianz', 'V(X)=\\sum x_i^2\\,p_i-\\mu^2'], ['Ohne Zurücklegen', 'P(X=k)=\\dfrac{\\binom{K}{k}\\binom{N-K}{n-k}}{\\binom{N}{n}}']] },
  'g-kugel': { boss: ['Kugel-Koloss', '◯', [genKugel, genAbstandPG, genEbenenLage]], why: 'GPS bestimmt deinen Standort als Schnittpunkt von Kugeln um Satelliten. Abstände zu Geraden braucht jede Flugsicherung.',
    formeln: [['Kugel', '(x_1-m_1)^2+(x_2-m_2)^2+(x_3-m_3)^2=r^2'], ['Lotfußpunkt', '\\overrightarrow{FP}\\cdot\\vec u=0'], ['Abstand Punkt–Gerade', 'd(P;g)=|\\overrightarrow{FP}|'], ['Abstand paralleler Geraden', 'd(g;h)=d(Q;g),\\ Q\\in h']] },
  'a-wachstum': { boss: ['Sättigungs-Sultan', 'S', [genBegrenzt, genBegrenztRate, genLogistisch, genWachstumArt]], why: 'Kein Wachstum geht ewig weiter: Ein Teich fasst nur so viele Fische, ein Markt nur so viele Kunden, ein Akku nur so viel Strom. Modelle mit Grenze beschreiben, wie schnell sie erreicht wird.',
    formeln: [['Begrenztes Wachstum', 'f(t)=S-a\\,e^{-kt},\\quad f\'(t)=k\\,(S-f(t))'], ['Logistisches Wachstum', 'f(t)=\\dfrac{S}{1+a\\,e^{-kt}}'], ['Stärkstes Wachstum (logistisch)', 'f(t_W)=\\tfrac{S}{2},\\quad t_W=\\tfrac{\\ln a}{k}']] },
  'g-ebene2': { boss: ['Spur-Späher', 'S₁', [genParamPunkt, genNormalenform, genSpurpunkt]], why: 'Architekten und 3D-Programme beschreiben Dachflächen, Wände und Rampen als Ebenen – mal über zwei Richtungen, mal über die Senkrechte dazu. Die Spurpunkte zeigen, wo eine Fläche auf den Boden und die Wände trifft.',
    formeln: [['Parameterform', 'E:\\ \\vec x=\\vec a+r\\,\\vec u+s\\,\\vec v'], ['Normalenform → Koordinatenform', '\\vec n\\cdot\\vec x=\\vec n\\cdot\\vec p'], ['Spurpunkt auf der x₁-Achse', 'x_2=0,\\ x_3=0']] },
  'a-umkehr': { boss: ['Wurzel-Wächter', '√', [genUmkehr, genWurzelAbl]], why: 'Jede Formel, die man „nach etwas anderem auflöst“, ist eine Umkehrfunktion: aus der Bremsweg-Formel die Geschwindigkeit, aus dem Kontostand die Laufzeit. Wurzelfunktionen beschreiben Fallzeiten, Pendel und alles, was mit Flächen und Seitenlängen zusammenhängt.',
    formeln: [['Umkehrfunktion', 'y=f(x)\\ \\text{nach}\\ x\\ \\text{auflösen, dann}\\ x\\leftrightarrow y'], ['Wurzel ableiten', "\\left(\\sqrt x\\right)'=\\dfrac{1}{2\\sqrt x}"], ['Rationale Exponenten', "\\left(x^{r}\\right)'=r\\cdot x^{r-1}"]] },
  'a-numerik': { boss: ['Näherungs-Nixe', 'xₙ', [genIntegralfunktion, genNewton, genOrtskurve]], why: 'Die meisten Gleichungen der Technik lassen sich nicht exakt lösen – Taschenrechner und Computer benutzen Verfahren wie das von Newton. Integralfunktionen beschreiben Füllstände und zurückgelegte Wege, Ortskurven zeigen, wie sich eine ganze Familie von Kurven verhält.',
    formeln: [['Integralfunktion', "J_a(x)=\\displaystyle\\int_a^x f(t)\\,dt,\\quad J_a'(x)=f(x)"], ['Newton-Verfahren', "x_{n+1}=x_n-\\dfrac{f(x_n)}{f'(x_n)}"], ['Ortskurve', '\\text{Parameter eliminieren}']] },
  'a-integral2': { boss: ['Bilanz-Biber', '∫', [genMittelwertFkt, genBestand, genBestandExtrem]], why: 'Wasserwerke berechnen aus der Zuflussrate, wie voll ein Speicher ist; Ärztinnen aus der Aufnahmerate, wie viel Wirkstoff im Blut ist; Wetterdienste aus dem Temperaturverlauf die Tagesmitteltemperatur. Immer steckt ein Integral dahinter.',
    formeln: [['Mittelwert einer Funktion', 'm=\\dfrac{1}{b-a}\\displaystyle\\int_a^b f(x)\\,dx'], ['Bestand aus der Änderungsrate', 'B(t)=B(0)+\\displaystyle\\int_0^t r(s)\\,ds'], ['Gesamtänderung', '\\int_{t_1}^{t_2}r(t)\\,dt=B(t_2)-B(t_1)'], ['Größter / kleinster Bestand', 'r:\\ +\\to -\\ \\text{(Maximum)},\\quad r:\\ -\\to +\\ \\text{(Minimum)},\\ \\text{Ränder prüfen}']] },
  'a-gauss': { boss: ['Gauß-Gnu', 'LGS', [genGauss]], why: 'Wer drei unbekannte Größen aus drei Messungen bestimmen muss, braucht das Gauß-Verfahren: die Mischung einer Legierung, die Stromstärken in einem Netz, die drei Zahlen einer Parabel durch drei Punkte (Steckbriefaufgaben im Abi). Auch Computer lösen große Gleichungssysteme so.',
    formeln: [['Dreiecksform', '\\begin{array}{l}a_{11}x+a_{12}y+a_{13}z=b_1\\\\a_{22}y+a_{23}z=b_2\\\\a_{33}z=b_3\\end{array}'], ['Eliminieren', '\\text{II}-f\\cdot\\text{I}\\quad\\text{mit}\\quad f=\\dfrac{a_{21}}{a_{11}}'], ['Keine Lösung', '0=c\\ (c\\neq 0)\\ \\Rightarrow\\ L=\\{\\ \\}'], ['Unendlich viele', '0=0\\ \\Rightarrow\\ \\text{eine Unbekannte frei wählbar}']] },
  'a-nullst': { boss: ['Null-Nashorn', 'f=0', [genNullAuskl, genNullSubst, genNullPoly]], why: 'Nullstellen sind die Stellen, an denen ein Graph die x-Achse schneidet: der Aufprall eines Balls, der Break-even-Punkt einer Firma, der Zeitpunkt, an dem ein Becken leer ist. In jeder Kurvendiskussion im Abi steht als Erstes: Nullstellen bestimmen.',
    formeln: [['Satz vom Nullprodukt', 'a\\cdot b=0\\ \\Rightarrow\\ a=0\\ \\text{oder}\\ b=0'], ['Ausklammern', 'x^3-4x^2+3x=x\\,(x^2-4x+3)'], ['Substitution', 'ax^4+bx^2+c=0\\ \\xrightarrow{z=x^2}\\ az^2+bz+c=0'], ['Rücksubstitution', 'x^2=z\\ \\Rightarrow\\ x=\\pm\\sqrt z\\ (z\\ge 0)'], ['Polynomdivision', 'f(x_0)=0\\ \\Rightarrow\\ f(x)=(x-x_0)\\cdot q(x)']] },
  's-bayes': { boss: ['Bayes-Bär', 'P(A|B)', [genBayes]], why: 'Ob ein positiver Test wirklich Krankheit bedeutet, ob ein Spam-Filter richtig liegt oder welche Maschine ein fehlerhaftes Teil gefertigt hat: Immer wird von der Wirkung auf die Ursache zurückgeschlossen. Der Satz von Bayes verhindert den klassischen Denkfehler, die beiden Richtungen zu verwechseln.',
    formeln: [['Satz von Bayes', 'P(A\\mid B)=\\dfrac{P(A)\\cdot P(B\\mid A)}{P(B)}'], ['Gesamtwahrscheinlichkeit', 'P(B)=P(A)\\cdot P(B\\mid A)+P(\\overline A)\\cdot P(B\\mid\\overline A)'], ['Mit Anzahlen', 'P(A\\mid B)=\\dfrac{\\text{A und B}}{\\text{alle B}}'], ['Nicht verwechseln', 'P(A\\mid B)\\neq P(B\\mid A)']] },
  's-test2': { boss: ['Histo-Hydra', 'H₀', [genBinomVerteilung, genMengen, genHistogramm, genRueckwaerts, genZweiseitig, genStetig]], why: 'Ob eine Münze fair ist, ein Medikament anders wirkt oder eine Maschine falsch eingestellt ist: Abweichungen in beide Richtungen prüft man zweiseitig. Histogramme und Dichten zeigen auf einen Blick, womit zu rechnen ist – in der Qualitätskontrolle genauso wie in Wahlumfragen.',
    formeln: [['Einzelwahrscheinlichkeit', 'P(X=k)=\\binom{n}{k}p^k(1-p)^{n-k}'], ['Kumuliert', 'P(X\\ge k)=1-P(X\\le k-1)'], ['Vereinigung', 'P(A\\cup B)=P(A)+P(B)-P(A\\cap B)'], ['Annahmebereich (5 %)', '[\\mu-1{,}96\\sigma;\\ \\mu+1{,}96\\sigma]'], ['Mindestens ein Treffer', '1-(1-p)^n\\ge s'], ['Dichte', 'P(a\\le X\\le b)=\\displaystyle\\int_a^b f(x)\\,dx']] },
  'g-abstand2': { boss: ['Lot-Leopard', '⊥', [genHesse, genSchnittgerade, genWindschief, genSpiegelung, genBewegung]], why: 'Flugsicherung, Robotik und jedes 3D-Spiel rechnen ständig Abstände aus: Wie nah kommen sich zwei Flugbahnen? Wo trifft ein Lichtstrahl sein Spiegelbild? Fast immer führt der Weg über eine Senkrechte.',
    formeln: [['Hessesche Normalform', '\\dfrac{n_1x_1+n_2x_2+n_3x_3-d}{|\\vec n|}=0'], ['Abstand Punkt–Ebene', 'd(P;E)=\\dfrac{|\\vec n\\cdot\\vec p-d|}{|\\vec n|}'], ['Schnittgerade', '\\vec u=\\vec n_1\\times\\vec n_2'], ['Windschiefe Geraden', 'd=\\dfrac{|(\\vec q-\\vec p)\\cdot\\vec n|}{|\\vec n|}'], ['Spiegelpunkt', "\\vec{p'}=\\vec p+2\\cdot\\overrightarrow{PF}"]] },
  operatoren: { boss: ['Operator-Orakel', '!', [genOperator]], why: 'Wer den Operator genau liest, schreibt in der Prüfung weder zu wenig noch zu viel.', formeln: [] },
};
/** Alle Einheiten aller Jahrgänge. Ohne Angabe gehört eine Einheit zur Oberstufe (jg 'os'). */
export const ALLE_UNITS = [...OBER, ...MITTEL];
const ALLE_AREAS = [...OBER_AREAS, ...MITTEL_AREAS];
export const JAHRGAENGE = ['5', '6', '7', '8', '9', '10', 'os'];
export const jgName = (jg) => (jg === 'os' ? 'Oberstufe' : `Klasse ${jg}`);
export const jgVon = (u) => u.jg || 'os';
for (const u of ALLE_UNITS) {
  const m = META[u.id] || u.meta; if (!m) continue;
  u.why = m.why; u.formeln = m.formeln; u.bossName = m.boss[0]; u.bossSymbol = m.boss[1]; u.bossGens = m.boss[2];
  u.steps.push({ id: 'boss', kind: 'Boss', title: `Boss: ${m.boss[0]}`, run: (el, ctx) => boss(landList(m.boss[2]), m.boss[0], m.boss[1])(el, ctx) });
}

/**
 * Was die App gerade zeigt: nur die Einheiten und Gebiete des gewählten Jahrgangs (Klasse 5 bis 10 oder Oberstufe).
 * UNITS und AREAS sind „lebende“ Bindungen – nach jahrgangAnwenden() sehen alle Module die neue Auswahl.
 */
export let UNITS = [];
export let AREAS = [];
export function jahrgangAnwenden(jg = store.jahrgang) {
  // Kinderansicht (Kl. 5–10): Probestunden- und Werbehinweise ausblenden (ELTERN-TOR.md: nur im Elternbereich; Recht V10)
  try { globalThis.document?.documentElement.classList.toggle('kinder', jg !== 'os'); } catch { /* ohne DOM */ }
  UNITS = ALLE_UNITS.filter((u) => jgVon(u) === jg);
  AREAS = jg === 'os' ? OBER_AREAS : MITTEL_AREAS.filter((a) => UNITS.some((u) => u.area === a.id)).map((a) => ({ ...a, soon: [], info: UNITS.filter((u) => u.area === a.id).map((u) => u.title).join(', ') }));
  return UNITS;
}
/** Was im gewählten Jahrgang als Nächstes kommt (nur Mittelstufe; die Oberstufe führt das je Gebiet). */
export const baldHier = (jg = store.jahrgang) => MITTEL_BALD[jg] || [];
/** Ist gerade die Oberstufe gewählt? Abi-Modus, Bundesland und Kurs gibt es nur dort. */
export const istOber = () => store.jahrgang === 'os';
jahrgangAnwenden();

/** Freies Üben: alle Auswahl-Aufgaben eines Gebiets (aus den Boss-Listen der Einheiten). */
export const practiceGens = (areaId, nurGrund = false, land = store.land) => (nurGrund ? GRUND[areaId] : landList([...new Set(UNITS.filter((u) => u.area === areaId).flatMap((u) => u.bossGens || []))], land));
