# ADVERSE product direction: public-source research

**Updated:** 5 December 2026
**Status:** Product direction requested by the owner; not a claim of market validation, uniqueness, or legal compliance.

## Direction

ADVERSE should help a researcher start from a public name, role, handle, organization, website, event, or topic; search available public indexes; inspect original pages; and organize relevant sources and relationships with provenance. The inspiration is **AdVerse**, the fictional search-and-tracking technology in *The Night Agent*. ADVERSE is not that fictional technology and does not have universal-web or private-database access.

### Intended product value

The useful output is a source-linked research trail: relevant public pages, dates and provider context, saved evidence, and human-reviewed links between entities. Search results and graph edges are leads, not verified identity, proof of a relationship, or proof of wrongdoing.

The product direction is based on the owner's stated goal. Desk research does not prove demand, utility, willingness to pay, or competitive advantage. There is no ADVERSE user research or pilot establishing those outcomes.

## What the current code does

- Searches a bounded set of available public web/search indexes and Wikidata; optional providers depend on server-side configuration, terms, quotas, and provider availability.
- Provides a People mode that combines public-knowledge-graph results with available public web-index results for a text query.
- Provides visual-description/OCR search for related public pages and media. It does **not** match a face to a name or assert that a candidate image depicts the same person.
- Lets authenticated users save source records and map entities/relationships within owner-scoped investigations.
- Blocks a limited set of People-mode searches that explicitly request private contact details, sensitive identifiers, or private/current whereabouts.
- Does not access private accounts, bypass logins, query breached-credential datasets, or continuously locate people.

Coverage is not exhaustive. A missing result does not mean information does not exist. Search-provider snippets, knowledge-graph entries, profile pages, and visually similar media can be wrong, stale, or about a different person. Open and assess the original source.

## Closest existing products and the differentiation question

The closest documented commercial analogue found is **Maltego Search / Maltego One**. Maltego describes person-of-interest searches from identifiers such as names and aliases, public/commercial data integrations, relationship graphs, case management, and source lineage. Its capabilities overlap substantially with the requested direction. [Maltego Search](https://www.maltego.com/search/) · [Maltego person-of-interest investigations](https://www.maltego.com/person-of-interest-investigations/)

Other adjacent components include general-purpose search engines and Wikidata's public knowledge graph. The fictional AdVerse is not a real competitor or proof that a real-world capability is feasible.

A possible distinction to test—not a uniqueness claim—is a lightweight, evidence-first workspace using bounded public indexes, with source provenance and privacy limits visible in the same workflow. Existing tools already provide parts or much of this value; further competitive research is required before making any differentiation claim.

## Law and responsible use

“Publicly available” does not by itself mean that personal data can be collected, combined, stored, or reused for any purpose. Nigeria's Data Protection Act applies to automated personal-data processing and requires fair, lawful, transparent and purpose-limited processing, data minimization, appropriate retention, and a lawful basis. The NDPC's GAID 2025 gives further implementation guidance. [Nigeria Data Protection Act 2023](https://ndpc.gov.ng/wp-content/uploads/2024/03/Nigeria_Data_Protection_Act_2023.pdf) · [NDPC GAID 2025](https://ndpc.gov.ng/wp-content/uploads/2025/07/NDP-ACT-GAID-2025-MARCH-20TH.pdf)

The current query guardrail and UI notices are only basic safeguards; they do not establish that a particular search is lawful or make ADVERSE legally compliant. The developer/operator must determine the appropriate purpose and lawful basis, honor applicable data-subject rights, assess provider terms and cross-border processing, define data-retention/deletion controls, and obtain qualified legal advice. A privacy impact assessment and other obligations may apply depending on processing context and risk. This document is not legal advice.

### Product safety boundaries

- Do not identify a person from a face, infer sensitive traits, or provide a person's current/private whereabouts.
- Do not seek or expose private phone numbers, email addresses, home addresses, government identifiers, passwords, financial records, or medical records.
- Do not scrape login-gated social networks, bypass access controls, or use breached/credential datasets.
- Respect each search provider's API terms, rate limits, robots/access rules, copyright, and applicable law. Do not describe third-party indexing as permission to republish content.
- Preserve original URLs and source context; label matches as candidates; require a human to review evidence before recording conclusions.
- Keep searches and saved investigations private by default; collect the minimum data needed and provide deletion controls.
- Never use ADVERSE results alone for employment, housing, credit, insurance, law-enforcement, or other high-impact decisions.

## Validation still needed

1. Verify which public search and knowledge-graph providers can lawfully and reliably support the intended regions and query types.
2. Test representative public-figure, professional-profile, organization, and ambiguous-name searches; measure false matches and missing provenance.
3. Review the full user journey and provider data flows with Nigerian data-protection counsel before public release.
4. Conduct abuse and privacy testing, including attempts to request home addresses, live locations, private contact details, sensitive data, or identification from an uploaded face.
5. Only after safeguards and lawful data flows are reviewed, test whether researchers find the provenance/evidence workflow useful; do not infer demand from broad digital-adoption or crime surveys.

## Bottom line

ADVERSE is pivoting back from the unrelated Power Journal and flood/finance concepts to the owner's requested public-source research product. The current implementation is a bounded, provider-dependent prototype. It is not a movie-grade identity tracker, its search coverage is incomplete, its differentiation is unproven, and its guardrails are not a legal-compliance determination.
