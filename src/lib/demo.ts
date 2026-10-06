/** Fictional people, activity and metrics for the read-only design preview. */
export const people = [
  {
    id: "ali",
    name: "Ali",
    handle: "ali.reads",
    initials: "AL",
    interest: "Islamic history · Qur’an · Theology",
    bio: "Following the connections between the books we read and the lives we lead.",
    color: "olive",
  },
  {
    id: "mariam",
    name: "Mariam Hassan",
    handle: "mariam.h",
    initials: "MH",
    interest: "History · Women in scholarship",
    bio: "Reading the margins of history. Interested in the women, teachers and communities behind our books.",
    color: "clay",
  },
  {
    id: "yusuf",
    name: "Yusuf Rahman",
    handle: "yusuf.r",
    initials: "YR",
    interest: "Theology · Philosophy",
    bio: "One careful question at a time. Currently reading about agency and responsibility.",
    color: "sage",
  },
  {
    id: "sara",
    name: "Sara Ahmed",
    handle: "sara.notes",
    initials: "SA",
    interest: "Architecture · Community",
    bio: "Noticing how places shape the ways we learn, gather and belong.",
    color: "sand",
  },
  {
    id: "omar",
    name: "Omar Khalil",
    handle: "omar.k",
    initials: "OK",
    interest: "Education · Ethics",
    bio: "A reader, a volunteer, and an enthusiastic keeper of reading lists.",
    color: "slate",
  },
];
export type Post = {
  id: string;
  type: "essay" | "discussion" | "story";
  author: string;
  title: string;
  excerpt: string;
  category: string;
  time: string;
  minutes: number;
  replies: number;
  body: string[];
  topic: string;
  place?: string;
  cause?: string;
};
export const posts: Post[] = [
  {
    id: "women-scholars",
    type: "essay",
    author: "mariam",
    title: "Women scholars: learning to read beyond the margins",
    excerpt:
      "What changes when we ask not only which books survived, but who taught them, shared them, and kept them in circulation?",
    category: "History",
    time: "2h ago",
    minutes: 8,
    replies: 24,
    topic: "women-in-islam",
    body: [
      "A reading list is also a set of choices. The names we encounter most often can begin to feel like the whole story. This essay begins with a different question: whose work would we notice if we looked at teaching, correspondence and everyday intellectual life?",
      "Start by distinguishing a documented biography from a story repeated without a reference. Keep a record of what a source actually says, who wrote it, and what remains uncertain. Absence from a familiar survey is a reason to investigate, not a licence to invent a life.",
      "This is a sample editorial essay for the preview. A published version would connect each historical claim to a checked source. For now, it offers a method: read patiently, compare accounts, and keep the people around a text in view.",
    ],
  },
  {
    id: "understanding-kasb",
    type: "discussion",
    author: "yusuf",
    title: "How should we understand kasb in Ash’ari thought?",
    excerpt:
      "I keep seeing translations that make “acquisition” sound like ownership. What should a beginner read before comparing the different accounts?",
    category: "Theology",
    time: "2h ago",
    minutes: 3,
    replies: 63,
    topic: "free-will-qadr",
    body: [
      "I am trying to separate the translation of a word from the philosophical work it does. Is “acquisition” a helpful first explanation, or does it create a misleading picture?",
      "I would welcome reading suggestions that distinguish an author’s own account from later summaries. The comparison in the Ask demo is a starting point, rather than a final answer.",
    ],
  },
  {
    id: "after-ghazali",
    type: "discussion",
    author: "omar",
    title: "Did Islamic philosophy decline after al-Ghazali?",
    excerpt:
      "Perhaps the more useful question is where philosophical work continued, and which genres our reading lists overlook.",
    category: "Philosophy",
    time: "4h ago",
    minutes: 4,
    replies: 183,
    topic: "islamic-philosophy",
    body: [
      "The familiar rise-and-decline story seems too tidy. How would our picture change if we included commentaries, theology and teaching rather than only independent philosophical treatises?",
      "This is a seeded conversation prompt, not a historical conclusion. What evidence would we need to test the claim rather than repeat it?",
    ],
  },
  {
    id: "courtyard",
    type: "story",
    author: "sara",
    title: "A courtyard, a conversation, a place to belong",
    excerpt:
      "A walk through Granada becomes a reflection on the spaces we make for one another.",
    category: "Architecture",
    place: "Granada · Spain",
    time: "Yesterday",
    minutes: 5,
    replies: 18,
    topic: "al-andalus",
    body: [
      "In this imagined walk, the courtyard is a place to pause. Someone is sketching an arch. Two friends compare notes. Another visitor sits quietly beside the water. A building becomes more than something to look at.",
      "Architecture can prompt questions about everyday life: who had access to a place, who maintained it, and whose work made its beauty possible? Looking carefully means noticing the people as well as the geometry.",
      "This fictional vignette is an invitation to explore Al-Andalus and the history of its built environments. It is not a report of a particular visit or a historical source.",
    ],
  },
  {
    id: "library-table",
    type: "story",
    author: "mariam",
    title: "The table that became a library",
    excerpt:
      "In a neighbourhood reading group, everyone brings a book — and something of themselves.",
    category: "Education",
    place: "A neighbourhood reading circle",
    time: "Yesterday",
    minutes: 4,
    replies: 12,
    topic: "islamic-golden-age",
    cause: "education",
    body: [
      "The first meeting in this fictional story has no shelves, no catalogue and no membership cards. There is a table, a borrowed room and a small stack of books.",
      "A retired teacher brings a notebook. A student asks for something short. A mother suggests that children should have a corner of their own. The group begins by listening to what people actually need.",
      "A community library is also a practice of welcome. This illustrative story connects to real education organisations through Give; it does not describe a funded Qalma project.",
    ],
  },
  {
    id: "reading-together",
    type: "essay",
    author: "omar",
    title: "The art of reading together",
    excerpt:
      "Good reading groups leave space for uncertainty. A few habits that help a conversation become a shared inquiry.",
    category: "Community",
    time: "Yesterday",
    minutes: 6,
    replies: 9,
    topic: "charity",
    body: [
      "A shared reading does not require shared conclusions. It requires enough trust to say what you do not understand, and enough patience to let someone finish a difficult thought.",
      "Try separating three questions: what does the text say, how do we interpret it, and what do we think about it? These questions often get collapsed into one. Keeping them apart gives a discussion more room.",
      "Before the next meeting, choose a small passage, name the edition, and invite everyone to bring a question. This preview essay is an editorial reflection, not religious guidance.",
    ],
  },
  {
    id: "new-neighbours",
    type: "story",
    author: "sara",
    title: "Learning each other’s names",
    excerpt:
      "A shared meal offers a small beginning for families finding their feet in a new city.",
    category: "Migration",
    place: "An imagined community welcome",
    time: "2 days ago",
    minutes: 4,
    replies: 16,
    topic: "charity",
    cause: "refugee",
    body: [
      "In this fictional vignette, the meal begins with introductions rather than speeches. Children find a game. Adults exchange names, bus routes and places to buy familiar ingredients.",
      "Welcome is made of practical things: translation, a lift to an appointment, the chance to ask a question without embarrassment. None of these replaces the need for stable housing and professional support.",
      "This is an illustrative community story. Explore the external organisations in Give to learn about real refugee support.",
    ],
  },
  {
    id: "water",
    type: "story",
    author: "omar",
    title: "When water is part of every school day",
    excerpt:
      "Thinking about the ordinary infrastructure that makes learning possible.",
    category: "Humanitarian",
    place: "Education & everyday care",
    time: "3 days ago",
    minutes: 4,
    replies: 7,
    topic: "charity",
    cause: "water",
    body: [
      "A lesson depends on more than a teacher and a book. Safe water, sanitation and a reliable place to gather are part of the conditions of learning.",
      "This editorial vignette asks us to notice infrastructure that is easy to overlook. It does not describe a specific beneficiary or claim a measured project outcome.",
      "The organisations linked in Give publish information about their own water and education programmes. Read their project details directly before deciding how to help.",
    ],
  },
  {
    id: "scholars-notebook",
    type: "story",
    author: "yusuf",
    title: "What a scholar’s notebook can teach us",
    excerpt:
      "Questions, revisions and the patient work behind a finished page.",
    category: "Muslim scholars",
    place: "Books & intellectual history",
    time: "3 days ago",
    minutes: 5,
    replies: 6,
    topic: "hadith-preservation",
    body: [
      "A finished book can hide the work that made it possible. This imagined notebook is full of questions: check this reference, compare that wording, ask a teacher.",
      "It is an editorial illustration, not a newly discovered manuscript. Its point is simple: careful learning includes revision, and uncertainty can be part of scholarly responsibility.",
    ],
  },
];
export const collections = [
  {
    id: "verses",
    title: "Verses I return to",
    author: "ali",
    description:
      "References for slow reading, with space to compare translations and commentary.",
    items: [
      { label: "Prophethood", href: "/explore/prophethood", kind: "Topic" },
      {
        label: "Qur’an 54:49 — reference only",
        href: "https://quran.com/54/49",
        kind: "Source",
      },
    ],
  },
  {
    id: "philosophy",
    title: "A beginner’s guide to Islamic philosophy",
    author: "yusuf",
    description:
      "Questions about reason, revelation and what it means to know.",
    items: [
      {
        label: "Reason & revelation",
        href: "/explore/islamic-philosophy",
        kind: "Topic",
      },
      {
        label: "Did philosophy decline?",
        href: "/community/after-ghazali",
        kind: "Discussion",
      },
      {
        label: "Free will comparison",
        href: "/ask?demo=free-will",
        kind: "Demo answer",
      },
    ],
  },
  {
    id: "andalus",
    title: "Understanding Al-Andalus",
    author: "sara",
    description:
      "A place approached through its ideas, buildings and everyday lives.",
    items: [
      { label: "Al-Andalus", href: "/explore/al-andalus", kind: "Topic" },
      {
        label: "A courtyard, a conversation",
        href: "/community/courtyard",
        kind: "Story",
      },
    ],
  },
  {
    id: "women",
    title: "Women scholars everyone should know",
    author: "mariam",
    description:
      "A starting point for reading beyond familiar histories. Claims need sources, and questions need room.",
    items: [
      {
        label: "Women in Islam",
        href: "/explore/women-in-islam",
        kind: "Topic",
      },
      {
        label: "Learning to read beyond the margins",
        href: "/community/women-scholars",
        kind: "Essay",
      },
      {
        label: "The table that became a library",
        href: "/community/library-table",
        kind: "Story",
      },
    ],
  },
];
export const causes = [
  {
    id: "relief",
    category: "Emergency Relief",
    title: "Support families in crisis",
    location: "International",
    purpose:
      "Explore current emergency appeals and the assistance each organisation provides.",
    story: "water",
  },
  {
    id: "education",
    category: "Education",
    title: "Make room for learning",
    location: "International",
    purpose: "Support access to education through established programmes.",
    story: "library-table",
  },
  {
    id: "medical",
    category: "Medical Aid",
    title: "Care when it matters",
    location: "International",
    purpose:
      "Find out about healthcare and emergency support in current appeals.",
    story: "water",
  },
  {
    id: "water",
    category: "Food & Water",
    title: "The essentials of everyday life",
    location: "International",
    purpose:
      "Explore food, water and sanitation programmes and their current needs.",
    story: "water",
  },
  {
    id: "refugee",
    category: "Refugee Support",
    title: "Support people rebuilding their lives",
    location: "International",
    purpose: "Learn about assistance for families affected by displacement.",
    story: "new-neighbours",
  },
  {
    id: "community",
    category: "Community Projects",
    title: "Care closer to home",
    location: "United Kingdom",
    purpose: "Explore support for people facing hardship in the UK.",
    story: "library-table",
  },
];
export const charityUrl = "https://www.islamic-relief.org.uk/giving/";
export const person = (id: string) =>
  people.find((p) => p.id === id) ?? people[0];
