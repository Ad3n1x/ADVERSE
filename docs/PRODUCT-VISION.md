# ADVERSE — Product Vision

**Product direction:** A public-source research workspace inspired by the fictional AdVerse in *The Night Agent*. ADVERSE lets users search available public indexes for people, organizations, websites, events, and topics, then inspect and organize source-linked evidence. It is a bounded discovery and research tool, not a universal web index or identity tracker.

## The problem

Public information is spread across search indexes, knowledge graphs, publisher sites, and archives. A researcher can find matching pages, but still needs to distinguish a relevant lead from a mistaken identity, inspect original context, and document why sources appear connected. This is a product hypothesis; broad research about the internet or digital risk does not prove demand for ADVERSE.

## Core promise

ADVERSE should search available public sources, keep original links and uncertainty visible, and help a researcher build a reviewable evidence trail from a lead to related public information.

The product is not a universal web crawler, face-recognition system, private-account or breached-data search service, truth detector, or legal-compliance service.

## Required end-to-end workflow

For a request such as:

> Find public professional information about a named person and show the original sources for any likely public-profile matches.

ADVERSE must:

1. Preserve the query and distinguish the target name/role/organization from assumptions about identity.
2. Search only available public indexes and permitted provider interfaces; disclose coverage and provider limitations.
3. Return source-linked candidates with dates and context, not a definitive identity claim.
4. Keep near-name matches, conflicting details, missing sources, and uncertainty visible.
5. Let a researcher save relevant sources and connect entities only when a source supports the link.
6. Prevent or decline requests for private contact details, sensitive identifiers, private/current whereabouts, and face-based identification.
7. Keep investigations owner-scoped, minimize retained personal data, and provide deletion controls.
8. Require human review before any consequential conclusion or external action; never silently contact, expose, report, or make a decision about a person.

## Product principles

- **Intent before keywords:** interpret the objective and constraints before selecting search work.
- **Original request preserved:** model interpretations may enrich the plan but may not erase or silently rewrite the user's goal.
- **Primary-source preference:** prefer official and primary sources for consequential requirements; source preference is not proof of authenticity.
- **Evidence before conclusions:** every substantive factual step must link to supporting source records or clearly state that support is missing.
- **Uncertainty stays visible:** distinguish confirmed facts, conflicting claims, unverified leads and unknowns.
- **Progress is objective-based:** discovery, evidence review, answer synthesis and user completion are separate states.
- **Human control:** guide and prepare actions; never silently submit, pay, message, register or make commitments.
- **Bounded coverage:** disclose provider failures, quotas and coverage gaps. Do not claim exhaustive internet search.
- **Privacy and lawful purpose:** public availability is not blanket permission to process or republish personal data. Define a specific purpose, minimize collection and retention, honor applicable rights, and review provider terms and relevant law. Private investigations remain owner-scoped.
- **No invasive identity tracking:** do not identify people from faces, reveal private contact details or sensitive identifiers, or provide private/current whereabouts.

## Existing capabilities versus the complete vision

The current prototype includes bounded public-source search, public-knowledge-graph lookup, text-query people/profile discovery, visual-description search, owner-scoped investigations, source provenance, entity/relationship organization, and evidence-review workflows. Some providers and AI features require server-side configuration. This prototype does not offer exhaustive coverage, verified identity, or guaranteed legal compliance.

The complete product still requires a fuller privacy impact review, source/provider terms review, stronger abuse controls, clear retention/deletion behavior, and evaluation of identity-match errors before any production-scale use.

## Acceptance criteria

A people or public-source search is not complete merely because a result list was returned. Acceptance requires:

- Bounded, disclosed provider coverage and original source URLs.
- Clear separation of a search-result match from verified identity or a factual conclusion.
- Tests for common names, ambiguous profiles, provider failures, and misleading snippets.
- Query-level safeguards for private contact, sensitive identifiers, and private/current whereabouts, plus abuse testing beyond the current narrow filter.
- No facial identification, private-account access, breached-credential lookups, or location tracking.
- User-scoped saved investigations, minimal retention, and reliable deletion controls.
- Clear disclosure when a query is shared with external search or AI providers.
- Human source review before conclusions or consequential actions.

## Non-goals

- Claiming to search every page on the internet.
- Assigning a single credibility score to domains or search results.
- Treating reachability, an AI interpretation or a source match as proof.
- Automatically submitting applications, making payments, sending messages or creating accounts.
- Monitoring private systems or assets without explicit authorization.

## Change-control rule

On 5 December 2026, the product owner clarified that ADVERSE should use public information to find information and people in the spirit of AdVerse from *The Night Agent*, subject to legal requirements. This public-source research direction supersedes the earlier Power Journal, flood-response, financial-shortfall, and digital-safety landing directions. It does not authorize unrestricted surveillance: product limits and implementation status are documented separately in [PRODUCT-DIRECTION-RESEARCH.md](PRODUCT-DIRECTION-RESEARCH.md).
