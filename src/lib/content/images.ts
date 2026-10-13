export type CulturalArtwork = {
  id: string;
  title: string;
  creator: string;
  date: string;
  institution: string;
  sourceUrl: string;
  licence: "Public domain / CC0";
  licenceUrl: string;
  image: string;
  alt: string;
  caption: string;
  topics: string[];
};
export const culturalImages: CulturalArtwork[] = [
  {
    id: "met-448369",
    title: "Folio from a Qur’an Manuscript",
    creator: "Maker unrecorded",
    date: "late 9th–early 10th century",
    institution: "The Metropolitan Museum of Art",
    sourceUrl: "https://www.metmuseum.org/art/collection/search/448369",
    licence: "Public domain / CC0",
    licenceUrl: "https://www.metmuseum.org/policies/image-resources",
    image: "/culture/quran-folio.jpg",
    alt: "Early Qur’an folio with angular black calligraphy and coloured vowel marks on parchment",
    caption:
      "A Qur’an folio, probably Syria. Ink and gold on parchment; a material witness to the manuscript tradition, not an illustration of a theological position.",
    topics: ["tafsir"],
  },
  {
    id: "met-451699",
    title: "Planispheric Astrolabe",
    creator: "Muhammad Zaman al-Munajjim al-Asturlabi",
    date: "1065 AH / 1654–55 CE",
    institution: "The Metropolitan Museum of Art",
    sourceUrl: "https://www.metmuseum.org/art/collection/search/451699",
    licence: "Public domain / CC0",
    licenceUrl: "https://www.metmuseum.org/policies/image-resources",
    image: "/culture/astrolabe.jpg",
    alt: "Engraved brass planispheric astrolabe with pierced circular star map",
    caption:
      "A seventeenth-century astronomical instrument. Shown as a later example of scientific material culture, not as an object belonging to an earlier philosopher.",
    topics: ["islam-science"],
  },
  {
    id: "met-453211",
    title: "Tile from a Mihrab",
    creator: "Maker unrecorded",
    date: "722 AH / 1322–23 CE",
    institution: "The Metropolitan Museum of Art",
    sourceUrl: "https://www.metmuseum.org/art/collection/search/453211",
    licence: "Public domain / CC0",
    licenceUrl: "https://www.metmuseum.org/policies/image-resources",
    image: "/culture/mihrab-tile.jpg",
    alt: "Architectural tile with raised calligraphy and blue and turquoise ornament",
    caption:
      "An architectural tile from an Ilkhanid prayer niche in Iran. Material context for religious spaces and patronage; not a depiction of a named person.",
    topics: ["waqf"],
  },
  {
    id: "met-756811",
    title: "Bound Manuscript of Hadith with Persian Translations by Jami",
    creator: "Shah Mahmud Nishapuri",
    date: "935 AH / 1528 CE; binding ca. 1575–1600",
    institution: "The Metropolitan Museum of Art",
    sourceUrl: "https://www.metmuseum.org/art/collection/search/756811",
    licence: "Public domain / CC0",
    licenceUrl: "https://www.metmuseum.org/policies/image-resources",
    image: "/culture/hadith-manuscript.jpg",
    alt: "Illuminated hadith manuscript with Arabic and Persian calligraphy",
    caption:
      "A Safavid manuscript copied in Tabriz. A later material example of hadith book culture, not the specific manuscript studied in every cited source.",
    topics: ["hadith-preservation"],
  },
  {
    id: "met-447048",
    title: "Textile Fragment",
    creator: "Maker unrecorded",
    date: "late 14th–early 15th century",
    institution: "The Metropolitan Museum of Art",
    sourceUrl: "https://www.metmuseum.org/art/collection/search/447048",
    licence: "Public domain / CC0",
    licenceUrl: "https://www.metmuseum.org/policies/image-resources",
    image: "/culture/nasrid-textile.jpg",
    alt: "Nasrid silk textile with bands of red, blue and gold ornament and Arabic calligraphy",
    caption:
      "Silk attributed to Spain. Material context for Al-Andalus and the circulation of luxury textiles; not evidence that every community shared the same experience.",
    topics: ["al-andalus"],
  },
  {
    id: "met-449533",
    title: "Tughra of Sultan Süleiman the Magnificent",
    creator: "Ottoman court artists; names unrecorded",
    date: "ca. 1555–60",
    institution: "The Metropolitan Museum of Art",
    sourceUrl: "https://www.metmuseum.org/art/collection/search/449533",
    licence: "Public domain / CC0",
    licenceUrl: "https://www.metmuseum.org/policies/image-resources",
    image: "/culture/ottoman-tughra.jpg",
    alt: "Gold and blue Ottoman calligraphic insignia with looping strokes and floral ornament",
    caption:
      "The sultan’s calligraphic insignia, associated with official documents. Shown as a material expression of Ottoman authority, not as a portrait or a complete legal document.",
    topics: ["ottoman-law"],
  },
];
export const imageForTopic = (topic: string) =>
  culturalImages.find((image) => image.topics.includes(topic));
