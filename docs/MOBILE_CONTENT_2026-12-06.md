# Existing-page content and mobile delivery

This package builds on the deployed catalog-preserving release. No catalog database update or new indexable route is introduced.

## Content

The saved Search Console Web report for 7 November–4 December shows small volumes: Persian INA NK 25/20 had 17 impressions, NTN 7207 10, Timken 6214 8, Koyo 6207-2RS 2 and SKF 6004-2Z 1. These are selection signals, not keyword-volume estimates or evidence of improved rankings. The earlier comparison period has only 12 available days.

Those five product pages receive bilingual reading notes based on their existing published source-review records. Notes explain the exact-table reference, partial-review scope, family-reference limits or recorded source precedence as applicable. They appear in initial HTML and the full page, and require matching slug, stored code and a linked review marker. Changing identity or removing the review hides the note. Specifications and approval status are unchanged. The existing ball-bearing hub also clarifies company versus manufacturer PDFs and the inputs needed before interpreting engineering calculations.

## Delivery

Three fresh public cold-cache navigation traces before this package, at 390 × 844 / DPR 3, Slow 4G and 4× CPU slowdown: LCP 2,943 / 2,970 / 3,037 ms, median 2,970 ms, CLS 0. The LCP was H1 text; render delay dominated. These are lab observations, not field Core Web Vitals or rank changes.

Build-time Brotli and gzip files are generated for flat JS/CSS assets. The server negotiates acceptable encodings and quality weights, retains correct MIME and immutable caching, varies on Accept-Encoding, and keeps normal identity delivery. Public runtime files, uploads, private APIs and HTML are outside this middleware. Compression work occurs at build time. Administration theme CSS loads with the administration module; the existing font preloads are retained after live testing of a bold-font preload showed a regression.

The new main CSS is 165,678 bytes uncompressed, 30,274 gzip and 25,652 Brotli. The ball-bearing landing page embeds those exact built rules, avoiding another blocking stylesheet request. Other routes preload the stylesheet with matching anonymous credentials. The trusted theme bootstrap is inline with a CSP hash verified against its exact bytes; the appearance class is present in the first response.

Fresh public HTML uses asynchronous Brotli quality 4 when negotiated; private workspace responses are excluded. Both languages are tested byte-for-byte against identity HTML. The observed Persian landing response fell from 273,398 gzip bytes to 166,623 Brotli bytes (same 2,202,456 decoded bytes); no product fields were dropped. Bare browser encoding lists prefer Brotli, explicit weights/exclusions are retained, and the proxy still handles gzip fallback.

The initial module is now a small bootstrap (1.3 KB gzip). It loads the existing styles immediately and gives server HTML a paint opportunity before importing React and the interactive application. Two animation frames separate startup; hidden documents start directly and a one-second fallback handles suspended frames. The full program and all features remain available.

## Measurement history

Timing trials did not show a reliable gain from asset compression alone. The bold-font preload was reverted; mismatched CSS preload credentials were corrected. The inline-style/theme trial had LCP 3,508 / 3,321 / 3,840 ms. Adding Brotli HTML reduced bytes but two observations were 4,424 / 3,868 ms, so byte savings were not reported as a timing improvement. A later repeat of the unchanged original release measured 3,849 / 4,072 / 3,622 ms (median 3,849), demonstrating drift from the earlier median 2,970; do not compare only the most favorable samples. Final bootstrap results are recorded below after publication. All these traces used the same viewport, throttle settings and cold-cache method; they remain lab evidence.

Validation includes compression round trips, MIME, caching, q=0 exclusions, HEAD, missing resources and traversal rejection, using a hidden build-root fixture. Production smoke and browser previews cover normal application loading. Persian mobile product/hub and English desktop product previews showed the new content and no sampled horizontal overflow. Credentials, database copies and build artifacts are excluded from Git.

## Published result — 6 December 2026

Application release: `7b208a451698b10537bd6dbbc01467a2847c047b`. [Source quality checks](https://github.com/mosish/polad-charkhesh/actions/runs/47667524562) passed, including regression tests, dependency audit, types, production smoke, bundle limits, lint, secret scanning and installer guards. The package is reviewable in [draft PR #24](https://github.com/mosish/polad-charkhesh/pull/24).

Final cold-cache mobile landing LCP: **3,516 / 2,748 / 3,061 ms; median 3,061 ms**, CLS 0 in all three. The repeated original-release median immediately before final publication was 3,849 ms, approximately 20% higher than the final result when expressed as the relative reduction from that baseline. The original early-session median was 2,970 ms, so the session shows substantial drift and these six later observations do not establish a durable field improvement. The final median remains above 2.5 seconds. No INP, indexing or ranking gain is claimed.

The landing has no blocking external theme or stylesheet tag in its initial HTML. The dynamic route preload helper still requests the shared CSS after the first paint; this is a remaining transfer optimization, rather than a second initial render blocker.

Public checks on both domains confirmed all five localized reading notes, unchanged canonical/hreflang behavior, 500 public products, 507 sitemap URLs and zero audit findings across 1,014 language variants. The full public product API hash stayed `e86c72a89b2c9ae8fea1b551d3459a8167ae9e77730098b994f0246effccf65e`. Private guards and company PDFs passed. The private preservation check confirmed products, settings, media, administrator records and uploaded bytes unchanged. The final Persian mobile NTN 7207 page fully mounted, displayed its note and had no horizontal overflow.

Deployment used a verified on-server backup, checked source build, immutable release directory, atomic activation and a rollback path. A first health probe used the wrong local port and automatically reverted the release; activation was then repeated using the existing port 3001 and succeeded. No port, firewall, password or boot-context configuration changed during this task. Documentation-only commits after the application release do not require redeployment.
