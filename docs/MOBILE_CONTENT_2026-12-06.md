# Existing-page content and mobile delivery

This package builds on the deployed catalog-preserving release. No catalog database update or new indexable route is introduced.

## Content

The saved Search Console Web report for 7 November–4 December shows small volumes: Persian INA NK 25/20 had 17 impressions, NTN 7207 10, Timken 6214 8, Koyo 6207-2RS 2 and SKF 6004-2Z 1. These are selection signals, not keyword-volume estimates or evidence of improved rankings. The earlier comparison period has only 12 available days.

Those five product pages receive bilingual reading notes based on their existing published source-review records. Notes explain the exact-table reference, partial-review scope, family-reference limits or recorded source precedence as applicable. They appear in initial HTML and the full page, and require matching slug, stored code and a linked review marker. Changing identity or removing the review hides the note. Specifications and approval status are unchanged. The existing ball-bearing hub also clarifies company versus manufacturer PDFs and the inputs needed before interpreting engineering calculations.

## Delivery

Three fresh public cold-cache navigation traces before this package, at 390 × 844 / DPR 3, Slow 4G and 4× CPU slowdown: LCP 2,943 / 2,970 / 3,037 ms, median 2,970 ms, CLS 0. The LCP was H1 text; render delay dominated. These are lab observations, not field Core Web Vitals or rank changes.

Build-time Brotli and gzip files are generated for flat JS/CSS assets. The server negotiates acceptable encodings and quality weights, retains correct MIME and immutable caching, varies on Accept-Encoding, and keeps normal identity delivery. Public runtime files, uploads, private APIs and HTML are outside this middleware. Compression work occurs at build time. Administration theme CSS loads with the administration module; the existing font preloads are retained after live testing of a bold-font preload showed a regression.

The new main CSS is 165,678 bytes uncompressed, 30,274 gzip and 25,652 Brotli. Post-release measurements are required before claiming a live timing improvement.

Validation includes compression round trips, MIME, caching, q=0 exclusions, HEAD, missing resources and traversal rejection, using a hidden build-root fixture. Production smoke and browser previews cover normal application loading. Persian mobile product/hub and English desktop product previews showed the new content and no sampled horizontal overflow. Credentials, database copies and build artifacts are excluded from Git.
