import type { LessonBlock } from "./lesson-blocks";
type EditorialLesson = {
  title: string;
  minutes: number;
  conceptIds: string[];
  blocks: LessonBlock[];
};
export const representativeLessons: Partial<Record<string, EditorialLesson>> = {
  "schools-fiqh": {
    title: "Is fiqh the same as divine guidance?",
    minutes: 7,
    conceptIds: ["fiqh", "ijtihad"],
    blocks: [
      {
        id: "question",
        type: "openingQuestion",
        title: "Can understanding and guidance be the same thing?",
        body: "A useful distinction helps explain why scholarly disagreement exists.",
      },
      {
        id: "contrast",
        type: "comparison",
        title: "Guidance and its interpretation",
        items: [
          {
            label: "Divine guidance",
            detail: "The ideal to which religious understanding is directed.",
          },
          {
            label: "Fiqh",
            detail:
              "Human scholarly understanding of practical religious duties and rules.",
          },
        ],
      },
      { id: "term", type: "keyTerm", conceptId: "ijtihad" },
      {
        id: "relationship",
        type: "relationship",
        title: "Reasoning has a method",
        nodes: ["Sources", "Qualified reasoning", "Scholarly understanding"],
        body: "This is a simplified relationship, not a formula for issuing your own rulings.",
      },
      {
        id: "check",
        type: "trueFalse",
        title: "Any personal preference counts as ijtihad.",
        correct: false,
        explanation:
          "Ijtihad refers to qualified scholarly effort. Personal preference alone is not a legal method.",
      },
      {
        id: "sources",
        type: "sourceContext",
        title: "Keep the distinction in context",
        body: "These are introductory descriptions. Legal interpretation has a substantial scholarly tradition; this lesson does not settle a personal legal question.",
        sourceIds: ["sg-madhhab", "sg-approach", "lexicon-ijtihad"],
      },
      {
        id: "recall",
        type: "shortRecall",
        title: "Why distinguish divine guidance from fiqh?",
        reference:
          "Fiqh is human scholarly understanding of practical religious duties. Distinguishing interpretation from divine guidance helps us recognise the role and limits of qualified reasoning.",
      },
      {
        id: "summary",
        type: "summary",
        title: "Two ideas to keep",
        ideas: [
          "Fiqh involves human scholarly understanding.",
          "Ijtihad is qualified effort, not simply personal preference.",
        ],
      },
    ],
  },
  "hadith-hadith": {
    title: "Why ask who transmitted a report?",
    minutes: 6,
    conceptIds: ["hadith", "isnad", "matn"],
    blocks: [
      {
        id: "question",
        type: "openingQuestion",
        title: "You hear a report. What else would you want to know?",
        body: "The words matter. So does how they reached you.",
      },
      {
        id: "two-parts",
        type: "comparison",
        title: "Two different questions",
        items: [
          {
            label: "Isnad",
            detail: "Through whom is the report said to have been transmitted?",
          },
          { label: "Matn", detail: "What does the report itself say?" },
        ],
      },
      {
        id: "chain",
        type: "relationship",
        title: "Following transmission",
        nodes: [
          "Earlier transmitter",
          "Later transmitter",
          "A recorded report",
        ],
        body: "An illustrative chain, not a historical isnad. Scholars examine continuity and assess transmitters.",
      },
      {
        id: "check",
        type: "multipleChoice",
        title: "Which question concerns the isnad?",
        options: [
          "Who transmitted this report?",
          "Which words appear in the report?",
        ],
        correct: 0,
        explanation:
          "Isnad concerns the chain of transmission. Matn refers to the report’s text. Naming a chain alone does not establish reliability.",
      },
      {
        id: "context",
        type: "sourceContext",
        title: "A chain is a starting point",
        body: "Transmission, reliability and interpretation are related but different tasks. This introduction is not a method for independently grading hadith.",
        sourceIds: ["yaqeen-hadith", "sg-grading"],
      },
      {
        id: "recall",
        type: "shortRecall",
        title:
          "Explain why knowing the words of a report is not the whole picture.",
        reference:
          "A report also has a transmission history. Isnad asks through whom it was transmitted; matn concerns its text. The chain requires examination, rather than automatically proving reliability.",
      },
      {
        id: "summary",
        type: "summary",
        title: "Three ideas connected",
        ideas: [
          "Hadith: a transmitted report.",
          "Isnad: its chain of transmission.",
          "Matn: its text.",
        ],
      },
    ],
  },
  "character-tawakkul": {
    title: "Does reliance mean giving up effort?",
    minutes: 5,
    conceptIds: ["tawakkul"],
    blocks: [
      {
        id: "question",
        type: "openingQuestion",
        title: "You have a difficult decision ahead.",
        body: "Does relying on God mean you should stop thinking carefully about what to do?",
      },
      { id: "term", type: "keyTerm", conceptId: "tawakkul" },
      {
        id: "check",
        type: "multipleChoice",
        title: "Which better reflects the introductory meaning of tawakkul?",
        options: [
          "Abandon deliberation",
          "Make responsible effort while relying on God",
        ],
        correct: 1,
        explanation:
          "Tawakkul is discussed alongside responsible effort. It is not simply fatalism.",
      },
      {
        id: "apply",
        type: "application",
        title: "Bring it into an ordinary day",
        body: "Imagine preparing for an exam. Name one responsible action you can take, and one outcome you cannot fully control.",
      },
      {
        id: "sources",
        type: "sourceContext",
        title: "A concept with wider context",
        body: "This is an introductory distinction, not a complete account of divine decree or human agency. The listed references provide context rather than a verbatim definition.",
        sourceIds: ["yaqeen-qadr", "quran-13-11"],
      },
      {
        id: "recall",
        type: "shortRecall",
        title:
          "Explain why tawakkul is not an excuse to stop making an effort.",
        reference:
          "Reliance on God is discussed alongside responsible effort. It does not mean abandoning deliberation or treating every outcome as an excuse for inaction.",
      },
    ],
  },
};

