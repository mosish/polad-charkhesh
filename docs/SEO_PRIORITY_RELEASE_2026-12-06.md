# Catalog search labels and technical contact measurement

Status: **deployed on both domains on 6 December 2026** through the separate catalog-preserving integration release `80826e99045a72cb832889f442a7c5bfb3ab1787`. The original focused branch started from main. The independent catalog-content branch and live catalog records were not modified. See [deployment verification](SEO_DEPLOYMENT_2026-12-06.md).

## Search labels

Three legacy identifiers include descriptive prose already represented in their bilingual published names: `1309 EKTN9`, `INA NK 25/20` and `23228 CC/W33`. Their H1 and generated title previously repeated the designation and prose. An explicit mapping for those three exact legacy strings now recognizes the designation in the name; unknown suffixes are retained. The stored code, technical values, schema identifier and custom metadata remain authoritative. Only a title exactly matching the former generated template is refreshed at rendering time; other nonblank titles remain unchanged.

Evaluation against the current 500 public records changes six language/title variants across three products. The complete published-snapshot SEO audit still reports 507 public pages / 1,014 language variants and zero findings. No product database migration or bulk content update is introduced for these labels.

## Product guidance

Shared bilingual guidance is present in initial HTML and the full React product page. It helps a visitor prepare markings, documents, dimensional context and operating conditions for a technical enquiry. Tapered assemblies, needle bearings, mounted units, seals and lubricants receive appropriate reading prompts; no new load rating, interchangeability, stock or engineering approval is inferred. A source explicitly recorded as a family-only reference is labeled accordingly. The action leads to the existing public enquiry form.

## Contact measurement

The authenticated statistics dashboard now separates phone-link clicks, email-link clicks and accepted enquiry forms for the last seven and 30 Tehran calendar days. Counters start with this installation; they do not reconstruct historical activity. Phone/email clicks do not prove a completed call or sent email. Form acceptance does not prove a qualified technical lead.

Only day, configured domain, validated public path, language, channel and count are persisted. Contact destinations, form text, names, email addresses, visitor identifiers and IP addresses are not included in the aggregate table. The new public POST endpoint accepts only phone/email counters, enforces the existing same-origin/privacy/bot/admission rules and rejects extra fields. Accepted-form counts are recorded by the server after a successful save, not accepted from the analytics endpoint. Statistics failure does not invalidate a saved form. DNT/GPC opt-outs are excluded. Retention is 90 days, with the existing scheduled cleanup. Metrics remain behind the existing assured-session dashboard boundary.

## Google Search Console actions — 6 December 2026

Live tests confirmed that English `/catalog` and both language versions of `/engineering` can be indexed. One indexing request per URL was accepted with **Indexing requested / URL was added to a priority crawl queue**. These confirmations are not claims of completed indexing. No product-level mass indexing requests or group validations were made. The Persian sitemap had already been resubmitted once earlier that day and reported Success / 507 discovered URLs.

Direct URL Inspection superseded stale aggregate-report examples:

| Domain | Product | Current inspection |
| --- | --- | --- |
| .ir | ntn-21320kd1 | Indexed |
| .ir | ntn-4t-25580-25520 | Indexed |
| .ir | 23228-cc-w33 | Crawled, currently not indexed; last crawl 3 November |
| .com | ntn-na6911r | Indexed |
| .com | ntn-7205 | Indexed |
| .com | ntn-ucfx07 | Indexed |
| .com | snr-3202a | Indexed |
| .com | ntn-na4928 | Indexed |
| .com | timken-6215 | Indexed |

All nine product paths returned HTTP 200 on both public domains. Source links and bilingual descriptions exist. `ntn-21320kd1` and `23228-cc-w33` have no attached manufacturer PDF. The latter's linked source is explicitly a family reference; an exact model/manufacturer document remains a content-review task. The eight indexed results were observed before deployment and cannot be attributed to this code change.

## Mobile performance baseline

Public Persian `/catalog/ball-bearings`, cold HTTP cache, 390 × 844 viewport / DPR 3, mobile user agent, 4× CPU slowdown and Slow 4G emulation. DNT was enabled. Chrome DevTools navigation traces were used; these are observed lab measurements, not Lighthouse performance scores or real-user Core Web Vitals. CrUX had no page data; INP was not measured.

| Run | LCP | TTFB | Text render delay | CLS |
| --- | ---: | ---: | ---: | ---: |
| 1 | 2,996 ms | 691 ms | 2,304 ms | 0.00 |
| 2 | 3,202 ms | 962 ms | 2,240 ms | 0.00 |
| 3 | 3,337 ms | 963 ms | 2,374 ms | 0.00 |

Median LCP: **3,202 ms**. The LCP element was the H1 text. The initial document used gzip and had no redirect in the analyzed run. Timings include the emulated network; they do not establish origin capacity or justify a hosting purchase. The next performance investigation should examine critical text rendering and resource dependencies. This package does not claim a live speed improvement.

## Verification

- TypeScript, repository lint, build and JavaScript bundle budgets passed locally.
- All 184 tests passed, including contact privacy/admission, authenticated metrics, accepted forms, generated metadata, raw identity preservation and complete-suffix retention.
- Isolated production smoke passed; it covers the public site, metadata, assets, administration, enquiries, uploads and backup flows using disposable data.
- Public snapshot audit: 500 products / 507 routes / 1,014 language variants / zero issues.
- Browser: Persian INA NK 25/20 and 23228 CC/W33 at 390 px, English 1309 EKTN9 at 1,440 px, corrected head/H1, source note, product attribution and enquiry-form navigation. No horizontal overflow observed on these sampled pages.
- The first local advisory lookup failed because the registry could not be resolved. GitHub run `47629843968` subsequently identified three advisories in the existing lockfile: DOMPurify below 3.5.0 and optional Terser below 5.51.3. The existing scoped override now selects DOMPurify 3.5.0; a Vite-scoped override constrains Terser to 5.51.3, and lockfile resolution removes its unused optional installation. The direct application dependencies and build configuration are unchanged. See [DOMPurify advisory](https://github.com/advisories/GHSA-hrxw-jjj6-2g2j) and [Terser advisory](https://github.com/advisories/GHSA-6jpm-p5cq-9q44).
- After registry access recovered, locked installation, all 184 tests, types, lint, build, bundle budgets and isolated production smoke passed again. `pnpm audit --audit-level=moderate` reported **No known vulnerabilities found**. All three required GitHub checks passed at `e5e8ea0`. The combined release passed the full checks again on the VPS before activation.

## Release boundary

Main was `501d6ccee03f5b01e8bfa86c44eba6ff69377b42` when the focused worktree was created, tracked by [PR #23](https://github.com/mosish/polad-charkhesh/pull/23). Deployment used the separate `codex/seo-catalog-release-2026-12-06` integration with PR #22's catalog work. The working authorized connection was verified, the prior source reconciled, and the existing encrypted backup restored and checked before switching. Existing database records and uploads were preserved. No credential is stored in this report or repository.
