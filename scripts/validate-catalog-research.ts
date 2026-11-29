import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { planCatalogImport } from '../api/catalog-import';
import { calculationEligibility } from '../lib/engineering-eligibility';
import type { BearingProduct } from '../domain/product';

// Only public manufacturer observations and the reviewed import are read here.
// This script never connects to an authenticated API or writes catalog records.
const directory = path.resolve(process.argv[2] || 'docs/catalog-research/2026-11-29');
const input = JSON.parse(readFileSync(path.join(directory, 'products-import.json'), 'utf8')) as { products: unknown[] };
type Observation = { value: number | null };
const evidence = JSON.parse(readFileSync(path.join(directory, 'source-validation.json'), 'utf8')) as {
  total: number;
  passed: number;
  records: Array<{ code: string; passed: boolean; numericObservations: Record<string, Observation> }>;
};
assert.equal(evidence.total, 100);
assert.equal(evidence.passed, 100);
const plan = planCatalogImport(input.products, []);
assert.deepEqual(plan.errors, []);
assert.equal(plan.products.length, 100);
assert.ok(plan.rows.every(row => row.action === 'create'));
const numericFields = {
  d: 'd_mm', D: 'D_mm', B: 'width_mm', weightKg: 'weight_kg',
  crKn: 'dynamic_load_kN', corKn: 'static_load_kN',
} as const satisfies Partial<Record<keyof BearingProduct, string>>;
for (const p of plan.products) {
  const source = evidence.records.find(record => record.code === p.code);
  assert.ok(source?.passed, p.code);
  for (const [field, observation] of Object.entries(numericFields))
    assert.equal(p[field as keyof BearingProduct], source.numericObservations[observation].value, `${p.code}: ${field}`);
  assert.equal(p.speedGreaseRpm, source.numericObservations.grease_limit_rpm.value ?? 0);
  assert.equal(p.speedOilRpm, source.numericObservations.oil_limit_rpm.value ?? 0);
  assert.equal(p.speedLimitingRpm, Math.max(...['mechanical_limit_rpm', 'grease_limit_rpm', 'oil_limit_rpm'].map(key => source.numericObservations[key].value ?? 0)));
  assert.equal(p.thermalSpeedRatingRpm, source.numericObservations.thermal_reference_rpm.value ?? undefined);
  assert.equal(p.inStock, false);
  assert.equal(p.imageUrl, '');
  assert.equal(p.pdfUrl, '');
  assert.equal(calculationEligibility(p).eligible, false);
  assert.ok(p.descriptionFa.includes('وضعیت موجودی نامشخص'));
  assert.ok(p.descriptionEn.includes('Stock availability is unknown'));
  assert.equal(p.technicalSources?.length, 1);
  assert.equal(new URL(p.technicalSources![0].url!).hostname, 'eshop.ntn-snr.com');
}
console.log(JSON.stringify({ products: plan.products.length, creates: plan.rows.length, errors: plan.errors.length, engineeringApproved: 0, officialPageChecks: evidence.passed }));
