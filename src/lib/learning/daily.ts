export const dailyItems = [
  {
    id: "word-dhikr",
    type: "Word of the day",
    title: "Dhikr · ذكر",
    context:
      "Remembrance and mention. Learn how the word changes with its context.",
    why: "Knowing the term helps distinguish a broad spiritual idea from instructions for a particular practice.",
    href: "/glossary/dhikr",
    term: "dhikr",
    brief: "dhikr",
    source: "Quranic Arabic Corpus · Qur’an 13:28",
  },
  {
    id: "reading-qadar",
    type: "Reading of the day",
    title: "What does divine decree mean?",
    context:
      "Divine knowledge, human choice and moral responsibility are related but different questions.",
    why: "A careful distinction is more useful than reducing several traditions to two camps.",
    href: "/briefs/free-will-qadr",
    brief: "free-will-qadr",
    source: "Kara Richardson · Stanford Encyclopedia of Philosophy",
  },
  {
    id: "word-muhasabah",
    type: "Word of the day",
    title: "Muhasabah · محاسبة",
    context:
      "Taking account: a starting point for reflecting on actions and intentions.",
    why: "Self-examination can be studied without turning private practice into a public score.",
    href: "/glossary/muhasabah",
    term: "muhasabah",
    brief: "al-ghazali",
    source: "Quranic Arabic Corpus · Qur’an 59:18",
  },
  {
    id: "object-astrolabe",
    type: "Object of the day",
    title: "A planispheric astrolabe",
    context:
      "A scientific instrument made by Muhammad Zaman al-Munajjim al-Asturlabi in 1654–55.",
    why: "Small enough to hold, this instrument connected timekeeping with a carefully engraved model of the sky.",
    objectDetails: [
      {
        label: "What is it?",
        text: "A brass-and-steel planispheric astrolabe, made by Muhammad Zaman al-Munajjim al-Asturlabi.",
      },
      {
        label: "When and where?",
        text: "Dated 1654–55; attributed to Mashhad, Iran, in the Safavid period.",
      },
      {
        label: "What did it do?",
        text: "It could tell time and support astrological calculations. The Met cautions that an instrument this size was not precise enough for astronomical observations.",
      },
      {
        label: "Why does it matter?",
        text: "Its engraved face combines technical markings with calligraphy: scientific use and skilled metalwork meet in one object.",
      },
      {
        label: "What happened later?",
        text: "The Met acquired it in 1963. Its collection record documents the surviving components and public-domain photographs; the complete ownership history is not established here.",
      },
    ],
    href: "/explore/islam-science",
    brief: "islam-science",
    imageTopic: "islam-science",
    source: "The Metropolitan Museum of Art · object 451699",
  },
  {
    id: "reading-hadith",
    type: "Reading of the day",
    title: "How do we study hadith transmission?",
    context:
      "Transmission, preservation and assessment are distinct parts of the question.",
    why: "Learning the method makes a reference more useful than an isolated quotation.",
    href: "/briefs/hadith-preservation",
    brief: "hadith-preservation",
    source: "Muntasir Zaman · Yaqeen Institute",
  },
  {
    id: "word-taqwa",
    type: "Word of the day",
    title: "Taqwa · تقوى",
    context:
      "Often translated as God-consciousness or piety, with a root associated with protection.",
    why: "Looking at context avoids treating a single English gloss as a complete definition.",
    href: "/glossary/taqwa",
    term: "taqwa",
    brief: "disagreement",
    source: "Quranic Arabic Corpus · Qur’an 2:197",
  },
];
export function dailyForDate(date: string) {
  const day = Math.floor(Date.parse(`${date}T00:00:00Z`) / 86400000);
  return dailyItems[
    ((day % dailyItems.length) + dailyItems.length) % dailyItems.length
  ];
}
