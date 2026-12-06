# Prepared SEO and catalog integration

Status: prepared and checked locally; **not deployed**. This branch is a release candidate, not evidence of the server's installed revision. Server authentication must be restored before confirming its base and deploying.

The focused SEO work started from main `501d6ccee03f5b01e8bfa86c44eba6ff69377b42` in PR #23. This separate integration checkout merges the catalog work through `f3bf14d6d0037e568ade1bbe5f56b88c2df95cbf` (PR #22) and applies the dependency advisory correction from `e5e8ea03f3bf6c18565337cdac5a931e93bb43e7`. The original catalog checkout and branch are unchanged.

The initial-HTML merge preserves both company-datasheet and attached-manufacturer-PDF links before adding the enquiry guide. Catalog-specific width symbols, lubricant table rules, PDF generation and public/archived PDF access remain intact. No database or uploaded file was copied from the server or modified.

Validation of the combined source: all 184 tests, types, lint, build, bundle budgets, isolated production smoke and dependency audit passed. Initial JavaScript is 93.1 KB gzip. Production smoke includes the catalog PDF endpoints and archived-PDF exclusion. Evaluation against the 500 public product records reports 507 routes, 1,014 language variants and zero SEO findings; the same six title variants change across three products.

Before switching production: inspect its current release provenance, reconcile any later source changes, create and verify the existing private backup on the VPS, retain its database/uploads/environment configuration, and preserve the previous release as the rollback target. After switching, verify both domains, all 500 records, sitemap URL counts, PDF links, metadata and access boundaries. Never rerun fresh-install templates on the existing service.
