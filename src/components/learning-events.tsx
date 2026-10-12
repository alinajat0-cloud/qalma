"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { track } from "@/lib/privacy/analytics";
/** Local, opt-in counts only. Never store the pathname or click destination. */
export function LearningEvents() {
  const pathname = usePathname();
  useEffect(() => {
    if (pathname === "/home") {
      track("homepage_viewed");
      track("daily_item_viewed");
    }
    if (pathname.startsWith("/subjects/")) track("subject_opened");
    if (pathname.startsWith("/briefs/")) track("article_opened");
    if (pathname.startsWith("/sources/")) track("source_opened");
    if (pathname.startsWith("/glossary/")) track("term_lookup");
    if (pathname === "/give") track("fundraiser_viewed");
  }, [pathname]);
  return null;
}
