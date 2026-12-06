# SEO deployment — 6 December 2026

Published on [the Persian domain](https://poladcharkhesh.ir/) and [the English domain](https://poladcharkhesh.com/) at `80826e99045a72cb832889f442a7c5bfb3ab1787`, activated at approximately 13:40 UTC / 17:10 Tehran time. Later documentation commits record evidence and do not change the installed application revision.

The server's previous clean checkout was `879cb2f214c11271a0985174ab96377bdea11ef0`. Its ancestry in the prepared integration was verified. The release preserves the existing catalog work, company PDF route, attached manufacturer documents and specification-label corrections alongside the focused SEO work in PR #23. The independent catalog-content checkout remains unchanged.

## Release checks and data preservation

- All three required GitHub checks passed for focused source `e5e8ea0`.
- The complete combined source was built and checked as the unprivileged builder on the VPS using Node 24.21.0: locked installation, dependency audit, types, all 184 tests, build, bundle budgets, isolated production smoke and lint passed. Dependency audit reported no known vulnerabilities.
- The existing VPS-local encrypted backup service completed backup, decryption, restoration, SQLite integrity and uploaded-file hash verification before activation. Backup data and keys remain on the VPS.
- The release was installed root-owned and unwritable by the application user; the current symlink was switched atomically. The previous release is retained for rollback. Service health returned `ok` after restart.
- Read-only fingerprints confirmed that published products, settings, media, administrator records and uploaded bytes were unchanged across the release. New contact measurement uses two additional tables. Existing persistent paths and environment configuration were retained.

## Live checks

Both domains return 500 identical public product records; the aggregate hash matches the fresh pre-deployment baseline. Each sitemap still contains 507 URLs. The built-in SEO audit reports 500 products / 507 public pages / 1,014 language variants / zero findings for each domain.

The homepage, catalog, ball-bearing hub, engineering page and all three corrected products were checked in both languages: HTTP 200, one initial H1, correct same-domain canonical, Persian/English alternates and `index, follow`. Product guides and company-PDF links are present in initial HTML. Company PDF downloads return valid PDF bytes on both domains. The six corrected title variants are visible publicly.

The private system dashboard returns 401 without authentication. The contact counter has no public GET route (404), and a POST without same-origin proof returns 403. Accepted-enquiry persistence and authenticated aggregate metrics were checked using isolated test data.

Live browser checks: Persian 23228 CC/W33 at 390 px and English INA NK 25/20 at 1,440 px show the corrected titles, enquiry guide and company PDF link without horizontal overflow. The guide's Persian enquiry link reaches the existing contact form.

The owner-requested SSH password rotation completed, and a separate fresh password-authenticated login succeeded afterwards. Passwords are absent from this report and repository.

## Remaining measurement and content work

The three accepted Search Console indexing requests remain queue submissions, not confirmation of completed indexing. The eight indexed sample products were observed before deployment. An exact model document for 23228 remains a content-review gap. The recorded mobile LCP median of 3,202 ms is a pre-release lab baseline; no measured performance or ranking improvement is claimed for this release. Future Search Console comparisons must use two complete available periods.
