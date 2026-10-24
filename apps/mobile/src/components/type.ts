import { Platform } from "react-native";
const serif = Platform.OS === "ios" ? "Georgia" : "serif";
/** Shared editorial scale. Font scaling stays enabled; never fixed-height text containers. */
export const type = {
  display: { fontFamily: serif, fontSize: 38, lineHeight: 46 },
  journey: { fontFamily: serif, fontSize: 31, lineHeight: 39 },
  lesson: { fontFamily: serif, fontSize: 29, lineHeight: 37 },
  concept: { fontFamily: serif, fontSize: 24, lineHeight: 32 },
  body: { fontSize: 17, lineHeight: 27 },
  citation: { fontSize: 14, lineHeight: 22 },
  helper: { fontSize: 15, lineHeight: 23 },
  metadata: { fontSize: 12, lineHeight: 19, letterSpacing: 1.2 },
  cta: { fontSize: 16, lineHeight: 23, fontWeight: "600" as const },
  arabic: { fontSize: 56, lineHeight: 88, textAlign: "center" as const },
  quote: {
    fontFamily: serif,
    fontSize: 25,
    lineHeight: 36,
    fontStyle: "italic" as const,
  },
};
