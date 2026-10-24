# Tutor capability truth table

| Action | Authored | Live semantic | Hidden without useful capability | Source grounding | Release gate |
| --- | --- | --- | --- | --- | --- |
| Explain differently | Attached alternate/explanation block where available | Infrastructure retained; not released in native | Yes | Canonical lesson sources | Native auth + server release flags + quotas |
| Give me an example | Four existing Hadith/Fiqh pilot analogies | Infrastructure retained; not released in native | Yes | Explicitly labelled analogies; same source context | Same gates |
| Why does this matter? | Pilot explanations and existing application blocks | No new model action | Yes | Existing lesson distinctions, no new ruling | Authored only |
| Go deeper | Attached reading/depth context | No new model action | Yes | Existing source-linked material | Authored only |
| Check my explanation | Self-comparison always available | Existing evaluateRecall request path retained, native button hidden | Yes | Reference remains canonical | No native authenticated-session release yet |

`EXPO_PUBLIC_CONTEXTUAL_TUTOR_ENABLED` alone is not treated as authorization or proof of availability. Native semantic availability currently remains false. No bypass or provider credential is embedded. Existing server gates `QALMA_MOBILE_TUTOR_ENABLED` and `QALMA_TUTOR_RELEASE_APPROVED`, authenticated product agent and spend controls are unchanged. Unknown lessons still abstain at the service boundary.

Source labels distinguish primary Islamic text, traditional scholarship, contemporary research and academic context. These are source roles, not a certification of Qalma's synthesized lesson. Source metadata checked, editorial draft, specialist review pending and scholar reviewed remain separate concepts. This iteration adds no scholar-reviewed claims.
