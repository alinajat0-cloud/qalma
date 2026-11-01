/* eslint-disable @typescript-eslint/no-require-imports -- Metro requires literal asset requires for offline bundling. */
// Deterministic static references: Metro registers assets; images decode only when rendered.
export const assetSources: Record<string, () => number> = {
  "subject_cover:al-andalus": () =>
    require("../../assets/approved/subject covers/Al-Andalus.png"),
  "subject_cover:aqidah": () =>
    require("../../assets/approved/subject covers/Aqidah.png"),
  "subject_cover:arabic-islamic-vocabulary": () =>
    require("../../assets/approved/subject covers/Arabic Islamic Vocabulary.png"),
  "subject_cover:character-and-adab": () =>
    require("../../assets/approved/subject covers/Character and Adab.png"),
  "subject_cover:commerce-and-financial-fiqh": () =>
    require("../../assets/approved/subject covers/Commerce and Financial Fiqh.png"),
  "subject_cover:contemporary-questions": () =>
    require("../../assets/approved/subject covers/Contemporary Questions.png"),
  "subject_cover:death-and-afterlife": () =>
    require("../../assets/approved/subject covers/Death and Afterlife.png"),
  "subject_cover:everyday-muslim-life": () =>
    require("../../assets/approved/subject covers/Everyday Muslim Life.png"),
  "subject_cover:family-and-personal-law": () =>
    require("../../assets/approved/subject covers/Family and Personal Law.png"),
  "subject_cover:family-and-relationships": () =>
    require("../../assets/approved/subject covers/Family and Relationships.png"),
  "subject_cover:fiqh-and-worship": () =>
    require("../../assets/approved/subject covers/Fiqh and Worship.png"),
  "subject_cover:foundations-of-islam": () =>
    require("../../assets/approved/subject covers/Foundations of Islam.png"),
  "subject_cover:hadith": () =>
    require("../../assets/approved/subject covers/Hadith.png"),
  "subject_cover:islam-and-other-religions": () =>
    require("../../assets/approved/subject covers/Islam and Other Religions.png"),
  "subject_cover:islamic-art-and-architecture": () =>
    require("../../assets/approved/subject covers/Islamic Art and Architecture.png"),
  "subject_cover:islamic-civilisation": () =>
    require("../../assets/approved/subject covers/Islamic Civilisation.png"),
  "subject_cover:islamic-ethics": () =>
    require("../../assets/approved/subject covers/Islamic Ethics.png"),
  "subject_cover:islamic-finance": () =>
    require("../../assets/approved/subject covers/Islamic Finance.png"),
  "subject_cover:islamic-history": () =>
    require("../../assets/approved/subject covers/Islamic History.png"),
  "subject_cover:islamic-literature-and-poetry": () =>
    require("../../assets/approved/subject covers/Islamic Literature and Poetry.png"),
  "subject_cover:islamic-philosophy": () =>
    require("../../assets/approved/subject covers/Islamic Philosophy.png"),
  "subject_cover:madhhabs-and-legal-thought": () =>
    require("../../assets/approved/subject covers/Madhhabs and Legal Thought.png"),
  "subject_cover:modern-muslim-world": () =>
    require("../../assets/approved/subject covers/Modern Muslim World.png"),
  "subject_cover:muslim-societies-and-cultures": () =>
    require("../../assets/approved/subject covers/Muslim Societies and Cultures.png"),
  "subject_cover:political-thought-and-governance": () =>
    require("../../assets/approved/subject covers/Political Thought and Governance.png"),
  "subject_cover:prophets": () =>
    require("../../assets/approved/subject covers/Prophets.png"),
  "subject_cover:qur-an": () =>
    require("../../assets/approved/subject covers/Qur'an.png"),
  "subject_cover:scholars-and-thinkers": () =>
    require("../../assets/approved/subject covers/Scholars and Thinkers.png"),
  "subject_cover:science-and-knowledge-traditions": () =>
    require("../../assets/approved/subject covers/Science and Knowledge Traditions.png"),
  "subject_cover:sectarian-and-intellectual-traditions": () =>
    require("../../assets/approved/subject covers/Sectarian and Intellectual Traditions.png"),
  "subject_cover:seerah": () =>
    require("../../assets/approved/subject covers/Seerah.png"),
  "subject_cover:spirituality-and-tazkiyah": () =>
    require("../../assets/approved/subject covers/Spirituality and Tazkiyah.png"),
  "subject_cover:tasawwuf": () =>
    require("../../assets/approved/subject covers/Tasawwuf.png"),
  "subject_cover:theology-and-kalam": () =>
    require("../../assets/approved/subject covers/Theology and Kalam.png"),
  "subject_cover:usul-al-fiqh": () =>
    require("../../assets/approved/subject covers/Usul al-Fiqh.png"),
  "subject_cover:women-in-islamic-history": () =>
    require("../../assets/approved/subject covers/Women in Islamic History.png"),
  "journey_cover:belief-and-worship": () =>
    require("../../assets/approved/journey-covers/Belief and Worship.png"),
  "journey_cover:character-and-conduct": () =>
    require("../../assets/approved/journey-covers/Character and Conduct.png"),
  "journey_cover:community-and-belonging": () =>
    require("../../assets/approved/journey-covers/Community and Belonging.png"),
  "journey_cover:context-of-revelation": () =>
    require("../../assets/approved/journey-covers/Context of Revelation.png"),
  "journey_cover:core-beliefs": () =>
    require("../../assets/approved/journey-covers/Core Beliefs.png"),
  "journey_cover:ethics-and-social-teachings": () =>
    require("../../assets/approved/journey-covers/Ethics and Social Teachings.png"),
  "journey_cover:intention-and-purpose": () =>
    require("../../assets/approved/journey-covers/Intention and Purpose.png"),
  "journey_cover:knowledge-and-transmission": () =>
    require("../../assets/approved/journey-covers/Knowledge and Transmission.png"),
  "journey_cover:living-by-the-qur-an": () =>
    require("../../assets/approved/journey-covers/Living by the Qur'an.png"),
  "journey_cover:makki-and-madani-revelation": () =>
    require("../../assets/approved/journey-covers/Makki and Madani Revelation.png"),
  "journey_cover:memorisation-and-recitation": () =>
    require("../../assets/approved/journey-covers/Memorisation and Recitation.png"),
  "journey_cover:names-and-attributes-of-allah": () =>
    require("../../assets/approved/journey-covers/Names and Attributes of Allah.png"),
  "journey_cover:qur-an-and-sunnah": () =>
    require("../../assets/approved/journey-covers/Qur'an and Sunnah.png"),
  "journey_cover:qur-anic-concepts-and-worldview": () =>
    require("../../assets/approved/journey-covers/Qur'anic Concepts and Worldview.png"),
  "journey_cover:qur-anic-stories": () =>
    require("../../assets/approved/journey-covers/Qur'anic Stories.png"),
  "journey_cover:qur-anic-vocabulary-and-language": () =>
    require("../../assets/approved/journey-covers/Qur'anic Vocabulary and Language.png"),
  "journey_cover:revelation-and-compilation": () =>
    require("../../assets/approved/journey-covers/Revelation and Compilation.png"),
  "journey_cover:revelation-and-guidance": () =>
    require("../../assets/approved/journey-covers/Revelation and Guidance.png"),
  "journey_cover:structure-and-themes-of-the-qur-an": () =>
    require("../../assets/approved/journey-covers/Structure and Themes of the Qur'an.png"),
  "journey_cover:tafsir-and-interpretation": () =>
    require("../../assets/approved/journey-covers/Tafsir and Interpretation.png"),
  "journey_cover:understanding-the-qur-an": () =>
    require("../../assets/approved/journey-covers/Understanding the Qur'an.png"),
  "journey_cover:what-islam-is": () =>
    require("../../assets/approved/journey-covers/What Islam Is.png"),
  "pathway:astrolabe-landmark": () =>
    require("../../assets/approved/pathway-map-assets/astrolabe-landmark.png"),
  "pathway:completed-lesson-marker": () =>
    require("../../assets/approved/pathway-map-assets/completed-lesson-marker.png"),
  "pathway:courtyard-arch": () =>
    require("../../assets/approved/pathway-map-assets/courtyard-arch.png"),
  "pathway:courtyard-fountain": () =>
    require("../../assets/approved/pathway-map-assets/courtyard-fountain.mp4"),
  "pathway:courtyard-pavilion": () =>
    require("../../assets/approved/pathway-map-assets/courtyard-pavilion.png"),
  "pathway:current-lesson-landmark": () =>
    require("../../assets/approved/pathway-map-assets/current-lesson-landmark.png"),
  "pathway:curved-stone-path": () =>
    require("../../assets/approved/pathway-map-assets/curved-stone-path.png"),
  "pathway:date-palm": () =>
    require("../../assets/approved/pathway-map-assets/date-palm.png"),
  "pathway:garden-rest-bench": () =>
    require("../../assets/approved/pathway-map-assets/garden-rest-bench.png"),
  "pathway:journey-completion-destination": () =>
    require("../../assets/approved/pathway-map-assets/journey-completion-destination.png"),
  "pathway:locked-future-marker": () =>
    require("../../assets/approved/pathway-map-assets/locked-future-marker.png"),
  "pathway:manuscript-stand": () =>
    require("../../assets/approved/pathway-map-assets/manuscript-stand.png"),
  "pathway:optional-branch-marker": () =>
    require("../../assets/approved/pathway-map-assets/optional-branch-marker.png"),
  "pathway:pathway-lantern": () =>
    require("../../assets/approved/pathway-map-assets/pathway-lantern.png"),
  "pathway:review-checkpoint": () =>
    require("../../assets/approved/pathway-map-assets/review-checkpoint.png"),
  "pathway:small-bridge-animated": () =>
    require("../../assets/approved/pathway-map-assets/small-bridge-animated.mp4"),
  "pathway:small-library-doorway": () =>
    require("../../assets/approved/pathway-map-assets/small-library-doorway.png"),
  "pathway:small-market-canopy": () =>
    require("../../assets/approved/pathway-map-assets/small-market-canopy.png"),
  "pathway:stage-milestone": () =>
    require("../../assets/approved/pathway-map-assets/stage-milestone.png"),
  "pathway:well": () =>
    require("../../assets/approved/pathway-map-assets/well.png"),
  "streak:streak-building": () =>
    require("../../assets/approved/daily-streak-assets/streak-building.mp4"),
  "streak:streak-established": () =>
    require("../../assets/approved/daily-streak-assets/streak-established.mp4"),
  "streak:streak-major-milestone": () =>
    require("../../assets/approved/daily-streak-assets/streak-major-milestone.mp4"),
  "streak:streak-month-milestone": () =>
    require("../../assets/approved/daily-streak-assets/streak-month-milestone.mp4"),
  "streak:streak-start": () =>
    require("../../assets/approved/daily-streak-assets/streak-start.mp4"),
  "streak:streak-week-milestone": () =>
    require("../../assets/approved/daily-streak-assets/streak-week-milestone.mp4"),
  "onboarding:onboarding-daily-learning": () =>
    require("../../assets/approved/onboarding-illustrations/onboarding-daily-learning.png"),
  "onboarding:onboarding-guided-path": () =>
    require("../../assets/approved/onboarding-illustrations/onboarding-guided-path.png"),
  "onboarding:onboarding-personal-journey": () =>
    require("../../assets/approved/onboarding-illustrations/onboarding-personal-journey.png"),
  "onboarding:onboarding-review-memory": () =>
    require("../../assets/approved/onboarding-illustrations/onboarding-review-memory.png"),
  "onboarding:onboarding-trusted-sources": () =>
    require("../../assets/approved/onboarding-illustrations/onboarding-trusted-sources.png"),
  "completion:first-lesson-complete": () =>
    require("../../assets/approved/completion-and-rewards/first-lesson-complete.png"),
  "completion:journey-complete": () =>
    require("../../assets/approved/completion-and-rewards/journey-complete.png"),
  "completion:lesson-complete": () =>
    require("../../assets/approved/completion-and-rewards/lesson-complete.png"),
  "completion:major-learning-milestone": () =>
    require("../../assets/approved/completion-and-rewards/major-learning-milestone.png"),
  "completion:review-complete": () =>
    require("../../assets/approved/completion-and-rewards/review-complete.png"),
  "completion:stage-complete": () =>
    require("../../assets/approved/completion-and-rewards/stage-complete.png"),
  "badge:concept-strengthened-badge": () =>
    require("../../assets/approved/icons-and-badges/concept-strengthened-badge.png"),
  "badge:exploration-badge": () =>
    require("../../assets/approved/icons-and-badges/exploration-badge.png"),
  "badge:learning-streak-badge": () =>
    require("../../assets/approved/icons-and-badges/learning-streak-badge.png"),
  "badge:lesson-complete-badge": () =>
    require("../../assets/approved/icons-and-badges/lesson-complete-badge.png"),
  "badge:review-ready-badge": () =>
    require("../../assets/approved/icons-and-badges/review-ready-badge.png"),
  "badge:source-grounded-badge": () =>
    require("../../assets/approved/icons-and-badges/source-grounded-badge.png"),
  "badge:stage-complete-badge": () =>
    require("../../assets/approved/icons-and-badges/stage-complete-badge.png"),
  "tutor:tutor-core": () =>
    require("../../assets/approved/tutor-assets/tutor-core.png"),
  "tutor:tutor-explaining": () =>
    require("../../assets/approved/tutor-assets/tutor-explaining.png"),
  "tutor:tutor-source-context": () =>
    require("../../assets/approved/tutor-assets/tutor-source-context.png"),
  "tutor:tutor-thinking": () =>
    require("../../assets/approved/tutor-assets/tutor-thinking.png"),
  "give:give-complete": () =>
    require("../../assets/approved/give-assets/give-complete.png"),
  "give:give-impact": () =>
    require("../../assets/approved/give-assets/give-impact.png"),
  "give:give-place-gaza": () =>
    require("../../assets/approved/give-assets/give-place-gaza.png"),
  "give:give-place-pakistan": () =>
    require("../../assets/approved/give-assets/give-place-pakistan.png"),
  "give:give-place-somalia": () =>
    require("../../assets/approved/give-assets/give-place-somalia.png"),
  "give:give-place-sudan": () =>
    require("../../assets/approved/give-assets/give-place-sudan.png"),
  "give:give-place-syria": () =>
    require("../../assets/approved/give-assets/give-place-syria.png"),
  "give:give-place-yemen": () =>
    require("../../assets/approved/give-assets/give-place-yemen.png"),
  "give:give-story": () =>
    require("../../assets/approved/give-assets/give-story.png"),
  "brand:qalma-welcome-intro": () =>
    require("../../assets/approved/brand-assets/qalma-welcome-intro.mp4"),
};
