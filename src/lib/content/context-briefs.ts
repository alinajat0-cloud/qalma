export const contextBriefs = [
  {
    slug: "sudan",
    title: "Understanding the humanitarian crisis in Sudan",
    updated: "2026-10-11",
    overview:
      "Sudan’s conflict has forced people from their homes and disrupted essential services. This introduction focuses on humanitarian needs and how to read current evidence; it is not a complete political history or a live situation report.",
    sections: [
      {
        title: "Background and key actors",
        text: "The war that began in April 2023 involves the Sudanese Armed Forces and the Rapid Support Forces. Civilians, displaced people, local responders and aid organisations must not be collapsed into the positions of the armed actors.",
        sources: ["unhcr"],
      },
      {
        title: "Humanitarian impact",
        text: "UNHCR describes a displacement emergency affecting Sudan and neighbouring countries. Protection, shelter and access to essential assistance remain central concerns. Consult the dated operational updates for current figures and locations.",
        sources: ["unhcr"],
      },
      {
        title: "Claims, uncertainty and common misconceptions",
        text: "Displacement totals can refer to different populations and reporting dates. Internally displaced people and refugees across borders are not the same category. A single total or image cannot explain the whole crisis. Check methodology, date and attribution before sharing a claim.",
        sources: ["unhcr"],
      },
      {
        title: "Responsible ways to help",
        text: "Inspect a provider’s official appeal, its delivery information and donation terms. An organisation’s description of its work is a first-party claim, not an independent evaluation of impact. Qalma does not take donations or promise where each individual payment will be spent.",
        sources: ["ir"],
      },
    ],
    sources: [
      {
        id: "unhcr",
        title: "UNHCR · Sudan emergency and operational updates",
        url: "https://www.unhcr.org/emergencies/sudan-emergency",
        role: "Humanitarian agency reporting",
      },
      {
        id: "ir",
        title: "Islamic Relief UK · Sudan appeal",
        url: "https://www.islamic-relief.org.uk/giving/appeals/sudan-appeal/",
        role: "Official fundraiser · first-party programme information",
      },
    ],
  },
  {
    slug: "palestine",
    title:
      "Understanding humanitarian needs in Gaza and the State of Palestine",
    updated: "2026-10-11",
    overview:
      "Humanitarian reporting describes severe needs affecting children and families, including access to water, healthcare, shelter and education. Read the date and original source of each report. This is a humanitarian introduction, not a comprehensive account of the conflict.",
    sections: [
      {
        title: "Background and key actors",
        text: "The humanitarian situation involves Palestinian civilians, Israeli authorities and forces, Palestinian armed groups, humanitarian organisations and other governing actors. Civilian needs and legal protections should not be treated as interchangeable with a government or armed group’s positions.",
        sources: ["ocha", "unicef"],
      },
      {
        title: "Humanitarian impact",
        text: "UNICEF reports continuing needs among children in Gaza and the wider State of Palestine, including nutrition, water, healthcare and education. Its appeal explains the support it aims to deliver and the constraints it describes. Read OCHA’s dated updates alongside first-party appeal material.",
        sources: ["unicef", "ocha"],
      },
      {
        title: "What is disputed or uncertain",
        text: "For casualty figures, access restrictions and responsibility for particular incidents, distinguish independently verified findings, attributed reports and parties’ claims. Figures may use different dates, definitions and verification methods. This brief does not adjudicate an incident without its underlying evidence.",
        sources: ["ocha"],
      },
      {
        title: "Avoid misleading conclusions",
        text: "An image without a verified date and location cannot establish a current event. A fundraising target is not a measure of how much aid has reached people. Read donor allocation conditions: a continuing donation can support broader work after an initial period.",
        sources: ["unicef"],
      },
    ],
    sources: [
      {
        id: "ocha",
        title:
          "OCHA occupied Palestinian territory · dated humanitarian updates",
        url: "https://www.ochaopt.org/updates",
        role: "Humanitarian coordination reporting; inspect each report’s attributions",
      },
      {
        id: "unicef",
        title: "UNICEF UK · Gaza appeal and allocation conditions",
        url: "https://www.unicef.org.uk/donate/children-in-gaza-crisis-appeal/",
        role: "Official fundraiser · first-party programme information",
      },
    ],
  },
];