representativeLessons["schools-madhhab"] = {
  title: "What makes a school of thought a school?",
  minutes: 6,
  conceptIds: ["madhhab", "fiqh"],
  blocks: [
    {
      id: "opening",
      type: "openingQuestion",
      title: "Is a madhhab just one scholar’s opinion?",
      body: "A school of legal interpretation is more than an isolated answer to a question.",
    },
    {
      id: "method",
      type: "relationship",
      title: "A tradition of interpretation",
      nodes: [
        "Developed methods",
        "A body of scholarship",
        "Practical legal understanding",
      ],
      body: "A madhhab connects ways of reasoning with a continuing body of scholarship.",
    },
    {
      id: "compare",
      type: "comparison",
      title: "School and understanding",
      items: [
        {
          label: "Madhhab",
          detail: "A school of legal interpretation with developed methods.",
        },
        {
          label: "Fiqh",
          detail:
            "Scholarly understanding of practical religious duties and rules.",
        },
      ],
    },
    {
      id: "check",
      type: "trueFalse",
      title:
        "The four prominent Sunni schools are the only Islamic legal traditions.",
      correct: false,
      explanation:
        "They are prominent Sunni schools, but Islamic legal traditions are not limited to those four.",
    },
    {
      id: "context",
      type: "sourceContext",
      title: "An introduction, not a verdict",
      body: "These distinctions help orient your reading. They do not replace study of a school’s texts and qualified scholarly guidance.",
      sourceIds: ["sg-madhhab", "sg-approach"],
    },
    {
      id: "recall",
      type: "shortRecall",
      title: "What makes a madhhab more than a single opinion?",
      reference:
        "A madhhab is a developed school of legal interpretation: methods and a body of scholarship, rather than one isolated opinion.",
    },
  ],
};
representativeLessons["character-ikhlas"] = {
  title: "Can you see someone’s sincerity?",
  minutes: 5,
  conceptIds: ["ikhlas", "niyyah"],
  blocks: [
    {
      id: "opening",
      type: "openingQuestion",
      title: "Two people do the same visible action.",
      body: "Does that tell us everything about the intentions behind it?",
    },
    { id: "key", type: "keyTerm", conceptId: "ikhlas" },
    {
      id: "distinction",
      type: "comparison",
      title: "An action and its purpose",
      items: [
        {
          label: "What is visible",
          detail: "An action that another person can observe.",
        },
        {
          label: "What is intended",
          detail:
            "The purpose accompanying that action; not reliably measured by its public visibility.",
        },
      ],
    },
    {
      id: "check",
      type: "trueFalse",
      title: "A learning app can score how sincere someone is.",
      correct: false,
      explanation:
        "A platform can track effort and completed lessons. It cannot reliably measure sincerity toward God.",
    },
    {
      id: "apply",
      type: "reflection",
      title: "Consider your own purpose",
      body: "What brought you to this lesson today? This reflection is for you, not a score.",
    },
    {
      id: "context",
      type: "sourceContext",
      title: "Intention matters",
      body: "The hadith about intentions supplies religious context. A claimed good intention does not by itself settle every action’s status.",
      sourceIds: ["bukhari-1", "pluralism-sufism"],
    },
    {
      id: "recall",
      type: "shortRecall",
      title: "Why can’t public visibility tell us how sincere an action is?",
      reference:
        "Ikhlas concerns sincerity of intention toward God. An outward action does not reliably reveal its purpose, and a platform score cannot measure sincerity.",
    },
  ],
};
representativeLessons["foundations-islam"] = {
  title: "Why does the setting of a word matter?",
  minutes: 5,
  conceptIds: ["islam"],
  blocks: [
    {
      id: "opening",
      type: "openingQuestion",
      title: "You encounter the word Islam.",
      body: "Are you reading the name of a religious tradition, or an explanation of submission to God? Context helps you read carefully.",
    },
    {
      id: "compare",
      type: "comparison",
      title: "Two connected uses",
      items: [
        { label: "Submission to God", detail: "A meaning of the word." },
        {
          label: "The religious tradition",
          detail: "Centred on the Qur’an and the Prophet Muhammad.",
        },
      ],
    },
    {
      id: "apply",
      type: "application",
      title: "Pause before assuming",
      body: "When you meet an unfamiliar religious term, ask: what is the writer discussing, and how is the word being used here?",
    },
    {
      id: "check",
      type: "multipleChoice",
      title: "What helps you understand how a term is being used?",
      options: [
        "Its setting in the discussion",
        "Assuming every use is identical",
      ],
      correct: 0,
      explanation:
        "The setting helps distinguish related uses of a word. A short definition is a starting point, not every possible use.",
    },
    {
      id: "context",
      type: "sourceContext",
      title: "Read with context",
      body: "This introductory distinction follows Qalma’s sourced glossary. Religious terms can have richer uses across scripture and scholarship.",
      sourceIds: ["pluralism-diversity", "pluralism-quran"],
    },
    {
      id: "recall",
      type: "shortRecall",
      title:
        "What would you check before deciding how a religious word is being used?",
      reference:
        "I would look at the setting and subject of the passage. Islam can refer to submission to God and to the religious tradition; context helps identify the intended use.",
    },
  ],
};
