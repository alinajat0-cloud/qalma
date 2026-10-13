# Qalma iteration 7 — reading, Ask and semantic recall

## Delivered

The locked logo, palette, navigation and learning-first home remain. This iteration adds original full-reading content, explicit intent routing before semantic retrieval, an on-device natural-language-inference tutor, a larger glossary and three distinct public-domain museum images.

### Ask

Sixteen requested question cases have regression coverage. Explicit concepts such as women’s rights, inheritance, Sunni–Shi‘i differences, five daily prayers and hadith versus Sunnah take priority over embedding similarity. The women’s-rights case cannot be overridden by a high-scoring translation article. Original editorial explanations draw on multiple source records, show key themes, separate disagreement and link into readings and source pages. Main answers in these cases are 150–300 words.

This is not an unrestricted generative chatbot. Explanations are curated; MiniLM sentence embeddings expand topic discovery. Follow-up questions are independent searches, not a persistent conversation. Uncovered detailed questions still require additional editorial material. The source stack preserves primary/traditional/academic/contemporary labels and excludes public discussion as religious authority. Humanitarian reports are explicitly labelled as reporting, not religious authority.

### Reading engine

17 original Qalma reading editions, each with substantial prose, an optional quick overview, source argument, plain-language explanation, significance, key ideas, terms, differences, rights context and further sources:

- Women’s rights in the Qur’an
- Women and inheritance
- Hadith transmission and preservation
- Free will and qadar
- Bid’ah
- Sunni and Shi‘i traditions
- Sufism
- Five daily prayers
- Hadith and Sunnah
- Taqwa
- Muslim concern for Palestine
- Dhikr
- Madhhabs
- Al-Andalus (intellectual-history introduction, not complete political chronology)
- Islam and science
- AI ethics
- Al-Ghazali

These are **Qalma reading editions**, not copies of the external works. No external full-length copyrighted source is hosted. The existing reuse policy permits full-text hosting only with a recorded compatible licence; no source was relabelled as reusable just because it is accessible online. The remaining older briefs are shorter introductions and need expansion. No fabricated quotation was added to fill an “important quotations” heading.

### Recall and tutor

Whole readings create 5–6 questions with explanation, recall, comparison, application or source-awareness prompts. Highlighted passages are validated against actual reading text, can be saved, explained from their surrounding section and added to Recall with **Ask me now / Review later**. Older valid saved questions remain accepted; modified prompts, passages or citations are rejected.

The browser downloads `Xenova/nli-deberta-v3-xsmall` (quantised model approximately 87 MB) from Hugging Face and runs it in a web worker. Answers stay on the device. Each answer is compared with authored reading concepts for entailment, contradiction and uncertainty. Feedback lists recognised ideas, distinctions to correct and ideas to revisit, then shows a grounded stronger answer, why it matters and the reading’s qualifications. No keyword-overlap grading remains. Exact passage copying is flagged without claiming retained knowledge. Unknown or malformed inference returns an explicit ungraded self-review. Readers choose their own review interval.

The actual browser model accepted the supplied oral/written-transmission paraphrase and identified the claim that oral teaching stopped as a possible contradiction. Automated tests also check score validation, uncertainty, copying and tampered questions. `scripts/check-semantic-tutor.mjs` provides a separate model integration check; normal unit tests do not require downloading model weights.

Limitations: the model can misread complex, negated, multilingual or nuanced answers. It checks meaning against supplied ideas, not theological truth or genuine inner understanding. It provides grounded, selected explanatory feedback rather than unrestricted LLM conversation. First load requires network and suitable browser resources; the model download can fail or time out, with a retryable self-review fallback.

### Corpus and glossary

- 42 topics
- 43 briefs/readings, including 17 substantial reading editions
- 67 glossary terms, up from 11
- 116 source records
- Existing reading paths preserved; two subject entry points added for women/family and practice

The glossary has alphabet and subject filters, Arabic, transliteration, roots/literal gloss, contextual meaning, related concepts, sources, inline dialogs, saving and recall. Loanwords and disputed etymologies are labelled instead of inventing Arabic roots. Contextual references are not misrepresented as proof that a later technical term occurs verbatim in scripture.

The suggested beta targets (75–100 topics, 100+ readings, 250–400 terms and 200+ sources) have **not** been reached. These are real content counts, not generated placeholder records.

### Visuals and source destinations

Three new Met Open Access / public-domain images, each with a distinct assigned topic and title, maker, date, institution, licence, source link, caption and alt text:

- Hadith manuscript, Shah Mahmud Nishapuri, 1528 — [Met 756811](https://www.metmuseum.org/art/collection/search/756811)
- Nasrid textile, late 14th–early 15th century — [Met 447048](https://www.metmuseum.org/art/collection/search/447048)
- Ottoman tughra of Süleiman, ca. 1555–60 — [Met 449533](https://www.metmuseum.org/art/collection/search/449533)

The three existing images remain. No invented historical portrait was added. Other articles retain a restrained text-led presentation pending suitable verified artwork. Source pages now show relevant Qalma explanations and reading destinations alongside direct original-source links. New book/paper/thesis ingestion or licensed full-text acquisition is not implemented by this iteration.

## Services, data and remaining beta work

No new environment variables or production credentials are required. Optional existing Supabase configuration remains necessary for real accounts and cross-device persistence. OpenAlex/Crossref/DOAJ discovery uses external metadata services; on-device models require an initial Hugging Face download. No paid AI key is required and no answer is sent to an AI service.

Private learning state remains browser-local. Account-less saves are real local storage, not cloud synchronisation. Community activity is not fabricated. Donation fixtures remain review-labelled; Give retains external provider checkout and does not collect payments. No production database migration, payment activation or credential change was made.

Before public beta: specialist review of all new religious, historical and lexical explanations; broader coverage and stronger citations for technical glossary definitions; full source-genre/ingestion workflow; more historical imagery; evaluations across diverse questions, languages and devices; configured real authentication and sync where desired; editorial approval of Give records. Metadata checks establish source identity, not scholarly endorsement of every Qalma explanation.

## Validation

Dependency installation (`npm ci`), ESLint, TypeScript, all 144 tests across 10 files and the production build passed on 13 October 2026. Browser checks covered the actual semantic model, the women’s-rights Ask result and the production reading page at mobile width without horizontal overflow. Locked brand assets remain unchanged. No environment files or credentials are included in this change.
