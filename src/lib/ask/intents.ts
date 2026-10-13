import { normalizeQuestion } from "../content/ontology";
/** More specific questions precede broader subjects. Embedding similarity cannot override an explicit intent. */
const routes: [string, RegExp][] = [
  ["inheritance", /\b(inherit\w*|estate shares)\b/],
  [
    "women-in-islam",
    /\b(women|female)\b.*\b(scholars?|teachers?|scholarship)\b/,
  ],
  [
    "women-rights",
    /\b(women|womens|woman|female|girls?)\b.*\b(rights?|equal\w*|quran|marriage|consent|divorce|property|dignity|testimony|islam)\b|\b(quran|islam)\b.*\b(women|female)\b/,
  ],
  ["hadith-sunnah", /\bhadith\b.*\bsunnah\b|\bsunnah\b.*\bhadith\b/],
  ["bidah", /\b(bidah|bida|religious innovation)\b/],
  [
    "sunni-shia",
    /\b(sunni|sunnis)\b.*\b(shia|shii|shiite)\b|\b(shia|shii|shiite)\b.*\bsunni\b/,
  ],
  [
    "daily-prayer",
    /\b(pray|prayer|prayers)\b.*\b(five|5|daily|times)\b|\b(five|5|daily)\b.*\b(pray|prayers?|salah|salat)\b/,
  ],
  ["sufism", /\b(sufism|sufi|tasawwuf)\b/],
  ["taqwa", /\b(taqwa|taqwah|god consciousness)\b/],
  [
    "dhikr",
    /\b(dhikr|zikr|zikir|remembering allah|remembrance of allah|remembrance of god)\b/,
  ],
  ["palestine", /\b(palestine|palestinian|gaza)\b/],
  [
    "free-will-qadr",
    /\b(fate|destiny|qadar|qadr|predestination|free will|foreknowledge)\b/,
  ],
  [
    "madhhab",
    /\b(madhhabs?|madhabs?|madhahib|schools of law|legal schools|four schools)\b/,
  ],
  ["al-andalus", /\b(al andalus|andalusia|muslim spain)\b/],
  ["islam-science", /\b(science|scientific)\b/],
  ["ai-ethics", /\b(ai|artificial intelligence|machine learning)\b/],
  ["al-ghazali", /\b(ghazali|ghazzali)\b/],
];
export function explicitIntent(question: string) {
  const q = normalizeQuestion(question)
    .replace(/\bhadeeth\b/g, "hadith")
    .replace(/\bkoran\b/g, "quran");
  return routes.find(([, pattern]) => pattern.test(q))?.[0] ?? null;
}
