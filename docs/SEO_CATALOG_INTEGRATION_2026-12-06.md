# Prepared SEO and catalog integration

Status: **deployed on both domains on 6 December 2026** at `80826e99045a72cb832889f442a7c5bfb3ab1787`. See [deployment verification](SEO_DEPLOYMENT_2026-12-06.md). The server's previous clean source was confirmed as `879cb2f214c11271a0985174ab96377bdea11ef0`, an ancestor of this release.

The focused SEO work started from main `501d6ccee03f5b01e8bfa86c44eba6ff69377b42` in PR #23. This separate integration checkout merges the catalog work through `f3bf14d6d0037e568ade1bbe5f56b88c2df95cbf` (PR #22) and applies the dependency advisory correction from `e5e8ea03f3bf6c18565337cdac5a931e93bb43e7`. The original catalog checkout and branch are unchanged.

The initial-HTML merge preserves both company-datasheet and attached-manufacturer-PDF links before adding the enquiry guide. Catalog-specific width symbols, lubricant table rules, PDF generation and public/archived PDF access remain intact. No database or uploaded file was copied from the server or modified.

Validation of the combined source: all 184 tests, types, lint, build, bundle budgets, isolated production smoke and dependency audit passed. Initial JavaScript is 93.1 KB gzip. Production smoke includes the catalog PDF endpoints and archived-PDF exclusion. Evaluation against the 500 public product records reports 507 routes, 1,014 language variants and zero SEO findings; the same six title variants change across three products.

The combined source also passed the full checks under the unprivileged builder on the VPS with Node 24.21.0. The existing encrypted backup service completed a restore verification before the atomic release switch. Published product records, settings, media, administrator records and uploaded bytes were unchanged across the switch. Both domains still return 500 products and 507 sitemap URLs; live SEO audits report zero findings. The prior release remains available for rollback. Fresh-install templates were not run.
