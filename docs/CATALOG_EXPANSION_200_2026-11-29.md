# Bearing catalog expansion · 29 November 2026

Published **200 new products** through the production admin importer. The preview showed 200 creates and zero updates. The Persian and English domains each returned 410 current products. All 210 previous records matched the full pre-import baseline.

## Coverage

| Product family | Added |
| --- | ---: |
| Single-row deep groove ball bearings | 31 |
| Single-row tapered roller bearings | 31 |
| Spherical roller bearings | 31 |
| NU cylindrical roller bearings | 30 |
| Single-direction thrust ball bearings | 29 |
| Machined-ring needle roller bearings | 24 |
| Four-bolt square flange bearing units | 24 |
| **Total** | **200** |

The selection comprises 155 NTN, 31 Timken and 14 SNR products. Full part designations are unique across the new records. Existing codes, normalized collisions and conservatively matched base designations were screened out. The admin archive filter was empty immediately before publication.

## Data verification

Dimensions, weight, and dynamic and static loads were sourced from manufacturer product tables or exact rows in manufacturer catalogs. The JSON gives millimeters and decimal inches, load direction and basis, speed type, and the exact source location. Mounted-unit dimensions distinguish the insert from the housing and identify the published loads as insert ratings. The catalog fields use the manufacturer's assembled width or height for tapered and thrust products. The bilingual descriptions name the source dimension explicitly.

Exact Timken pages provided an additional check for all 31 Timken products. Four dynamic values differed from the PDF. The exact product-page ratings were used. For 6028 and 6026, the page values were 110 kN and 105 kN, respectively. The source verification file preserves both values for each discrepancy. [Timken 6028](https://cad.timken.com/item/deep-groove-ball-bearings/deep-groove-ball-bearings--6000--6200--6300--64/6028) · [Timken 6026](https://cad.timken.com/item/deep-groove-ball-bearings/deep-groove-ball-bearings--6000--6200--6300--64/6026)

Unconfirmed fields are null or listed in `unconfirmedFields`. The 24 mounted-unit speed limits are unconfirmed. The site's existing required speed fields use zero for unavailable values, and the product descriptions explicitly say the limits are unverified. Lighting, geometry and colors of the generic stock renderings are illustrative. The source match does not establish engineering approval, interchangeability, or inventory.

The research JSON includes 15 public distributor prices and marks 185 products **Contact for pricing** where an exact-match public price was not verified in the sources checked. Prices are dated external reference prices and are kept in the research JSON.

## Images and permissions

| Images attached to records | Products |
| --- | ---: |
| Manufacturer material | 0 |
| Labeled generic stock illustrations | 200 |

Seven project-generated family illustrations provide the fallback images. Six came from the existing media library. The new flange-unit stock image was generated with ImageGen using a generic square four-bolt cast-iron housing, a steel insert, a neutral studio background, and the label “ILLUSTRATIVE IMAGE.” Each research record gives the image URL and filename plus a separate manufacturer image or catalog-page lead. Those leads are flagged for review before use. [NTN Europe usage terms](https://eshop.ntn-snr.com/en/GCU) · [Timken usage terms](https://www.timken.com/terms-of-use/)

The admin showed zero missing-image warnings. One public page per family and all seven WebP assets were checked on each domain. The two domains returned the same product records and image hashes.

## Skipped candidates

The candidate log records rejected candidates or attempted source URLs. Its 855 entries count source attempts and can include alternate URLs for the same model.

| Reason | Entries |
| --- | ---: |
| Exact manufacturer page or verified identity unavailable | 669 |
| Existing or conservatively equivalent base designation | 144 |
| Required load rating unavailable on candidate page | 25 |
| THK manufacturer discontinuation notice | 11 |
| No linear-motion representation in the active catalog | 4 |
| Incomplete model-specific dimensions, loads or mass | 2 |

Linear-model candidates were reviewed and skipped. Cylindrical and needle roller bearings provide additional category coverage within the live catalog's supported types. Image rights were handled at asset level through the stock fallback. [THK product discontinuation notice](https://www.thk.com/?q=us%2Fnode%2F24929)

## Handoff files

- `bearing-products-200.json` contains the 200 research records.
- `skipped-candidates.csv` contains candidate exclusions and source URLs.
- `manufacturer-verification-200.json` contains field-level evidence.
- `live-publication-verification.json` contains live product and image checks.
