/** Discovery vocabulary; a related route is not a claim of full topic coverage. */
export const ontology = [
  ["Qur’an", "quran koran scripture revelation", "tafsir"],
  ["Hadith", "hadeeth sunnah narrations transmission", "hadith-preservation"],
  ["Tafsir", "exegesis commentary interpretation", "tafsir"],
  ["Fiqh", "jurisprudence islamic law legal schools schools of law", "madhhab"],
  ["Usul al-fiqh", "legal theory principles of jurisprudence", "maqasid"],
  [
    "Madhhabs",
    "madhab madhhab madhahib schools of law hanafi shafii maliki hanbali",
    "madhhab",
  ],
  ["Aqidah / Kalam", "creed theology belief", "divine-attributes"],
  ["Ash’ari", "ashari asharite kasb acquisition", "ashari"],
  ["Maturidi", "maturidism maturidite", "maturidi"],
  ["Athari", "atharism traditionalist theology", "athari"],
  ["Mu’tazili", "mutazila mutazilite rationalism", "mutazila"],
  [
    "Twelver Shia",
    "shii shiite imami imamiyyah mulla sadra",
    "islamic-philosophy",
  ],
  ["Sufism", "tasawwuf mysticism spiritual purification", "al-ghazali"],
  [
    "Islamic philosophy",
    "falsafa philosophers reason revelation",
    "islamic-philosophy",
  ],
  ["Islamic history", "history medieval islam", "islamic-golden-age"],
  ["Prophetic biography", "sira seerah prophet biography", "prophethood"],
  ["Women scholars", "female scholarship women education", "women-in-islam"],
  ["Civilisation", "civilization culture heritage", "islamic-golden-age"],
  ["Science", "scientific knowledge astronomy", "islam-science"],
  ["Medicine", "medical physicians healing", "ibn-sina"],
  ["Economics", "economic trade markets wealth", "islamic-finance"],
  ["Finance", "banking interest riba money", "islamic-finance"],
  ["Ethics", "moral ethical responsibility", "disagreement"],
  [
    "Technology / AI",
    "artificial intelligence technology machine learning",
    "ai-ethics",
  ],
  ["Environment", "climate ecology sustainability nature", "environment"],
  ["Art", "artistic calligraphy painting visual culture", "islamic-golden-age"],
  ["Architecture", "buildings mosques architectural", "al-andalus"],
  ["Literature", "poetry literary books", "abbasid-translation"],
  ["Colonialism", "colonial empire imperialism", "ottoman-law"],
  ["Modernity", "modern reform modernization", "ottoman-law"],
  ["Muslim identity", "belonging diaspora identity", "disagreement"],
  ["Gender", "gender women men", "women-in-islam"],
  ["Politics", "political governance state", "ottoman-law"],
  ["Interfaith", "interreligious religions dialogue", "prophethood"],
  ["Education", "teaching learning schools knowledge", "waqf"],
  ["Charity / waqf", "charity zakat sadaqah endowment waqf", "charity"],
  [
    "Divine decree",
    "fate destiny predestination qadar qadr decree free will human agency moral responsibility kasb",
    "free-will-qadr",
  ],
] as const;
export const conceptAliases: Record<string, string[]> = {
  dhikr: [
    "remembering Allah",
    "remembrance of Allah",
    "remember God",
    "zikr",
    "zikir",
  ],
  "free-will-qadr": [
    "fate",
    "destiny",
    "predestination",
    "predestined",
    "qadar",
    "decree",
    "written for us",
    "choices already known",
    "dependent on us",
    "human agency",
    "moral responsibility",
    "kasb",
    "do we have a choice",
    "god knows what i will do",
  ],
  madhhab: [
    "schools of law",
    "school of law",
    "legal schools",
    "madhab",
    "madhabs",
    "four schools",
  ],
};
export function normalizeQuestion(value: string) {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[’'ʿʾ]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/\b(faith?e|faet)\b/g, "fate")
    .replace(/\b(predestinaton|predestnation)\b/g, "predestination")
    .replace(/\b(schols|shools)\b/g, "schools")
    .replace(/\b(freewill|freewil)\b/g, "free will");
}
