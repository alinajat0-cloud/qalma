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
    topics: [
      "free-will-qadr",
      "tafsir",
      "quran-translations",
      "meccan-medinan",
    ],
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
    topics: [
      "islam-science",
      "islamic-golden-age",
      "abbasid-translation",
      "ibn-sina",
    ],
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
    topics: ["waqf", "charity"],
  },
];
export const imageForTopic = (topic: string) =>
  culturalImages.find((image) => image.topics.includes(topic));
