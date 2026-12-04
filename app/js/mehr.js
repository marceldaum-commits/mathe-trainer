// „Mehr dazu →“-Verweise der Hinweis-Diät (Recht V91a/V91e, 03.12.2026): Die App zeigt kurze Zeilen, der Rest steht auf der Website.
// Anker laut Ankerliste von Recht: /gut-zu-wissen/#probestunde #lern-apps #kauf …; Datenschutzerklärung #mathe-trainer #familien-speicher #eltern-kopplung #fehler-melden.
import { CONFIG } from './config.js';
const WEB = CONFIG.website.replace(/\/?$/, '/');
export const gzw = (anker) => `${WEB}gut-zu-wissen/#${anker}`;
export const dse = (anker) => `${WEB}datenschutz/#${anker}`;
/** Link „Mehr dazu →“ (neuer Tab; die eigene Website ist neutral und braucht kein Eltern-Tor). */
export const mehr = (href, text = 'Mehr dazu →') => `<a class="mehr" href="${href}" target="_blank" rel="noopener">${text}</a>`;
