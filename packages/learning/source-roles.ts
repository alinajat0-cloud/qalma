import sources from "./sources.json";
export function sourceRole(id: string) {
  const s = sources.find((s) => s.id === id);
  if (!s) return null;
  const roles: Record<string, { label: string; purpose: string }> = {
    PRIMARY: {
      label: "Primary Islamic source",
      purpose:
        "The cited passage provides the textual framing. Read it with its surrounding context.",
    },
    TRADITIONAL_SCHOLARSHIP: {
      label: "Traditional scholarship",
      purpose:
        "Provides an attributed scholarly explanation or interpretation; it is not the primary text itself.",
    },
    ACADEMIC_SCHOLARSHIP: {
      label: "Scholarly context",
      purpose:
        "Provides modern academic context for the ideas or their development.",
    },
    CONTEMPORARY_ISLAMIC_RESEARCH: {
      label: "Contemporary Islamic research",
      purpose:
        "Provides a contemporary explanation of the subject and its scholarly context.",
    },
    PUBLIC_DISCUSSION: {
      label: "Public discussion",
      purpose:
        "Background discussion, not independent authority for a religious claim.",
    },
  };
  return (
    roles[s.source_type] ?? {
      label: "Contextual reference",
      purpose: "Background for the editorial explanation.",
    }
  );
}
